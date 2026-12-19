import { Router } from 'express'
import Groq from 'groq-sdk'
import { protect } from '../middleware/auth.middleware.js'
import { requireRole } from '../middleware/role.middleware.js'
import InterviewPrep from '../models/interviewPrep.js'
import ResumeAnalysis from '../models/resumeAnalysis.js'

const router = Router()

router.use(protect, requireRole('candidate'))

const buildFallbackQuestions = (topic, skills = []) => {
  const primarySkill = skills[0] || 'JavaScript'
  const secondarySkill = skills[1] || 'REST APIs'
  const thirdSkill = skills[2] || 'System Design'

  return [
    {
      question: `When building a feature with ${primarySkill} for a ${topic} role, what is the best way to keep components or modules maintainable?`,
      options: [
        'Keep responsibilities small, modular, and easy to test',
        'Put all business logic and UI in one large file',
        'Skip error handling until production',
        'Duplicate helper functions across every route'
      ],
      correctIndex: 0,
      sampleAnswer: `In my recent ${primarySkill} projects, I separate state/data fetching from presentation and extract shared helpers so each module stays readable and testable.`,
      explanation: 'Single-responsibility modules reduce bugs and make code reviews faster.'
    },
    {
      question: `How do you handle validation and security when working with ${secondarySkill}?`,
      options: [
        'Rely only on frontend HTML required attributes',
        'Validate and sanitize inputs on the server before database writes',
        'Store plain-text credentials for easier debugging',
        'Return stack traces directly to end users'
      ],
      correctIndex: 1,
      sampleAnswer: `I always validate payloads on the server (using schema validation), enforce auth checks, and return clean error messages without exposing internals.`,
      explanation: 'Client validation improves UX, while server validation enforces real security.'
    },
    {
      question: `If an endpoint or page in a ${topic} app becomes slow under load, what is your first step?`,
      options: [
        'Add random setTimeout delays',
        'Measure bottlenecks (DB indexes, queries, or bundle size) before optimizing',
        'Rewrite the entire backend in another language immediately',
        'Disable database indexes'
      ],
      correctIndex: 1,
      sampleAnswer: `I profile first—checking slow queries, missing MongoDB indexes, or unnecessary re-renders—and apply targeted fixes with measurable before/after results.`,
      explanation: 'Measuring before optimizing prevents wasted effort and regressions.'
    },
    {
      question: `In a team environment, how do you communicate trade-offs around ${thirdSkill}?`,
      options: [
        'Make silent changes without informing anyone',
        'Share concise context, pros/cons, and a clear recommendation',
        'Wait until the sprint ends to mention blockers',
        'Avoid documenting decisions'
      ],
      correctIndex: 1,
      sampleAnswer: `I summarize the problem, two realistic options with trade-offs (speed vs. scalability), and recommend the simplest path that meets current goals.`,
      explanation: 'Clear, structured communication builds trust across engineering and product teams.'
    },
    {
      question: `What makes a strong project walkthrough during a ${topic} interview?`,
      options: [
        'Reading every line of code from top to bottom',
        'Explaining the problem, your architecture choices, a challenge you solved, and the impact',
        'Only showing the login screen',
        'Saying there were no challenges at all'
      ],
      correctIndex: 1,
      sampleAnswer: `I walk through the user problem first, explain why I chose my stack, highlight one real bug or bottleneck I fixed, and share the outcome.`,
      explanation: 'Interviewers look for problem-solving clarity and ownership, not memorized syntax.'
    }
  ]
}

router.get('/mine', async (req, res, next) => {
  try {
    const sessions = await InterviewPrep.find({ candidate: req.user._id, saved: true })
      .sort({ createdAt: -1 })
      .limit(20)
    return res.json({ success: true, sessions })
  } catch (error) {
    return next(error)
  }
})

