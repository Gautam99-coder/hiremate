import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  ChevronDown,
  Compass,
  Menu,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  WandSparkles,
  X
} from 'lucide-react'

const plans = [
  {
    name: 'Launch',
    price: 'Free',
    cadence: 'to get started',
    description: 'A calm, uncluttered home for your very first hires.',
    features: ['Up to 3 active job posts', 'Applicant tracking', 'Candidate profiles', 'Interview scheduling'],
    cta: 'Start for free',
    accent: 'bg-[#E8EFE8]',
    highlighted: false
  },
  {
    name: 'Growth',
    price: '₹2,499',
    cadence: 'per month · planned launch price',
    description: 'More signal and less busywork for growing teams.',
    features: ['Everything in Launch', 'AI candidate matching', 'Resume insights', 'Interview Studio', 'Priority job visibility'],
    cta: 'Choose Growth',
    accent: 'bg-[#FFB7B2]/35',
    highlighted: true
  },
  {
    name: 'Scale',
    price: 'Custom',
    cadence: 'for larger hiring teams',
    description: 'A tailored workspace for multi-role hiring.',
    features: ['Everything in Growth', 'Multiple recruiter seats', 'Custom hiring workflows', 'Onboarding and support'],
    cta: 'Request early access',
    accent: 'bg-[#EFEDF4]',
    highlighted: false
  }
]

const platformItems = [
  {
    title: 'AI Resume Insights',
    desc: 'Distill long resumes into clear, readable skill signals.',
    to: '/solutions#resume',
    badge: 'Signal',
    tone: 'bg-[#FFB7B2]/30 text-[#232625]',
    icon: WandSparkles
  },
  {
    title: 'Smart Candidate Matching',
    desc: 'Surface strong fits without keyword guesswork.',
    to: '/solutions#matching',
    badge: 'Match',
    tone: 'bg-[#E8EFE8] text-[#4A6352]',
    icon: Target
  },
  {
    title: 'Interview Studio',
    desc: 'Structured kits, calm scheduling, and live notes.',
    to: '/solutions#interviews',
    badge: 'Flow',
    tone: 'bg-[#EFEDF4] text-[#5B5372]',
    icon: CalendarClock
  },
  {
    title: 'Collaborative Pipeline',
    desc: 'Keep recruiters and hiring managers gently aligned.',
    to: '/solutions#pipeline',
    badge: 'Team',
    tone: 'bg-[#FFF3E6] text-[#6B4F35]',
    icon: Users
  }
]

const solutionItems = [
  {
    title: 'For Recruiting Teams',
    desc: 'Publish roles, review applicants, and schedule interviews calmly.',
    to: '/register?role=recruiter',
    pill: 'Hiring',
    tone: 'bg-[#E8EFE8] text-[#4A6352]',
    icon: BriefcaseBusiness
  },
  {
    title: 'For Job Seekers',
    desc: 'Discover roles, check resume fit, and prep for interviews.',
    to: '/register?role=candidate',
    pill: 'Careers',
    tone: 'bg-[#FFB7B2]/35 text-[#232625]',
    icon: Compass
  },
  {
    title: 'Explore All Workflows',
    desc: 'Compare recruiter and candidate tools side by side.',
    to: '/solutions',
    pill: 'Overview',
    tone: 'bg-[#EFEDF4] text-[#5B5372]',
    icon: Sparkles
  }
]

const walkthroughChapters = [
  {
    id: 'signal',
    label: '01 · Resume Signal',
    note: 'no more skimming 40-page PDFs at midnight',
    title: 'Turn dense resumes into calm, structured clarity',
    summary: 'HireMate reads PDF and DOCX resumes and highlights verified skills, role alignment, and thoughtful discussion prompts in seconds.',
    chip: 'AI Resume Parser',
    bg: 'bg-[#E8EFE8]/70'
  },
  {
    id: 'match',
    label: '02 · Gentle Matching',
    note: 'quality over noisy keyword stuffing',
    title: 'Ranked shortlists that explain the "why"',
    summary: 'Every candidate match includes transparent reasoning so hiring teams stay in control and candidates are evaluated fairly.',
    chip: 'Match Engine',
    bg: 'bg-[#EFEDF4]'
  },
  {
    id: 'studio',
    label: '03 · Interview Studio',
    note: 'relaxed, prepared conversations',
    title: 'Schedule, prep, and run interviews in one place',
    summary: 'Automated reminders, role-tailored interview questions, and shared scorecards keep every conversation human and unhurried.',
    chip: 'Interview Kit',
    bg: 'bg-[#FFB7B2]/25'
  }
]

function useRevealOnScroll() {
  useEffect(() => {
    const nodes = document.querySelectorAll('.reveal')
    if (!nodes.length) return
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])
}

