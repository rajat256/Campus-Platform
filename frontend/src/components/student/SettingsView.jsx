import React, { useEffect, useState } from 'react'
import { KeyRound, LockKeyhole, Shield, ShieldCheck, UserRound, X } from 'lucide-react'
import { api } from '../../lib/api.js'

export default function SettingsView({ user, profile, onEditProfile }) {
  const [tab, setTab] = useState('profile')
  const [security, setSecurity] = useState({ mfaEnabled: Boolean(user?.mfaEnabled) })
  const [secret, setSecret] = useState('')
  const [code, setCode] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.getSecuritySettings()
      .then((response) => setSecurity(response.data || response))
      .catch((requestError) => setError(requestError.message || 'Could not load security settings.'))
  }, [])

  const beginSetup = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const response = await api.beginMfaSetup()
      setSecret(response.data?.secret || response.secret || '')
      setCode('')
    } catch (requestError) {
      setError(requestError.message || 'Could not start multi-factor setup.')
    } finally {
      setBusy(false)
    }
  }

  const confirmSetup = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await api.enableMfa(code)
      setSecurity((current) => ({ ...current, mfaEnabled: true }))
      setSecret('')
      setCode('')
      setMessage('Multi-factor authentication is enabled.')
    } catch (requestError) {
      setError(requestError.message || 'Could not verify the authenticator code.')
    } finally {
      setBusy(false)
    }
  }

  const disableMfa = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await api.disableMfa({ currentPassword, code })
      setSecurity((current) => ({ ...current, mfaEnabled: false }))
      setCurrentPassword('')
      setCode('')
      setMessage('Multi-factor authentication has been disabled.')
    } catch (requestError) {
      setError(requestError.message || 'Could not disable multi-factor authentication.')
    } finally {
      setBusy(false)
    }
  }

  const changePassword = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await api.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage('Your password has been changed.')
    } catch (requestError) {
      setError(requestError.message || 'Could not change your password.')
    } finally {
      setBusy(false)
    }
  }

  const studentProfile = profile || {}
  const registration = [
    ['Full Name', user?.name || '—'],
    ['College Email', user?.email || '—'],
    ['University Enrollment No.', studentProfile.rollNumber || user?.rollNumber || '—'],
    ['Institute Enrollment Number', studentProfile.instituteEnrollmentNumber || '—'],
    ['Course', studentProfile.course || 'B_TECH'],
    ['Branch / Specialization', studentProfile.branch || studentProfile.department?.code || '—'],
    ['Batch Year', studentProfile.graduationBatch || '—'],
    ['Section', studentProfile.section || '—']
  ]

  return (
    <section className="portal-page settings-page">
      <div className="portal-tabs settings-tabs">
        <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><Shield size={16} /> Profile</button>
        <button className={tab === 'mfa' ? 'active' : ''} onClick={() => setTab('mfa')}><ShieldCheck size={16} /> Multi-Factor Auth</button>
        <button className={tab === 'password' ? 'active' : ''} onClick={() => setTab('password')}><KeyRound size={16} /> Change Password</button>
      </div>

      {error && <div className="portal-alert portal-alert-error">{error}</div>}
      {message && <div className="portal-alert portal-alert-success">{message}</div>}

      {tab === 'profile' && (
        <article className="settings-card">
          <div className="settings-card-heading">
            <div><h1>Student Profile Information</h1><p>Registration details maintained by your institution.</p></div>
            <button className="portal-secondary" onClick={onEditProfile}><UserRound size={15} /> Edit profile</button>
          </div>
          <div className="settings-fields">
            {registration.map(([label, value]) => (
              <label key={label}>{label}<div className="settings-value">{value}</div></label>
            ))}
          </div>
          <div className="settings-note">To update your registration details, edit your profile. Academic fields may require placement-cell verification.</div>
        </article>
      )}

      {tab === 'mfa' && (
        <article className="settings-card">
          <div className="settings-card-heading">
            <div><h1>Multi-Factor Authentication</h1><p>Protect your account with a time-based code from an authenticator app.</p></div>
            <span className={security.mfaEnabled ? 'portal-status-pill' : 'portal-status-neutral'}>{security.mfaEnabled ? 'Enabled' : 'Not enabled'}</span>
          </div>
          {security.mfaEnabled ? (
            <form className="security-form" onSubmit={disableMfa}>
              <p className="settings-note">A verification code will be required each time you sign in.</p>
              <label>Current password<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></label>
              <label>Authenticator code<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
              <button className="portal-danger-button" disabled={busy}>{busy ? 'Updating…' : 'Disable MFA'}</button>
            </form>
          ) : !secret ? (
            <div className="security-setup-start">
              <div className="security-info-icon"><LockKeyhole /></div>
              <div><h2>Secure your account</h2><p>Set up an authenticator app such as Google Authenticator, Microsoft Authenticator, or 1Password.</p></div>
              <button className="portal-primary" onClick={beginSetup} disabled={busy}>{busy ? 'Preparing…' : 'Set up MFA'}</button>
            </div>
          ) : (
            <form className="security-form" onSubmit={confirmSetup}>
              <div className="settings-note">Add this secret to your authenticator app. Keep it private; it will only be shown during setup.</div>
              <label>Setup key<code className="mfa-secret">{secret}</code></label>
              <label>6-digit authenticator code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
              <div className="security-actions">
                <button type="button" className="portal-secondary" onClick={() => { setSecret(''); setCode('') }}><X size={15} /> Cancel setup</button>
                <button className="portal-primary" disabled={busy}>{busy ? 'Verifying…' : 'Verify and enable'}</button>
              </div>
            </form>
          )}
        </article>
      )}

      {tab === 'password' && (
        <article className="settings-card password-card">
          <div className="settings-card-heading"><div><h1>Change Password</h1><p>Use a unique password with at least 8 characters.</p></div></div>
          <form className="security-form" onSubmit={changePassword}>
            <label>Current password<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></label>
            <label>New password<input type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></label>
            <label>Confirm new password<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></label>
            <button className="portal-primary" disabled={busy}>{busy ? 'Saving…' : 'Update Password'}</button>
          </form>
        </article>
      )}
    </section>
  )
}
