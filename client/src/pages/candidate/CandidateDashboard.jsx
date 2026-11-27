
import {
  BriefcaseBusiness,
  FileText,
  Clock,
  Sparkles,
  ArrowUpRight
} from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'

const stats = [
  { label: 'Applied Jobs', value: '0', icon: BriefcaseBusiness },
  { label: 'Shortlisted', value: '0', icon: Sparkles },
  { label: 'Interviews', value: '0', icon: Clock },
  { label: 'Applications', value: '0', icon: FileText }
]

export default function CandidateDashboard() {
  return (
    <DashboardLayout role="candidate">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Candidate Overview
          </h1>
          <p className="text-slate-500 mt-1">
            Track your job search and career progress.
          </p>
        </div>

        <button className="bg-blue-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700">
          Explore Jobs
        </button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white border border-slate-200 rounded-2xl p-5">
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
            <FileText size={38} className="mx-auto text-slate-300" />
            <p className="font-semibold text-slate-700 mt-4">
              No applications yet
            </p>
            <p className="text-sm text-slate-400 mt-2">
              Your submitted job applications will appear here.
            </p>
          </div>
        </div>

        <div className="bg-blue-600 text-white rounded-2xl p-6">
          <Sparkles size={28} className="mb-5 text-blue-200" />
          <h3 className="text-xl font-bold">
            Improve your career profile
          </h3>
          <p className="text-blue-100 text-sm mt-3 leading-6">
            Build your profile, add your skills and prepare your resume
            to discover relevant opportunities.
          </p>

          <button className="mt-8 flex items-center gap-2 text-sm font-semibold" onClick={() => navigate('/candidate/jobs')}>
            Complete profile <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}
