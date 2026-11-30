import React, { useState, useEffect } from 'react'
import {
  Layers,
  Plus,
  Clock,
  Check,
  Users,
  X,
  MapPin,
  Award
} from 'lucide-react'
import { api } from '../../lib/api.js'

export default function RoundsManagement({ drives = [], applications = [] }) {
  const [selectedDriveId, setSelectedDriveId] = useState(drives[0]?._id || '')
  const [rounds, setRounds] = useState([])
  const [loading, setLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedRoundForCandidates, setSelectedRoundForCandidates] = useState(null)
  const [selectedRoundForResults, setSelectedRoundForResults] = useState(null)

  // New Round Form
  const [roundName, setRoundName] = useState('')
  const [roundType, setRoundType] = useState('technical')
  const [venue, setVenue] = useState('Google Meet (Virtual Room)')
  const [scheduledDate, setScheduledDate] = useState(
    () => new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0]
  )
  const [submitting, setSubmitting] = useState(false)
  const [createError, setCreateError] = useState('')
  const [error, setError] = useState('')

  // Add Candidates State
  const [selectedCandidateAppIds, setSelectedCandidateAppIds] = useState([])

  // Result Editing State inside modal
  const [activeCandidateScore, setActiveCandidateScore] = useState({})
  const [activeCandidateFeedback, setActiveCandidateFeedback] = useState({})

  // Fetch live rounds whenever drive selection changes
  const fetchRounds = async (driveId) => {
    if (!driveId) {
      setRounds([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await api.getRounds(driveId)
      setRounds(res.data?.rounds || res.rounds || [])
    } catch (requestError) {
      setError(requestError.message || 'Could not load interview rounds.')
      setRounds([])
    } finally {
      setLoading(false)
    }
  }

  /* eslint-disable react/set-state-in-effect */
  useEffect(() => {
    if (selectedDriveId) {
      fetchRounds(selectedDriveId)
    }
  }, [selectedDriveId])
  /* eslint-enable react/set-state-in-effect */

  // Create Round
  const handleCreateRound = async (e) => {
    e.preventDefault()
    if (!roundName.trim()) return
    if (!selectedDriveId) {
      setCreateError('Select a placement drive before creating a round.')
      return
    }
    setCreateError('')
    setSubmitting(true)
    try {
      const res = await api.createRound({
        driveId: selectedDriveId,
        name: roundName.trim(),
        type: roundType,
        venue,
        scheduledDate: new Date(scheduledDate).toISOString()
      })
      const newRound = res.data?.round || res.round
      if (newRound) {
        setRounds([...rounds, newRound])
      }
      setShowCreateModal(false)
      setRoundName('')
    } catch (requestError) {
      setCreateError(requestError.message || 'Could not create this interview round.')
    } finally {
      setSubmitting(false)
    }
  }

  // Add Candidates to Round
  const handleAddCandidates = async () => {
    if (!selectedRoundForCandidates || selectedCandidateAppIds.length === 0) return
    setSubmitting(true)
    setError('')
    try {
      await api.addCandidatesToRound(selectedRoundForCandidates._id, selectedCandidateAppIds)
      await fetchRounds(selectedDriveId)
      setSelectedRoundForCandidates(null)
      setSelectedCandidateAppIds([])
    } catch (requestError) {
      setError(requestError.message || 'Could not add candidates to this round.')
    } finally {
      setSubmitting(false)
    }
  }

  // Record Candidate Result
  const handleUpdateResult = async (roundId, candidateId, resultStatus) => {
    setError('')
    try {
      await api.updateCandidateResult(roundId, candidateId, {
        result: resultStatus,
        attendance: 'present',
        score: activeCandidateScore[candidateId] || undefined,
        feedback: activeCandidateFeedback[candidateId] || undefined
      })
      await fetchRounds(selectedDriveId)
    } catch (requestError) {
      setError(requestError.message || 'Could not update the candidate result.')
    }
  }

  // Complete Round
  const handleCompleteRound = async (roundId) => {
    setError('')
    try {
      await api.completeRound(roundId)
      setRounds(
        rounds.map((r) =>
          (r._id || r.id) === roundId ? { ...r, isCompleted: true } : r
        )
      )
    } catch (requestError) {
      setError(requestError.message || 'Could not complete the interview round.')
    }
  }

  // Filter applications for current drive
  const driveApplications = applications.filter(
    (a) => (a.drive?._id || a.drive) === selectedDriveId
  )

  const selectedDrive = drives.find((d) => d._id === selectedDriveId)

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Interview Rounds Coordinator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Schedule interview stages, manage qualified candidate pools, and record real-time evaluation feedback.
          </p>
        </div>

        {error && <div className="portal-alert portal-alert-error" role="alert">{error}</div>}

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedDriveId}
            onChange={(e) => setSelectedDriveId(e.target.value)}
            className="px-3.5 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 shadow-xs"
          >
            {drives.map((d) => (
              <option key={d._id} value={d._id}>
                {d.title} ({d.company?.name})
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/25 transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Schedule New Round
          </button>
        </div>
      </div>

      {/* Selected Drive Context Pill */}
      {selectedDrive && (
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              {selectedDrive.company?.name?.[0] || 'C'}
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">{selectedDrive.title}</span>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                {selectedDrive.company?.name} • Package: ₹{selectedDrive.ctc?.minLpa} - {selectedDrive.ctc?.maxLpa} LPA
              </span>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
            {rounds.length} Interview Rounds Scheduled
          </span>
        </div>
      )}

      {/* Rounds Workflow Timeline */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center text-slate-400">Loading interview rounds...</div>
        ) : rounds.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
            <Layers className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Rounds Scheduled Yet</h4>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Create Round 1 (Online Assessment or Technical Interview) for this drive.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition cursor-pointer"
            >
              + Create Round 1
            </button>
          </div>
        ) : (
          rounds.map((round) => {
            const candidates = round.candidates || []
            const qualifiedCount = candidates.filter((c) => c.result === 'qualified').length

            return (
              <div
                key={round._id || round.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-extrabold text-indigo-600 dark:text-indigo-400 text-lg shrink-0">
                      R{round.roundNumber}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{round.name}</h3>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          round.isCompleted
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
                            : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                        }`}>
                          {round.isCompleted ? 'COMPLETED' : 'IN PROGRESS'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(round.scheduledDate).toLocaleDateString()}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{round.venueOrMeetingUrl || round.venue || round.type}</span>
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => setSelectedRoundForCandidates(round)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-600/15 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-600/25 border border-indigo-200 dark:border-indigo-500/30 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5" />
                      Add Candidates
                    </button>

                    <button
                      onClick={() => setSelectedRoundForResults(round)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Award className="w-3.5 h-3.5" />
                      Evaluate Candidates ({candidates.length})
                    </button>

                    {!round.isCompleted && (
                      <button
                        onClick={() => handleCompleteRound(round._id || round.id)}
                        className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Complete Round
                      </button>
                    )}
                  </div>
                </div>

                {/* Candidate Summary Chips */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Pool: <strong className="text-slate-800 dark:text-slate-200">{candidates.length} Appeared</strong>
                  </span>
                  <span>
                    Qualified: <strong className="text-emerald-600 dark:text-emerald-400">{qualifiedCount} Advanced</strong>
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Schedule Round Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Schedule Interview Round
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRound} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Round Title / Stage Name
                </label>
                <input
                  type="text"
                  required
                  value={roundName}
                  onChange={(e) => setRoundName(e.target.value)}
                  placeholder="e.g. Technical Round 1: Data Structures"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Format / Round Type
                </label>
                <select
                  value={roundType}
                  onChange={(e) => setRoundType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="coding">Online Assessment / Coding Test</option>
                  <option value="technical">Technical Interview (DSA & System Design)</option>
                  <option value="managerial">Managerial & System Fitment</option>
                  <option value="hr">Executive HR Discussion</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Platform / Venue
                </label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="e.g. Google Meet Link / Placement Block Room 204"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Scheduled Date
                </label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {createError && (
                <div className="portal-alert portal-alert-error" role="alert">
                  {createError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Create Round'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Candidates Selection Modal */}
      {selectedRoundForCandidates && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Candidates to {selectedRoundForCandidates.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select shortlisted applicants from this drive to enroll into this interview round.
                </p>
              </div>
              <button onClick={() => setSelectedRoundForCandidates(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {driveApplications.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No applications found for this drive.</p>
              ) : (
                driveApplications.map((app) => {
                  const student = app.student || {}
                  const isChecked = selectedCandidateAppIds.includes(app._id)

                  return (
                    <label
                      key={app._id}
                      className={`p-3 rounded-2xl border flex items-center justify-between text-xs cursor-pointer transition ${
                        isChecked
                          ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-500 text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setSelectedCandidateAppIds(selectedCandidateAppIds.filter((id) => id !== app._id))
                            } else {
                              setSelectedCandidateAppIds([...selectedCandidateAppIds, app._id])
                            }
                          }}
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                        <div>
                          <span className="font-bold block">{student.name || 'Candidate Student'}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {student.email} • CGPA: {student.profile?.cgpa || '7.8'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-slate-500">{app.status}</span>
                    </label>
                  )
                })
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedRoundForCandidates(null)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={selectedCandidateAppIds.length === 0 || submitting}
                onClick={handleAddCandidates}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Enrolling...' : `Enroll Selected (${selectedCandidateAppIds.length})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evaluate Candidates Modal */}
      {selectedRoundForResults && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Evaluate Candidates • {selectedRoundForResults.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Record candidate performance scores and qualify them for the next round.
                </p>
              </div>
              <button onClick={() => setSelectedRoundForResults(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-3">
              {(selectedRoundForResults.candidates || []).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  No candidates enrolled in this round yet. Use "Add Candidates" to enroll shortlisted students.
                </p>
              ) : (
                (selectedRoundForResults.candidates || []).map((cand) => {
                  const student = cand.student || {}
                  const isQualified = cand.result === 'qualified'
                  const isRejected = cand.result === 'disqualified'

                  return (
                    <div
                      key={cand._id || cand.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-sm text-slate-900 dark:text-white">{student.name}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block">{student.email}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          isQualified
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-300'
                            : isRejected
                            ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-300'
                            : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-300'
                        }`}>
                          {cand.result?.toUpperCase() || 'PENDING'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <input
                          type="number"
                          placeholder="Score (0-100)..."
                          value={activeCandidateScore[cand._id] ?? cand.score ?? ''}
                          onChange={(e) =>
                            setActiveCandidateScore({ ...activeCandidateScore, [cand._id]: e.target.value })
                          }
                          className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        />
                        <input
                          type="text"
                          placeholder="Feedback / Strengths..."
                          value={activeCandidateFeedback[cand._id] ?? cand.feedback ?? ''}
                          onChange={(e) =>
                            setActiveCandidateFeedback({ ...activeCandidateFeedback, [cand._id]: e.target.value })
                          }
                          className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          onClick={() => handleUpdateResult(selectedRoundForResults._id, cand._id, 'disqualified')}
                          className="px-3 py-1 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 text-xs font-semibold transition cursor-pointer"
                        >
                          Disqualify
                        </button>
                        <button
                          onClick={() => handleUpdateResult(selectedRoundForResults._id, cand._id, 'qualified')}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                        >
                          Qualify Candidate
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedRoundForResults(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
