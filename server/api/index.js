import dotenv from 'dotenv'
import mongoose from 'mongoose'
import app from '../src/app.js'
import connectDB from '../src/config/db.js'
import { validateServerConfig } from '../src/config/validateEnv.js'

dotenv.config()

let readyPromise = null

const ensureReady = async () => {
  if (mongoose.connection.readyState === 1) return
  if (!readyPromise) {
    readyPromise = (async () => {
      validateServerConfig()
      await connectDB()
    })().catch((error) => {
      readyPromise = null
      throw error
    })
  }
  await readyPromise
}

export default async function handler(req, res) {
  try {
    await ensureReady()
    return app(req, res)
  } catch (error) {
    console.error('Serverless initialization failed:', error.message)
    return res.status(500).json({
      success: false,
      message: error.message || 'Server initialization failed'
    })
  }
}
