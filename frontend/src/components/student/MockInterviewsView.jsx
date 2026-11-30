import React, { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarDays, MessageSquareText, Trophy } from 'lucide-react'
import { api } from '../../lib/api.js'

export default function MockInterviewsView({ onNavigate }) {
  const [interviews, setInterviews] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getMockInterviews()
      .then((response) => {
        setInterviews(response.data?.interviews || response.interviews || [])
        setPagination(response.data?.pagination || response.pagination || null)
      })
      .catch((requestError) => setError(requestError.message || 'Could not load interview history.'))
      .finally(() => setLoading(false))
  }, [])

  const loadMore = async () => {
    if (!pagination?.hasNextPage || loadingMore) return
    setLoadingMore(true)
    setError('')
    try {
      const response = await api.getMockInterviews({ page: pagination.page + 1, limit: pagination.limit })
      const data = response.data || response
      setInterviews((items) => [...items, ...(data.interviews || [])])
      setPagination(data.pagination || pagination)
    } catch (requestError) {
      setError(requestError.message || 'Could not load more interview history.')
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <section className="portal-page">
      <div className="portal-heading">
        <div className="portal-title-icon"><Trophy /></div>
        <div><h1>Performance History</h1><p>Review your mock interview evaluations and progress.</p></div>
      </div>
      {error && <div className="portal-alert portal-alert-error">{error}</div>}
      {loading ? <div className="portal-empty">Loading interview history…</div> : interviews.length === 0 ? (
        <div className="portal-empty">
          <div className="portal-empty-icon"><MessageSquareText /></div>
          <h2>No Mock Interviews Yet</h2>
          <p>Your scheduled practice sessions and interviewer feedback will appear here.</p>
          <button className="portal-primary" onClick={() => onNavigate('Readiness & Prep')}>Explore Interview Prep <ArrowUpRight size={16} /></button>
        </div>
      ) : (
        <div className="portal-card-grid interview-grid">
          {interviews.map((interview) => (
            <article className="portal-record-card interview-card" key={interview._id}>
              <div className="interview-card-top">
                <div className="portal-small-icon"><MessageSquareText /></div>
                <span className={`portal-status-pill ${interview.status === 'completed' ? '' : 'portal-status-neutral'}`}>
                  {interview.status}
                </span>
              </div>
              <h2>{interview.title}</h2>
              <div className="portal-record-meta">
                <span><CalendarDays size={15} />{new Date(interview.scheduledAt).toLocaleDateString()}</span>
              </div>
              {interview.score !== null && interview.score !== undefined && (
                <div className="interview-score"><strong>{interview.score}</strong><span>/ 100</span></div>
              )}
              {interview.feedback && <p className="portal-record-description">{interview.feedback}</p>}
            </article>
          ))}
        </div>
      )}
      {!loading && pagination?.hasNextPage && (
        <button className="portal-secondary interview-prep-link" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading…' : 'Load more interviews'}
        </button>
      )}
      {!loading && interviews.length > 0 && (
        <button className="portal-secondary interview-prep-link" onClick={() => onNavigate('Readiness & Prep')}>
          Continue interview preparation <ArrowUpRight size={15} />
        </button>
      )}
    </section>
  )
}
