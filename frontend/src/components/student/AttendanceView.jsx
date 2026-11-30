import React, { useEffect, useState } from 'react'
import { CalendarClock, CheckCircle2, Clock3, History, ShieldCheck } from 'lucide-react'
import { api } from '../../lib/api.js'

export default function AttendanceView({ profile }) {
  const [tab, setTab] = useState('mark')
  const [sessions, setSessions] = useState([])
  const [history, setHistory] = useState([])
  const [sessionsPagination, setSessionsPagination] = useState(null)
  const [historyPagination, setHistoryPagination] = useState(null)
  const [sessionCode, setSessionCode] = useState('')
  const [uniqueNumber, setUniqueNumber] = useState(profile?.rollNumber || '')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loadingMore, setLoadingMore] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadAttendance = async () => {
    try {
      const [sessionsResponse, historyResponse] = await Promise.all([
        api.getAttendanceSessions(),
        api.getAttendanceHistory()
      ])
      setSessions(sessionsResponse.data?.sessions || sessionsResponse.sessions || [])
      setHistory(historyResponse.data?.history || historyResponse.history || [])
      setSessionsPagination(sessionsResponse.data?.pagination || sessionsResponse.pagination || null)
      setHistoryPagination(historyResponse.data?.pagination || historyResponse.pagination || null)
    } catch (requestError) {
      setError(requestError.message || 'Could not load attendance.')
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { loadAttendance() }, [])

  const loadMore = async (target) => {
    const pagination = target === 'sessions' ? sessionsPagination : historyPagination
    if (!pagination?.hasNextPage || loadingMore) return
    setLoadingMore(target)
    setError('')
    try {
      if (target === 'sessions') {
        const response = await api.getAttendanceSessions({ page: pagination.page + 1, limit: pagination.limit })
        const data = response.data || response
        setSessions((items) => [...items, ...(data.sessions || [])])
        setSessionsPagination(data.pagination || pagination)
      } else {
        const response = await api.getAttendanceHistory({ page: pagination.page + 1, limit: pagination.limit })
        const data = response.data || response
        setHistory((items) => [...items, ...(data.history || [])])
        setHistoryPagination(data.pagination || pagination)
      }
    } catch (requestError) {
      setError(requestError.message || 'Could not load more attendance records.')
    } finally {
      setLoadingMore('')
    }
  }
  const submitAttendance = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')
    try {
      const response = await api.checkInAttendance({ sessionCode, uniqueNumber })
      setMessage(response.message || 'Attendance confirmed.')
      setSessionCode('')
      await loadAttendance()
    } catch (requestError) {
      setError(requestError.message || 'Could not confirm attendance.')
    } finally {
      setSubmitting(false)
    }
  }

  const historyIds = new Set(history.map((record) => record.session?._id))

  return (
    <section className="portal-page">
      <div className="portal-heading">
        <div className="portal-title-icon"><CalendarClock /></div>
        <div><h1>Attendance Protocol</h1><p>Record and track your session presence.</p></div>
      </div>
      <div className="portal-tabs">
        <button className={tab === 'mark' ? 'active' : ''} onClick={() => setTab('mark')}><ShieldCheck size={16} /> Mark Attendance</button>
        <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}><History size={16} /> My History</button>
      </div>
      {error && <div className="portal-alert portal-alert-error">{error}</div>}
      {message && <div className="portal-alert portal-alert-success"><CheckCircle2 size={17} />{message}</div>}
      {loading ? <div className="portal-empty">Loading attendance…</div> : tab === 'mark' ? (
        <div className="attendance-panel">
          <div className="attendance-panel-accent" />
          <h2>Session Log-In</h2>
          <p>Enter the active session code announced by your instructor to verify presence.</p>
          {sessions.length === 0 ? (
            <div className="attendance-no-session">
              <Clock3 size={19} />
              <span>No active attendance sessions right now. Enter the code shared by your instructor when a session opens.</span>
            </div>
          ) : (
            <div className="attendance-open-sessions">
              {sessions.map((session) => (
                <div className="attendance-session-row" key={session._id}>
                  <div><strong>{session.title}</strong><span>{new Date(session.sessionDate).toLocaleString()}</span></div>
                  <span className={session.hasAttended || historyIds.has(session._id) ? 'portal-status-pill' : 'portal-status-neutral'}>
                    {session.hasAttended || historyIds.has(session._id) ? 'Present' : `Closes ${new Date(session.closesAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                  </span>
                </div>
              ))}
              {sessionsPagination?.hasNextPage && (
                <button className="portal-secondary" onClick={() => loadMore('sessions')} disabled={Boolean(loadingMore)}>
                  {loadingMore === 'sessions' ? 'Loading…' : 'Load more sessions'}
                </button>
              )}
            </div>
          )}
          <form className="attendance-form" onSubmit={submitAttendance}>
            <label>Session code
              <input required autoComplete="off" maxLength={12} value={sessionCode} onChange={(e) => setSessionCode(e.target.value.toUpperCase())} placeholder="e.g. 12345678" />
            </label>
            <label>Your unique number
              <input required autoComplete="off" value={uniqueNumber} onChange={(e) => setUniqueNumber(e.target.value.toUpperCase())} placeholder="e.g. CSE2024001" />
            </label>
            <button className="portal-primary attendance-submit" disabled={submitting}>{submitting ? 'Confirming…' : 'Confirm Attendance'}</button>
          </form>
        </div>
      ) : (
        <div className="attendance-history">
          {history.length === 0 ? (
            <div className="portal-empty"><div className="portal-empty-icon"><History /></div><h2>No Attendance Records</h2><p>Your confirmed sessions will appear here.</p></div>
          ) : history.map((record) => (
            <article className="attendance-history-row" key={record._id}>
              <div className="portal-small-icon"><CalendarClock /></div>
              <div><h3>{record.session?.title || 'Attendance Session'}</h3><p>{new Date(record.session?.sessionDate || record.markedAt).toLocaleString()}</p></div>
              <span className="portal-status-pill"><CheckCircle2 size={14} /> Present</span>
            </article>
          ))}
          {historyPagination?.hasNextPage && (
            <button className="portal-secondary" onClick={() => loadMore('history')} disabled={Boolean(loadingMore)}>
              {loadingMore === 'history' ? 'Loading…' : 'Load more history'}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
