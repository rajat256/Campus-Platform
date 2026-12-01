import React, { useEffect, useState } from 'react'
import {
  Search,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  UserCheck,
  Eye,
  X
} from 'lucide-react'

export default function UserManagement({
  users = [],
  onUpdateUserStatus,
  onVerifyStudent
}) {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [verifyingStudent, setVerifyingStudent] = useState(false)
  const [verificationError, setVerificationError] = useState('')

  useEffect(() => {
    if (!selectedStudent) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !verifyingStudent) {
        setSelectedStudent(null)
        setVerificationError('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedStudent, verifyingStudent])

  const handleVerifyStudent = async () => {
    if (!selectedStudent || verifyingStudent) return

    setVerifyingStudent(true)
    setVerificationError('')
    try {
      const result = await onVerifyStudent(selectedStudent._id || selectedStudent.id)
      if (result === false) {
        setVerificationError('Verification failed. Please review the student record and try again.')
        return
      }
      setSelectedStudent(null)
    } catch (error) {
      setVerificationError(error.message || 'Verification failed. Please try again.')
    } finally {
      setVerifyingStudent(false)
    }
  }

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter

    return matchesSearch && matchesRole
  })

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">User Accounts & Directory</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage student records, officer permissions, academic verifications, and account lifecycle.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500 transition shadow-xs"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-amber-500 transition shadow-xs"
        >
          <option value="ALL">All Account Roles</option>
          <option value="student">Students</option>
          <option value="placement_officer">Placement Officers</option>
          <option value="faculty_mentor">Faculty Mentors</option>
          <option value="recruiter">Recruiters</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Academic Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filtered.map((user) => {
                const isStudent = user.role === 'student'
                const isVerified = user.profile?.isAcademicVerified ?? user.isAcademicVerified

                return (
                  <tr key={user._id || user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{user.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{user.email}</div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        user.role === 'admin'
                          ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30'
                          : user.role === 'placement_officer'
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                      }`}>
                        {user.role === 'admin' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : user.role === 'placement_officer' ? (
                          <UserCheck className="w-3 h-3" />
                        ) : (
                          <GraduationCap className="w-3 h-3" />
                        )}
                        {user.role?.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        user.isActive
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        {user.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="p-4">
                      {isStudent ? (
                        isVerified ? (
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                            {(user.profile?.cgpa ?? user.cgpa) != null && ` (CGPA: ${user.profile?.cgpa ?? user.cgpa})`}
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                            Pending Verification
                          </span>
                        )
                      ) : (
                        <span className="text-slate-400 text-[11px]">N/A</span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {isStudent && !isVerified && (
                        <button
                          onClick={() => {
                            setSelectedStudent(user)
                            setVerificationError('')
                          }}
                          className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3 h-3" /> Review Academics
                          </span>
                        </button>
                      )}
                      <button
                        onClick={() => onUpdateUserStatus(user._id || user.id, !user.isActive)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                          user.isActive
                            ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20'
                            : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20'
                        }`}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !verifyingStudent) {
              setSelectedStudent(null)
              setVerificationError('')
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-academic-review-title"
            aria-describedby="student-academic-review-description"
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
          >
            <header className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50/70 dark:bg-slate-950/50">
              <div>
                <h2 id="student-academic-review-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  Review Student Academics
                </h2>
                <p id="student-academic-review-description" className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Check the submitted academic details before confirming verification.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedStudent(null)
                  setVerificationError('')
                }}
                disabled={verifyingStudent}
                aria-label="Close academic review"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="p-5 sm:p-6 space-y-5 max-h-[65vh] overflow-y-auto">
              <div className="rounded-2xl border border-indigo-100 dark:border-indigo-500/20 bg-indigo-50/60 dark:bg-indigo-500/5 p-4">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{selectedStudent.name}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{selectedStudent.email}</p>
                {selectedStudent.phone && (
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{selectedStudent.phone}</p>
                )}
              </div>

              {selectedStudent.profile ? (
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Academic Record
                  </h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      ['Roll number', selectedStudent.profile.rollNumber],
                      ['College', selectedStudent.profile.collegeName],
                      ['Department', typeof selectedStudent.profile.department === 'object'
                        ? [selectedStudent.profile.department?.name, selectedStudent.profile.department?.code].filter(Boolean).join(' · ')
                        : selectedStudent.profile.department],
                      ['Branch', selectedStudent.profile.branch],
                      ['Graduation batch', selectedStudent.profile.graduationBatch],
                      ['Current semester', selectedStudent.profile.currentSemester],
                      ['CGPA', selectedStudent.profile.cgpa],
                      ['Active backlogs', selectedStudent.profile.activeBacklogs],
                      ['Historical backlogs', selectedStudent.profile.historicalBacklogs]
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 p-3">
                        <dt className="text-[11px] text-slate-500 dark:text-slate-400">{label}</dt>
                        <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {value === null || value === undefined || value === '' ? 'Not provided' : value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : (
                <p className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300">
                  This student has no academic profile to review, so verification is unavailable.
                </p>
              )}

              {verificationError && (
                <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{verificationError}</p>
              )}
            </div>

            <footer className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex justify-end gap-3">
              <button
                type="button"
                disabled={verifyingStudent}
                onClick={() => {
                  setSelectedStudent(null)
                  setVerificationError('')
                }}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleVerifyStudent}
                disabled={verifyingStudent || !selectedStudent.profile}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {verifyingStudent ? 'Verifying...' : 'Confirm Academic Verification'}
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  )
}
