import dotenv from 'dotenv'

dotenv.config()

const { default: groq } = await import('../config/groq.js')

try {
  const result = await groq.models.list()

  console.log('Groq API connected successfully!')
  console.log('\nAvailable models:')

  result.data.forEach((model) => {
    console.log('-', model.id)
  })
} catch (error) {
  console.error('Groq connection failed:', error.message)
}