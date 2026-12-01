import React from 'react'
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Target,
  Award,
  CalendarClock,
  MessageSquareText,
  Settings,
  LogOut,
  Users,
  Layers,
  Building2,
  BarChart3,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

function Sidebar({ user, currentView, onViewChange, onLogout, counts = {} }) {
  let navItems = []

  if (user?.role === 'student') {
    navItems = [
      { id: 'Overview', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'My Profile', label: 'CAF Form', icon: FileText },
      { id: 'Internships', label: 'Internships', icon: Briefcase },
      { id: 'Certificates', label: 'Certificates', icon: Award },
      { id: 'Attendance', label: 'Attendance', icon: CalendarClock },
      { id: 'Opportunities', label: 'Placement Drives', icon: Briefcase, badge: counts.drives },
      { id: 'Applications', label: 'My Applications', icon: FileText, badge: counts.applications },
      { id: 'Mock Interviews', label: 'Mock Interviews', icon: MessageSquareText },
      { id: 'Readiness & Prep', label: 'Interview Readiness', icon: Target },
      { id: 'Settings', label: 'Settings', icon: Settings }
    ]
  } else if (user?.role === 'placement_officer') {
    navItems = [
      { id: 'Overview', label: 'Officer Dashboard', icon: LayoutDashboard },
      { id: 'Placement Drives', label: 'Placement Drives', icon: Briefcase, badge: counts.drives },
      { id: 'Applicants', label: 'Applicant Pipeline', icon: Users, badge: counts.applications },
      { id: 'Interview Rounds', label: 'Interview Rounds', icon: Layers },
      { id: 'Attendance Sessions', label: 'Attendance Sessions', icon: CalendarClock },
      { id: 'Mock Interview Management', label: 'Mock Interviews', icon: MessageSquareText },
      { id: 'Companies', label: 'Company Directory', icon: Building2 },
      { id: 'Analytics', label: 'Placement Analytics', icon: BarChart3 }
    ]
  } else if (user?.role === 'admin') {
    navItems = [
      { id: 'Overview', label: 'Admin Console', icon: LayoutDashboard },
      { id: 'User Accounts', label: 'User Directory', icon: Users, badge: counts.users },
      { id: 'Departments', label: 'Departments', icon: Building2 },
      { id: 'Audit Logs', label: 'Security Audit Logs', icon: ShieldCheck },
      { id: 'Placement Drives', label: 'All Drives', icon: Briefcase },
      { id: 'Attendance Sessions', label: 'Attendance Sessions', icon: CalendarClock },
      { id: 'Mock Interview Management', label: 'Mock Interviews', icon: MessageSquareText },
      { id: 'Analytics', label: 'Platform Analytics', icon: BarChart3 }
    ]
  } else if (user?.role === 'faculty_mentor') {
    navItems = [
      { id: 'Overview', label: 'Mentor Dashboard', icon: LayoutDashboard },
      { id: 'Mentees', label: 'My Mentees', icon: Users },
      { id: 'Mock Interviews', label: 'Mock Interviews', icon: MessageSquareText },
      { id: 'Analytics', label: 'Mentoring Progress', icon: BarChart3 }
    ]
  } else if (user?.role === 'recruiter') {
    navItems = [
      { id: 'Overview', label: 'Recruiter Dashboard', icon: LayoutDashboard },
      { id: 'Placement Drives', label: 'My Company Drives', icon: Briefcase },
      { id: 'Applicants', label: 'Candidate Pipeline', icon: Users },
      { id: 'Interview Rounds', label: 'Interview Rounds', icon: Layers }
    ]
  }

  return (
    <aside className={`app-sidebar w-64 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950/80 flex flex-col shrink-0 min-h-screen transition-colors ${user?.role === 'student' ? 'student-sidebar' : ''}`}>
      {/* Brand Header */}
      {user?.role === 'student' ? (
        <div className="student-campus-brand">
          <div className="campus-mark" aria-hidden="true"><Sparkles size={20} /></div>
          <div><strong>CAMPUS CONNECT</strong><span>STUDENT PORTAL</span></div>
        </div>
      ) : <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
            Campus<span className="text-indigo-600 dark:text-indigo-400">Connect</span>
          </span>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500 dark:text-slate-400 block -mt-0.5">
            Placement Portal
          </span>
        </div>
      </div>}

      {/* Role Navigation Header */}
      <div className={`px-6 py-4 ${user?.role === 'student' ? 'student-nav-wrap' : ''}`}>
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
          {user?.role === 'student' ? 'Student Workspace' : user?.role === 'placement_officer' ? 'Placement Cell' : 'Administration'}
        </div>

        {/* Navigation List */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = currentView === item.id
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    active
                      ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Footer Info & Academic Status */}
      {user?.role === 'student' ? (
        <div className="student-sidebar-footer">
          <button onClick={onLogout}><LogOut size={16} /> Logout</button>
        </div>
      ) : <div className="mt-auto p-4 border-t border-slate-200 dark:border-slate-800/80">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">System Status</span>
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Online
            </span>
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500">
            Node.js v24 • MongoDB Active • Socket.IO
          </div>
        </div>
      </div>}
    </aside>
  )
}

export default React.memo(Sidebar)
