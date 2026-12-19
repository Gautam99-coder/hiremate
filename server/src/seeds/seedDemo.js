import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import connectDB from '../config/db.js'
import User from '../models/user.js'
import Job from '../models/job.js'

dotenv.config()

const DEMO_RECRUITER_EMAIL = 'demo.recruiter@hiremate.app'

const demoJobs = [
  {
    title: '[Demo] Full-Stack Developer (MERN)',
    companyName: 'CalmWave Studio (Demo)',
    location: 'Bengaluru / Remote',
    employmentType: 'Full-time',
    workplace: 'Remote',
    description:
      'Demo role: Build calm, accessible web experiences with React, Node.js, Express, and MongoDB. Work closely with design and product in a low-meeting environment.',
    requirements: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'REST APIs'],
    experienceMin: 1,
    experienceMax: 3,
    salaryMin: 700000,
    salaryMax: 1200000,
    status: 'open'
  },
  {
    title: '[Demo] Frontend React Engineer',
    companyName: 'Northstar Labs (Demo)',
    location: 'Mumbai, India',
    employmentType: 'Full-time',
    workplace: 'Hybrid',
    description:
      'Demo role: Craft responsive, delightful interfaces using React, TypeScript, and modern CSS. Focus on performance, accessibility, and clean component architecture.',
    requirements: ['React', 'JavaScript', 'Tailwind CSS', 'Vite', 'Accessibility'],
    experienceMin: 1,
    experienceMax: 4,
    salaryMin: 600000,
    salaryMax: 1100000,
    status: 'open'
  },
  {
    title: '[Demo] Product Designer (UI / UX)',
    companyName: 'Sage & Co. (Demo)',
    location: 'Remote',
    employmentType: 'Full-time',
    workplace: 'Remote',
    description:
      'Demo role: Design soft, human-centered product flows, design systems, and interactive prototypes for early-stage wellness and productivity tools.',
    requirements: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
    experienceMin: 1,
    experienceMax: 3,
    salaryMin: 650000,
    salaryMax: 1050000,
    status: 'open'
  },
  {
    title: '[Demo] Backend Node.js & API Engineer',
    companyName: 'ClearSignal Tech (Demo)',
    location: 'Pune, India',
    employmentType: 'Full-time',
    workplace: 'Hybrid',
    description:
      'Demo role: Design reliable REST APIs, authentication flows, and MongoDB data models with clean validation and automated tests.',
    requirements: ['Node.js', 'Express.js', 'MongoDB', 'JWT Authentication', 'Vitest'],
    experienceMin: 2,
    experienceMax: 5,
    salaryMin: 800000,
    salaryMax: 1400000,
    status: 'open'
  },
  {
    title: '[Demo] Software Engineering Intern',
    companyName: 'HireMate Sandbox (Demo)',
    location: 'Remote',
    employmentType: 'Internship',
    workplace: 'Remote',
    description:
      'Demo internship: Learn full-stack product engineering by shipping real UI improvements, API endpoints, and automated tests alongside senior mentors.',
    requirements: ['JavaScript', 'HTML5', 'CSS3', 'Git', 'React'],
    experienceMin: 0,
    experienceMax: 1,
    salaryMin: 180000,
    salaryMax: 300000,
    status: 'open'
  }
]

const run = async () => {
  await connectDB()

  let recruiter = await User.findOne({ email: DEMO_RECRUITER_EMAIL })
  if (!recruiter) {
    const password = await bcrypt.hash('DemoRecruiter123!', 12)
    recruiter = await User.create({
      name: 'HireMate Demo Recruiter',
      email: DEMO_RECRUITER_EMAIL,
      password,
      role: 'recruiter',
      emailVerified: true,
      isActive: true
    })
  }

  let createdCount = 0
  for (const job of demoJobs) {
    const exists = await Job.findOne({ title: job.title, createdBy: recruiter._id })
    if (!exists) {
      await Job.create({ ...job, createdBy: recruiter._id })
      createdCount += 1
    }
  }

  console.log(`✅ Demo seed complete: ${createdCount} new demo jobs added.`)
  process.exit(0)
}

run().catch((err) => {
  console.error('Demo seed failed:', err.message)
  process.exit(1)
})
