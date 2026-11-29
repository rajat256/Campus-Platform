import React, { useState } from 'react'
import {
  Search,
  Building2,
  Calendar,
  Briefcase,
  CheckCircle2,
  ArrowUpRight,
  AlertCircle
} from 'lucide-react'

const getDriveSkills = (drive) =>
  drive.requiredSkills?.length
    ? drive.requiredSkills
    : drive.eligibility?.requiredSkills || []

const getDriveBranches = (drive) => [
  ...(drive.eligibility?.allowedBranches || []),
  ...(drive.eligibility?.departments || []).flatMap((department) =>
    typeof department === 'string'
      ? [department]
      : department
        ? [department.code, department.name]
        : []
  )
].filter(Boolean).map((branch) => String(branch).toUpperCase())

export default function OpportunitiesView({
  drives = [],
  profile,
  applications = [],
  onOpenEligibility
}) {
  const [search, setSearch] = useState('')
  const [branchFilter, setBranchFilter] = useState('ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [recommendOnly, setRecommendOnly] = useState(false)
  const [renderTime] = useState(() => Date.now())

  const studentCgpa = Number(profile?.cgpa || 7.8)
  const studentBacklogs = Number(profile?.activeBacklogs || 0)
  const studentSkills = [
    ...(profile?.skills || []),
    ...(profile?.programmingLanguages || [])
  ].map((skill) => String(skill).toLowerCase())

  const getMatchScore = (drive) => {
    if (Number.isFinite(Number(drive.recommendation?.score))) {
      return Number(drive.recommendation.score)
    }
    const requiredSkills = getDriveSkills(drive)
    const matchedSkills = requiredSkills.filter((skill) =>
      studentSkills.includes(String(skill).toLowerCase())
    ).length
    const skillScore = requiredSkills.length
      ? (matchedSkills / requiredSkills.length) * 70
      : 45
    const academicScore = studentCgpa >= Number(drive.eligibility?.minimumCgpa ?? 6)
      ? 30
      : 5
    return Math.round(skillScore + academicScore)
  }

  const filteredDrives = drives.filter((drive) => {
    const requiredSkills = getDriveSkills(drive)
    const matchSearch =
      drive.title.toLowerCase().includes(search.toLowerCase()) ||
      drive.company?.name?.toLowerCase().includes(search.toLowerCase()) ||
      requiredSkills.some((s) => s.toLowerCase().includes(search.toLowerCase()))

    const matchBranch =
      branchFilter === 'ALL' ||
      getDriveBranches(drive).some((branch) =>
        branch === branchFilter || branch.endsWith(`-${branchFilter}`)
      )

    const matchType =
      typeFilter === 'ALL' ||
      drive.employmentType?.toLowerCase() === typeFilter.toLowerCase()

    const isRecommended = getMatchScore(drive) >= 60
    return matchSearch && matchBranch && matchType && (!recommendOnly || isRecommended)
  }).sort((a, b) => getMatchScore(b) - getMatchScore(a))

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header & Controls */}
      <div className="placement-drive-header">
        <div className="portal-heading">
          <div className="portal-title-icon"><Briefcase /></div>
          <div>
            <h1>Available Placement Drives</h1>
            <p>Browse and apply to the latest placement opportunities.</p>
          </div>
        </div>

        <div className="opportunity-filters">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, skills..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition shadow-xs"
            />
          </div>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition shadow-xs"
          >
            <option value="ALL">All Branches</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
            <option value="ME">ME</option>
            <option value="EE">EE</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition shadow-xs"
          >
            <option value="ALL">All Employment Types</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Internship">Internship</option>
            <option value="Internship + PPO">Internship + PPO</option>
            <option value="Contract">Contract</option>
          </select>

          <button
            type="button"
            onClick={() => setRecommendOnly((current) => !current)}
            className={`px-3 py-2 text-xs rounded-xl border font-semibold transition ${
              recommendOnly
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
            }`}
          >
            Recommended
          </button>
        </div>
      </div>

      {/* Drives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 placement-drive-grid">
        {filteredDrives.length === 0 ? (
          <div className="col-span-full py-16 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
            <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Matching Opportunities</h4>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search query or branch filters.
            </p>
          </div>
        ) : (
          filteredDrives.map((drive) => {
            const hasApplied = applications.some((a) => (a.drive?._id || a.drive) === drive._id)
            const requiredSkills = getDriveSkills(drive)
            const minCgpa = Number(drive.eligibility?.minimumCgpa ?? drive.eligibility?.minCgpa ?? 6.0)
            const maxBacklogs = Number(drive.eligibility?.maximumBacklogs ?? drive.eligibility?.maxActiveBacklogs ?? 0)
            const isEligible = studentCgpa >= minCgpa && studentBacklogs <= maxBacklogs
            const matchScore = getMatchScore(drive)
            const applicationsOpen =
              drive.status !== 'closed' && new Date(drive.deadline).getTime() >= renderTime

            return (
              <div
                key={drive._id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition flex flex-col justify-between space-y-4 placement-drive-card"
              >
                <div>
                  {/* Top Row: Company & CTC */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-gradient-to-tr dark:from-indigo-600/20 dark:to-violet-600/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-lg shrink-0">
                        {drive.company?.name?.[0] || 'C'}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{drive.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-3.5 h-3.5" />
                          <span>{drive.company?.name}</span>
                          <span>•</span>
                          <span>{drive.jobLocation || 'Pan-India'}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`drive-status-badge ${applicationsOpen ? '' : 'closed'}`}>
                        {applicationsOpen ? 'Applications Open' : 'Applications Closed'}
                      </span>
                    </div>
                  </div>

                  {/* Description Snippet */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {drive.description || 'Join our engineering team and build scalable distributed systems.'}
                  </p>

                  {/* Skills Pills */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20">
                      ₹{drive.ctc?.minLpa} - {drive.ctc?.maxLpa} LPA
                    </span>
                    {(requiredSkills.length > 0 ? requiredSkills : ['React', 'Node.js', 'DSA']).map((s) => (
                      <span
                        key={s}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Eligibility Summary Info */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                    <div className="text-slate-500 dark:text-slate-400">
                      Criteria: <span className="text-slate-800 dark:text-slate-200 font-medium">Min {minCgpa} CGPA</span> •{' '}
                      <span className="text-slate-800 dark:text-slate-200 font-medium">Max {maxBacklogs} Backlogs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold">{matchScore}% match</span>
                      {isEligible ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                        </span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> Review Criteria
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Closes {new Date(drive.deadline).toLocaleDateString()}</span>
                  </div>

                  {hasApplied ? (
                    <span className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Already Applied
                    </span>
                  ) : !applicationsOpen ? (
                    <span className="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold border border-rose-100">
                      Applications Closed
                    </span>
                  ) : (
                    <button
                      onClick={() => onOpenEligibility(drive)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      Check Eligibility & Apply <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
