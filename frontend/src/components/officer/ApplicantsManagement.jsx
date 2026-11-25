import React, { useState } from 'react'
import {
  Users,
  Search,
  Download,
  Check
} from 'lucide-react'

export default function ApplicantsManagement({
  applications = [],
  drives = [],
  onUpdateStatus,
  onBulkShortlist,
  onExportCSV
}) {
  const [search, setSearch] = useState('')
  const [selectedDrive, setSelectedDrive] = useState('ALL')
  const [selectedStatus, setSelectedStatus] = useState('ALL')
  const [selectedIds, setSelectedIds] = useState([])

  const filtered = applications.filter((app) => {
    const studentName = app.student?.name || ''
    const driveTitle = app.drive?.title || ''
    const matchesSearch =
      studentName.toLowerCase().includes(search.toLowerCase()) ||
      driveTitle.toLowerCase().includes(search.toLowerCase())

    const matchesDrive =
      selectedDrive === 'ALL' || (app.drive?._id || app.drive) === selectedDrive

    const matchesStatus =
      selectedStatus === 'ALL' || app.status === selectedStatus

    return matchesSearch && matchesDrive && matchesStatus
  })

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filtered.map((a) => a._id))
    }
  }

  const toggleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id))
    } else {
      setSelectedIds([...selectedIds, id])
    }
  }

  const handleBulkShortlistClick = async () => {
    if (selectedIds.length === 0) return
    await onBulkShortlist(selectedIds, selectedDrive !== 'ALL' ? selectedDrive : undefined)
    setSelectedIds([])
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Applicant Pipeline Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Review candidate qualifications, bulk shortlist applicants, and advance interview stages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <button
              onClick={handleBulkShortlistClick}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Bulk Shortlist ({selectedIds.length})
            </button>
          )}

          <button
            onClick={onExportCSV}
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-xs transition flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate or company..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition shadow-xs"
          />
        </div>

        <select
          value={selectedDrive}
          onChange={(e) => setSelectedDrive(e.target.value)}
          className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 transition shadow-xs"
        >
          <option value="ALL">All Placement Drives</option>
          {drives.map((d) => (
            <option key={d._id} value={d._id}>
              {d.title} ({d.company?.name})
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 transition shadow-xs"
        >
          <option value="ALL">All Statuses</option>
          <option value="applied">Applied</option>
          <option value="under_review">Under Review</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="technical_interview">Technical Interview</option>
          <option value="hr_interview">HR Interview</option>
          <option value="selected">Selected</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Candidates Table */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded text-emerald-600 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 cursor-pointer"
                  />
                </th>
                <th className="p-4">Candidate Student</th>
                <th className="p-4">Placement Drive</th>
                <th className="p-4">CGPA / Backlogs</th>
                <th className="p-4">Current Status</th>
                <th className="p-4 text-right">Update Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    No candidates found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => {
                  const isSelected = selectedIds.includes(app._id)
                  const student = app.student || {}
                  const profile = student.profile || {}

                  return (
                    <tr
                      key={app._id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition ${
                        isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                      }`}
                    >
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(app._id)}
                          className="w-4 h-4 rounded text-emerald-600 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 cursor-pointer"
                        />
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{student.name || 'Arjun Rao'}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {student.email || 'student@campusconnect.edu'} • {profile.branch || 'CSE'}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{app.drive?.title || 'Drive'}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{app.drive?.company?.name}</div>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-900 dark:text-slate-200">{profile.cgpa || '7.8'} CGPA</span>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          Backlogs: {profile.activeBacklogs || 0}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          app.status === 'selected'
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
                            : app.status === 'shortlisted'
                            ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                            : app.status === 'rejected'
                            ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/30'
                            : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30'
                        }`}>
                          {app.status?.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <select
                          value={app.status}
                          onChange={(e) => onUpdateStatus(app._id, e.target.value)}
                          className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="applied">Applied</option>
                          <option value="under_review">Under Review</option>
                          <option value="shortlisted">Shortlist</option>
                          <option value="technical_interview">Technical Interview</option>
                          <option value="hr_interview">HR Interview</option>
                          <option value="selected">Select Candidate</option>
                          <option value="rejected">Reject</option>
                        </select>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
