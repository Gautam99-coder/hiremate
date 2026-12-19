
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'

import Login from './pages/public/Login'
import Register from './pages/public/Register'
import ForgotPassword from './pages/public/ForgotPassword'
import ResetPassword from './pages/public/ResetPassword'
import VerifyEmail from './pages/public/VerifyEmail'
import { AboutPage, LandingPage, PricingPage, SolutionsPage } from './pages/public/Marketing'

import CandidateDashboard from './pages/candidate/CandidateDashboard'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import ManageJobs from './pages/recruiter/ManageJob'
import CreateJob from './pages/recruiter/CreateJob'
import EditJob from './pages/recruiter/EditJob'
import FindJobs from './pages/candidate/FindJobs'
import JobDetails from './pages/candidate/JobDetails'
import MyApplications from './pages/candidate/MyApplication'
import RecruiterApplications from './pages/recruiter/RecruiterApplications'
import ResumeAnalysis from './pages/candidate/ResumeAnalysis'
import InterviewPrep from './pages/candidate/InterviewPrep'
import InterviewStudio from './pages/recruiter/InterviewStudio'
import InterviewSchedule from './pages/recruiter/InterviewSchedule'
import MyInterviews from './pages/candidate/MyInterviews'
import AdminDashboard from './pages/admin/AdminDashboard'
import MyProfile from './pages/common/MyProfile'

import ProtectedRoute from './components/common/ProtectedRoute'
import GuestRoute from './components/common/GuestRoute'
import CalmChatbot from './components/common/CalmChatbot'

function HomeRedirect() {
  return <LandingPage />
}

function Unauthorized() {
  return (
    <div className="min-h-screen grid place-items-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Access denied</h1>
        <p className="text-slate-500 mt-2">
          You don't have permission to access this page.
        </p>
      </div>
    </div>
  )
}


function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/solutions" element={<SolutionsPage />} />
      <Route path="/about" element={<AboutPage />} />

      {/* Public routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Candidate routes */}
      <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
        <Route path="/candidate/profile" element={<MyProfile />} />
        <Route
          path="/candidate/dashboard"
          element={<CandidateDashboard />}
        />
        <Route path="/candidate/jobs" element={<FindJobs />} />
        <Route path="/candidate/jobs/:id" element={<JobDetails />} />
        <Route
          path="/candidate/applications"
          element={<MyApplications />}
        />
        <Route
          path="/candidate/resume-analysis"
          element={<ResumeAnalysis />}
        />
        <Route
          path="/candidate/interviews"
          element={<MyInterviews />}/>
        <Route
          path="/candidate/interview-prep"
          element={<InterviewPrep />} />
      </Route>

      {/* Recruiter routes */}
      <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
        <Route path="/recruiter/profile" element={<MyProfile />} />
        <Route
          path="/recruiter/dashboard"
          element={<RecruiterDashboard />}
        />
        <Route path="/recruiter/jobs" element={<ManageJobs />} />
        <Route path="/recruiter/jobs/new" element={<CreateJob />} />
        <Route
          path="/recruiter/jobs/:id/edit"
          element={<EditJob />}
        />
        <Route
          path="/recruiter/applications"
          element={<RecruiterApplications />}
        />
        <Route
        path="/recruiter/interview-studio"
        element={<InterviewStudio />}/>
        <Route
          path="/recruiter/interviews"
          element={<InterviewSchedule />}/>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/profile" element={<MyProfile />} />
      </Route>

      {/* Other routes */}
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <CalmChatbot />
      </AuthProvider>
    </BrowserRouter>
  )
}
