import React from 'react'
import { CheckCircle2, AlertCircle, Info, XCircle, X } from 'lucide-react'

function Toast({ toast, onClose }) {
  if (!toast) return null

  const { message, type = 'success' } = typeof toast === 'string' ? { message: toast, type: 'success' } : toast

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <XCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-indigo-400 shrink-0" />,
    warning: <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
  }

  const borderColors = {
    success: 'border-emerald-500/30 bg-slate-900/90 text-slate-100',
    error: 'border-rose-500/30 bg-slate-900/90 text-slate-100',
    info: 'border-indigo-500/30 bg-slate-900/90 text-slate-100',
    warning: 'border-amber-500/30 bg-slate-900/90 text-slate-100'
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-in max-w-md">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl shadow-2xl shadow-black/50 ${borderColors[type] || borderColors.info}`}>
        {icons[type] || icons.info}
        <p className="text-sm font-medium pr-2">{message}</p>
        <button
          onClick={onClose}
          className="ml-auto text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/60 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default React.memo(Toast)
