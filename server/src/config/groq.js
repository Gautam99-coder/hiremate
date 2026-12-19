import Groq from 'groq-sdk'

let client

export const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    const error = new Error('AI features are not configured')
    error.statusCode = 503
    throw error
  }

  if (!client) client = new Groq({ apiKey: process.env.GROQ_API_KEY })
  return client
}
