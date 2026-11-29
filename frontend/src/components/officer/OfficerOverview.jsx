import React from 'react'
import {
  Users,
  Briefcase,
  FileText,
  Award,
  TrendingUp,
  Plus,
  ArrowUpRight
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

export default function OfficerOverview({
  drives = [],
  applications = [],
  analytics = null,
  departmentStats = [],
  onNavigate
}) {
  const departmentData = departmentStats.map((item) => ({
    department: item.code || item.department,
    placed: item.placedStudents || 0,
    total: item.registeredStudents || 0
  }))
  const applicationStatusCounts = analytics?.applicationStatusCounts ||
    applications.reduce((counts, application) => {
      counts[application.status] = (counts[application.status] || 0) + 1
      return counts
    }, {})
  const countStatuses = (statuses) => statuses.reduce(
    (total, status) => total + (applicationStatusCounts[status] || 0),
    0
  )
  const statusDistribution = [
    { name: 'Under Review', value: countStatuses(['applied', 'under_review']), color: '#f59e0b' },
    { name: 'Shortlisted', value: countStatuses(['shortlisted']), color: '#6366f1' },
    { name: 'Interviewing', value: countStatuses(['assessment_scheduled', 'technical_interview', 'hr_interview']), color: '#8b5cf6' },
    { name: 'Selected / Placed', value: countStatuses(['selected']), color: '#10b981' },
    { name: 'Not Selected', value: countStatuses(['rejected', 'withdrawn']), color: '#94a3b8' }
  ]
  const totalDrives = analytics?.totalDrives ?? drives.length
  const activeDrives = analytics?.activeDrives ?? drives.filter((drive) => ['published', 'open'].includes(drive.status)).length
  const totalApplications = analytics?.totalApplications ?? applications.length
  const totalOffers = analytics?.selectedOffers ?? countStatuses(['selected'])
  const totalStudents = analytics?.totalStudents || 0
  const selectedStudentIds = new Set(
    applications
      .filter((application) => application.status === 'selected')
      .map((application) => application.student?._id || application.student?.id || application.student)
      .filter(Boolean)
  )
  const placedStudents = analytics?.selectedStudents ?? selectedStudentIds.size
  const placementRate = analytics?.placementPercentage ??
    (totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0)
  const averagePackage = Number(analytics?.averagePackageLpa) || 0
  const highestPackage = Number(analytics?.highestPackageLpa) || 0
  const departmentNames = departmentStats.map((item) => item.code || item.department).filter(Boolean)

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950/70 via-emerald-900/60 to-slate-900 border border-emerald-500/30 p-6 md:p-8 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Placement Cell Management Dashboard
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Campus Recruitment Operations
            </h1>
            <p className="text-sm text-slate-300 max-w-xl">
              Coordinate placement drives, shortlist student candidates, manage multi-round technical interviews, and analyze institutional placement trends.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('Placement Drives')}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Drive
            </button>
            <button
              onClick={() => onNavigate('Applicants')}
              className="px-5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              Manage Applicants
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Placement Drives</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalDrives}</div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
            {activeDrives} active drives accepting applications
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Candidate Applications</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalApplications}</div>
          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-2 font-medium">
            Across {departmentStats.length} active departments
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Confirmed Placement Offers</span>
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalOffers}</div>
          <p className="text-[11px] text-violet-600 dark:text-violet-400 mt-2 font-medium">
            {averagePackage > 0
              ? `Average package: ₹${averagePackage.toFixed(1)} LPA (Highest: ₹${highestPackage.toFixed(1)} LPA)`
              : 'Package data appears when an offer is confirmed.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Student Placement Rate</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{placementRate}%</div>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-2 font-medium">
            {placedStudents} placed from {totalStudents} active students
          </p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Placement Distribution (2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Department Placement Statistics</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Placed candidates vs registered students{departmentNames.length ? ` (${departmentNames.join(', ')})` : ''}</p>
            </div>
            <button
              onClick={() => onNavigate('Analytics')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Full Analytics <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="h-64 w-full">
            {departmentData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No department statistics available yet.
              </div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} />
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
                <Bar dataKey="placed" fill="#10b981" radius={[4, 4, 0, 0]} name="Placed Students" />
                <Bar dataKey="total" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Total Eligible" />
              </BarChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Pipeline Distribution Funnel */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Application Pipeline</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Current distribution across recruitment stages</p>

            <div className="h-48 w-full flex items-center justify-center">
              {totalApplications === 0 ? (
                <p className="text-sm text-slate-500">No applications have been submitted yet.</p>
              ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#ffffff',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="space-y-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            {statusDistribution.map((s) => (
              <div key={s.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
