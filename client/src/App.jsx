
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'

import Login from './pages/public/Login'
import Register from './pages/public/Register'

import CandidateDashboard from './pages/candidate/CandidateDashboard'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import ManageJobs from './pages/recruiter/ManageJob'
import CreateJob from './pages/recruiter/CreateJob'
import EditJob from './pages/recruiter/EditJob'
import FindJobs from './pages/candidate/FindJobs'
import JobDetails from './pages/candidate/JobDetails'
import MyApplications from './pages/candidate/MyApplication'
import RecruiterApplications from './pages/recruiter/RecruiterApplications'

import ProtectedRoute from './components/common/ProtectedRoute'

function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="p-10 text-center">Loading HireMate...</div>
  }

  if (!user) return <Navigate to="/login" replace />

  if (user.role === 'recruiter') {
    return <Navigate to="/recruiter/dashboard" replace />
  }

  if (user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <Navigate to="/candidate/dashboard" replace />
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

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
        <Route
          path="/candidate/dashboard"
          element={<CandidateDashboard />}
        />
        <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
        <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
        <Route path="/candidate/jobs" element={<FindJobs />} />
  </Route>
        <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
        <Route path="/candidate/jobs/:id" element={<JobDetails />} />
        <Route path="/candidate/applications" element={<MyApplications />} />
  </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
        <Route
          path="/recruiter/dashboard"
          element={<RecruiterDashboard />}
        />
        <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
        <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
        <Route path="/recruiter/jobs" element={<ManageJobs />} />
        <Route path="/recruiter/jobs/new" element={<CreateJob />} />
        <Route path="/recruiter/jobs/:id/edit" element={<EditJob />} />
  </Route>
        <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
        <Route path="/recruiter/applications" element={<RecruiterApplications />} />
  </Route>
      </Route>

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
      </AuthProvider>
    </BrowserRouter>
  )
}
