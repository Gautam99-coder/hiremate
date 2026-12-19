import { useEffect, useRef, useState } from 'react'

const SCRIPT_URL = 'https://accounts.google.com/gsi/client'

export default function GoogleSignInButton({ role, onCredential, onError }) {
  const containerRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const handlersRef = useRef({ onCredential, onError })
  const renderedRef = useRef(false)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => { handlersRef.current = { onCredential, onError } }, [onCredential, onError])

  useEffect(() => {
    if (!clientId) return undefined
    let active = true
    renderedRef.current = false
    const renderButton = () => {
      if (renderedRef.current) return true
      if (!active || !window.google?.accounts?.id || !containerRef.current) return false
      containerRef.current.replaceChildren()
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async response => {
          try { await handlersRef.current.onCredential(response.credential, role) }
          catch (error) { handlersRef.current.onError(error.response?.data?.message || 'Google sign-in failed. Please try again.') }
        }
      })
      window.google.accounts.id.renderButton(containerRef.current, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', width: 360 })
      setStatus('ready')
      renderedRef.current = true
      return true
    }
    if (renderButton()) return () => { active = false }
    let script = document.querySelector(`script[src="${SCRIPT_URL}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = SCRIPT_URL
      script.async = true
      script.defer = true
      document.head.append(script)
    }
    const onLoad = () => renderButton()
    script.addEventListener('load', onLoad)
    const interval = window.setInterval(renderButton, 150)
    const timeout = window.setTimeout(() => setStatus(current => current === 'loading' ? 'failed' : current), 10000)
    return () => {
      active = false
      script.removeEventListener('load', onLoad)
      window.clearInterval(interval)
      window.clearTimeout(timeout)
    }
  }, [clientId, role])

  if (!clientId) return <p className="text-center text-xs text-slate-400">Google sign-in is unavailable until configured.</p>
  if (status === 'failed') return <p role="status" className="text-center text-xs text-slate-500">Google sign-in could not load.</p>
  return <div className="flex min-h-10 justify-center" ref={containerRef} aria-label="Google sign-in" />
}
