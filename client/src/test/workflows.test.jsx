import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import Login from '../pages/public/Login'
import Register from '../pages/public/Register'
import CandidateDashboard from '../pages/candidate/CandidateDashboard'
import RecruiterDashboard from '../pages/recruiter/RecruiterDashboard'
import AdminDashboard from '../pages/admin/AdminDashboard'
import FindJobs from '../pages/candidate/FindJobs'
import JobDetails from '../pages/candidate/JobDetails'
import ResumeAnalysis from '../pages/candidate/ResumeAnalysis'
import InterviewSchedule from '../pages/recruiter/InterviewSchedule'
import MyProfile from '../pages/common/MyProfile'
import ProtectedRoute from '../components/common/ProtectedRoute'
import Sidebar from '../components/layout/SideBar'
import DashboardLayout from '../components/layout/DashboardLayout'
import NotificationCenter from '../components/common/NotificationCenter'
import ForgotPassword from '../pages/public/ForgotPassword'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

const candidateUser = { _id: 'candidate-id', name: 'A Candidate', role: 'candidate', skills: ['React'] }
const recruiterUser = { _id: 'recruiter-id', name: 'A Recruiter', role: 'recruiter' }
const adminUser = { _id: 'admin-id', name: 'An Admin', role: 'admin' }

const wrap = (element, { path = '/' } = {}) => render(
  <AuthProvider><MemoryRouter initialEntries={[path]}>{element}</MemoryRouter></AuthProvider>
)

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockRejectedValue({ response: { status: 404, data: { message: 'Not found' } } })
  api.post.mockRejectedValue({ response: { data: { message: 'Request failed' } } })
})

