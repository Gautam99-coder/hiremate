
import { useEffect, useState } from 'react'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

const ScoreCircle = ({ score }) => {
  return (
    <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-8 border-slate-200">
      <span className="text-4xl font-bold text-[#1e293b]">
        {score}
      </span>
      <span className="text-xs text-slate-500">out of 100</span>
    </div>
  )
}

const Section = ({ title, items = [], color = 'text-slate-700' }) => (
  <section className="rounded-xl border border-slate-200 bg-white p-5">
    <h3 className="mb-3 text-lg font-semibold text-slate-900">{title}</h3>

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
      <p className="text-sm text-slate-500">No information available.</p>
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
  const [resumes, setResumes] = useState([])
  const [accessUrls, setAccessUrls] = useState({})

  const getResumeAccessUrl = async resumeId => {
    try {
      const { data } = await api.get(`/resumes/${resumeId}/access-url`)
      setAccessUrls(current => ({ ...current, [resumeId]: { url: data.url, expiresAt: data.expiresAt } }))
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to open this resume')
    }
  }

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
      try {
        const response = await api.get('/resumes/mine')
        setResumes(response.data.resumes || [])
      } catch {
        setResumes([])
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
      setResumes(current => [
        { resumeId, originalName: uploadResponse.data.resume.originalName, format: uploadResponse.data.resume.format, createdAt: uploadResponse.data.resume.uploadedAt },
        ...current.filter(resume => resume.resumeId !== resumeId)
      ])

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
      <DashboardLayout role="candidate"><div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">Loading your resume analysis...</div></DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="candidate">
    <div className="space-y-8 rounded-2xl bg-[#fdfcf8] p-1 text-slate-800 md:p-2">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-rose-700">
          HIREMATE / AI TOOLS
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          Resume Analysis
        </h1>
        <p className="mt-2 text-slate-600">
          Get AI-powered feedback to improve your resume and career profile.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">
          Upload your resume
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Supported formats: PDF and DOCX. Maximum size: 5 MB.
        </p>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
          <label htmlFor="resume-file" className="sr-only">Choose a resume file</label>
          <input
            id="resume-file"
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            disabled={loading}
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-[#1e293b] file:px-4 file:py-2 file:font-medium file:text-white hover:file:bg-slate-700"
          />

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="rounded-lg bg-[#1e293b] px-6 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Analyze Resume'}
          </button>
        </div>

        {file && (
          <p className="mt-3 text-sm text-slate-600">
            Selected: {file.name}
          </p>
        )}

        {message && (
          <p className="mt-4 text-sm text-emerald-700">{message}</p>
        )}

        {error && (
          <p className="mt-4 text-sm text-rose-700">{error}</p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Your uploaded resumes</h2>
        <p className="mt-2 text-sm text-slate-500">Private files are only accessible from your account and when you attach one to a job application.</p>
        {resumes.length ? <ul className="mt-4 divide-y divide-slate-100">{resumes.map(resume => <li key={resume.resumeId} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="font-medium text-slate-800">{resume.originalName}</p><p className="text-xs text-slate-500">{resume.format.toUpperCase()} · Uploaded {new Date(resume.createdAt).toLocaleDateString()}</p></div><div className="flex items-center gap-4">{accessUrls[resume.resumeId] && <a href={accessUrls[resume.resumeId].url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-rose-700">Open resume</a>}<button type="button" onClick={() => getResumeAccessUrl(resume.resumeId)} className="text-sm font-semibold text-rose-700">{accessUrls[resume.resumeId] ? 'Refresh secure link' : 'Get secure link'}</button><span className="text-xs text-slate-500">Links expire in five minutes.</span></div></li>)}</ul> : <p className="mt-4 text-sm text-slate-500">No resumes uploaded yet.</p>}
      </section>

      {!analysis ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">
            Your analysis will appear here
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Upload your resume to receive your AI-powered report.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[auto_1fr] md:items-center">
            <ScoreCircle score={analysis.overallScore} />

            <div>
              <p className="text-sm font-semibold tracking-wider text-rose-700">
                YOUR RESUME SCORE
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Resume overview
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                {analysis.summary}
              </p>
              {analysis.resume?.originalName && (
                <p className="mt-3 text-xs text-slate-500">
                  Analyzed file: {analysis.resume.originalName}
                </p>
              )}
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <Section
              title="Technical Skills"
              items={analysis.skills?.technical}
              color="text-slate-700"
            />
            <Section
              title="Soft Skills"
              items={analysis.skills?.soft}
              color="text-slate-700"
            />
            <Section
              title="Strengths"
              items={analysis.strengths}
              color="text-emerald-700"
            />
            <Section
              title="Areas to Improve"
              items={analysis.improvements}
              color="text-rose-700"
            />
            <Section
              title="Education"
              items={analysis.education}
            />
            <Section
              title="Recommended Roles"
              items={analysis.recommendedRoles}
              color="text-slate-700"
            />
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-3 text-lg font-semibold">
              Experience Summary
            </h3>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {analysis.experienceSummary || 'No experience summary available.'}
            </p>
          </section>

          <p className="text-xs text-slate-500">
            AI-generated feedback is an aid for improving your resume.
            Review suggestions carefully before making changes.
          </p>
        </div>
      )}
    </div>
    </DashboardLayout>
  )
}