function Header() {
  const { user } = useAuth()
  const [openMenu, setOpenMenu] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileSection, setMobileSection] = useState('platform')
  const navRef = useRef(null)

  const workspacePath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'recruiter'
        ? '/recruiter/dashboard'
        : '/candidate/dashboard'

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name))
  }

  return (
    <header ref={navRef} className="sticky top-0 z-40 border-b border-[#EAE6DD] bg-[#FDFCF8]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => { setOpenMenu(null); setMobileOpen(false) }}
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#232625]"
        >
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-[#FFB7B2] text-[#232625] shadow-sm">
            <BriefcaseBusiness size={18} />
          </span>
          <span>HireMate</span>
          <span className="rounded-full bg-[#E8EFE8] px-2 py-0.5 text-[11px] font-medium text-[#4A6352]">
            calm AI
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('platform')}
              aria-expanded={openMenu === 'platform'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                openMenu === 'platform'
                  ? 'bg-[#EFEDF4] text-[#232625]'
                  : 'text-[#4A4F4C] hover:bg-[#EFEDF4]/60 hover:text-[#232625]'
              }`}
            >
              Platform
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${openMenu === 'platform' ? 'rotate-180' : ''}`}
              />
            </button>

            {openMenu === 'platform' && (
              <div className="absolute left-0 top-full z-50 mt-3 w-[26rem] rounded-3xl border border-[#EAE6DD] bg-white p-3 shadow-[0_24px_60px_-20px_rgba(35,38,37,0.22)] animate-fade-up">
                <div className="mb-2 flex items-center justify-between px-3 pt-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#646A67]">
                    Core Platform
                  </span>
                  <span className="font-hand text-lg text-[#E58C86]">built for focus</span>
                </div>
                <div className="grid gap-1.5">
                  {platformItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.title}
                        to={item.to}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-start gap-3 rounded-2xl p-3 transition hover:bg-[#FDFCF8]"
                      >
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${item.tone}`}>
                          <Icon size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[#232625]">{item.title}</p>
                            <span className="rounded-full bg-[#F5F2EB] px-2 py-0.5 text-[10px] font-medium text-[#646A67]">
                              {item.badge}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#646A67]">{item.desc}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('solutions')}
              aria-expanded={openMenu === 'solutions'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                openMenu === 'solutions'
                  ? 'bg-[#E8EFE8] text-[#232625]'
                  : 'text-[#4A4F4C] hover:bg-[#E8EFE8]/70 hover:text-[#232625]'
              }`}
            >
              Solutions
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${openMenu === 'solutions' ? 'rotate-180' : ''}`}
              />
            </button>

            {openMenu === 'solutions' && (
              <div className="absolute left-0 top-full z-50 mt-3 w-[24rem] rounded-3xl border border-[#EAE6DD] bg-white p-3 shadow-[0_24px_60px_-20px_rgba(35,38,37,0.22)] animate-fade-up">
                <div className="mb-2 flex items-center justify-between px-3 pt-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#646A67]">
                    Choose your path
                  </span>
                  <span className="font-hand text-lg text-[#4A6352]">two calm spaces</span>
                </div>
                <div className="grid gap-1.5">
                  {solutionItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.title}
                        to={item.to}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-start gap-3 rounded-2xl p-3 transition hover:bg-[#FDFCF8]"
                      >
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${item.tone}`}>
                          <Icon size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[#232625]">{item.title}</p>
                            <span className="rounded-full bg-[#F5F2EB] px-2 py-0.5 text-[10px] font-medium text-[#646A67]">
                              {item.pill}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#646A67]">{item.desc}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/about"
            onClick={() => setOpenMenu(null)}
            className="text-sm font-medium text-[#4A4F4C] transition hover:text-[#232625]"
          >
            Our approach
          </Link>
          <Link
            to="/pricing"
            onClick={() => setOpenMenu(null)}
            className="text-sm font-medium text-[#4A4F4C] transition hover:text-[#232625]"
          >
            Pricing
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <Link
              to={workspacePath}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#232625] px-4 py-2 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D]"
            >
              Open workspace <ArrowRight size={15} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-[#4A4F4C] transition hover:bg-[#EFEDF4]/60 hover:text-[#232625]"
              >
                Sign in
              </Link>
              <Link
                to="/register?role=recruiter"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#232625] px-4 py-2 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D]"
              >
                Get started <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="grid h-10 w-10 place-items-center rounded-full border border-[#EAE6DD] bg-white text-[#232625] md:hidden"
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#EAE6DD] bg-[#FDFCF8] px-4 pb-6 pt-3 md:hidden animate-fade-up">
          <div className="space-y-2">
            <div className="rounded-2xl border border-[#EAE6DD] bg-white p-2">
              <button
                type="button"
                onClick={() => setMobileSection(mobileSection === 'platform' ? '' : 'platform')}
                className="flex w-full items-center justify-between px-3 py-2.5 text-sm font-semibold text-[#232625]"
              >
                <span>Platform</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${mobileSection === 'platform' ? 'rotate-180' : ''}`}
                />
              </button>
              {mobileSection === 'platform' && (
                <div className="mt-1 grid gap-1 border-t border-[#F2EFE8] pt-2">
                  {platformItems.map((item) => (
                    <Link
                      key={item.title}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm text-[#4A4F4C] hover:bg-[#FDFCF8]"
                    >
                      <span className="font-medium text-[#232625]">{item.title}</span>
                      <span className="block text-xs text-[#646A67]">{item.desc}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#EAE6DD] bg-white p-2">
              <button
                type="button"
                onClick={() => setMobileSection(mobileSection === 'solutions' ? '' : 'solutions')}
                className="flex w-full items-center justify-between px-3 py-2.5 text-sm font-semibold text-[#232625]"
              >
                <span>Solutions</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${mobileSection === 'solutions' ? 'rotate-180' : ''}`}
                />
              </button>
              {mobileSection === 'solutions' && (
                <div className="mt-1 grid gap-1 border-t border-[#F2EFE8] pt-2">
                  {solutionItems.map((item) => (
                    <Link
                      key={item.title}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm text-[#4A4F4C] hover:bg-[#FDFCF8]"
                    >
                      <span className="font-medium text-[#232625]">{item.title}</span>
                      <span className="block text-xs text-[#646A67]">{item.desc}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl border border-[#EAE6DD] bg-white px-4 py-3 text-center text-sm font-medium text-[#232625]"
              >
                Our approach
              </Link>
              <Link
                to="/pricing"
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl border border-[#EAE6DD] bg-white px-4 py-3 text-center text-sm font-medium text-[#232625]"
              >
                Pricing
              </Link>
            </div>

            <div className="grid gap-2 pt-2">
              {user ? (
                <Link
                  to={workspacePath}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#232625] px-4 py-3 text-center text-sm font-medium text-[#FDFCF8]"
                >
                  Open workspace
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-[#EAE6DD] bg-white px-4 py-3 text-center text-sm font-medium text-[#232625]"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register?role=recruiter"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-[#232625] px-4 py-3 text-center text-sm font-medium text-[#FDFCF8]"
                  >
                    Get started free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="border-t border-[#EAE6DD] bg-white/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 md:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2 font-semibold text-[#232625]">
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-[#FFB7B2] text-[#232625]">
              <BriefcaseBusiness size={14} />
            </span>
            HireMate AI
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-[#646A67]">
            A calmer, more thoughtful way to find the people who move your work forward.
          </p>
          <p className="font-hand mt-2 text-xl text-[#E58C86]">breathe easy, hire well</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#232625]">Platform</h3>
          <div className="mt-3 grid gap-2 text-sm text-[#646A67]">
            <Link to="/solutions" className="hover:text-[#232625]">For recruiters</Link>
            <Link to="/solutions" className="hover:text-[#232625]">For candidates</Link>
            <Link to="/pricing" className="hover:text-[#232625]">Plans & pricing</Link>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#232625]">Company</h3>
          <div className="mt-3 grid gap-2 text-sm text-[#646A67]">
            <Link to="/about" className="hover:text-[#232625]">Our approach</Link>
            <Link to="/about" className="hover:text-[#232625]">Contact</Link>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#232625]">Get started</h3>
          <div className="mt-3 grid gap-2 text-sm text-[#646A67]">
            <Link to="/register?role=recruiter" className="hover:text-[#232625]">Create recruiter account</Link>
            <Link to="/register?role=candidate" className="hover:text-[#232625]">Create candidate account</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-[#F0ECE3] px-5 py-4 text-center text-xs text-[#646A67]">
        © {CURRENT_YEAR} HireMate. Designed for calm, human-centered hiring.
      </div>
    </footer>
  )
}

function MarketingShell({ children }) {
  const { pathname, hash } = useLocation()
  useRevealOnScroll()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, hash])

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FDFCF8] text-[#232625]">
      <div className="grain-overlay" aria-hidden="true" />
      <Header />
      {children}
      <Footer />
    </div>
  )
}

function SearchPreview() {
  const [portal, setPortal] = useState('recruiter')
  const [query, setQuery] = useState('Senior product designer')
  const [searched, setSearched] = useState(false)
  const recruiter = portal === 'recruiter'

  return (
    <section className="reveal mx-auto max-w-5xl px-4 pb-16 sm:px-6">
      <div
        className="mx-auto mb-7 flex w-fit rounded-full border border-[#EAE6DD] bg-white p-1.5 shadow-sm"
        role="tablist"
        aria-label="Choose your portal"
      >
        {['recruiter', 'candidate'].map((role) => (
          <button
            role="tab"
            aria-selected={portal === role}
            key={role}
            onClick={() => setPortal(role)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition sm:px-6 ${
              portal === role
                ? 'bg-[#232625] text-[#FDFCF8] shadow-sm'
                : 'text-[#646A67] hover:bg-[#FDFCF8]'
            }`}
          >
            For {role === 'recruiter' ? 'Recruiters' : 'Candidates'}
          </button>
        ))}
      </div>

      <div className="rounded-[2rem] border border-[#EAE6DD] bg-white/95 p-4 shadow-[0_24px_70px_-38px_rgba(35,38,37,0.18)] backdrop-blur sm:p-8">
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            setSearched(true)
          }}
        >
          <label className="flex flex-1 items-center gap-3 rounded-2xl border border-[#EAE6DD] bg-[#FDFCF8] px-4 focus-within:ring-2 focus-within:ring-[#FFB7B2]">
            <Search size={19} className="shrink-0 text-[#646A67]" />
            <input
              aria-label="Search roles or skills"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full border-0 bg-transparent py-3.5 text-sm text-[#232625] outline-none"
              placeholder={
                recruiter
                  ? 'Search roles, skills, or candidate background…'
                  : 'Search roles, skills, or companies…'
              }
            />
          </label>
          <button className="min-h-[46px] w-full rounded-2xl bg-[#232625] px-6 py-3.5 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D] sm:w-auto">
            {recruiter ? 'Search talent' : 'Find a role'} <ArrowRight className="ml-1 inline" size={16} />
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#232625] sm:text-base">
            {searched ? `Demo preview for “${query || 'your search'}”` : 'Live demo search preview'}
          </h2>
          <span className="rounded-full bg-[#EFEDF4] px-3 py-1 text-[11px] font-medium text-[#5B5372]">
            Demo sample data
          </span>
        </div>

        <article className="mt-3 grid gap-5 rounded-3xl border border-[#EAE6DD] bg-[#FDFCF8] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#E8EFE8] text-lg font-semibold text-[#4A6352]">
              {recruiter ? 'JC' : 'HM'}
            </div>
            <div>
              <p className="font-semibold text-[#232625]">
                {recruiter
                  ? 'Julian Carter — Lead Frontend Engineer'
                  : 'Senior Product Designer — Northstar Labs'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <strong className="text-[#232625]">{recruiter ? '96%' : 'Strong'} match</strong>
                <span className="rounded-full bg-[#FFB7B2]/40 px-3 py-1 text-xs font-medium text-[#232625]">
                  {recruiter ? 'Actively seeking' : 'Recommended for you'}
                </span>
              </div>
              <p className="mt-3 text-xs font-medium text-[#646A67]">
                {recruiter ? 'Verified skill signals' : 'Role highlights'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(recruiter
                  ? ['React', 'TypeScript', 'System design', 'UI / UX']
                  : ['Product strategy', 'Research', 'Remote friendly']
                ).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-[#EFEDF4] px-3 py-1 text-xs text-[#5B5372]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-around gap-5 border-t border-[#EAE6DD] pt-4 text-center sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <div>
              <ShieldCheck className="mx-auto text-[#4A6352]" size={19} />
              <p className="mt-1 text-xs text-[#646A67]">Skills verified</p>
            </div>
            <div>
              <BadgeCheck className="mx-auto text-[#5B5372]" size={19} />
              <p className="mt-1 text-xs text-[#646A67]">Human reviewed</p>
            </div>
          </div>
        </article>
        <p className="mt-4 text-center text-xs text-[#646A67]">
          Illustrative preview · Match scores and profile details are examples.
        </p>
      </div>
    </section>
  )
}

function VideoShowcase() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const current = walkthroughChapters[activeIndex] || walkthroughChapters[0]

  useEffect(() => {
    if (!playing) return undefined
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % walkthroughChapters.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [playing])

  return (
    <section className="reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[2.25rem] border border-[#EAE6DD] bg-white p-5 shadow-[0_24px_70px_-40px_rgba(35,38,37,0.16)] sm:p-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-hand text-2xl text-[#E58C86]">interactive walkthrough</span>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#232625] sm:text-4xl">
              A softer rhythm for every hiring step.
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {walkthroughChapters.map((chapter, idx) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  activeIndex === idx
                    ? 'bg-[#232625] text-[#FDFCF8]'
                    : 'border border-[#EAE6DD] bg-[#FDFCF8] text-[#646A67] hover:bg-[#EFEDF4]/60'
                }`}
              >
                {chapter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
          <div className="relative overflow-hidden rounded-3xl border border-[#EAE6DD] bg-[#FDFCF8] p-5 sm:p-7">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#FFB7B2]/35 blur-2xl animate-float" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-[#E8EFE8] blur-2xl animate-float-slow" />

            <div className="relative flex items-center justify-between border-b border-[#EAE6DD] pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFB7B2]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E8EFE8]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#EFEDF4]" />
                <span className="ml-2 text-xs font-medium text-[#646A67]">
                  HireMate Live Flow · {current.chip}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPlaying((prev) => !prev)}
                aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6DD] bg-white px-3 py-1.5 text-xs font-medium text-[#232625] transition hover:bg-[#EFEDF4]"
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
            </div>

            <div key={current.id} className="relative mt-5 space-y-4 animate-fade-up">
              {current.id === 'signal' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-[#EAE6DD] bg-white p-4">
                    <div>
                      <p className="text-xs text-[#646A67]">Uploaded PDF</p>
                      <p className="text-sm font-semibold text-[#232625]">Maya_Lin_Product_2026.pdf</p>
                    </div>
                    <span className="rounded-full bg-[#E8EFE8] px-3 py-1 text-xs font-semibold text-[#4A6352]">
                      92 / 100 Signal
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['React', 'TypeScript', 'Design Systems', 'User Research', 'Mentoring'].map((tag) => (
                      <span key={tag} className="rounded-full bg-[#EFEDF4] px-3 py-1 text-xs font-medium text-[#5B5372]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {current.id === 'match' && (
                <div className="space-y-3">
                  {[
                    ['Senior Frontend Engineer', '96% fit', 'bg-[#E8EFE8] text-[#4A6352]'],
                    ['Design Technologist', '91% fit', 'bg-[#FFB7B2]/35 text-[#232625]']
                  ].map(([role, score, pill]) => (
                    <div key={role} className="flex items-center justify-between rounded-2xl border border-[#EAE6DD] bg-white p-4">
                      <div>
                        <p className="text-sm font-semibold text-[#232625]">{role}</p>
                        <p className="text-xs text-[#646A67]">Transparent skill reasoning included</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${pill}`}>{score}</span>
                    </div>
                  ))}
                </div>
              )}

              {current.id === 'studio' && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-[#EAE6DD] bg-white p-4">
                    <p className="text-xs font-medium text-[#5B5372]">Upcoming Interview · 4:00 PM</p>
                    <p className="mt-1 text-sm font-semibold text-[#232625]">Calm Portfolio Walkthrough & Q&A</p>
                    <p className="mt-1 text-xs text-[#646A67]">Structured kit + 5 tailored questions ready</p>
                  </div>
                  <p className="font-hand text-xl text-[#E58C86]">auto-reminders keep everyone relaxed</p>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {walkthroughChapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Jump to ${ch.label}`}
                  className={`h-1.5 rounded-full transition-all ${
                    activeIndex === idx ? 'bg-[#232625]' : 'bg-[#EAE6DD]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className={`rounded-3xl border border-[#EAE6DD] p-6 sm:p-8 ${current.bg} transition-colors duration-300`}>
            <span className="inline-block rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[#232625]">
              {current.label}
            </span>
            <h3 className="mt-4 text-2xl font-semibold leading-snug text-[#232625]">
              {current.title}
            </h3>
            <p className="mt-3 text-sm leading-7 text-[#4A4F4C]">{current.summary}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/register?role=recruiter"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#232625] px-5 py-2.5 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D] sm:w-auto"
              >
                Try it free <ArrowRight size={15} />
              </Link>
              <Link
                to="/solutions"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#EAE6DD] bg-white/90 px-5 py-2.5 text-sm font-medium text-[#232625] transition hover:bg-white sm:w-auto"
              >
                See workflows
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LandingPage() {
  const { user } = useAuth()
  const workspacePath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'recruiter'
        ? '/recruiter/dashboard'
        : '/candidate/dashboard'

  return (
    <MarketingShell>
      <main>
        <section className="relative overflow-hidden px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:px-8">
          <div className="pointer-events-none absolute -left-24 top-8 h-72 w-72 rounded-full bg-[#FFB7B2]/35 blur-3xl animate-float" />
          <div className="pointer-events-none absolute -right-20 top-12 h-80 w-80 rounded-full bg-[#E8EFE8] blur-3xl animate-float-slow" />
          <div className="pointer-events-none absolute left-1/3 top-28 h-64 w-96 rounded-full bg-[#EFEDF4] blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="text-left animate-fade-up">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#EAE6DD] bg-white/85 px-4 py-1.5 text-xs font-medium text-[#4A6352] shadow-xs">
                <Sparkles size={14} className="text-[#E58C86]" /> Mindful hiring workspace
              </p>
              <h1 className="text-4xl font-semibold leading-[1.06] tracking-tight text-[#232625] sm:text-6xl">
                Hiring that feels
                <br />
                <span className="font-hand text-5xl font-normal text-[#E58C86] sm:text-7xl">
                  like a deep breath,
                </span>
                <br />
                not a spreadsheet.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#646A67] sm:text-lg sm:leading-8">
                HireMate pairs gentle AI resume clarity with structured interviews—so candidates feel seen and teams hire without burnout.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={user ? workspacePath : '/register?role=recruiter'}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full bg-[#232625] px-7 py-3.5 text-center text-sm font-medium text-[#FDFCF8] shadow-sm transition hover:bg-[#3A3F3D] sm:w-auto"
                >
                  {user ? 'Open my workspace' : 'Start hiring calmly'} <ArrowRight size={16} />
                </Link>
                <Link
                  to={user ? (user.role === 'candidate' ? '/candidate/jobs' : '/solutions') : '/register?role=candidate'}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#EAE6DD] bg-white/90 px-7 py-3.5 text-center text-sm font-medium text-[#232625] transition hover:bg-[#E8EFE8]/70 sm:w-auto"
                >
                  {user ? (user.role === 'candidate' ? 'Browse open jobs' : 'Explore solutions') : 'I’m looking for a role'}
                </Link>
              </div>
              <p className="font-hand mt-4 text-xl text-[#646A67]">
                no noisy ATS clutter · free to start
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-md space-y-4 animate-fade-up" style={{ animationDelay: '0.12s' }}>
              <div className="rounded-[2rem] border border-[#EAE6DD] bg-white/95 p-6 shadow-[0_24px_60px_-32px_rgba(35,38,37,0.2)]">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#E8EFE8] px-3 py-1 text-xs font-medium text-[#4A6352]">
                    Today’s calm queue
                  </span>
                  <span className="font-hand text-xl text-[#E58C86]">3 strong fits</span>
                </div>
                <div className="mt-4 flex items-center gap-3.5 rounded-2xl bg-[#FDFCF8] p-3.5 border border-[#EAE6DD]">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FFB7B2]/45 text-sm font-semibold text-[#232625]">
                    AR
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#232625]">Aanya Rao · Product Designer</p>
                    <p className="text-xs text-[#646A67]">94% skill alignment · Portfolio reviewed</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-3xl border border-[#EAE6DD] bg-[#EFEDF4] p-5">
                  <p className="text-xs font-medium text-[#5B5372]">Interview Studio</p>
                  <p className="mt-2 text-lg font-semibold text-[#232625]">4:00 PM</p>
                  <p className="mt-1 text-xs text-[#4A4F4C]">Kit & questions ready</p>
                </div>
                <div className="rounded-3xl border border-[#EAE6DD] bg-[#FFB7B2]/30 p-5">
                  <p className="font-hand text-2xl leading-none text-[#232625]">gentle note</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#4A4F4C]">
                    Every applicant gets clear status updates—zero ghosting.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <SearchPreview />

        <section className="reveal border-y border-[#EAE6DD] bg-white/75 py-12">
          <div className="mx-auto grid max-w-6xl gap-6 px-5 text-center sm:grid-cols-3">
            <div className="rounded-3xl bg-[#E8EFE8]/60 p-6">
              <p className="text-xl font-semibold text-[#232625]">One calm view</p>
              <p className="mt-2 text-sm text-[#646A67]">Keep roles, applicants, and notes together without tab chaos.</p>
            </div>
            <div className="rounded-3xl bg-[#EFEDF4]/80 p-6">
              <p className="text-xl font-semibold text-[#232625]">Clearer signal</p>
              <p className="mt-2 text-sm text-[#646A67]">Use gentle AI summaries to focus your team’s energy.</p>
            </div>
            <div className="rounded-3xl bg-[#FFB7B2]/25 p-6">
              <p className="text-xl font-semibold text-[#232625]">Human decisions</p>
              <p className="mt-2 text-sm text-[#646A67]">People—not opaque black-box scores—make the call.</p>
            </div>
          </div>
        </section>

        <VideoShowcase />

        <section className="reveal mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <span className="font-hand text-2xl text-[#E58C86]">a gentler workflow</span>
              <h2 className="mt-2 text-3xl font-semibold leading-tight text-[#232625] sm:text-4xl">
                From first hello to a confident yes.
              </h2>
              <p className="mt-4 leading-7 text-[#646A67]">
                Great hiring is a series of thoughtful conversations. HireMate brings sourcing, resume insights, and interview planning into one breathable space.
              </p>
              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E8EFE8] px-5 py-2.5 text-sm font-medium text-[#4A6352] transition hover:bg-[#dce7dc]"
              >
                Read our approach <ArrowRight size={15} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [Target, 'Find the right fit', 'Search roles and surface relevant candidate signals.', 'bg-[#FFB7B2]/25'],
                [WandSparkles, 'Make sense of resumes', 'Turn dense PDFs into structured, readable insights.', 'bg-[#E8EFE8]/70'],
                [Users, 'Keep your team aligned', 'Track applicants and move conversations forward.', 'bg-[#EFEDF4]'],
                [Compass, 'Run better interviews', 'Plan interviews with a calm, consistent kit.', 'bg-[#FFF3E6]']
              ].map(([Icon, title, body, tint]) => (
                <article
                  key={title}
                  className="rounded-3xl border border-[#EAE6DD] bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className={`inline-grid h-11 w-11 place-items-center rounded-2xl ${tint} text-[#232625]`}>
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 font-semibold text-[#232625]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#646A67]">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="reveal mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-[2.25rem] border border-[#EAE6DD] bg-white p-6 sm:p-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="font-hand text-2xl text-[#E58C86]">not another noisy social feed</span>
                <h2 className="mt-1 text-3xl font-semibold text-[#232625] sm:text-4xl">
                  Why HireMate is different
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#646A67]">
                  We’re not a competitor to LinkedIn or large job boards—we complement them by turning applications into calm clarity, resume-based interview practice, and transparent feedback.
                </p>
              </div>
              <span className="w-fit rounded-full bg-[#E8EFE8] px-3.5 py-1.5 text-xs font-medium text-[#4A6352]">
                Demo · Built by Gautam Tharu
              </span>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-[#EAE6DD] bg-[#FDFCF8] p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#646A67]">Traditional Job Boards</p>
                <p className="mt-2 font-semibold text-[#232625]">LinkedIn & Mass Portals</p>
                <p className="mt-2 text-sm leading-6 text-[#646A67]">
                  Great for networking and reach, but hundreds of applications often vanish without resume feedback or prep.
                </p>
              </div>
              <div className="rounded-3xl border border-[#EAE6DD] bg-[#E8EFE8]/60 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A6352]">HireMate’s Role</p>
                <p className="mt-2 font-semibold text-[#232625]">Calm Signal & Interview Prep</p>
                <p className="mt-2 text-sm leading-6 text-[#4A4F4C]">
                  Candidates get AI resume insights + auto-expiring quiz practice; recruiters get clear skill reasoning without clutter.
                </p>
              </div>
              <div className="rounded-3xl border border-[#EAE6DD] bg-[#EFEDF4]/75 p-6">
                <p className="font-hand text-2xl leading-none text-[#5B5372]">our story</p>
                <p className="mt-2 font-semibold text-[#232625]">Built by Gautam Tharu</p>
                <p className="mt-2 text-sm leading-6 text-[#4A4F4C]">
                  Created by a Full-Stack Developer to make early-career hiring kinder, clearer, and stress-free.
                </p>
                <Link to="/about" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#232625] underline">
                  Read our story <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="reveal mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.25rem] border border-[#EAE6DD] bg-[#EFEDF4] px-6 py-12 sm:px-12">
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#FFB7B2]/45 blur-2xl" />
            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <span className="font-hand text-2xl text-[#5B5372]">start at your own pace</span>
                <h2 className="mt-1 text-3xl font-semibold text-[#232625] sm:text-4xl">
                  A hiring workspace that breathes with you.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-[#4A4F4C]">
                  Start free, explore the workflow, and upgrade only when your team grows.
                </p>
              </div>
              <Link
                to="/pricing"
                className="shrink-0 rounded-full bg-[#232625] px-6 py-3.5 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D]"
              >
                See plans <ArrowRight className="ml-1.5 inline" size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </MarketingShell>
  )
}

export function PricingPage() {
  return (
    <MarketingShell>
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center animate-fade-up">
          <span className="font-hand text-2xl text-[#E58C86]">simple, transparent plans</span>
          <h1 className="mt-2 text-4xl font-semibold text-[#232625] sm:text-5xl">
            Pricing that starts with your next hire.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#646A67] sm:text-lg">
            Explore the platform for free. Paid plans are planned launch pricing and can be refined as we learn what teams need.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col rounded-[2rem] border p-7 transition hover:-translate-y-0.5 ${
                plan.highlighted
                  ? 'border-[#FFB7B2] bg-[#FFF8F7] shadow-[0_24px_60px_-30px_rgba(229,140,134,0.35)]'
                  : 'border-[#EAE6DD] bg-white'
              }`}
            >
              {plan.highlighted && (
                <span className="absolute right-5 top-5 rounded-full bg-[#FFB7B2]/45 px-3 py-1 text-xs font-semibold text-[#232625]">
                  Early access
                </span>
              )}
              <span className={`inline-block w-fit rounded-full px-3 py-1 text-xs font-medium text-[#232625] ${plan.accent}`}>
                {plan.name}
              </span>
              <p className="mt-4 min-h-12 text-sm text-[#646A67]">{plan.description}</p>
              <p className="mt-4 text-3xl font-semibold text-[#232625]">{plan.price}</p>
              <p className="mt-1 text-xs text-[#646A67]">{plan.cadence}</p>
              <ul className="mt-7 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-sm text-[#4A4F4C]">
                    <Check size={17} className="shrink-0 text-[#4A6352]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                to="/register?role=recruiter"
                className={`mt-8 rounded-full px-4 py-3 text-center text-sm font-medium transition ${
                  plan.highlighted
                    ? 'bg-[#232625] text-[#FDFCF8] hover:bg-[#3A3F3D]'
                    : 'bg-[#E8EFE8] text-[#232625] hover:bg-[#dce7dc]'
                }`}
              >
                {plan.cta}
              </Link>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-3xl rounded-2xl border border-[#EAE6DD] bg-[#EFEDF4]/60 p-4 text-center text-sm text-[#5B5372]">
          Subscriptions and online payments are not enabled yet. These plans are launch pricing concepts; create an account to discuss early access.
        </p>
      </main>
    </MarketingShell>
  )
}

export function SolutionsPage() {
  return (
    <MarketingShell>
      <main>
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="animate-fade-up">
            <span className="font-hand text-2xl text-[#E58C86]">one platform, two perspectives</span>
            <h1 className="mt-2 max-w-4xl text-4xl font-semibold leading-tight text-[#232625] sm:text-5xl">
              A calmer, clearer way to move work forward.
            </h1>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              [
                BriefcaseBusiness,
                'For hiring teams',
                'Publish roles, review applicants, understand resumes, coordinate interviews, and keep each hiring decision in context.',
                '/register?role=recruiter',
                ['Job and applicant management', 'AI-assisted resume insights', 'Interview scheduling and kits'],
                'bg-[#E8EFE8]/55'
              ],
              [
                Compass,
                'For candidates',
                'Discover roles, organize applications, understand your resume strengths, and prepare for interviews in one place.',
                '/register?role=candidate',
                ['Job discovery and applications', 'Resume analysis tools', 'Interview preparation'],
                'bg-[#EFEDF4]/75'
              ]
            ].map(([Icon, title, copy, url, features, tint]) => (
              <article key={title} className={`rounded-[2rem] border border-[#EAE6DD] p-8 sm:p-10 ${tint}`}>
                <span className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-white text-[#232625] shadow-sm">
                  <Icon size={22} />
                </span>
                <h2 className="mt-6 text-2xl font-semibold text-[#232625] sm:text-3xl">{title}</h2>
                <p className="mt-3 leading-7 text-[#4A4F4C]">{copy}</p>
                <ul className="mt-6 space-y-3">
                  {features.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm text-[#232625]">
                      <Check size={17} className="shrink-0 text-[#4A6352]" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  to={url}
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#232625] px-5 py-2.5 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D]"
                >
                  Get started <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {[
              {
                id: 'resume',
                icon: WandSparkles,
                title: 'AI Resume Insights',
                badge: 'For Candidates & Teams',
                tone: 'bg-[#FFB7B2]/30 text-[#232625]',
                desc: 'Upload PDF or DOCX resumes to surface structured technical & soft skill chips, strengths, improvement suggestions, and a clear 0–100 signal score.'
              },
              {
                id: 'matching',
                icon: Target,
                title: 'Smart Candidate Matching',
                badge: 'Transparent Fit',
                tone: 'bg-[#E8EFE8] text-[#4A6352]',
                desc: 'Instead of opaque keyword filtering, HireMate explains why a candidate fits a role—highlighting matched skills and areas to explore in conversation.'
              },
              {
                id: 'interviews',
                icon: CalendarClock,
                title: 'Interview Studio & Prep Quiz',
                badge: 'Practice + Live Kits',
                tone: 'bg-[#EFEDF4] text-[#5B5372]',
                desc: 'Recruiters get structured interview kits and scheduling; candidates can generate resume-based practice quizzes with sample answers that auto-delete if not saved.'
              },
              {
                id: 'pipeline',
                icon: Users,
                title: 'Collaborative Pipeline',
                badge: 'Zero Ghosting',
                tone: 'bg-[#FFF3E6] text-[#6B4F35]',
                desc: 'Track every applicant from submission to offer in one calm view, with instant status updates so candidates are never left guessing.'
              }
            ].map((item) => {
              const Icon = item.icon
              return (
                <article id={item.id} key={item.title} className="scroll-mt-24 rounded-3xl border border-[#EAE6DD] bg-white p-7 shadow-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`inline-grid h-11 w-11 place-items-center rounded-2xl ${item.tone}`}>
                      <Icon size={20} />
                    </span>
                    <span className="rounded-full bg-[#FDFCF8] border border-[#EAE6DD] px-3 py-1 text-xs font-medium text-[#646A67]">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-[#232625]">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-7 text-[#646A67]">{item.desc}</p>
                </article>
              )
            })}
          </div>
        </section>
      </main>
    </MarketingShell>
  )
}

export function AboutPage() {
  return (
    <MarketingShell>
      <main>
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="animate-fade-up">
            <span className="font-hand text-2xl text-[#E58C86]">why HireMate</span>
            <h1 className="mt-2 max-w-4xl text-4xl font-semibold leading-tight text-[#232625] sm:text-5xl">
              Hiring should feel more human, even when the work gets complex.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[#646A67]">
              We’re building a focused hiring workspace that helps teams spend less time piecing together information and more time having useful conversations.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {[
              ['Clarity', 'Give every role and application a clear next step.', 'bg-[#E8EFE8]/60'],
              ['Care', 'Keep people—not just scores—at the center of hiring.', 'bg-[#FFB7B2]/25'],
              ['Confidence', 'Use structured signals to support thoughtful decisions.', 'bg-[#EFEDF4]/80']
            ].map(([title, copy, bg]) => (
              <article key={title} className={`rounded-3xl border border-[#EAE6DD] p-6 ${bg}`}>
                <h2 className="text-xl font-semibold text-[#232625]">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#4A4F4C]">{copy}</p>
              </article>
            ))}
          </div>

          <section className="mt-12 rounded-[2rem] border border-[#EAE6DD] bg-white p-7 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-[#FFB7B2]/45 text-xl font-semibold text-[#232625]">
                  GT
                </div>
                <div>
                  <span className="font-hand text-2xl text-[#E58C86]">our story & founder</span>
                  <h2 className="text-2xl font-semibold text-[#232625]">Gautam Tharu</h2>
                  <p className="text-sm font-medium text-[#4A6352]">Full-Stack Developer · Creator of HireMate</p>
                </div>
              </div>
              <span className="w-fit rounded-full bg-[#E8EFE8] px-3.5 py-1.5 text-xs font-medium text-[#4A6352]">
                Demo Project
              </span>
            </div>
            <p className="mt-5 text-sm leading-7 text-[#4A4F4C] sm:text-base">
              I built HireMate because applying for jobs and reviewing resumes often feels exhausting for both sides. Rather than competing with platforms like LinkedIn or large job boards, HireMate acts as a calm companion workspace—helping candidates understand their resume, practice interview quizzes on their own skills without wasting storage, and helping teams focus on real human conversations.
            </p>
          </section>

          <div className="mt-12 rounded-[2rem] border border-[#EAE6DD] bg-[#EFEDF4] p-8 sm:p-12">
            <span className="font-hand text-2xl text-[#5B5372]">our promise</span>
            <h2 className="mt-2 max-w-3xl text-2xl font-semibold leading-snug text-[#232625] sm:text-4xl">
              AI can help organize the signal. People make the decisions that shape a career.
            </h2>
            <Link
              to="/solutions"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#232625] px-5 py-3 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D]"
            >
              See how it works <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
    </MarketingShell>
  )
}
