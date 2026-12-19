import { RefreshCw } from 'lucide-react'

export default function SessionUnavailable({ message, onRetry }) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#FDFCF8] p-6 text-[#232625]">
      <div className="grain-overlay" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-[#EFEDF4] blur-3xl animate-float" />
      <div className="pointer-events-none absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-[#FFB7B2]/30 blur-3xl animate-float-slow" />

      <section className="relative w-full max-w-md rounded-3xl border border-[#EAE6DD] bg-white/90 p-7 text-center shadow-[0_20px_60px_-30px_rgba(35,38,37,0.16)] backdrop-blur animate-fade-up">
        <span className="inline-block rounded-full bg-[#EFEDF4] px-3 py-1 text-xs font-medium text-[#5B5372]">
          Connection check
        </span>
        <h1 className="mt-4 text-xl font-semibold text-[#232625]">
          Your session is still being checked
        </h1>
        <p role="alert" className="mt-3 text-sm leading-6 text-[#646A67]">
          {message}
        </p>
        <button
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#232625] px-5 py-3 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D]"
        >
          <RefreshCw size={16} /> Try again
        </button>
      </section>
    </main>
  )
}
