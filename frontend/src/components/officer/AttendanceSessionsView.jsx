import React, { useEffect, useState } from 'react'
import { CalendarClock, Copy, Plus } from 'lucide-react'
import { api } from '../../lib/api.js'

function localDateTime(date) {
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function addMinutesToLocalDateTime(value, minutes) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  date.setMinutes(date.getMinutes() + minutes)
  return localDateTime(date)
}

export default function AttendanceSessionsView() {
  const [sessions, setSessions] = useState([])
  const [pagination, setPagination] = useState(null)
  const [title, setTitle] = useState('')
  const [sessionDate, setSessionDate] = useState(() => localDateTime(new Date()))
  const [expiryMinutes, setExpiryMinutes] = useState(60)
  const [createdCode, setCreatedCode] = useState('')
  const [createdExpiresAt, setCreatedExpiresAt] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const closesAt = addMinutesToLocalDateTime(sessionDate, expiryMinutes)

  const loadSessions = async () => {
    try {
      const response = await api.getAttendanceSessions()
      setSessions(response.data?.sessions || response.sessions || [])
      setPagination(response.data?.pagination || response.pagination || null)
    } catch (requestError) {
      setError(requestError.message || 'Could not load attendance sessions.')
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { loadSessions() }, [])

  const loadMore = async () => {
    if (!pagination?.hasNextPage || loadingMore) return
    setLoadingMore(true)
    setError('')
    try {
      const response = await api.getAttendanceSessions({ page: pagination.page + 1, limit: pagination.limit })
      const data = response.data || response
      setSessions((items) => [...items, ...(data.sessions || [])])
      setPagination(data.pagination || pagination)
    } catch (requestError) {
      setError(requestError.message || 'Could not load more sessions.')
    } finally {
      setLoadingMore(false)
    }
  }

  const createSession = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setCreatedCode('')
    setCreatedExpiresAt('')
    try {
      const response = await api.createAttendanceSession({ title, sessionDate, closesAt })
      const data = response.data || response
      setCreatedCode(data.sessionCode)
      setCreatedExpiresAt(data.session.closesAt)
      setSessions((items) => [data.session, ...items])
      setTitle('')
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
          <div>
            <strong>Session created.</strong>
            <span>Share this code with attendees now. It cannot be viewed again.</span>
            {createdExpiresAt && <span>Code expires: {new Date(createdExpiresAt).toLocaleString()}</span>}
            <code>{createdCode}</code>
          </div>
          <button className="portal-secondary" onClick={copyCode}><Copy size={15} /> Copy code</button>
        </div>
      )}
      <div className="attendance-management-grid">
        <form className="settings-card security-form" onSubmit={createSession}>
          <div className="settings-card-heading"><div><h1>New Attendance Session</h1><p>An 8-digit code is generated automatically and shown once.</p></div></div>
          <label>Session title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Placement readiness workshop" /></label>
          <label>Session date and time<input required type="datetime-local" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} /></label>
          <label>Code valid for
            <select value={expiryMinutes} onChange={(e) => setExpiryMinutes(Number(e.target.value))}>
              <option value={15}>15 minutes after session start</option>
              <option value={30}>30 minutes after session start</option>
              <option value={60}>1 hour after session start</option>
              <option value={120}>2 hours after session start</option>
            </select>
          </label>
          <p className="settings-note">Code expires at {new Date(closesAt).toLocaleString()}.</p>
          <button className="portal-primary" disabled={saving}><Plus size={16} />{saving ? 'Creating…' : 'Create session'}</button>
        </form>
        <div className="settings-card">
          <div className="settings-card-heading"><div><h1>Your Sessions</h1><p>Open sessions and confirmed attendance counts.</p></div></div>
          {loading ? <p>Loading sessions…</p> : sessions.length === 0 ? <p className="settings-note">No sessions created yet.</p> : (
            <div className="managed-session-list">
              {sessions.map((session) => (
                <article key={session._id} className="managed-session-item">
                  <div>
                    <strong>{session.title}</strong>
                    <span>Starts: {new Date(session.sessionDate).toLocaleString()}</span>
                    {session.closesAt && <span>Code expires: {new Date(session.closesAt).toLocaleString()}</span>}
                  </div>
                  <div className="managed-session-count">{session.attendanceCount || 0} present</div>
                  <span className={session.isOpen === false ? 'portal-status-neutral' : 'portal-status-pill'}>{session.isOpen === false ? 'Closed' : 'Open'}</span>
                </article>
              ))}
              {pagination?.hasNextPage && (
                <button className="portal-secondary" onClick={loadMore} disabled={loadingMore}>
                  {loadingMore ? 'Loading…' : 'Load more sessions'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
