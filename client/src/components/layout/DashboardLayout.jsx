
import { Bell, Search } from 'lucide-react'
import Sidebar from './SideBar'
import { useAuth } from '../../context/AuthContext'

export default function DashboardLayout({ role, children }) {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar role={role} />

      <main className="flex-1 min-w-0">
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">
              Welcome, {user?.name?.split(' ')[0]}
            </h2>
            <p className="text-xs text-slate-400">
              Here's your HireMate workspace.
            </p>
          </div>

          <div className="flex items-center gap-5">
            <button className="text-slate-400">
              <Search size={20} />
            </button>
            <button className="text-slate-400">
              <Bell size={20} />
            </button>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="p-8">
          {children}
        </section>
      </main>
    </div>
  )
}
