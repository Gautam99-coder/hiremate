export default function CalmLoader({ label = 'Preparing your workspace…', sublabel = 'take a calm breath' }) {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-[#FDFCF8] px-6 text-[#232625]">
      <div className="grain-overlay" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#FFB7B2]/35 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -right-24 bottom-16 h-80 w-80 rounded-full bg-[#E8EFE8]/80 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EFEDF4] blur-3xl" />

      <div className="relative flex flex-col items-center text-center animate-fade-up">
        <div className="relative grid h-20 w-20 place-items-center">
          <span className="absolute inset-0 rounded-full bg-[#FFB7B2]/45 animate-breathe" />
          <span className="absolute inset-2 rounded-full bg-[#E8EFE8] animate-breathe" style={{ animationDelay: '0.35s' }} />
          <span className="relative h-5 w-5 rounded-full bg-[#232625]" />
        </div>
        <p className="mt-6 text-base font-medium tracking-tight text-[#232625]">{label}</p>
        <p className="font-hand mt-1 text-2xl text-[#646A67]">{sublabel}</p>
      </div>
    </div>
  )
}