describe('public auth and route protection', () => {
  it('logs in and routes a candidate to the candidate workspace', async () => {
    const user = userEvent.setup()
    api.post.mockResolvedValueOnce({ data: { user: candidateUser } })
    render(<AuthProvider><MemoryRouter initialEntries={['/login']}><Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/candidate/dashboard" element={<p>Candidate workspace</p>} />
    </Routes></MemoryRouter></AuthProvider>)
    await user.type(screen.getByPlaceholderText('you@example.com'), 'candidate@example.test')
    await user.type(screen.getByPlaceholderText('Enter your password'), 'candidate-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Candidate workspace')).toBeInTheDocument()
  })

  it('registers an account using the selected role', async () => {
    const user = userEvent.setup()
    api.post.mockResolvedValueOnce({ data: { user: recruiterUser } })
    render(<AuthProvider><MemoryRouter initialEntries={['/register']}><Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/recruiter/dashboard" element={<p>Recruiter workspace</p>} />
    </Routes></MemoryRouter></AuthProvider>)
    await user.type(screen.getByPlaceholderText('Your name'), 'A Recruiter')
    await user.type(screen.getByPlaceholderText('you@example.com'), 'recruiter@example.test')
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'recruiter-password')
    await user.selectOptions(screen.getByRole('combobox'), 'recruiter')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Recruiter workspace')).toBeInTheDocument()
  })

  it('sends a signed-out visitor to login when a protected page is opened', async () => {
    api.get.mockRejectedValue({ response: { status: 401 } })
    render(<AuthProvider><MemoryRouter initialEntries={['/candidate/dashboard']}><Routes>
      <Route element={<ProtectedRoute allowedRoles={['candidate']} />}><Route path="/candidate/dashboard" element={<p>Private dashboard</p>} /></Route>
      <Route path="/login" element={<p>Login screen</p>} />
    </Routes></MemoryRouter></AuthProvider>)
    expect(await screen.findByText('Login screen')).toBeInTheDocument()
  })

  it('blocks a signed-in user whose role is not allowed', async () => {
    api.get.mockResolvedValue({ data: { user: recruiterUser } })
    render(<AuthProvider><MemoryRouter initialEntries={['/candidate/dashboard']}><Routes>
      <Route element={<ProtectedRoute allowedRoles={['candidate']} />}><Route path="/candidate/dashboard" element={<p>Candidate only content</p>} /></Route>
      <Route path="/unauthorized" element={<p>Unauthorized screen</p>} />
    </Routes></MemoryRouter></AuthProvider>)
    expect(await screen.findByText('Unauthorized screen')).toBeInTheDocument()
  })

  it('shows administration navigation for an administrator', async () => {
    api.get.mockRejectedValue({ response: { status: 401 } })
    wrap(<Sidebar role="admin" />)
    expect(await screen.findByRole('link', { name: /administration/i })).toHaveAttribute('href', '/admin/dashboard')
    expect(screen.queryByRole('link', { name: 'Find Jobs' })).not.toBeInTheDocument()
  })

  it('saves editable profile fields through the authenticated profile endpoint', async () => {
    const user = userEvent.setup()
    api.get.mockResolvedValue({ data: { user: candidateUser } })
    api.patch.mockResolvedValue({ data: { user: { ...candidateUser, headline: 'Frontend engineer', skills: ['React', 'TypeScript'] } } })
    render(<AuthProvider><MemoryRouter initialEntries={['/candidate/profile']}><Routes>
      <Route element={<ProtectedRoute allowedRoles={['candidate']} />}><Route path="/candidate/profile" element={<MyProfile />} /></Route>
    </Routes></MemoryRouter></AuthProvider>)
    await user.clear(await screen.findByLabelText('Professional headline'))
    await user.type(screen.getByLabelText('Professional headline'), 'Frontend engineer')
    await user.clear(screen.getByLabelText('Skills'))
    await user.type(screen.getByLabelText('Skills'), 'React, TypeScript')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(await screen.findByRole('status')).toHaveTextContent('profile has been updated')
    expect(api.patch).toHaveBeenCalledWith('/auth/me', expect.objectContaining({ skills: ['React', 'TypeScript'] }))
  })

  it('requests password recovery and confirms the non-enumerating response', async () => {
    const user = userEvent.setup()
    api.post.mockResolvedValueOnce({ data: { success: true } })
    wrap(<ForgotPassword />)
    await user.type(await screen.findByLabelText('Email address'), 'candidate@example.test')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByRole('status')).toHaveTextContent('If an account matches that email')
    expect(api.post).toHaveBeenCalledWith('/auth/forgot-password', { email: 'candidate@example.test' })
  })

  it('opens the signed-in user profile from the header avatar', async () => {
    api.get.mockImplementation(path => path === '/auth/me'
      ? Promise.resolve({ data: { user: candidateUser } })
      : Promise.resolve({ data: { notifications: [], unreadCount: 0 } }))
    wrap(<DashboardLayout role="candidate"><p>Workspace</p></DashboardLayout>)
    expect(await screen.findByRole('link', { name: 'Open profile' })).toHaveAttribute('href', '/candidate/profile')
  })

  it('shows unread notifications and supports mark all read and delete', async () => {
    const user = userEvent.setup()
    api.get.mockResolvedValueOnce({ data: { unreadCount: 2, notifications: [
      { _id: 'notice-1', title: 'Interview scheduled', message: 'Your interview is tomorrow.', createdAt: new Date().toISOString(), readAt: null, link: '/candidate/interviews' },
      { _id: 'notice-2', title: 'Application update', message: 'Your application is shortlisted.', createdAt: new Date().toISOString(), readAt: null, link: '/candidate/applications' }
    ] } })
    api.patch.mockResolvedValue({ data: { success: true } })
    api.delete.mockResolvedValue({ data: { success: true } })
    render(<MemoryRouter><NotificationCenter /></MemoryRouter>)
    const bell = await screen.findByRole('button', { name: 'Notifications, 2 unread' })
    await user.click(bell)
    expect(await screen.findByText('Interview scheduled')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mark all read' }))
    expect(api.patch).toHaveBeenCalledWith('/notifications/read-all')
    await user.click(screen.getByRole('button', { name: 'Delete Interview scheduled' }))
    expect(api.delete).toHaveBeenCalledWith('/notifications/notice-1')
  })
})

