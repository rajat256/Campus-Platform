import React, { useState } from 'react'
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Sun,
  Moon,
  GraduationCap,
  UserCheck,
  ShieldCheck
} from 'lucide-react'
import { useThemeStore } from '../../store/themeStore.js'

export default function AuthScreen({ onLogin, onVerifyMfa, onRegister, error }) {
  const { theme, toggleTheme } = useThemeStore()
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [rollNumber, setRollNumber] = useState('')
  const [departmentCode, setDepartmentCode] = useState('CSE')
  const [branch, setBranch] = useState('Computer Science & Engineering')
  const [graduationBatch, setGraduationBatch] = useState(2027)
  const [submitting, setSubmitting] = useState(false)
  const [mfaChallengeToken, setMfaChallengeToken] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [validationError, setValidationError] = useState('')

  const fillDemoCredentials = (demoEmail) => {
    if (submitting) return
    setEmail(demoEmail)
    setPassword('password123')
    setValidationError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    if (!isRegister && !mfaChallengeToken && (!email.trim() || !password)) {
      setValidationError('Enter your institutional email and password to continue.')
      return
    }
    setValidationError('')
    setSubmitting(true)
    try {
      if (isRegister) {
        await onRegister({
          name,
          email,
          password,
          phone,
          rollNumber,
          departmentCode,
          branch,
          graduationBatch: Number(graduationBatch)
        })
      } else if (mfaChallengeToken) {
        const result = await onVerifyMfa(mfaChallengeToken, mfaCode)
        if (result?.authenticated) {
          setMfaChallengeToken('')
          setMfaCode('')
        }
      } else {
        const result = await onLogin(email, password)
        if (result?.requiresMfa) setMfaChallengeToken(result.challengeToken)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-[#0b0f19] flex items-center justify-center p-4 md:p-8 transition-colors relative">
      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        className="absolute top-6 right-6 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 shadow-sm hover:scale-105 transition cursor-pointer"
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 text-amber-400" />
        ) : (
          <Moon className="w-4 h-4 text-indigo-600" />
        )}
      </button>

      <div className="w-full max-w-6xl lg:min-h-[560px] rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 backdrop-blur-xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 transition-colors">
        {/* Left Side: Brand & Feature Highlights */}
        <div className="p-8 md:p-12 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Campus<span className="text-indigo-400">Connect</span>
              </span>
            </div>

            <div className="space-y-4">
              <span className="text-xs uppercase font-bold tracking-widest text-indigo-400 block">
                Next-Gen University Placement Ecosystem
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Empowering Students. Accelerating Campus Placements.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                A centralized, production-grade placement portal connecting college students, placement departments, and tier-1 corporate recruiters.
              </p>
            </div>

            <div className="space-y-3 mt-8">
              {[
                'Automated server-side eligibility verification engine',
                'Multi-round recruitment pipeline & candidate shortlisting',
                'Interactive technical interview preparation & readiness tracking',
                'Role-based access control with audit log security'
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-8 text-xs text-slate-400 border-t border-slate-800 mt-8">
            CampusConnect Placement Platform • Production MERN Stack
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
              {mfaChallengeToken ? 'Verify your identity' : isRegister ? 'Create Student Account' : 'Sign In to CampusConnect'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {mfaChallengeToken
                ? 'Enter the 6-digit code from your authenticator app'
                : isRegister
                ? 'Register your academic profile to apply for placement drives'
                : 'Enter your institutional email and password to sign in'}
            </p>
          </div>

          {(error || validationError) && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs">
              {error || validationError}
            </div>
          )}

          {/* Demo credential autofill */}
          {!mfaChallengeToken && !isRegister && (
            <div className="mb-6 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-2.5 uppercase tracking-wider">
                Demo accounts — select to fill credentials:
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoCredentials('arjun@campusconnect.edu')}
                  disabled={submitting}
                  className="p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-indigo-950/30 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-left transition group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 mb-0.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold">Student</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">Arjun Rao</span>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemoCredentials('officer@campusconnect.edu')}
                  disabled={submitting}
                  className="p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-white dark:bg-emerald-950/30 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-left transition group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-0.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold">Officer</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">Dr. Priya</span>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemoCredentials('admin@campusconnect.edu')}
                  disabled={submitting}
                  className="p-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-white dark:bg-amber-950/30 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30 text-left transition group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold">Admin</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">Vikram Mehta</span>
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mfaChallengeToken ? (
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Authenticator code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-3 py-3 text-center tracking-[0.4em] text-lg font-bold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            ) : (
            <>
            {isRegister && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Arjun Rao"
                      className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Roll Number</label>
                    <input
                      type="text"
                      required
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="e.g. CSE2024001"
                      className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Department</label>
                    <select
                      value={departmentCode}
                      onChange={(e) => {
                        const code = e.target.value
                        setDepartmentCode(code)
                        setBranch({
                          CSE: 'Computer Science & Engineering',
                          IT: 'Information Technology',
                          ECE: 'Electronics & Communication',
                          ME: 'Mechanical Engineering',
                          EE: 'Electrical Engineering'
                        }[code])
                      }}
                      className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="CSE">CSE</option>
                      <option value="IT">IT</option>
                      <option value="ECE">ECE</option>
                      <option value="ME">ME</option>
                      <option value="EE">EE</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Graduation Batch</label>
                    <input
                      type="number"
                      required
                      value={graduationBatch}
                      onChange={(e) => setGraduationBatch(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </>
            )}

            {isRegister && (
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Contact Phone</label>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Institutional Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setValidationError('')
                  }}
                  placeholder="student@campusconnect.edu"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={isRegister ? 8 : undefined}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setValidationError('')
                  }}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
            </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Authenticating...' : mfaChallengeToken ? 'Verify and Sign In' : isRegister ? 'Register Placement Profile' : 'Sign In with Credentials'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {mfaChallengeToken && (
            <button
              type="button"
              onClick={() => {
                setMfaChallengeToken('')
                setMfaCode('')
              }}
              className="mt-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Back to sign in
            </button>
          )}

          {!mfaChallengeToken && <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition cursor-pointer"
            >
              {isRegister
                ? 'Already registered? Sign in here'
                : "New student? Register your placement account"}
            </button>
          </div>}
        </div>
      </div>
    </div>
  )
}
