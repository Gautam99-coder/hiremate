import { RefreshCw } from 'lucide-react'

export default function SessionUnavailable({ message, onRetry }) {
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">Your session is still being checked</h1>
      <p role="alert" className="mt-3 text-sm leading-6 text-slate-600">{message}</p>
      <button onClick={onRetry} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1e293b] px-4 py-3 text-sm font-semibold text-white"><RefreshCw size={16}/> Try again</button>
    </section>
  </main>
}