describe('candidate, recruiter, and admin workspace pages', () => {
  it('shows live candidate application and interview counts', async () => {
    api.get.mockImplementation(path => {
      if (path === '/auth/me') return Promise.resolve({ data: { user: candidateUser } })
      if (path === '/applications/mine') return Promise.resolve({ data: { applications: [{ _id: 'app-1', status: 'shortlisted', createdAt: new Date().toISOString(), job: { title: 'Developer', companyName: 'HireMate' } }] } })
      if (path === '/interview-schedules/mine') return Promise.resolve({ data: { interviews: [] } })
      return Promise.reject(new Error(`Unexpected request: ${path}`))
    })
    wrap(<CandidateDashboard />)
    expect(await screen.findByText('Developer')).toBeInTheDocument()
    expect(screen.getByText('Shortlisted')).toBeInTheDocument()
  })

  it('shows recruiter activity counts from recruiter-owned endpoints', async () => {
    api.get.mockImplementation(path => {
      if (path === '/auth/me') return Promise.resolve({ data: { user: recruiterUser } })
      if (path === '/jobs/mine') return Promise.resolve({ data: { jobs: [{ _id: 'job-1', status: 'published' }] } })
      if (path === '/applications/recruiter') return Promise.resolve({ data: { applications: [{ _id: 'app-1', status: 'shortlisted', createdAt: new Date().toISOString(), candidate: { name: 'Candidate' }, job: { title: 'Engineer' } }] } })
      if (path === '/interview-schedules/recruiter') return Promise.resolve({ data: { interviews: [] } })
      return Promise.reject(new Error(`Unexpected request: ${path}`))
    })
    wrap(<RecruiterDashboard />)
    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(5))
    expect(await screen.findByText(/Engineer/)).toBeInTheDocument()
    expect(screen.getByText('Candidate')).toBeInTheDocument()
  })

  it('loads the admin dashboard overview from the API', async () => {
    api.get.mockImplementation(path => {
      if (path === '/auth/me') return Promise.resolve({ data: { user: adminUser } })
      if (path === '/admin/overview') return Promise.resolve({ data: { overview: { users: 3, candidates: 1, recruiters: 1, jobs: 1, activeJobs: 1, applications: 0, interviews: 0, funnel: [], trends: { users: [] }, recruiterActivity: [] } } })
      return Promise.reject(new Error(`Unexpected request: ${path}`))
    })
    wrap(<AdminDashboard />)
    expect(await screen.findByText('HireMate overview')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('searches and displays job listings', async () => {
    const user = userEvent.setup()
    api.get.mockImplementation(path => {
      if (path === '/auth/me') return Promise.resolve({ data: { user: candidateUser } })
      if (path === '/jobs') return Promise.resolve({ data: { jobs: [{ _id: 'job-1', title: 'React Engineer', companyName: 'Example Co', location: 'Remote', employmentType: 'Full-time', workplace: 'Remote', createdAt: new Date().toISOString(), description: 'Build React applications.', skills: ['React'] }] } })
      return Promise.reject(new Error(`Unexpected request: ${path}`))
    })
    wrap(<FindJobs />)
    expect(await screen.findByText('React Engineer')).toBeInTheDocument()
    await user.type(screen.getByPlaceholderText('Job title or skills'), 'React')
    await user.click(screen.getByRole('button', { name: /Search Jobs/i }))
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/jobs', expect.objectContaining({ params: expect.objectContaining({ search: 'React' }) })))
  })

  it('submits a job application from the job details page', async () => {
    const user = userEvent.setup()
    api.get.mockImplementation(path => {
      if (path === '/auth/me') return Promise.resolve({ data: { user: candidateUser } })
      if (path === '/jobs/job-1') return Promise.resolve({ data: { job: { _id: 'job-1', title: 'Engineer', companyName: 'Example Co', location: 'Remote', employmentType: 'Full-time', workplace: 'Remote', description: 'Build software for customers.', requirements: [], skills: [], createdBy: { name: 'Hiring Team' } } } })
      if (path === '/resumes/mine') return Promise.resolve({ data: { resumes: [{ resumeId: 'resume-1', originalName: 'candidate.pdf', createdAt: new Date().toISOString() }] } })
      if (path === '/job-matches/job-1') return Promise.reject({ response: { status: 404 } })
      return Promise.reject(new Error(`Unexpected request: ${path}`))
    })
    api.post.mockResolvedValueOnce({ data: { success: true } })
    wrap(<Routes><Route path="/candidate/jobs/:id" element={<JobDetails />} /></Routes>, { path: '/candidate/jobs/job-1' })
    await screen.findByText('Engineer')
    await user.selectOptions(await screen.findByLabelText('Attach an uploaded resume (optional)'), 'resume-1')
    await user.type(screen.getByPlaceholderText('Tell the recruiter why you\'re suitable for this role...'), 'I am interested in the role.')
    await user.click(screen.getByRole('button', { name: /submit application/i }))
    expect(await screen.findByText(/application submitted successfully/i)).toBeInTheDocument()
    expect(api.post).toHaveBeenCalledWith('/applications', expect.objectContaining({ jobId: 'job-1', resumeId: 'resume-1' }))
  })

  it('shows the resume analysis empty state when none exists', async () => {
    api.get.mockImplementation(path => path === '/auth/me' ? Promise.resolve({ data: { user: candidateUser } }) : Promise.reject({ response: { status: 404 } }))
    wrap(<ResumeAnalysis />)
    expect(await screen.findByRole('heading', { name: 'Upload your resume' })).toBeInTheDocument()
  })

  it('shows the interview scheduling empty state when no applicants are shortlisted', async () => {
    api.get.mockImplementation(path => {
      if (path === '/auth/me') return Promise.resolve({ data: { user: recruiterUser } })
      if (path === '/applications/recruiter') return Promise.resolve({ data: { applications: [] } })
      if (path === '/interview-schedules/recruiter') return Promise.resolve({ data: { interviews: [] } })
      return Promise.reject(new Error(`Unexpected request: ${path}`))
    })
    wrap(<InterviewSchedule />)
    expect(await screen.findByText(/no interviews scheduled/i)).toBeInTheDocument()
  })
})
