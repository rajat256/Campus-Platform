import React, { useEffect, useState } from 'react'
import { KeyRound, Mail, Shield, ShieldCheck, Smartphone, UserRound, X } from 'lucide-react'
import { api } from '../../lib/api.js'

export default function SettingsView({ user, profile, onEditProfile }) {
  const [tab, setTab] = useState('profile')
  const [security, setSecurity] = useState({ mfaEnabled: Boolean(user?.mfaEnabled) })
  const [selectedMfaMethod, setSelectedMfaMethod] = useState('email')
  const [secret, setSecret] = useState('')
  const [emailSetupPending, setEmailSetupPending] = useState(false)
  const [disableEmailCodeSent, setDisableEmailCodeSent] = useState(false)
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

  const beginSetup = async (method = selectedMfaMethod) => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const response = await api.beginMfaSetup(method)
      setSecret(method === 'authenticator' ? response.data?.secret || response.secret || '' : '')
      setEmailSetupPending(method === 'email')
      setCode('')
      if (method === 'email') setMessage('A verification code has been sent to your email.')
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
      setSecurity((current) => ({
        ...current,
        mfaEnabled: true,
        mfaMethod: selectedMfaMethod
      }))
      setSecret('')
      setEmailSetupPending(false)
      setCode('')
      setMessage('Multi-factor authentication is enabled.')
    } catch (requestError) {
      setError(requestError.message || 'Could not verify the authenticator code.')
    } finally {
      setBusy(false)
    }
  }

  const sendDisableEmailCode = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await api.sendMfaDisableCode()
      setDisableEmailCodeSent(true)
      setMessage('A verification code has been sent to your email.')
    } catch (requestError) {
      setError(requestError.message || 'Could not send an email verification code.')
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
      setSecurity((current) => ({ ...current, mfaEnabled: false, mfaMethod: 'authenticator' }))
      setCurrentPassword('')
      setCode('')
      setDisableEmailCodeSent(false)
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
        <div className="mfa-settings">
          <div className={`mfa-status-banner ${security.mfaEnabled ? 'is-enabled' : ''}`}>
            {security.mfaEnabled ? <ShieldCheck size={19} /> : <Shield size={19} />}
            <div>
              <strong>{security.mfaEnabled ? 'MFA is enabled' : 'MFA is not enabled'}</strong>
              <p>
                {security.mfaEnabled
                  ? `Your account uses ${security.mfaMethod === 'email' ? 'email verification codes' : 'an authenticator app'} for sign-in.`
                  : 'Set up multi-factor authentication to secure your account.'}
              </p>
            </div>
          </div>

          {security.mfaEnabled ? (
            <article className="settings-card">
              <div className="settings-card-heading">
                <div><h1>Multi-Factor Authentication</h1><p>Confirm your identity before disabling this security feature.</p></div>
                <span className="portal-status-pill">Enabled</span>
              </div>
              <form className="security-form mfa-verification-form" onSubmit={disableMfa}>
                <label>Current password<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></label>
                {security.mfaMethod === 'email' && !disableEmailCodeSent ? (
                  <button type="button" className="portal-secondary" onClick={sendDisableEmailCode} disabled={busy}>
                    {busy ? 'Sending code…' : 'Send email verification code'}
                  </button>
                ) : (
                  <label>
                    {security.mfaMethod === 'email' ? 'Email verification code' : 'Authenticator code'}
                    <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
                  </label>
                )}
                <button className="portal-danger-button" disabled={busy || (security.mfaMethod === 'email' && !disableEmailCodeSent)}>
                  {busy ? 'Updating…' : 'Disable MFA'}
                </button>
              </form>
            </article>
          ) : (
            <article className="settings-card mfa-setup-card">
              <div className="settings-card-heading">
                <div>
                  <h1>Setup Multi-Factor Authentication</h1>
                  <p>Add an extra layer of security to your account with MFA. Choose between Email OTP or Authenticator App.</p>
                </div>
              </div>

              {emailSetupPending ? (
                <form className="security-form mfa-verification-form" onSubmit={confirmSetup}>
                  <p className="settings-note">Enter the 6-digit code sent to your account email. The code expires in 10 minutes.</p>
                  <label>Email verification code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
                  <div className="security-actions">
                    <button type="button" className="portal-secondary" onClick={() => { setEmailSetupPending(false); setCode('') }}><X size={15} /> Cancel setup</button>
                    <button className="portal-primary" disabled={busy}>{busy ? 'Verifying…' : 'Verify and enable'}</button>
                  </div>
                </form>
              ) : secret ? (
                <form className="security-form mfa-verification-form" onSubmit={confirmSetup}>
                  <p className="settings-note">Add this secret to your authenticator app. Keep it private; it will only be shown during setup.</p>
                  <label>Setup key<code className="mfa-secret">{secret}</code></label>
                  <label>6-digit authenticator code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
                  <div className="security-actions">
                    <button type="button" className="portal-secondary" onClick={() => { setSecret(''); setCode('') }}><X size={15} /> Cancel setup</button>
                    <button className="portal-primary" disabled={busy}>{busy ? 'Verifying…' : 'Verify and enable'}</button>
                  </div>
                </form>
              ) : (
                <>
                  <h2 className="mfa-method-heading">Select MFA Method</h2>
                  <div className="mfa-method-grid">
                    <button
                      type="button"
                      aria-pressed={selectedMfaMethod === 'email'}
                      className={`mfa-method-option ${selectedMfaMethod === 'email' ? 'selected' : ''}`}
                      onClick={() => setSelectedMfaMethod('email')}
                    >
                      <Mail size={24} />
                      <span><strong>Email OTP</strong><small>Get codes via email</small></span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={selectedMfaMethod === 'authenticator'}
                      className={`mfa-method-option ${selectedMfaMethod === 'authenticator' ? 'selected' : ''}`}
                      onClick={() => setSelectedMfaMethod('authenticator')}
                    >
                      <Smartphone size={24} />
                      <span><strong>Authenticator App</strong><small>Use Google/Microsoft Authenticator</small></span>
                    </button>
                  </div>
                  <button
                    className="portal-secondary mfa-setup-action"
                    onClick={() => beginSetup(selectedMfaMethod)}
                    disabled={busy}
                  >
                    {busy
                      ? 'Preparing setup…'
                      : selectedMfaMethod === 'email'
                        ? 'Setup Email MFA'
                        : 'Setup Authenticator App'}
                  </button>
                </>
              )}
            </article>
          )}
        </div>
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
