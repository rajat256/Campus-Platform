import React, { useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  Building2,
  Calendar,
  X
} from 'lucide-react'

export default function EligibilityModal({ drive, profile, onApply, onClose }) {
  const [coverNote, setCoverNote] = useState('')
  const [applying, setApplying] = useState(false)

  if (!drive) return null

  // Evaluate Server-Side Eligibility Criteria
  const studentCgpa = Number(profile?.cgpa || 0)
  const studentBacklogs = Number(profile?.activeBacklogs || 0)
  const studentBranch = (profile?.branch || '').toUpperCase()
  const studentBatch = Number(profile?.graduationBatch || 2027)

  const minCgpa = Number(drive.eligibility?.minimumCgpa ?? drive.eligibility?.minCgpa ?? 6.0)
  const maxBacklogs = Number(drive.eligibility?.maximumBacklogs ?? drive.eligibility?.maxActiveBacklogs ?? 0)
  const eligibleBranches = [
    ...(drive.eligibility?.allowedBranches || []),
    ...(drive.eligibility?.departments || []).flatMap((department) =>
      typeof department === 'string' ? [department] : department ? [department.code, department.name] : []
    )
  ].map((branch) => String(branch).toUpperCase())
  const eligibleBatches = drive.eligibility?.allowedBatches || drive.eligibility?.graduationBatches || [2027]

  const criteria = [
    {
      label: 'Minimum CGPA Required',
      required: `${minCgpa} CGPA`,
      actual: `${studentCgpa.toFixed(2)} CGPA`,
      passed: studentCgpa >= minCgpa,
      failReason: `Your CGPA (${studentCgpa}) is below the minimum required ${minCgpa}.`
    },
    {
      label: 'Maximum Active Backlogs Allowed',
      required: `Max ${maxBacklogs}`,
      actual: `${studentBacklogs} active`,
      passed: studentBacklogs <= maxBacklogs,
      failReason: `You have ${studentBacklogs} active backlogs (max permitted: ${maxBacklogs}).`
    },
    {
      label: 'Eligible Engineering Branches',
      required: eligibleBranches.join(', ') || 'All Branches',
      actual: studentBranch || 'Not specified',
      passed: eligibleBranches.length === 0 || eligibleBranches.some((b) => studentBranch.includes(b)),
      failReason: `Your branch (${studentBranch}) is not in the eligible branches list.`
    },
    {
      label: 'Graduation Batch',
      required: eligibleBatches.join(', ') || 'Any Batch',
      actual: `${studentBatch}`,
      passed: eligibleBatches.length === 0 || eligibleBatches.includes(studentBatch),
      failReason: `Your graduation batch (${studentBatch}) is not invited for this drive.`
    }
  ]

  const isEligible = criteria.every((c) => c.passed)

  const handleApply = async () => {
    if (!isEligible) return
    setApplying(true)
    try {
      await onApply(drive._id, coverNote)
      onClose()
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 transition-colors">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50/70 dark:bg-slate-950/50">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-extrabold text-lg">
              {drive.company?.name?.[0] || 'C'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {drive.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                <Building2 className="w-3.5 h-3.5" /> {drive.company?.name} • 
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">₹{drive.ctc?.minLpa} - {drive.ctc?.maxLpa} LPA</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Eligibility Banner */}
          <div className={`p-4 rounded-2xl border flex items-center gap-3.5 ${
            isEligible
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
          }`}>
            {isEligible ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <div>
              <h4 className="text-sm font-bold">
                {isEligible ? 'You Are Eligible to Apply!' : 'Not Eligible for this Drive'}
              </h4>
              <p className="text-xs opacity-90 mt-0.5">
                {isEligible
                  ? 'Your academic credentials satisfy all eligibility criteria defined by the placement department.'
                  : 'Your academic profile does not meet one or more company requirements.'}
              </p>
            </div>
          </div>

          {/* Detailed Criteria Checklist */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Eligibility Verification Breakdown
            </h4>
            <div className="space-y-2">
              {criteria.map((c, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border flex items-start justify-between text-xs transition ${
                    c.passed
                      ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-1.5">
                      {c.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                      <span>{c.label}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                      Requirement: <span className="font-medium text-slate-700 dark:text-slate-300">{c.required}</span> • Your Record: <span className="font-bold text-slate-900 dark:text-slate-200">{c.actual}</span>
                    </div>
                    {!c.passed && (
                      <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium pl-5 pt-0.5">
                        ⚠️ {c.failReason}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cover Note Section (If Eligible) */}
          {isEligible && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Recruiter Cover Statement (Optional)</span>
                <span className="text-[10px] text-slate-400">Sent with application</span>
              </label>
              <textarea
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Highlight your relevant projects, hackathon achievements, or why you are excited for this role..."
                rows={3}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition resize-none"
              />
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Deadline: <span className="text-slate-900 dark:text-slate-200 font-semibold">{new Date(drive.deadline).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              disabled={!isEligible || applying}
              onClick={handleApply}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg transition ${
                isEligible
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {applying ? 'Submitting Application...' : isEligible ? 'Submit Application' : 'Ineligible to Apply'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
