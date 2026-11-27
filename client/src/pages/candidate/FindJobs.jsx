
import { useEffect, useState } from 'react'
import { Search, MapPin, BriefcaseBusiness } from 'lucide-react'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { Link } from 'react-router-dom'

export default function FindJobs() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchJobs = async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/jobs', {
        params: { search, location, type }
      })

      setJobs(data.jobs)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchJobs()
  }

  return (
    <DashboardLayout role="candidate">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Find your next opportunity
        </h1>
        <p className="text-slate-500 mt-2">
          Explore opportunities from companies hiring on HireMate.
        </p>
      </div>

      <form onSubmit={handleSearch} className="bg-white border border-slate-200 rounded-2xl p-4 grid md:grid-cols-4 gap-3 mb-8">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Job title or skills"
          className="border border-slate-200 rounded-xl px-4 py-3 outline-none"
        />

        <input
          value={location}
          onChange={e => setLocation(e.target.value)}
          placeholder="Location"
          className="border border-slate-200 rounded-xl px-4 py-3 outline-none"
        />

        <select
          value={type}
          onChange={e => setType(e.target.value)}
          className="border border-slate-200 rounded-xl px-4 py-3 bg-white"
        >
          <option value="">All employment types</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Contract</option>
          <option>Internship</option>
        </select>

        <button className="bg-blue-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2">
          <Search size={18} /> Search Jobs
        </button>
      </form>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <h2 className="font-bold text-lg mb-5">
        Latest opportunities ({jobs.length})
      </h2>

      {loading ? (
        <p className="text-slate-500">Loading opportunities...</p>
      ) : jobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <BriefcaseBusiness size={38} className="mx-auto text-slate-300" />
          <h3 className="font-semibold mt-4">No matching jobs found</h3>
          <p className="text-sm text-slate-500 mt-2">
            Try another search or location.
          </p>
        </div>
      ) : (

<div className="grid lg:grid-cols-2 gap-5">
  {jobs.map((job) => (
    <article
      key={job._id}
      className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-300 transition"
    >
      <div className="flex items-start justify-between">
        <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
          <BriefcaseBusiness size={22} />
        </div>

        <span className="text-xs text-slate-400">
          {new Date(job.createdAt).toLocaleDateString()}
        </span>
      </div>

      <h3 className="text-lg font-bold mt-5">
        {job.title}
      </h3>

      <p className="text-slate-500 text-sm mt-1">
        {job.companyName}
      </p>

      <div className="flex flex-wrap gap-2 mt-4">
        {[job.employmentType, job.workplace, job.location].map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="text-xs bg-slate-100 text-slate-600 px-3 py-2 rounded-lg"
          >
            {item}
          </span>
        ))}
      </div>

      <p className="text-sm text-slate-500 mt-5 line-clamp-3">
        {job.description}
      </p>

      <div className="flex flex-wrap gap-2 mt-4">
        {(job.skills || []).slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="text-xs text-blue-700 bg-blue-50 px-2 py-1 rounded-md"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
        <span className="text-xs text-slate-400 flex gap-1 items-center">
          <MapPin size={14} />
          {job.location}
        </span>

        <Link
          to={`/candidate/jobs/${job._id}`}
          className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-colors text-sm font-semibold"
        >
          View Details & Apply
        </Link>
      </div>
    </article>
  ))}
</div>
      )}
    </DashboardLayout>
  )
}
