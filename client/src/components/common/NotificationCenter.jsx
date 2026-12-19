import { useCallback, useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [error, setError] = useState('')
  const rootRef = useRef(null)
  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications', { params: { limit: 20 } })
      setItems(data.notifications)
      setUnreadCount(data.unreadCount)
      setError('')
    } catch (requestError) { setError(requestError.response?.data?.message || 'Notifications could not be loaded.') }
  }, [])

  useEffect(() => {
    const initialLoad = window.setTimeout(load, 0)
    const interval = window.setInterval(load, 60000)
    return () => { window.clearTimeout(initialLoad); window.clearInterval(interval) }
  }, [load])

  useEffect(() => {
    const close = event => { if (!rootRef.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const markRead = async item => {
    if (item.readAt) return
    try {
      await api.patch(`/notifications/${item._id}/read`)
      setItems(current => current.map(row => row._id === item._id ? { ...row, readAt: new Date().toISOString() } : row))
      setUnreadCount(count => Math.max(0, count - 1))
    } catch (requestError) { setError(requestError.response?.data?.message || 'Could not update notification.') }
  }

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all')
      setItems(current => current.map(item => ({ ...item, readAt: item.readAt || new Date().toISOString() })))
      setUnreadCount(0)
    } catch (requestError) { setError(requestError.response?.data?.message || 'Could not update notifications.') }
  }

  const remove = async id => {
    try {
      await api.delete(`/notifications/${id}`)
      const removed = items.find(item => item._id === id)
      setItems(current => current.filter(item => item._id !== id))
      if (removed && !removed.readAt) setUnreadCount(count => Math.max(0, count - 1))
    } catch (requestError) { setError(requestError.response?.data?.message || 'Could not delete notification.') }
  }

  return <div ref={rootRef} className="relative">
    <button type="button" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={open} onClick={() => setOpen(value => !value)} className="relative rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
      <Bell size={20}/>{unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-blue-600 px-1 text-center text-[10px] font-bold leading-5 text-white">{unreadCount > 99 ? '99+' : unreadCount}</span>}
    </button>
    {open && <section aria-label="Notifications" className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
      <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div><h2 className="font-semibold text-slate-900">Notifications</h2><p className="text-xs text-slate-500">{unreadCount} unread</p></div><button type="button" onClick={markAllRead} disabled={!unreadCount} className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 disabled:text-slate-300"><CheckCheck size={14}/> Mark all read</button></header>
      {error && <p role="alert" className="px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="max-h-[min(65vh,28rem)] overflow-auto">
        {items.map(item => <article key={item._id} className={`group border-b border-slate-100 px-4 py-3 ${item.readAt ? '' : 'bg-blue-50/60'}`}>
          <div className="flex items-start gap-3"><span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.readAt ? 'bg-transparent' : 'bg-blue-600'}`}/><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-900">{item.title}</p><p className="mt-0.5 text-sm leading-5 text-slate-600">{item.message}</p><p className="mt-1 text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p><div className="mt-2 flex gap-3">{item.link && <Link to={item.link} onClick={() => { markRead(item); setOpen(false) }} className="text-xs font-semibold text-blue-700">Open</Link>}{!item.readAt && <button type="button" onClick={() => markRead(item)} className="text-xs text-slate-500">Mark read</button>}</div></div><button type="button" aria-label={`Delete ${item.title}`} onClick={() => remove(item._id)} className="rounded p-1 text-slate-400 hover:text-red-600"><Trash2 size={15}/></button></div>
        </article>)}
        {!items.length && !error && <p className="px-4 py-10 text-center text-sm text-slate-500">You’re all caught up.</p>}
      </div>
    </section>}
  </div>
}
