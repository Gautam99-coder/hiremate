
import { useNavigate } from 'react-router-dom'

import {
  BriefcaseBusiness,
  Users,
  UserCheck,
  Clock,
  Plus,
  Sparkles
} from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'

const stats = [
  { label: 'Active Jobs', value: '0', icon: BriefcaseBusiness },
  { label: 'Total Applicants', value: '0', icon: Users },
  { label: 'Shortlisted', value: '0', icon: UserCheck },
  { label: 'Interviews', value: '0', icon: Clock }
]

export default function RecruiterDashboard() {
  const navigate = useNavigate()

  return (
    <DashboardLayout role="recruiter">
      <div className="flex flex-wrap justify-between gap-4 items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Recruiter Overview
          </h1>

          <p className="text-slate-500 mt-1">
            Manage your hiring pipeline and discover talent.
          </p>
        </div>

        <button
          onClick={() => navigate('/recruiter/jobs/new')}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition-colors"
        >
          <Plus size={18} />
          Post a Job
        </button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white border border-slate-200 rounded-2xl p-5"
          >
            <div className="flex justify-between">
              <span className="text-sm text-slate-500">{label}</span>
              <Icon size={20} className="text-blue-600" />
            </div>

            <h2 className="text-3xl font-bold mt-5 text-slate-900">
              {value}
            </h2>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-6 mt-8">
        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-bold text-lg text-slate-900">
            Recent Applications
          </h3>

          <div className="py-16 text-center">
            <Users size={38} className="mx-auto text-slate-300" />

            <p className="font-semibold text-slate-700 mt-4">
              No applicants yet
            </p>

            <p className="text-sm text-slate-400 mt-2">
              Applications to your job postings will appear here.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <Sparkles className="text-blue-600 mb-4" size={25} />

          <h3 className="font-bold text-lg text-slate-900">
            AI Recruitment Assistant
          </h3>

          <p className="text-sm text-slate-500 leading-6 mt-3">
            Analyze resumes, discover matching talent and streamline
            your recruitment workflow.
          </p>

          <div className="mt-6 bg-blue-50 p-4 rounded-xl text-sm text-blue-700">
            AI tools will be activated in a later development milestone.
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
