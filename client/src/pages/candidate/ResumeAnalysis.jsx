import { useEffect, useState } from 'react'
import {
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Sparkles,
  UploadCloud,
  Wrench
} from 'lucide-react'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

const ScoreCircle = ({ score = 0 }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0))
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (safeScore / 100) * circumference

  return (
    <div className="relative mx-auto grid h-36 w-36 place-items-center">
      <svg className="-rotate-90 h-36 w-36" viewBox="0 0 128 128" aria-label={`Resume score ${safeScore} out of 100`}>
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#EAE6DD"
          strokeWidth="10"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={safeScore >= 75 ? '#4A6352' : '#E58C86'}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-semibold text-[#232625]">{safeScore}</span>
        <span className="text-[11px] font-medium text-[#646A67]">out of 100</span>
      </div>
    </div>
  )
}

const SkillChipCard = ({
  title,
  icon: Icon,
  items = [],
  chipClass = 'bg-[#E8EFE8] text-[#232625]',
  iconBg = 'bg-[#E8EFE8] text-[#4A6352]',
  emptyHint = 'No items detected yet.'
}) => (
  <section className="rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className={`grid h-10 w-10 place-items-center rounded-2xl ${iconBg}`}>
          <Icon size={18} />
        </span>
        <div>
          <h3 className="text-base font-semibold text-[#232625]">{title}</h3>
          <p className="text-xs text-[#646A67]">
            {items.length ? `${items.length} highlighted` : 'Not detected'}
          </p>
        </div>
      </div>
    </div>

    {items.length ? (
      <div className="mt-4 flex flex-wrap gap-2">
        {items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium ${chipClass}`}
          >
            {item}
          </span>
        ))}
      </div>
    ) : (
      <div className="mt-4 rounded-2xl border border-dashed border-[#EAE6DD] bg-[#FDFCF8] p-4 text-xs leading-relaxed text-[#646A67]">
        {emptyHint}
      </div>
    )}
  </section>
)

const InsightListCard = ({
  title,
  icon: Icon,
  items = [],
  iconBg = 'bg-[#E8EFE8] text-[#4A6352]',
  bulletClass = 'text-[#4A6352]',
  emptyHint = 'No information available yet.'
}) => (
  <section className="rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs">
    <div className="flex items-center gap-3">
      <span className={`grid h-10 w-10 place-items-center rounded-2xl ${iconBg}`}>
        <Icon size={18} />
      </span>
      <h3 className="text-base font-semibold text-[#232625]">{title}</h3>
    </div>

    {items.length ? (
      <ul className="mt-4 space-y-2.5">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-start gap-2.5 rounded-2xl bg-[#FDFCF8] px-3.5 py-2.5 text-sm leading-relaxed text-[#4A4F4C]"
          >
            <CheckCircle2 size={16} className={`mt-0.5 shrink-0 ${bulletClass}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-4 text-sm text-[#646A67]">{emptyHint}</p>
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

  const getResumeAccessUrl = async (resumeId) => {
    try {
      const { data } = await api.get(`/resumes/${resumeId}/access-url`)
      setAccessUrls((current) => ({
        ...current,
        [resumeId]: { url: data.url, expiresAt: data.expiresAt }
      }))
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
          setError(err.response?.data?.message || 'Could not load your resume analysis.')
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
      selectedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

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

      const uploadResponse = await api.post('/resumes/upload', formData)
      const resumeId = uploadResponse.data.resume.resumeId

      setResumes((current) => [
        {
          resumeId,
          originalName: uploadResponse.data.resume.originalName,
          format: uploadResponse.data.resume.format,
          createdAt: uploadResponse.data.resume.uploadedAt
        },
        ...current.filter((resume) => resume.resumeId !== resumeId)
      ])

      setMessage('Resume uploaded. AI is gently reviewing your resume...')
      const analysisResponse = await api.post(`/resume-analysis/${resumeId}/analyze`)

      setAnalysis(analysisResponse.data.analysis)
      setFile(null)
      setMessage('Your resume analysis is complete!')
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong while analyzing your resume.')
      setMessage('')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <DashboardLayout role="candidate">
        <div className="rounded-3xl border border-[#EAE6DD] bg-white p-8 text-[#646A67]">
          Loading your resume analysis…
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="candidate">
      <div className="space-y-7 text-[#232625]">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-hand text-2xl text-[#E58C86]">clarity for your next role</span>
            <h1 className="text-3xl font-semibold tracking-tight text-[#232625]">
              Resume Analysis
            </h1>
            <p className="mt-1 text-sm text-[#646A67]">
              Upload your resume for structured skill signals, strengths, and gentle suggestions.
            </p>
          </div>
          <span className="w-fit rounded-full bg-[#EFEDF4] px-3.5 py-1.5 text-xs font-medium text-[#5B5372]">
            AI Resume Studio
          </span>
        </header>

        <section className="rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#FFB7B2]/35 text-[#232625]">
              <UploadCloud size={19} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-[#232625]">Upload your resume</h2>
              <p className="text-xs text-[#646A67]">Supported formats: PDF and DOCX · Max 5 MB</p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label htmlFor="resume-file" className="sr-only">Choose a resume file</label>
            <input
              id="resume-file"
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              disabled={loading}
              className="block w-full text-sm text-[#646A67] file:mr-4 file:rounded-full file:border-0 file:bg-[#E8EFE8] file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-[#4A6352] hover:file:bg-[#dce7dc]"
            />

            <button
              onClick={handleAnalyze}
              disabled={!file || loading}
              className="shrink-0 rounded-full bg-[#232625] px-6 py-3 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Analyzing…' : 'Analyze Resume'}
            </button>
          </div>

          {file && (
            <p className="mt-3 text-xs font-medium text-[#4A6352]">
              Selected: {file.name}
            </p>
          )}
          {message && <p className="mt-3 text-sm font-medium text-[#4A6352]">{message}</p>}
          {error && <p className="mt-3 text-sm font-medium text-[#B84A44]">{error}</p>}
        </section>

        <section className="rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#EFEDF4] text-[#5B5372]">
              <FileText size={18} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-[#232625]">Your uploaded resumes</h2>
              <p className="text-xs text-[#646A67]">
                Private files are only accessible from your account or when attached to an application.
              </p>
            </div>
          </div>

          {resumes.length ? (
            <ul className="mt-4 divide-y divide-[#F0ECE3]">
              {resumes.map((resume) => (
                <li key={resume.resumeId} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-[#232625]">{resume.originalName}</p>
                    <p className="text-xs text-[#646A67]">
                      {resume.format.toUpperCase()} · Uploaded {new Date(resume.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {accessUrls[resume.resumeId] && (
                      <a
                        href={accessUrls[resume.resumeId].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-[#E8EFE8] px-3.5 py-1.5 text-xs font-medium text-[#4A6352]"
                      >
                        Open resume
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => getResumeAccessUrl(resume.resumeId)}
                      className="rounded-full border border-[#EAE6DD] bg-[#FDFCF8] px-3.5 py-1.5 text-xs font-medium text-[#232625] transition hover:bg-[#FFB7B2]/25"
                    >
                      {accessUrls[resume.resumeId] ? 'Refresh link' : 'Get secure link'}
                    </button>
                    <span className="text-[11px] text-[#646A67]">Expires in 5m</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[#646A67]">No resumes uploaded yet.</p>
          )}
        </section>

        {!analysis ? (
          <div className="rounded-3xl border border-dashed border-[#EAE6DD] bg-white p-10 text-center">
            <Sparkles className="mx-auto text-[#E58C86]" size={26} />
            <h2 className="mt-3 text-xl font-semibold text-[#232625]">
              Your analysis will appear here
            </h2>
            <p className="mt-2 text-sm text-[#646A67]">
              Upload your resume above to receive your AI-powered report.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="grid gap-6 rounded-3xl border border-[#EAE6DD] bg-[#EFEDF4]/55 p-6 shadow-xs md:grid-cols-[auto_1fr] md:items-center sm:p-8">
              <ScoreCircle score={analysis.overallScore} />

              <div>
                <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-medium text-[#5B5372]">
                  Overall Resume Signal
                </span>
                <h2 className="mt-3 text-2xl font-semibold text-[#232625]">
                  Resume overview
                </h2>
                <p className="mt-2 text-sm leading-7 text-[#4A4F4C]">
                  {analysis.summary}
                </p>
                {analysis.resume?.originalName && (
                  <p className="mt-3 text-xs text-[#646A67]">
                    Analyzed file: <span className="font-medium text-[#232625]">{analysis.resume.originalName}</span>
                  </p>
                )}
              </div>
            </section>

            <div className="grid gap-5 md:grid-cols-2">
              <SkillChipCard
                title="Technical Skills"
                icon={Wrench}
                items={analysis.skills?.technical}
                chipClass="bg-[#E8EFE8] text-[#2D4033]"
                iconBg="bg-[#E8EFE8] text-[#4A6352]"
                emptyHint="No technical skills were detected. Try listing your languages, frameworks, and tools in a dedicated Skills section."
              />

              <SkillChipCard
                title="Soft Skills"
                icon={HeartHandshake}
                items={analysis.skills?.soft}
                chipClass="bg-[#EFEDF4] text-[#463F59]"
                iconBg="bg-[#EFEDF4] text-[#5B5372]"
                emptyHint="Tip: Mentioning teamwork, mentoring, communication, or ownership in your project bullets helps AI detect your soft skills."
              />

              <InsightListCard
                title="Strengths"
                icon={Award}
                items={analysis.strengths}
                iconBg="bg-[#E8EFE8] text-[#4A6352]"
                bulletClass="text-[#4A6352]"
                emptyHint="Upload a detailed resume to highlight your top strengths."
              />

              <InsightListCard
                title="Areas to Improve"
                icon={Lightbulb}
                items={analysis.improvements}
                iconBg="bg-[#FFB7B2]/35 text-[#232625]"
                bulletClass="text-[#E58C86]"
                emptyHint="No major improvement flags found."
              />

              <InsightListCard
                title="Education"
                icon={GraduationCap}
                items={analysis.education}
                iconBg="bg-[#EFEDF4] text-[#5B5372]"
                bulletClass="text-[#5B5372]"
                emptyHint="Add your degree, institution, or certifications to include education details."
              />

              <SkillChipCard
                title="Recommended Roles"
                icon={BriefcaseBusiness}
                items={analysis.recommendedRoles}
                chipClass="bg-[#FFB7B2]/30 text-[#232625]"
                iconBg="bg-[#FFB7B2]/35 text-[#232625]"
                emptyHint="Recommended roles will appear once your skills and experience are analyzed."
              />
            </div>

            <section className="rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs">
              <h3 className="text-base font-semibold text-[#232625]">
                Experience Summary
              </h3>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#4A4F4C]">
                {analysis.experienceSummary || 'No experience summary available yet.'}
              </p>
            </section>

            <p className="text-xs text-[#646A67]">
              AI-generated feedback is an aid for improving your resume. Review suggestions carefully before making changes.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
