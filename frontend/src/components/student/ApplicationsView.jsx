import React, { useState } from 'react'
import {
  FileText,
  CheckCircle2,
  XCircle,
  Building2
} from 'lucide-react'

export default function ApplicationsView({ applications = [], onWithdraw }) {
  const [filter, setFilter] = useState('ALL')

  const stages = [
    { key: 'applied', label: 'Applied' },
    { key: 'under_review', label: 'Under Review' },
    { key: 'shortlisted', label: 'Shortlisted' },
    { key: 'assessment_scheduled', label: 'Online Test' },
    { key: 'technical_interview', label: 'Technical Interview' },
    { key: 'hr_interview', label: 'HR Interview' },
    { key: 'selected', label: 'Offer Extended' }
  ]

  const getStageIndex = (status) => {
    const idx = stages.findIndex((s) => s.key === status)
    return idx === -1 ? 0 : idx
  }

  const filtered = applications.filter((app) => {
    if (filter === 'ACTIVE') return !['selected', 'rejected', 'withdrawn'].includes(app.status)
    if (filter === 'SELECTED') return app.status === 'selected'
    if (filter === 'REJECTED') return app.status === 'rejected'
    return true
  })

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            My Placement Applications
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track multi-round recruitment progress, assessment schedules, and selection offers.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs shadow-xs">
          {['ALL', 'ACTIVE', 'SELECTED', 'REJECTED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                filter === f
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Applications Found</h4>
            <p className="text-xs text-slate-500 mt-1">
              You haven't submitted any applications under this category yet.
            </p>
          </div>
        ) : (
          filtered.map((app) => {
            const currentIdx = getStageIndex(app.status)
            const isRejected = app.status === 'rejected'
            const isSelected = app.status === 'selected'

            return (
              <div
                key={app._id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition space-y-6"
              >
                {/* Application Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-lg">
                      {app.drive?.company?.name?.[0] || 'C'}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{app.drive?.title || 'Placement Drive'}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>{app.drive?.company?.name || 'Company'}</span>
                        <span>•</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">₹{app.drive?.ctc?.minLpa} - {app.drive?.ctc?.maxLpa} LPA</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
                        : isRejected
                        ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/30'
                        : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                    }`}>
                      Status: {app.status?.replace('_', ' ').toUpperCase()}
                    </span>

                    {!['selected', 'rejected', 'withdrawn'].includes(app.status) && (
                      <button
                        onClick={() => onWithdraw(app._id)}
                        className="text-xs text-slate-400 hover:text-rose-500 hover:underline transition cursor-pointer"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Steps Timeline */}
                {!isRejected && (
                  <div className="pt-2">
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                      {stages.map((stage, idx) => {
                        const isDone = idx <= currentIdx
                        const isCurrent = idx === currentIdx

                        return (
                          <div
                            key={stage.key}
                            className={`p-3 rounded-2xl border text-center transition ${
                              isCurrent
                                ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold shadow-xs'
                                : isDone
                                ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300'
                                : 'bg-slate-50/40 dark:bg-slate-950/20 border-slate-200/60 dark:border-slate-900 text-slate-400 dark:text-slate-600'
                            }`}
                          >
                            <div className="flex items-center justify-center mb-1">
                              {isDone ? (
                                <CheckCircle2 className={`w-4 h-4 ${isCurrent ? 'text-indigo-600 dark:text-indigo-400 animate-pulse' : 'text-emerald-500'}`} />
                              ) : (
                                <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />
                              )}
                            </div>
                            <span className="text-[11px] block truncate">{stage.label}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Rejection notice */}
                {isRejected && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>
                      Application did not advance past the current round. Continue practicing mock topics to boost readiness.
                    </span>
                  </div>
                )}

                {/* Footer Timestamp */}
                <div className="text-[11px] text-slate-400 dark:text-slate-500 pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60">
                  <span>
                    Submitted on {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'Date unavailable'}
                  </span>
                  <span>Reference ID: {app._id}</span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
