import React, { useEffect, useState } from 'react'
import { CalendarDays, MessageSquareText, Plus, Save } from 'lucide-react'
import { api } from '../../lib/api.js'

export default function MockInterviewManagement() {
  const [students, setStudents] = useState([])
  const [interviews, setInterviews] = useState([])
  const [studentsPagination, setStudentsPagination] = useState(null)
  const [interviewsPagination, setInterviewsPagination] = useState(null)
  const [studentId, setStudentId] = useState('')
  const [title, setTitle] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [reviews, setReviews] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadingMore, setLoadingMore] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = async () => {
    try {
      const [studentsResponse, interviewsResponse] = await Promise.all([
        api.getMockInterviewStudents(),
        api.getManagedMockInterviews()
      ])
      setStudents(studentsResponse.data?.students || studentsResponse.students || [])
      setInterviews(interviewsResponse.data?.interviews || interviewsResponse.interviews || [])
      setStudentsPagination(studentsResponse.data?.pagination || studentsResponse.pagination || null)
      setInterviewsPagination(interviewsResponse.data?.pagination || interviewsResponse.pagination || null)
    } catch (requestError) {
      setError(requestError.message || 'Could not load mock interviews.')
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { loadData() }, [])

  const loadMore = async (target) => {
    const pagination = target === 'students' ? studentsPagination : interviewsPagination
    if (!pagination?.hasNextPage || loadingMore) return
    setLoadingMore(target)
    setError('')
    try {
      if (target === 'students') {
        const response = await api.getMockInterviewStudents({ page: pagination.page + 1, limit: pagination.limit })
        const data = response.data || response
        setStudents((items) => [...items, ...(data.students || [])])
        setStudentsPagination(data.pagination || pagination)
      } else {
        const response = await api.getManagedMockInterviews({ page: pagination.page + 1, limit: pagination.limit })
        const data = response.data || response
        setInterviews((items) => [...items, ...(data.interviews || [])])
        setInterviewsPagination(data.pagination || pagination)
      }
    } catch (requestError) {
      setError(requestError.message || 'Could not load more records.')
    } finally {
      setLoadingMore('')
    }
  }

  const schedule = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const response = await api.createMockInterview({ studentId, title, scheduledAt })
      setInterviews((items) => [response.data?.interview || response.interview, ...items])
      setTitle('')
      setScheduledAt('')
      setMessage('Mock interview scheduled.')
    } catch (requestError) {
      setError(requestError.message || 'Could not schedule this interview.')
    } finally {
      setSaving(false)
    }
  }

  const saveReview = async (interview) => {
    const review = reviews[interview._id] || {}
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const response = await api.updateMockInterview(interview._id, {
        score: review.score === undefined ? interview.score : review.score,
        feedback: review.feedback === undefined ? interview.feedback : review.feedback
      })
      const saved = response.data?.interview || response.interview
      setInterviews((items) => items.map((item) => item._id === saved._id ? { ...item, ...saved } : item))
      setMessage('Interview evaluation saved.')
    } catch (requestError) {
      setError(requestError.message || 'Could not save this evaluation.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="portal-page">
      <div className="portal-heading">
        <div className="portal-title-icon"><MessageSquareText /></div>
        <div><h1>Mock Interviews</h1><p>Schedule practice sessions and record student feedback.</p></div>
      </div>
      {error && <div className="portal-alert portal-alert-error">{error}</div>}
      {message && <div className="portal-alert portal-alert-success">{message}</div>}
      <div className="attendance-management-grid">
        <form className="settings-card security-form" onSubmit={schedule}>
          <div className="settings-card-heading"><div><h1>Schedule a Session</h1><p>Students will see the session in their performance history.</p></div></div>
          <label>Student
            <select required value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              <option value="">Select a student</option>
              {students.map((student) => <option key={student._id} value={student._id}>{student.name} — {student.email}</option>)}
            </select>
          </label>
          {studentsPagination?.hasNextPage && (
            <button type="button" className="portal-secondary" onClick={() => loadMore('students')} disabled={Boolean(loadingMore)}>
              {loadingMore === 'students' ? 'Loading…' : 'Load more students'}
            </button>
          )}
          <label>Interview title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Mock-1 Technical Interview" /></label>
          <label>Date and time<input required type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} /></label>
          <button className="portal-primary" disabled={saving}><Plus size={16} />{saving ? 'Scheduling…' : 'Schedule interview'}</button>
        </form>
        <div className="settings-card">
          <div className="settings-card-heading"><div><h1>Scheduled Interviews</h1><p>Add a score and feedback after each interview.</p></div></div>
          {loading ? <p>Loading interviews…</p> : interviews.length === 0 ? <p className="settings-note">No mock interviews scheduled yet.</p> : (
            <div className="managed-session-list">
              {interviews.map((interview) => (
                <article className="managed-review-item" key={interview._id}>
                  <div className="managed-review-heading">
                    <div><strong>{interview.title}</strong><span>{interview.student?.name || 'Student'} · {new Date(interview.scheduledAt).toLocaleString()}</span></div>
                    <span className={interview.status === 'completed' ? 'portal-status-pill' : 'portal-status-neutral'}>{interview.status}</span>
                  </div>
                  {interview.status !== 'cancelled' && (
                    <div className="managed-review-form">
                      <label>Score (0–100)<input type="number" min="0" max="100" value={reviews[interview._id]?.score ?? interview.score ?? ''} onChange={(e) => setReviews((items) => ({ ...items, [interview._id]: { ...items[interview._id], score: e.target.value === '' ? '' : Number(e.target.value) } }))} /></label>
                      <label>Feedback<textarea rows="2" maxLength={3000} value={reviews[interview._id]?.feedback ?? interview.feedback ?? ''} onChange={(e) => setReviews((items) => ({ ...items, [interview._id]: { ...items[interview._id], feedback: e.target.value } }))} /></label>
                      <button className="portal-secondary" onClick={() => saveReview(interview)} disabled={saving}><Save size={14} /> Save evaluation</button>
                    </div>
                  )}
                  {interview.score !== null && interview.score !== undefined && <span className="managed-review-score"><CalendarDays size={13} /> Score: {interview.score}/100</span>}
                </article>
              ))}
              {interviewsPagination?.hasNextPage && (
                <button className="portal-secondary" onClick={() => loadMore('interviews')} disabled={Boolean(loadingMore)}>
                  {loadingMore === 'interviews' ? 'Loading…' : 'Load more interviews'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
