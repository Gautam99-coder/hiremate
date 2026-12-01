
import { useEffect, useState } from 'react'
import api from '../../services/api'

const ScoreCircle = ({ score }) => {
  return (
    <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-8 border-indigo-500/30">
      <span className="text-4xl font-bold text-indigo-400">
        {score}
      </span>
      <span className="text-xs text-gray-400">out of 100</span>
    </div>
  )
}

const Section = ({ title, items = [], color = 'text-gray-200' }) => (
  <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
    <h3 className="mb-3 text-lg font-semibold text-white">{title}</h3>

    {items.length ? (
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className={`flex gap-2 text-sm ${color}`}>
            <span>•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-gray-500">No information available.</p>
    )}
  </section>
)

export default function ResumeAnalysis() {
  const [file, setFile] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await api.get('/resume-analysis/mine')
        setAnalysis(response.data.analysis)
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(
            err.response?.data?.message ||
            'Could not load your resume analysis.'
          )
        }
      } finally {
        setFetching(false)
      }
    }

    fetchAnalysis()
  }, [])

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0]

    setError('')
    setMessage('')
    setFile(null)

    if (!selectedFile) return

    const validType =
      selectedFile.type === 'application/pdf' ||
      selectedFile.type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

    if (!validType) {
      setError('Please select a PDF or DOCX file.')
      event.target.value = ''
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must be 5 MB or less.')
      event.target.value = ''
      return
    }

    setFile(selectedFile)
  }

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select your resume first.')
      return
    }

    setLoading(true)
    setError('')
    setMessage('Uploading your resume...')

    try {
      const formData = new FormData()
      formData.append('resume', file)

      const uploadResponse = await api.post(
        '/resumes/upload',
        formData
      )

      const resumeId = uploadResponse.data.resume.resumeId

      setMessage('Resume uploaded. AI is analyzing your resume...')

      const analysisResponse = await api.post(
        `/resume-analysis/${resumeId}/analyze`
      )

      setAnalysis(analysisResponse.data.analysis)
      setFile(null)
      setMessage('Your resume analysis is complete!')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong while analyzing your resume.'
      )
      setMessage('')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="p-8 text-gray-300">
        Loading your resume analysis...
      </div>
    )
  }

  return (
    <div className="min-h-screen space-y-8 bg-[#0b1020] p-5 text-white md:p-8">
      <header>
        <p className="text-sm font-medium text-indigo-400">
          HIREMATE / AI TOOLS
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          Resume Analysis
        </h1>
        <p className="mt-2 text-gray-400">
          Get AI-powered feedback to improve your resume and career profile.
        </p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <h2 className="text-xl font-semibold">
          Upload your resume
        </h2>
        <p className="mt-2 text-sm text-gray-400">
          Supported formats: PDF and DOCX. Maximum size: 5 MB.
        </p>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            disabled={loading}
            className="block w-full text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:font-medium file:text-white hover:file:bg-indigo-500"
          />

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Analyze Resume'}
          </button>
        </div>

        {file && (
          <p className="mt-3 text-sm text-gray-300">
            Selected: {file.name}
          </p>
        )}

        {message && (
          <p className="mt-4 text-sm text-green-400">{message}</p>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-400">{error}</p>
        )}
      </section>

      {!analysis ? (
        <div className="rounded-2xl border border-dashed border-white/20 p-10 text-center">
          <h2 className="text-xl font-semibold">
            Your analysis will appear here
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Upload your resume to receive your AI-powered report.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-6 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:grid-cols-[auto_1fr] md:items-center">
            <ScoreCircle score={analysis.overallScore} />

            <div>
              <p className="text-sm font-medium text-indigo-400">
                YOUR RESUME SCORE
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Resume overview
              </h2>
              <p className="mt-3 leading-7 text-gray-300">
                {analysis.summary}
              </p>
              {analysis.resume?.originalName && (
                <p className="mt-3 text-xs text-gray-500">
                  Analyzed file: {analysis.resume.originalName}
                </p>
              )}
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <Section
              title="Technical Skills"
              items={analysis.skills?.technical}
              color="text-indigo-300"
            />
            <Section
              title="Soft Skills"
              items={analysis.skills?.soft}
              color="text-cyan-300"
            />
            <Section
              title="Strengths"
              items={analysis.strengths}
              color="text-green-300"
            />
            <Section
              title="Areas to Improve"
              items={analysis.improvements}
              color="text-amber-300"
            />
            <Section
              title="Education"
              items={analysis.education}
            />
            <Section
              title="Recommended Roles"
              items={analysis.recommendedRoles}
              color="text-purple-300"
            />
          </div>

          <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="mb-3 text-lg font-semibold">
              Experience Summary
            </h3>
            <p className="whitespace-pre-line text-sm leading-7 text-gray-300">
              {analysis.experienceSummary || 'No experience summary available.'}
            </p>
          </section>

          <p className="text-xs text-gray-500">
            AI-generated feedback is an aid for improving your resume.
            Review suggestions carefully before making changes.
          </p>
        </div>
      )}
    </div>
  )
}
