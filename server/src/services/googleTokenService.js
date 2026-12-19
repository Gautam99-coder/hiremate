import crypto from 'node:crypto'

const GOOGLE_KEYS_URL = 'https://www.googleapis.com/oauth2/v3/certs'
let cachedKeys = []
let keysExpireAt = 0

const fetchGoogleKeys = async (forceRefresh = false) => {
  if (!forceRefresh && cachedKeys.length && Date.now() < keysExpireAt) return cachedKeys
  const response = await fetch(GOOGLE_KEYS_URL, { signal: AbortSignal.timeout(5000) })
  if (!response.ok) throw new Error('Google signing keys are temporarily unavailable')
  const data = await response.json()
  if (!Array.isArray(data.keys)) throw new Error('Google signing keys response is invalid')
  const maxAge = Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/i)?.[1]) || 300
  cachedKeys = data.keys
  keysExpireAt = Date.now() + Math.min(maxAge, 3600) * 1000
  return cachedKeys
}

export const verifyGoogleIdToken = async (token, expectedAudience) => {
  if (typeof token !== 'string' || token.length > 5000 || !expectedAudience) return null
  const segments = token.split('.')
  if (segments.length !== 3) return null

  let header
  let claims
  try {
    header = JSON.parse(Buffer.from(segments[0], 'base64url').toString('utf8'))
    claims = JSON.parse(Buffer.from(segments[1], 'base64url').toString('utf8'))
  } catch { return null }
  if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null

  let keys = await fetchGoogleKeys()
  let jwk = keys.find(key => key.kid === header.kid && key.kty === 'RSA' && key.use === 'sig')
  if (!jwk) {
    keys = await fetchGoogleKeys(true)
    jwk = keys.find(key => key.kid === header.kid && key.kty === 'RSA' && key.use === 'sig')
  }
  if (!jwk) return null

  const signature = Buffer.from(segments[2], 'base64url')
  const signedData = Buffer.from(`${segments[0]}.${segments[1]}`)
  const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' })
  if (!crypto.verify('RSA-SHA256', signedData, publicKey, signature)) return null

  const now = Math.floor(Date.now() / 1000)
  if (claims.aud !== expectedAudience || !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss)) return null
  if (!Number.isFinite(claims.exp) || claims.exp <= now || !Number.isFinite(claims.iat) || claims.iat > now + 60) return null
  if (typeof claims.sub !== 'string' || !claims.sub || typeof claims.email !== 'string' || !claims.email || ![true, 'true'].includes(claims.email_verified)) return null
  if (claims.azp && claims.azp !== expectedAudience) return null
  return claims
}
