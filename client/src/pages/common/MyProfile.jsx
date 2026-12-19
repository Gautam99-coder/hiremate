import { useState } from 'react'
import { Camera, Save, ShieldCheck, KeyRound } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { useAuth } from '../../context/useAuth'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

export default function MyProfile() {
  const { user, updateProfile, uploadAvatar, logout } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || '')
  const [headline, setHeadline] = useState(user?.headline || '')
  const [skills, setSkills] = useState((user?.skills || []).join(', '))
  const [companyName, setCompanyName] = useState(user?.companyName || '')
  const [companyWebsite, setCompanyWebsite] = useState(user?.companyWebsite || '')
  const [companyDescription, setCompanyDescription] = useState(user?.companyDescription || '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const submit = async event => {
    event.preventDefault(); setSaving(true); setError(''); setMessage('')
    try {
      const profile = { name: name.trim(), headline: headline.trim(), skills: skills.split(',').map(skill => skill.trim()).filter(Boolean) }
      if (user?.role === 'recruiter') Object.assign(profile, { companyName: companyName.trim(), companyWebsite: companyWebsite.trim(), companyDescription: companyDescription.trim() })
      await updateProfile(profile)
      setMessage('Your profile has been updated.')
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to update your profile.') }
    finally { setSaving(false) }
  }

  const handleAvatar = async event => {
    const file = event.target.files?.[0]
    if (!file) return
    setError(''); setMessage('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Choose a JPG, PNG, or WebP image under 2 MB.')
      event.target.value = ''
      return
    }
    setUploading(true)
    try { await uploadAvatar(file); setMessage('Your profile photo has been updated.') }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to upload your photo.') }
    finally { setUploading(false); event.target.value = '' }
  }

  const changePassword = async event => {
    event.preventDefault(); setError(''); setMessage('')
    if (newPassword !== confirmPassword) { setError('New passwords do not match.'); return }
    setPasswordSaving(true)
    try {
      const { data } = await api.patch('/auth/password', { currentPassword, password: newPassword })
      setMessage(data.message); setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
      await logout()
      navigate('/login', { replace: true, state: { message: data.message } })
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to change password.') }
    finally { setPasswordSaving(false) }
  }

  const requestVerification = async () => {
    setError(''); setMessage('')
    try {
      await updateProfile({ name: name.trim(), companyName: companyName.trim(), companyWebsite: companyWebsite.trim(), companyDescription: companyDescription.trim() })
      const { data } = await api.post('/auth/recruiter-verification')
      await updateProfile({ name: data.user.name, companyName: data.user.companyName, companyWebsite: data.user.companyWebsite, companyDescription: data.user.companyDescription, headline: data.user.headline, skills: data.user.skills })
      setMessage('Your verification request was submitted for review.')
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to request verification.') }
  }

  return <DashboardLayout role={user?.role}>
    <div className="mx-auto max-w-3xl space-y-6">
      <header><p className="text-sm font-medium capitalize text-blue-700">{user?.role} account</p><h1 className="mt-1 text-2xl font-semibold text-slate-900">Profile & settings</h1><p className="mt-1 text-sm text-slate-500">Manage your account details and the information others see.</p></header>
      {(error || message) && <p role={error ? 'alert' : 'status'} className={`rounded-lg p-3 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{error || message}</p>}

      <section className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-2xl font-semibold text-blue-700">{user?.avatar ? <img className="h-full w-full object-cover" src={user.avatar} alt="Profile"/> : user?.name?.charAt(0)?.toUpperCase()}</div>
        <div className="min-w-0 flex-1"><h2 className="font-semibold text-slate-900">Profile photo</h2><p className="mt-1 text-sm text-slate-500">JPG, PNG, or WebP. Maximum 2 MB.</p></div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Camera size={16}/>{uploading ? 'Uploading…' : 'Upload photo'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatar} disabled={uploading} className="sr-only"/></label>
      </section>

      <form onSubmit={submit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <div><h2 className="text-lg font-semibold text-slate-900">Profile information</h2><p className="mt-1 text-sm text-slate-500">Your account email and role are protected account details.</p></div>
        <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="profile-name" className="mb-2 block text-sm font-medium text-slate-700">Full name</label><input id="profile-name" required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"/></div><div><label htmlFor="profile-email" className="mb-2 block text-sm font-medium text-slate-700">Account email</label><input id="profile-email" type="email" value={user?.email || ''} readOnly className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-500"/></div></div>
        <div><label htmlFor="profile-headline" className="mb-2 block text-sm font-medium text-slate-700">Professional headline</label><input id="profile-headline" maxLength={120} value={headline} onChange={event => setHeadline(event.target.value)} placeholder="e.g. Senior product designer" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"/></div>
        {user?.role === 'candidate' && <div><label htmlFor="profile-skills" className="mb-2 block text-sm font-medium text-slate-700">Skills</label><textarea id="profile-skills" rows={3} maxLength={2200} value={skills} onChange={event => setSkills(event.target.value)} placeholder="React, Node.js, Product design" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"/><p className="mt-1 text-xs text-slate-500">Separate skills with commas.</p></div>}
        {user?.role === 'recruiter' && <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4"><legend className="px-1 text-sm font-semibold text-slate-800">Company profile</legend><div><label htmlFor="company-name" className="mb-2 block text-sm font-medium">Company name</label><input id="company-name" maxLength={120} value={companyName} onChange={event => setCompanyName(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"/></div><div><label htmlFor="company-website" className="mb-2 block text-sm font-medium">Company website</label><input id="company-website" type="url" maxLength={200} value={companyWebsite} onChange={event => setCompanyWebsite(event.target.value)} placeholder="https://example.com" className="w-full rounded-lg border border-slate-300 px-3 py-2.5"/></div><div><label htmlFor="company-description" className="mb-2 block text-sm font-medium">About the company</label><textarea id="company-description" rows={4} maxLength={2000} value={companyDescription} onChange={event => setCompanyDescription(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"/></div><div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"><span className="inline-flex items-center gap-2 text-sm text-slate-700"><ShieldCheck size={17} className="text-blue-700"/>Verification: <strong className="capitalize">{user.recruiterVerification || 'unsubmitted'}</strong></span><button type="button" onClick={requestVerification} disabled={!companyName.trim() || !companyWebsite.trim() || user.recruiterVerification === 'pending' || user.recruiterVerification === 'verified'} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium disabled:opacity-50">Request verification</button></div>{user.recruiterVerificationNote && <p className="text-sm text-slate-600">Review note: {user.recruiterVerificationNote}</p>}</fieldset>}
        <button disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"><Save size={16}/>{saving ? 'Saving…' : 'Save profile'}</button>
      </form>

      {user?.authProvider !== 'google' && <form onSubmit={changePassword} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex items-center gap-2"><KeyRound size={19} className="text-blue-700"/><h2 className="text-lg font-semibold text-slate-900">Change password</h2></div><div className="grid gap-4 sm:grid-cols-3"><div><label htmlFor="current-password" className="mb-2 block text-sm font-medium">Current password</label><input id="current-password" type="password" autoComplete="current-password" required value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"/></div><div><label htmlFor="new-account-password" className="mb-2 block text-sm font-medium">New password</label><input id="new-account-password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={newPassword} onChange={event => setNewPassword(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"/></div><div><label htmlFor="confirm-account-password" className="mb-2 block text-sm font-medium">Confirm new password</label><input id="confirm-account-password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"/></div></div><button disabled={passwordSaving} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-60">{passwordSaving ? 'Updating…' : 'Change password'}</button></form>}
    </div>
  </DashboardLayout>
}
