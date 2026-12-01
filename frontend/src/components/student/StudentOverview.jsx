import { useEffect, useState } from 'react'
import {
  Briefcase,
  Target,
  FileText,
  GraduationCap,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  CalendarClock,
  BriefcaseBusiness,
  MessageSquareText
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { api } from '../../lib/api.js'

export default function StudentOverview({
  user,
  profile,
  drives = [],
  applications = [],
  readiness,
  onNavigate,
  onOpenEligibility
}) {
  const [dashboardData, setDashboardData] = useState(null)
  const [activityError, setActivityError] = useState('')

  useEffect(() => {
    let isMounted = true

    api.getStudentDashboard()
      .then((response) => {
        if (isMounted) setDashboardData(response.data)
      })
      .catch((error) => {
        if (isMounted) setActivityError(error.message || 'Could not load placement activity.')
      })

    return () => {
      isMounted = false
    }
  }, [])

  const eligibleDrives = drives.filter((d) => {
    const cgpa = Number(profile?.cgpa || 0)
    const minCgpa = Number(d.eligibility?.minimumCgpa ?? d.eligibility?.minCgpa ?? 6.0)
    const backlogs = Number(profile?.activeBacklogs || 0)
    const maxBacklogs = Number(d.eligibility?.maximumBacklogs ?? d.eligibility?.maxActiveBacklogs ?? 0)
    return cgpa >= minCgpa && backlogs <= maxBacklogs
  })

  const readinessScore = profile?.readinessScore || readiness?.overallReadinessScore || 78
  const isVerified = Boolean(profile?.isAcademicVerified ?? user?.isAcademicVerified)

  const downloadResumeFormat = () => {
    const template = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Resume Format</title>
  <style>
    @page { size: A4; margin: 14mm 14mm 12mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 10pt; line-height: 1.14; margin: 0; }
    .header { text-align: center; margin-bottom: 7px; }
    .name { font-size: 23pt; line-height: 1; font-weight: 700; }
    .role { font-size: 11pt; font-weight: 700; margin-top: 3px; }
    .contact { margin-top: 3px; font-size: 9pt; }
    h2 { font-size: 13pt; line-height: 1; margin: 10px 0 4px; padding-bottom: 1px; border-bottom: 1.5px solid #111; }
    .line { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .entry { margin: 4px 0 6px; }
    .entry-title { font-weight: 700; }
    .italic { font-style: italic; color: #1d4ed8; }
    .location { text-align: right; white-space: nowrap; }
    ul { margin: 2px 0 0 18px; padding: 0; }
    li { margin: 1px 0; }
  </style>
</head>
<body>
  <div class="header">
    <div class="name">${profile?.fullName || user?.name || '[Full Name]'}</div>
    <div class="role">${profile?.departmentName || profile?.departmentCode || 'Software Engineer'}</div>
    <div class="contact">${profile?.phone || '[Phone]'} &nbsp; ${user?.email || '[Email]'} &nbsp; [City, State] &nbsp; ${profile?.linkedinUrl || '[LinkedIn]'} &nbsp; ${profile?.githubUrl || '[Portfolio]'}</div>
  </div>

  <h2>Profile Summary</h2>
  <p>${profile?.bio || '[Write a 2-3 line professional summary highlighting your experience, skills, and career strengths.]'}</p>

  <h2>Education</h2>
  <div class="line"><span><b>B.Tech - ${profile?.departmentName || 'Computer Science'}</b> &nbsp; <span class="italic">Campus Connect University</span></span><span class="location"><b>CGPA: ${profile?.cgpa || '8.5'}</b> &nbsp; [2021 - 2025]</span></div>

  <h2>Skills</h2>
  <ul>
    <li><b>Languages:</b> ${(profile?.programmingLanguages || ['JavaScript', 'Python', 'Java']).join(', ')}</li>
    <li><b>Frameworks:</b> ${(profile?.skills || ['React', 'Node.js', 'Express', 'Tailwind CSS']).join(', ')}</li>
  </ul>

  <h2>Projects</h2>
  ${(profile?.projects || []).map(p => `
  <div class="entry">
    <div class="line"><span><span class="entry-title">${p.title || 'Project Title'}</span> - <span class="italic">${p.liveUrl || p.githubUrl || 'Project Link'}</span></span><span class="location">${p.technologies || 'Tech Stack'}</span></div>
    <ul><li>${p.description || 'Project description and measurable impact.'}</li></ul>
  </div>`).join('') || `
  <div class="entry">
    <div class="line"><span><span class="entry-title">[Project Name]</span> - <span class="italic">[Live Link]</span></span><span class="location">[Technology Stack]</span></div>
    <ul><li>[Describe the project, your contribution, and the outcome.]</li></ul>
  </div>`}

  <h2>Achievements &amp; Leadership</h2>
  <ul><li>[Achievement or leadership responsibility]</li></ul>
</body>
</html>`
    const file = new Blob(['\ufeff', template], { type: 'application/msword;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'CampusConnect-Resume-Format.doc'
    link.click()
    URL.revokeObjectURL(url)
  }

  const monthlyTrendsData = dashboardData?.activityByMonth || []
  const hasPlacementActivity = monthlyTrendsData.some((month) => month.drives > 0 || month.applications > 0)

  const quickShortcuts = [
    { view: 'Attendance', title: 'Attendance', description: 'Mark presence in training & drives', icon: CalendarClock, color: 'text-emerald-500 bg-emerald-500/10' },
    { view: 'Internships', title: 'Internships', description: 'Manage internship & PPO records', icon: BriefcaseBusiness, color: 'text-blue-500 bg-blue-500/10' },
    { view: 'Opportunities', title: 'Placement Drives', description: 'Explore & apply for campus drives', icon: Briefcase, color: 'text-indigo-500 bg-indigo-500/10' },
    { view: 'Mock Interviews', title: 'Mock Interviews', description: 'Practice sessions & feedback', icon: MessageSquareText, color: 'text-amber-500 bg-amber-500/10' }
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/70 via-indigo-950 to-slate-900 border border-indigo-500/30 p-6 md:p-8 shadow-md">
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-4 h-4" />
              <span>Smart Placement Desk • Batch {profile?.graduationBatch || 2027}</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight text-balance">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-base leading-7 text-slate-300 max-w-xl">
              Discover verified placement opportunities, track your recruitment rounds, and practice technical questions to maximize your placement offers.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span className="text-sm text-slate-300">Academic Verification:</span>
              {isVerified ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified by Placement Cell
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Clock className="w-3.5 h-3.5" /> Pending Verification
                </span>
              )}
            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3 xl:w-[420px] xl:shrink-0">
            <button
              onClick={() => onNavigate('Opportunities')}
              className="px-2.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              Explore Drives
            </button>
            <button
              onClick={() => onNavigate('Readiness & Prep')}
              className="px-2.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
              Practice Quizzes
            </button>
            <button
              onClick={downloadResumeFormat}
              className="px-2.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
              title="Download standardized institutional resume template"
            >
              <Download className="w-3.5 h-3.5 shrink-0 text-indigo-300" />
              Resume Template
            </button>
          </div>
        </div>
      </div>

      {/* Quick Access Shortcuts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {quickShortcuts.map((sc) => {
          const Icon = sc.icon
          return (
            <button
              key={sc.view}
              onClick={() => onNavigate(sc.view)}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-md transition duration-200 text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-xl ${sc.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                {sc.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {sc.description}
              </p>
            </button>
          )
        })}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Readiness Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition duration-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Interview Readiness</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{readinessScore}%</span>
            <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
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
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition duration-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Eligible Drives</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{eligibleDrives.length}</span>
            <span className="text-sm text-slate-500 dark:text-slate-400">of {drives.length} active</span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
            Satisfies your CGPA ({profile?.cgpa || '7.8'}) & branch
          </p>
        </div>

        {/* Active Applications */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-violet-500/40 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition duration-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Submitted Applications</span>
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{applications.length}</span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {applications.filter((a) => a.status === 'selected').length} Selected
            </span>
          </div>
          <p className="text-xs text-violet-600 dark:text-violet-300 mt-2 font-medium">
            {applications.filter((a) => ['shortlisted', 'technical_interview'].includes(a.status)).length} in active interview rounds
          </p>
        </div>

        {/* Academic Standings */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition duration-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Academic Standing</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{profile?.cgpa || '7.8'}</span>
            <span className="text-sm text-slate-500 dark:text-slate-400">CGPA</span>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 font-medium">
            Active Backlogs: {profile?.activeBacklogs || 0} • {profile?.departmentCode || 'CSE'}
          </p>
        </div>
      </div>

      {/* Main Content: Recommended Drives & Live Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-3 items-start gap-5">
        {/* Recommended Opportunities (2 Cols) */}
        <div className="xl:col-span-2 min-w-0 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recommended Opportunities</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Active placement drives matching your academic eligibility</p>
            </div>
            <button
              onClick={() => onNavigate('Opportunities')}
              className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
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
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-indigo-200 dark:hover:border-indigo-500/40 hover:shadow-md transition duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-gradient-to-tr dark:from-indigo-600/30 dark:to-violet-600/30 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-lg shrink-0">
                      {drive.company?.name?.[0] || 'C'}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {drive.title}
                      </h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {drive.company?.name} • {drive.jobLocation || 'Pan-India'} • {drive.employmentType}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                          ₹{drive.ctc?.minLpa} - {drive.ctc?.maxLpa} LPA
                        </span>
                        <span className="text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                          Min CGPA: {drive.eligibility?.minimumCgpa ?? drive.eligibility?.minCgpa ?? '—'}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                          Deadline: {new Date(drive.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:shrink-0 flex items-center gap-2">
                    {hasApplied ? (
                      <span className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                      </span>
                    ) : (
                      <button
                        onClick={() => onOpenEligibility(drive)}
                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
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
        <div className="self-start min-w-0 p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Placement Activity</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Published drives &amp; your applications</p>
              </div>
              <span className="shrink-0 rounded-full bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                Last 6 months
              </span>
            </div>

            {activityError ? (
              <p className="h-56 flex items-center justify-center text-center text-sm text-rose-600 dark:text-rose-400">
                Activity data unavailable: {activityError}
              </p>
            ) : !dashboardData ? (
              <p className="h-56 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                Loading placement activity…
              </p>
            ) : !hasPlacementActivity ? (
              <p className="h-56 flex items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
                No placement activity recorded in the last six months.
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrendsData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="24%">
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip
                      labelFormatter={(_, payload) => payload?.[0]?.payload?.period || ''}
                      cursor={{ fill: 'rgba(99, 102, 241, 0.06)' }}
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        color: '#ffffff',
                        fontSize: '14px'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="drives"
                      name="Published drives"
                      fill="#6366f1"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="applications"
                      name="Your applications"
                      fill="#10b981"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Active Placement Drives</span>
              <span className="rounded-lg bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-1 font-bold text-indigo-700 dark:text-indigo-300">
                {dashboardData ? `${dashboardData.totalPublishedDrives} active` : activityError ? 'Unavailable' : 'Loading…'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
