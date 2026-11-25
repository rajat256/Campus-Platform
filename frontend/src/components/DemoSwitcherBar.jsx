import React from 'react'
import { GraduationCap, UserCheck, ShieldCheck, Loader2 } from 'lucide-react'

export default function DemoSwitcherBar({
  currentRole,
  onSelectRole,
  isLoadingRole = null,
  compact = false
}) {
  const personas = [
    {
      role: 'student',
      title: 'Student',
      name: 'Arjun Rao',
      email: 'arjun@campusconnect.edu',
      icon: GraduationCap,
      color: 'indigo',
      activeBorder: 'border-indigo-500 bg-indigo-500/15 text-indigo-400 shadow-sm shadow-indigo-500/20',
      activeLight: 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-500/10',
      iconColor: 'text-indigo-400 dark:text-indigo-400'
    },
    {
      role: 'placement_officer',
      title: 'Officer',
      name: 'Dr. Priya Sharma',
      email: 'officer@campusconnect.edu',
      icon: UserCheck,
      color: 'emerald',
      activeBorder: 'border-emerald-500 bg-emerald-500/15 text-emerald-400 shadow-sm shadow-emerald-500/20',
      activeLight: 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-500/10',
      iconColor: 'text-emerald-400 dark:text-emerald-400'
    },
    {
      role: 'admin',
      title: 'Admin',
      name: 'Vikram Mehta',
      email: 'admin@campusconnect.edu',
      icon: ShieldCheck,
      color: 'amber',
      activeBorder: 'border-amber-500 bg-amber-500/15 text-amber-400 shadow-sm shadow-amber-500/20',
      activeLight: 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm shadow-amber-500/10',
      iconColor: 'text-amber-400 dark:text-amber-400'
    }
  ]

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold tracking-tight text-slate-700 dark:text-slate-300">
          1-Click Quick Demo Login:
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {personas.map((p) => {
          const Icon = p.icon
          const isActive = currentRole === p.role
          const isLoading = isLoadingRole === p.role || isLoadingRole === p.email

          return (
            <button
              key={p.role}
              type="button"
              disabled={Boolean(isLoadingRole)}
              onClick={() => onSelectRole(p)}
              className={`p-2.5 rounded-2xl text-left border transition-all duration-200 cursor-pointer select-none group relative overflow-hidden ${
                isActive
                  ? `dark:${p.activeBorder} ${p.activeLight}`
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              {/* Active Pill Indicator */}
              {isActive && (
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              )}

              <div className="flex items-center gap-1.5 font-bold text-xs">
                {isLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-current" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${p.iconColor} group-hover:scale-110 transition-transform`} />
                )}
                <span>{p.title}</span>
              </div>

              <div className="text-[10px] text-slate-400 dark:text-slate-400 truncate mt-0.5 font-medium">
                {p.name}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
