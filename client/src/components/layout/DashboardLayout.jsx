
import { Home, Menu } from 'lucide-react'
import { useState } from 'react'
import Sidebar from './SideBar'
import { useAuth } from '../../context/useAuth'
import { Link } from 'react-router-dom'
import NotificationCenter from '../common/NotificationCenter'
import ThemeToggle from '../common/ThemeToggle'

export default function DashboardLayout({ role, children }) {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="relative min-h-screen bg-[#FDFCF8] flex overflow-x-hidden">
      <div className="grain-overlay" aria-hidden="true" />
      {sidebarOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-[#232625]/30 backdrop-blur-xs md:hidden" onClick={() => setSidebarOpen(false)} />}
      <Sidebar role={role} mobileOpen={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />

      <main className="flex-1 min-w-0">
        <header className="h-20 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button aria-label="Open navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 md:hidden"><Menu size={21}/></button>
            <div>
            <h2 className="font-semibold text-slate-800">
              Welcome, {user?.name?.split(' ')[0]}
            </h2>
            <p className="text-xs text-slate-400">
              Here's your HireMate workspace.
            </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" aria-label="Go to HireMate home"><Home size={16}/><span className="hidden sm:inline">Website home</span></Link>
            <NotificationCenter />
            <ThemeToggle />
            <Link to={`/${role}/profile`} aria-label="Open profile" className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-semibold text-blue-700 ring-offset-2 hover:ring-2 hover:ring-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
              {user?.avatar ? <img className="h-full w-full object-cover" src={user.avatar} alt=""/> : user?.name?.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        <section className="p-4 sm:p-8">
          {children}
        </section>
      </main>
    </div>
  )
}
