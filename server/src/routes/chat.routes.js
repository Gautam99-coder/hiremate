import { Router } from 'express'
import Groq from 'groq-sdk'

const router = Router()

const SYSTEM_PROMPT = `You are HireMate Assistant, a warm, calm, and concise AI helper for HireMate — a human-centered recruiting and job-search platform.
Help visitors, candidates, and recruiters with:
- How HireMate works (AI resume analysis, transparent candidate-job matching, Interview Studio, application tracking, interview scheduling).
- Getting started (creating a candidate or recruiter account, navigating dashboards).
- Pricing (Launch is Free for up to 3 active jobs; Growth is ₹2,499/mo planned launch price; Scale is Custom).
- General resume, job search, and interview preparation tips.
Keep replies friendly, clear, and concise (2-4 short sentences unless asked for detail). Never invent user account data.`

const getFallbackReply = (message) => {
  const q = message.toLowerCase()
  if (q.includes('price') || q.includes('pricing') || q.includes('cost') || q.includes('free')) {
    return 'HireMate’s Launch plan is Free (up to 3 active job posts, applicant tracking, and interview scheduling). Our Growth plan (₹2,499/month planned launch price) adds AI matching, resume insights, and Interview Studio!'
  }
  if (q.includes('recruiter') || q.includes('hire') || q.includes('company')) {
    return 'For recruiters, HireMate lets you post roles, review AI-assisted resume insights, view ranked candidate matches, and run structured interviews in Interview Studio. Click "Get started" to create a free recruiter account!'
  }
  if (q.includes('candidate') || q.includes('job') || q.includes('resume') || q.includes('apply')) {
    return 'For candidates, you can discover matching roles, upload your PDF/DOCX resume for instant AI insights, track applications, and manage scheduled interviews—all in one calm workspace.'
  }
  return 'Hi! I’m HireMate Assistant. I can help you explore how HireMate works for candidates and recruiters, explain our plans, or share resume & interview tips. What would you like to know?'
}

router.post('/', async (req, res) => {
  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : ''
  if (!rawMessage) {
    return res.status(400).json({ success: false, message: 'Please enter a message.' })
  }
  const message = rawMessage.slice(0, 500)

  const history = Array.isArray(req.body?.history)
    ? req.body.history
        .slice(-6)
        .filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.text === 'string')
        .map((item) => ({ role: item.role, content: item.text.slice(0, 500) }))
    : []

  const apiKey = process.env.GROQ_API_KEY?.trim()
  if (!apiKey) {
    return res.json({ success: true, reply: getFallbackReply(message), mode: 'fallback' })
  }

  try {
    const groq = new Groq({ apiKey })
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      temperature: 0.5,
      max_tokens: 280,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history,
        { role: 'user', content: message }
      ]
    })
    const reply = completion.choices?.[0]?.message?.content?.trim() || getFallbackReply(message)
    return res.json({ success: true, reply, mode: 'ai' })
  } catch (error) {
    console.warn('Public chat fallback triggered:', error.message)
    return res.json({ success: true, reply: getFallbackReply(message), mode: 'fallback' })
  }
})

export default router
