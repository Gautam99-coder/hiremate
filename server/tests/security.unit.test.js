import { describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { authorize } from '../src/middleware/auth.middleware.js'
import { getGroqClient } from '../src/config/groq.js'
import { validateServerConfig } from '../src/config/validateEnv.js'
import crypto from 'node:crypto'

describe('API availability and authorization guards', () => {
  it('serves the API health check without connecting to MongoDB', async () => {
    const response = await request(app).get('/api/health')
    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
  })

  it('rejects requests from origins outside the configured allowlist', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted.example')
    expect(response.status).toBe(403)
    expect(response.body.success).toBe(false)
  })

  it.each([
    ['candidate', ['candidate'], true],
    ['recruiter', ['candidate'], false],
    ['admin', ['admin'], true],
    ['candidate', ['admin'], false]
  ])('authorizes role %s only when allowed', (role, allowedRoles, expected) => {
    let nextCalled = false
    let responseStatus
    let responseBody
    const res = {
      status(code) { responseStatus = code; return this },
      json(body) { responseBody = body; return this }
    }

    authorize(...allowedRoles)({ user: { role } }, res, () => { nextCalled = true })
    expect(nextCalled).toBe(expected)
    if (!expected) {
      expect(responseStatus).toBe(403)
      expect(responseBody.success).toBe(false)
    }
  })

  it('returns a clear configuration error when Groq is not configured', () => {
    const previousKey = process.env.GROQ_API_KEY
    process.env.GROQ_API_KEY = ''
    try {
      expect(() => getGroqClient()).toThrowError('AI features are not configured')
    } finally {
      if (previousKey === undefined) delete process.env.GROQ_API_KEY
      else process.env.GROQ_API_KEY = previousKey
    }
  })

  it('requires a database URI and a sufficiently long JWT secret', () => {
    expect(() => validateServerConfig({ MONGODB_URI: '', JWT_SECRET: 'short' })).toThrow(/MONGODB_URI is required/)
    expect(() => validateServerConfig({ MONGODB_URI: 'mongodb://localhost/hiremate', JWT_SECRET: 'short' })).toThrow(/at least 32 characters/)
  })

  it('requires HTTPS origins in production', () => {
    expect(() => validateServerConfig({
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb://db.example/hiremate',
      JWT_SECRET: 'a'.repeat(40),
      CLIENT_URL: 'http://app.example.test'
    })).toThrow(/must use HTTPS/)
    expect(() => validateServerConfig({
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb://db.example/hiremate',
      JWT_SECRET: 'a'.repeat(40),
      CLIENT_URL: 'https://localhost'
    })).toThrow(/cannot use localhost/)
  })

  it('returns 401 for AI endpoints before any model or provider lookup when signed out', async () => {
    const response = await request(app)
      .post('/api/resume-analysis/012345678901234567890123/analyze')
    expect(response.status).toBe(401)
  })

  it('reports missing Google OAuth configuration without accepting a credential', async () => {
    const previous = process.env.GOOGLE_CLIENT_ID
    process.env.GOOGLE_CLIENT_ID = ''
    try {
      const response = await request(app).post('/api/auth/google').send({ credential: 'x'.repeat(32) })
      expect(response.status).toBe(503)
      expect(response.body.message).toContain('not configured')
    } finally {
      if (previous === undefined) delete process.env.GOOGLE_CLIENT_ID
      else process.env.GOOGLE_CLIENT_ID = previous
    }
  })

  it('rejects a Google credential whose verified audience does not match the server client ID', async () => {
    const previousClient = process.env.GOOGLE_CLIENT_ID
    const previousFetch = globalThis.fetch
    process.env.GOOGLE_CLIENT_ID = 'hiremate-client-id'
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 })
    const now = Math.floor(Date.now() / 1000)
    const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
    const head = encode({ alg: 'RS256', kid: 'test-key' })
    const body = encode({ aud: 'attacker-client-id', iss: 'accounts.google.com', email_verified: 'true', sub: 'google-user', email: 'user@example.test', exp: now + 300, iat: now })
    const signature = crypto.sign('RSA-SHA256', Buffer.from(`${head}.${body}`), privateKey).toString('base64url')
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'test-key', use: 'sig' }] }), {
      status: 200, headers: { 'cache-control': 'public, max-age=300' }
    }))
    try {
      const response = await request(app).post('/api/auth/google').send({ credential: `${head}.${body}.${signature}` })
      expect(globalThis.fetch).toHaveBeenCalledOnce()
      expect(response.status).toBe(401)
    } finally {
      globalThis.fetch = previousFetch
      if (previousClient === undefined) delete process.env.GOOGLE_CLIENT_ID
      else process.env.GOOGLE_CLIENT_ID = previousClient
    }
  })
})
