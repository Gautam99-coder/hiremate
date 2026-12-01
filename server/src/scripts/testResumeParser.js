
import fs from 'node:fs'
import path from 'node:path'
import { extractResumeText } from '../utils/resumeParser.js'

const filePath = process.argv[2]

if (!filePath) {
  console.log('Usage: node src/scripts/testResumeParser.js "resume.pdf"')
  process.exit(1)
}

const extension = path.extname(filePath).toLowerCase()
const format = extension === '.pdf' ? 'pdf' : extension === '.docx' ? 'docx' : null

if (!format) {
  console.error('Only PDF and DOCX files are supported')
  process.exit(1)
}

const runTest = async () => {
  try {
    const buffer = fs.readFileSync(filePath)
    const text = await extractResumeText(buffer, format)

    console.log('\nResume text extracted successfully:\n')
    console.log(text)
  } catch (error) {
    console.error('Test failed:', error.message)
    process.exitCode = 1
  }
}

runTest()