router.post('/generate', async (req, res, next) => {
  try {
    const requestedTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 80) : ''
    const latestAnalysis = await ResumeAnalysis.findOne({ candidate: req.user._id }).sort({ createdAt: -1 })

    const skills = [
      ...(latestAnalysis?.skills?.technical || []),
      ...(latestAnalysis?.skills?.soft || [])
    ].slice(0, 8)

    const topic =
      requestedTopic ||
      latestAnalysis?.recommendedRoles?.[0] ||
      'Full-Stack Developer'

    let questions = null
    const apiKey = process.env.GROQ_API_KEY?.trim()

    if (apiKey) {
      try {
        const groq = new Groq({ apiKey })
        const prompt = `Create 5 interview practice multiple-choice questions for a "${topic}" candidate.
Candidate resume skills: ${skills.length ? skills.join(', ') : 'General software engineering, problem solving, communication'}.
Return ONLY valid JSON matching this exact structure:
{
  "questions": [
    {
      "question": "string",
      "options": ["option A", "option B", "option C", "option D"],
      "correctIndex": 0,
      "sampleAnswer": "2-3 sentence strong spoken interview answer",
      "explanation": "1 short sentence explaining why"
    }
  ]
}`
        const completion = await groq.chat.completions.create({
          model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
          temperature: 0.4,
          max_tokens: 1400,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: 'You are a supportive technical interview coach. Output strictly valid JSON.' },
            { role: 'user', content: prompt }
          ]
        })
        const raw = completion.choices?.[0]?.message?.content || '{}'
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed.questions) && parsed.questions.length >= 3) {
          questions = parsed.questions.slice(0, 5).map((q) => ({
            question: String(q.question || '').trim(),
            options: Array.isArray(q.options) && q.options.length === 4 ? q.options.map(String) : ['Option A', 'Option B', 'Option C', 'Option D'],
            correctIndex: Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0,
            sampleAnswer: String(q.sampleAnswer || 'Explain your approach clearly with a concrete example from your projects.').trim(),
            explanation: String(q.explanation || '').trim()
          }))
        }
      } catch (aiError) {
        console.warn('Interview prep AI fallback:', aiError.message)
      }
    }

    if (!questions) {
      questions = buildFallbackQuestions(topic, skills)
    }

    // Remove any previous unsaved temporary sessions for this user to keep storage clean
    await InterviewPrep.deleteMany({ candidate: req.user._id, saved: false })

    const session = await InterviewPrep.create({
      candidate: req.user._id,
      topic,
      skillsUsed: skills,
      questions,
      saved: false,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    })

    return res.status(201).json({ success: true, session })
  } catch (error) {
    return next(error)
  }
})

router.post('/:id/submit', async (req, res, next) => {
  try {
    const answers = Array.isArray(req.body?.answers) ? req.body.answers.map(Number) : []
    const session = await InterviewPrep.findOne({ _id: req.params.id, candidate: req.user._id })
    if (!session) return res.status(404).json({ success: false, message: 'Practice session not found' })

    let correct = 0
    session.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct += 1
    })

    session.userAnswers = answers
    session.score = session.questions.length ? Math.round((correct / session.questions.length) * 100) : 0
    await session.save()

    return res.json({ success: true, session, correct, total: session.questions.length })
  } catch (error) {
    return next(error)
  }
})

router.patch('/:id/save', async (req, res, next) => {
  try {
    const session = await InterviewPrep.findOneAndUpdate(
      { _id: req.params.id, candidate: req.user._id },
      { $set: { saved: true }, $unset: { expiresAt: 1 } },
      { new: true }
    )
    if (!session) return res.status(404).json({ success: false, message: 'Practice session not found' })
    return res.json({ success: true, session })
  } catch (error) {
    return next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await InterviewPrep.findOneAndDelete({ _id: req.params.id, candidate: req.user._id })
    if (!deleted) return res.status(404).json({ success: false, message: 'Practice session not found' })
    return res.json({ success: true, message: 'Session deleted to free storage' })
  } catch (error) {
    return next(error)
  }
})

export default router
