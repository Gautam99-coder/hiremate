import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const getInitialTheme = () => {
  try { return localStorage.getItem('hiremate-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') }
  catch { return 'light' }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('hiremate-theme', theme) } catch { /* Theme still applies for this session. */ }
  }, [theme])
  return <button type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')} className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">{theme === 'dark' ? <Sun size={20}/> : <Moon size={20}/>}</button>
}
