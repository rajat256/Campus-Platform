import React, { useEffect, useState } from 'react'
import { CalendarClock, Copy, Plus } from 'lucide-react'
import { api } from '../../lib/api.js'

function localDateTime(date) {
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export default function AttendanceSessionsView() {
  const [sessions, setSessions] = useState([])
  const [title, setTitle] = useState('')
  const [sessionDate, setSessionDate] = useState(localDateTime(new Date()))
  const [closesAt, setClosesAt] = useState(localDateTime(new Date(Date.now() + 60 * 60 * 1000)))
  const [sessionCode, setSessionCode] = useState('')
  const [createdCode, setCreatedCode] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadSessions = async () => {
    try {
      const response = await api.getAttendanceSessions()
      setSessions(response.data?.sessions || response.sessions || [])
    } catch (requestError) {
      setError(requestError.message || 'Could not load attendance sessions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadSessions() }, [])

  const createSession = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setCreatedCode('')
    try {
      const response = await api.createAttendanceSession({ title, sessionDate, closesAt, sessionCode })
      const data = response.data || response
      setCreatedCode(data.sessionCode)
      setSessions((items) => [data.session, ...items])
      setTitle('')
      setSessionCode('')
    } catch (requestError) {
      setError(requestError.message || 'Could not create this session.')
    } finally {
      setSaving(false)
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(createdCode)
    } catch {
      setError('Could not copy the code. Select and copy it manually.')
    }
  }

  return (
    <section className="portal-page">
      <div className="portal-heading">
        <div className="portal-title-icon"><CalendarClock /></div>
        <div><h1>Attendance Sessions</h1><p>Create a session and share its code with students.</p></div>
      </div>
      {error && <div className="portal-alert portal-alert-error">{error}</div>}
      {createdCode && (
        <div className="portal-alert portal-alert-success attendance-created-code">
          <div><strong>Session created.</strong><span>Share this code with attendees now. It cannot be viewed again.</span><code>{createdCode}</code></div>
          <button className="portal-secondary" onClick={copyCode}><Copy size={15} /> Copy code</button>
        </div>
      )}
      <div className="attendance-management-grid">
        <form className="settings-card security-form" onSubmit={createSession}>
          <div className="settings-card-heading"><div><h1>New Attendance Session</h1><p>Session codes are stored as hashes.</p></div></div>
          <label>Session title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Placement readiness workshop" /></label>
          <label>Session date and time<input required type="datetime-local" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} /></label>
          <label>Code valid until<input required type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} /></label>
          <label>Attendance code<input required minLength={4} maxLength={12} pattern="[A-Za-z0-9]{4,12}" value={sessionCode} onChange={(e) => setSessionCode(e.target.value.toUpperCase())} placeholder="4–12 letters or numbers" /></label>
          <button className="portal-primary" disabled={saving}><Plus size={16} />{saving ? 'Creating…' : 'Create session'}</button>
        </form>
        <div className="settings-card">
          <div className="settings-card-heading"><div><h1>Your Sessions</h1><p>Open sessions and confirmed attendance counts.</p></div></div>
          {loading ? <p>Loading sessions…</p> : sessions.length === 0 ? <p className="settings-note">No sessions created yet.</p> : (
            <div className="managed-session-list">
              {sessions.map((session) => (
                <article key={session._id} className="managed-session-item">
                  <div><strong>{session.title}</strong><span>{new Date(session.sessionDate).toLocaleString()}</span></div>
                  <div className="managed-session-count">{session.attendanceCount || 0} present</div>
                  <span className={session.isOpen === false ? 'portal-status-neutral' : 'portal-status-pill'}>{session.isOpen === false ? 'Closed' : 'Open'}</span>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
