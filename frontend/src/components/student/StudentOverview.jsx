import React from 'react'
import {
  Briefcase,
  Target,
  FileText,
  GraduationCap,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Building2
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

export default function StudentOverview({
  user,
  profile,
  drives = [],
  applications = [],
  readiness,
  onNavigate,
  onOpenEligibility
}) {
  const eligibleDrives = drives.filter((d) => {
    const cgpa = Number(profile?.cgpa || 0)
    const minCgpa = Number(d.eligibility?.minCgpa || 6.0)
    const backlogs = Number(profile?.activeBacklogs || 0)
    const maxBacklogs = Number(d.eligibility?.maxActiveBacklogs ?? 0)
    return cgpa >= minCgpa && backlogs <= maxBacklogs
  })

  const readinessScore = profile?.readinessScore || readiness?.overallReadinessScore || 78
  const isVerified = Boolean(profile?.isAcademicVerified ?? user?.isAcademicVerified)

  const monthlyTrendsData = [
    { month: 'Aug', drives: 4, applications: 2 },
    { month: 'Sep', drives: 8, applications: 5 },
    { month: 'Oct', drives: 14, applications: 9 },
    { month: 'Nov', drives: 12, applications: applications.length || 7 },
    { month: 'Dec', drives: 18, applications: 12 }
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/70 via-indigo-950 to-slate-900 border border-indigo-500/30 p-6 md:p-8 shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Smart Placement Desk • Batch {profile?.graduationBatch || 2027}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-sm text-slate-300 max-w-xl">
              Discover verified placement opportunities, track your recruitment rounds, and practice technical questions to maximize your placement offers.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <span className="text-xs text-slate-300">Academic Verification:</span>
              {isVerified ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified by Placement Cell
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Clock className="w-3.5 h-3.5" /> Pending Verification
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('Opportunities')}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              Explore Opportunities
            </button>
            <button
              onClick={() => onNavigate('Readiness & Prep')}
              className="px-5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition flex items-center gap-2 cursor-pointer"
            >
              <Target className="w-4 h-4 text-indigo-400" />
              Practice Quizzes
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Readiness Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 shadow-xs transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Interview Readiness</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{readinessScore}%</span>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {readinessScore >= 70 ? 'Recruiter Ready' : 'In Progress'}
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${readinessScore}%` }}
            />
          </div>
        </div>

        {/* Eligible Drives Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 shadow-xs transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Eligible Drives</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{eligibleDrives.length}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">of {drives.length} active</span>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
            Satisfies your CGPA ({profile?.cgpa || '7.8'}) & branch
          </p>
        </div>

        {/* Active Applications */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-violet-500/40 shadow-xs transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Submitted Applications</span>
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{applications.length}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {applications.filter((a) => a.status === 'selected').length} Selected
            </span>
          </div>
          <p className="text-[11px] text-violet-600 dark:text-violet-300 mt-2 font-medium">
            {applications.filter((a) => ['shortlisted', 'technical_interview'].includes(a.status)).length} in active interview rounds
          </p>
        </div>

        {/* Academic Standings */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 shadow-xs transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Academic Standing</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{profile?.cgpa || '7.8'}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">CGPA</span>
          </div>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-2 font-medium">
            Active Backlogs: {profile?.activeBacklogs || 0} • {profile?.departmentCode || 'CSE'}
          </p>
        </div>
      </div>

      {/* Main Content: Recommended Drives & Live Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recommended Opportunities (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Recommended Opportunities</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Active placement drives matching your academic eligibility</p>
            </div>
            <button
              onClick={() => onNavigate('Opportunities')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              View all {drives.length} <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {drives.slice(0, 3).map((drive) => {
              const hasApplied = applications.some((a) => (a.drive?._id || a.drive) === drive._id)
              return (
                <div
                  key={drive._id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-gradient-to-tr dark:from-indigo-600/30 dark:to-violet-600/30 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-lg shrink-0">
                      {drive.company?.name?.[0] || 'C'}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {drive.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {drive.company?.name} • {drive.jobLocation || 'Pan-India'} • {drive.employmentType}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                          ₹{drive.ctc?.minLpa} - {drive.ctc?.maxLpa} LPA
                        </span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                          Min CGPA: {drive.eligibility?.minCgpa}
                        </span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                          Deadline: {new Date(drive.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:shrink-0 flex items-center gap-2">
                    {hasApplied ? (
                      <span className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                      </span>
                    ) : (
                      <button
                        onClick={() => onOpenEligibility(drive)}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        Check & Apply <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Placement Season Activity Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Campus Placement Activity</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Drives published vs student participation</p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrendsData}>
                  <defs>
                    <linearGradient id="colorDrives" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#ffffff',
                      fontSize: '12px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="drives"
                    stroke="#6366f1"
                    fillOpacity={1}
                    fill="url(#colorDrives)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Total Placement Drives This Season</span>
              <span className="font-bold text-slate-900 dark:text-white">{drives.length} Drives</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
