
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  FileText,
  Settings,
  LogOut,
  Sparkles,
  Brain,
  CalendarDays,
  Video
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

export default function Sidebar({ role }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const candidateLinks = [
    { label: 'Overview', path: '/candidate/dashboard', icon: LayoutDashboard },
    { label: 'Find Jobs', path: '/candidate/jobs', icon: BriefcaseBusiness },
    { label: 'Applications', path: '/candidate/applications', icon: FileText },
    { label: 'Resume Analysis', path: '/candidate/resume-analysis', icon: Sparkles },
    { label: 'My Profile', path: '/candidate/profile', icon: Users },
    {label: 'My Interviews',path: '/candidate/interviews',icon: CalendarDays}
  ]

  const recruiterLinks = [
    { label: 'Overview', path: '/recruiter/dashboard', icon: LayoutDashboard },
    { label: 'Manage Jobs', path: '/recruiter/jobs', icon: BriefcaseBusiness },
    { label: 'Candidates', path: '/recruiter/candidates', icon: Users },
    { label: 'Applications', path: '/recruiter/applications', icon: FileText },
    {label: 'AI Interview Studio',path: '/recruiter/interview-studio',icon: Brain},
    {label: 'Interview Schedule',path: '/recruiter/interviews',icon: Video}
  ]

  const links = role === 'recruiter'
    ? recruiterLinks
    : candidateLinks

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-screen p-5 flex flex-col shrink-0">
      <div className="flex items-center gap-2 text-blue-600 mb-10 px-2">
        <BriefcaseBusiness size={27} />
        <span className="text-xl font-bold">HireMate</span>
      </div>

      <p className="text-xs text-slate-400 uppercase font-semibold mb-3 px-3">
        Workspace
      </p>

      <nav className="space-y-1">
        {links.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-500 hover:bg-slate-50'
              }`
            }
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="bg-blue-50 p-4 rounded-xl mb-5">
          <Sparkles className="text-blue-600 mb-2" size={20} />
          <p className="text-sm font-semibold text-slate-800">
            AI-powered hiring
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Smarter recruitment starts here.
          </p>
        </div>

        <NavLink
          to={role === 'recruiter' ? '/recruiter/settings' : '/candidate/settings'}
          className="flex items-center gap-3 px-3 py-3 text-sm text-slate-500"
        >
          <Settings size={19} />
          Settings
        </NavLink>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-3 text-sm text-red-500 hover:bg-red-50 rounded-xl"
        >
          <LogOut size={19} />
          Sign out
        </button>

        <div className="border-t border-slate-100 mt-3 pt-4 px-2">
          <p className="text-sm font-semibold text-slate-800 truncate">
            {user?.name}
          </p>
          <p className="text-xs text-slate-400 capitalize">
            {role}
          </p>
        </div>
      </div>
    </aside>
  )
}
