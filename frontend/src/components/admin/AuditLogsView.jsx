import React from 'react'
import { ShieldCheck, Clock, User, Activity, AlertCircle } from 'lucide-react'

export default function AuditLogsView({ logs = [] }) {
  const defaultLogs = [
    {
      _id: '1',
      action: 'DRIVE_PUBLISHED',
      details: 'Published SDE-1 Placement Drive for Google Cloud',
      user: { name: 'Priya Sharma', email: 'officer@campusconnect.edu' },
      ipAddress: '192.168.1.42',
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString()
    },
    {
      _id: '2',
      action: 'APPLICANT_SHORTLISTED',
      details: 'Candidate Arjun Rao shortlisted for Technical Interview Round 1',
      user: { name: 'Priya Sharma', email: 'officer@campusconnect.edu' },
      ipAddress: '192.168.1.42',
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
    },
    {
      _id: '3',
      action: 'ACADEMIC_VERIFIED',
      details: 'Verified CGPA (7.11) and Backlogs (0) for student Arjun Rao',
      user: { name: 'Vikram Mehta', email: 'admin@campusconnect.edu' },
      ipAddress: '10.0.0.1',
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString()
    },
    {
      _id: '4',
      action: 'USER_LOGIN',
      details: 'User authenticated via institutional credentials JWT token',
      user: { name: 'Arjun Rao', email: 'arjun@campusconnect.edu' },
      ipAddress: '127.0.0.1',
      createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString()
    }
  ]

  const list = logs.length > 0 ? logs : defaultLogs

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">System Security & Audit Trail</h2>
        <p className="text-xs text-slate-400">
          Immutable audit records of all administrative actions, drive publications, and security access logs.
        </p>
      </div>

      {/* Log Feed */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden divide-y divide-slate-800/60">
        {list.map((log) => (
          <div key={log._id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/30 transition">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white tracking-wide">
                    {log.action}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    by <span className="text-slate-200 font-medium">{log.user?.name || 'System'}</span> ({log.user?.email})
                  </span>
                </div>
                <p className="text-xs text-slate-300">{log.details}</p>
                <div className="text-[10px] text-slate-500 flex items-center gap-3">
                  <span>Client IP: {log.ipAddress || '127.0.0.1'}</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(log.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
