import React from 'react'
import {
  Bell,
  Sparkles,
  RefreshCw,
  LogOut,
  Sun,
  Moon,
  UserCheck,
  ShieldCheck,
  GraduationCap
} from 'lucide-react'
import { useThemeStore } from '../store/themeStore.js'

export default function Navbar({
  user,
  view,
  unreadCount,
  onOpenNotifications,
  onRefresh,
  onLogout,
  onSwitchRole
}) {
  const { theme, toggleTheme } = useThemeStore()

  const roleBadges = {
    student: {
      label: 'Student',
      bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      icon: GraduationCap
    },
    placement_officer: {
      label: 'Placement Officer',
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      icon: UserCheck
    },
    admin: {
      label: 'Administrator',
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      icon: ShieldCheck
    }
  }

  const currentRole = roleBadges[user?.role] || roleBadges.student
  const RoleIcon = currentRole.icon

  return (
    <header className={`h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between transition-colors ${user?.role === 'student' ? 'student-navbar' : ''}`}>
      {/* Breadcrumb & Current View */}
      <div className="flex items-center gap-3">
        {user?.role === 'student' ? (
          <div className="student-acropolis-brand"><span className="acropolis-mark"><Sparkles size={20} /></span><span>ACROPOLIS<small>Enlightening Wisdom</small></span></div>
        ) : (
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
          <span className="text-indigo-600 dark:text-indigo-400 font-bold">CampusConnect</span>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-100">{view}</span>
        </div>
        )}
      </div>

      {/* Center/Right: 1-Click Quick Demo Role Switcher (Matching Screenshot) */}
      {user?.role !== 'student' && <div className="hidden lg:flex items-center gap-2">
        <button
          onClick={() => onSwitchRole('student')}
          className={`px-3 py-1.5 rounded-xl text-left border transition cursor-pointer flex items-center gap-2 select-none ${
            user?.role === 'student'
              ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <div className="text-left leading-tight">
            <div className="text-xs font-bold">Student</div>
            <div className="text-[10px] text-slate-400 truncate">Arjun Rao</div>
          </div>
        </button>

        <button
          onClick={() => onSwitchRole('placement_officer')}
          className={`px-3 py-1.5 rounded-xl text-left border transition cursor-pointer flex items-center gap-2 select-none ${
            user?.role === 'placement_officer'
              ? 'bg-emerald-50 dark:bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="text-left leading-tight">
            <div className="text-xs font-bold">Officer</div>
            <div className="text-[10px] text-slate-400 truncate">Dr. Priya Sharma</div>
          </div>
        </button>

        <button
          onClick={() => onSwitchRole('admin')}
          className={`px-3 py-1.5 rounded-xl text-left border transition cursor-pointer flex items-center gap-2 select-none ${
            user?.role === 'admin'
              ? 'bg-amber-50 dark:bg-amber-600/20 border-amber-500 text-amber-700 dark:text-amber-300 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="text-left leading-tight">
            <div className="text-xs font-bold">Admin</div>
            <div className="text-[10px] text-slate-400 truncate">Vikram Mehta</div>
          </div>
        </button>
      </div>}

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile/Tablet Fallback Role Switcher Dropdown */}
        {user?.role !== 'student' && <div className="flex lg:hidden items-center">
          <select
            value={user?.role}
            onChange={(e) => onSwitchRole(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="student">👨‍🎓 Student (Arjun)</option>
            <option value="placement_officer">👩‍💼 Officer (Dr. Priya)</option>
            <option value="admin">🛡️ Admin (Vikram)</option>
          </select>
        </div>}

        {/* Theme Switcher Toggle (Sun / Moon) */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 animate-in spin-in-180 duration-200" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600 animate-in spin-in-180 duration-200" />
          )}
        </button>

        {/* Live Refresh Button */}
        {user?.role !== 'student' && <button
          onClick={onRefresh}
          title="Refresh Data"
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>}

        {/* Real-time Notifications Bell */}
        {user?.role !== 'student' && <button
          onClick={onOpenNotifications}
          className="relative p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full animate-ping" />
          )}
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
          )}
        </button>}

        {/* Profile Avatar Card & Logout */}
        {user?.role === 'student' ? (
          <div className="student-user-email">{user?.email}</div>
        ) : <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-bold text-xs text-white shadow-md">
            {user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'CC'}
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight">
              {user?.name}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <RoleIcon className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
              <span>{currentRole.label}</span>
            </div>
          </div>
          <button
            hidden={user?.role === 'student'}
            onClick={onLogout}
            title="Sign out"
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition ml-1 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>}
      </div>
    </header>
  )
}
