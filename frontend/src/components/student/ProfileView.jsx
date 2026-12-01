import React, { useState, useEffect } from 'react'
import {
  GraduationCap,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  ExternalLink,
  Plus,
  X,
  Save,
  Sun,
  Moon,
  Trash2,
  Code2,
  FolderGit2,
  Lock,
  Download
} from 'lucide-react'
import { useThemeStore } from '../../store/themeStore.js'
import { getSafeExternalUrl } from '../../lib/safeUrl.js'
import { createResumeViewUrl, isSupportedResumeUrl } from '../../lib/resumeUrl.js'

export default function ProfileView({
  user,
  profile,
  onSaveProfile,
  onUploadResume,
  onUploadCoverLetter
}) {
  const { theme, setTheme } = useThemeStore()

  // State synced with user and profile props
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [collegeName, setCollegeName] = useState('')
  const [currentSemester, setCurrentSemester] = useState('')
  const [cgpa, setCgpa] = useState('')
  const [activeBacklogs, setActiveBacklogs] = useState(0)
  const [historicalBacklogs, setHistoricalBacklogs] = useState(0)
  const [departmentCode, setDepartmentCode] = useState('')
  const [branch, setBranch] = useState('')
  const [graduationBatch, setGraduationBatch] = useState('')

  // Technical & Professional details
  const [skills, setSkills] = useState([])
  const [newSkill, setNewSkill] = useState('')
  const [programmingLanguages, setProgrammingLanguages] = useState([])
  const [newLanguage, setNewLanguage] = useState('')

  // Projects
  const [projects, setProjects] = useState([])
  const [showAddProject, setShowAddProject] = useState(false)
  const [projectTitle, setProjectTitle] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [projectTechStack, setProjectTechStack] = useState('')
  const [projectLink, setProjectLink] = useState('')

  // Links
  const [githubUrl, setGithubUrl] = useState('')
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')

  // Resume & UI Feedback
  const [saving, setSaving] = useState(false)
  const [resumeFile, setResumeFile] = useState(null)
  const [uploadingResume, setUploadingResume] = useState(false)
  const [coverLetterFile, setCoverLetterFile] = useState(null)
  const [uploadingCoverLetter, setUploadingCoverLetter] = useState(false)
  const [activeTab, setActiveTab] = useState('academic') // 'academic' | 'skills' | 'projects' | 'resume' | 'settings'

  // Initialize & synchronize when user/profile changes
  /* eslint-disable react/set-state-in-effect */
  useEffect(() => {
    const data = profile || user || {}
    setName(data.name || user?.name || '')
    setPhone(data.phone || user?.phone || '')
    setCollegeName(data.collegeName || '')
    setCurrentSemester(data.currentSemester ?? '')
    setCgpa(data.cgpa == null ? '' : String(data.cgpa))
    setActiveBacklogs(data.activeBacklogs ?? 0)
    setHistoricalBacklogs(data.historicalBacklogs ?? 0)
    setDepartmentCode(data.departmentCode || data.department?.code || '')
    setBranch(data.branch || '')
    setGraduationBatch(data.graduationBatch ?? '')

    setSkills(Array.isArray(data.skills) ? data.skills : [])
    setProgrammingLanguages(Array.isArray(data.programmingLanguages) ? data.programmingLanguages : [])
    setProjects(Array.isArray(data.projects) ? data.projects : [])

    setGithubUrl(data.githubUrl || '')
    setLinkedinUrl(data.linkedinUrl || '')
    setPortfolioUrl(data.portfolioUrl || '')
  }, [user, profile])
  /* eslint-enable react/set-state-in-effect */

  const isVerified = Boolean(profile?.isAcademicVerified ?? user?.isAcademicVerified)

  // Skill Add/Remove
  const addSkill = (skillToAdd) => {
    const s = (skillToAdd || newSkill).trim()
    if (s && !skills.includes(s)) {
      setSkills([...skills, s])
      setNewSkill('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove))
  }

  // Language Add/Remove
  const addLanguage = (e) => {
    e?.preventDefault?.()
    const l = newLanguage.trim()
    if (l && !programmingLanguages.includes(l)) {
      setProgrammingLanguages([...programmingLanguages, l])
      setNewLanguage('')
    }
  }

  const removeLanguage = (langToRemove) => {
    setProgrammingLanguages(programmingLanguages.filter((l) => l !== langToRemove))
  }

  // Project Add/Remove
  const handleAddProject = (e) => {
    e.preventDefault()
    if (!projectTitle.trim()) return

    const newProj = {
      id: 'p_' + Date.now(),
      title: projectTitle.trim(),
      description: projectDescription.trim(),
      techStack: projectTechStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      link: projectLink.trim()
    }

    setProjects([newProj, ...projects])
    setProjectTitle('')
    setProjectDescription('')
    setProjectTechStack('')
    setProjectLink('')
    setShowAddProject(false)
  }

  const handleRemoveProject = (id) => {
    setProjects(projects.filter((p) => p.id !== id && p._id !== id))
  }

  // Save Everything to Backend
  const handleSaveAll = async (e) => {
    e?.preventDefault?.()
    setSaving(true)
    try {
      await onSaveProfile({
        name,
        phone,
        collegeName,
        currentSemester: currentSemester === '' ? undefined : Number(currentSemester),
        cgpa: cgpa === '' ? undefined : Number(cgpa),
        activeBacklogs: Number(activeBacklogs),
        historicalBacklogs: Number(historicalBacklogs),
        departmentCode: departmentCode || undefined,
        branch: branch || undefined,
        graduationBatch: graduationBatch === '' ? undefined : Number(graduationBatch),
        skills,
        programmingLanguages,
        projects: projects.map((project) => ({
          ...project,
          liveUrl: project.liveUrl || project.link || project.githubUrl || '',
          githubUrl: project.githubUrl || ''
        })),
        githubUrl,
        linkedinUrl,
        portfolioUrl
      })
    } finally {
      setSaving(false)
    }
  }

  // Resume Upload
  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResumeFile(file)
    setUploadingResume(true)
    try {
      const formData = new FormData()
      formData.append('resume', file)
      await onUploadResume(formData)
    } finally {
      setUploadingResume(false)
    }
  }

  const currentResume = profile?.resume || user?.resume || null
  const currentCoverLetter = profile?.coverLetter || user?.coverLetter || (coverLetterFile ? { fileName: coverLetterFile.name } : null)
  const safeGitHubUrl = getSafeExternalUrl(githubUrl)
  const safeLinkedInUrl = getSafeExternalUrl(linkedinUrl)
  const safePortfolioUrl = getSafeExternalUrl(portfolioUrl)

  const handleCoverLetterChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverLetterFile(file)
    setUploadingCoverLetter(true)
    try {
      const formData = new FormData()
      formData.append('coverLetter', file)
      await onUploadCoverLetter?.(formData)
    } finally {
      setUploadingCoverLetter(false)
    }
  }

  const handleViewCurrentResume = () => {
    const resumeViewUrl = createResumeViewUrl(currentResume?.url)
    if (!resumeViewUrl) return

    const link = document.createElement('a')
    link.href = resumeViewUrl
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    document.body.appendChild(link)
    link.click()
    link.remove()

    if (resumeViewUrl.startsWith('blob:')) {
      window.setTimeout(() => URL.revokeObjectURL(resumeViewUrl), 60000)
    }
  }

  const quickSkills = [
    'Docker',
    'PostgreSQL',
    'TypeScript',
    'Redis',
    'AWS',
    'Next.js',
    'GraphQL',
    'Kubernetes'
  ]

  return (
    <div className="w-full min-w-0 space-y-6 max-w-5xl mx-auto animate-in fade-in duration-300">
      {/* Top Profile Header Card */}
      <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-indigo-500/25 shrink-0">
              {name?.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'AR'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {name || 'Student Profile'}
                </h1>
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    <Clock className="w-3.5 h-3.5" /> Pending Verification
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                <span>{user?.email}</span>
                <span>•</span>
                <span>{branch}</span>
                <span>•</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">Batch of {graduationBatch}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition active:scale-95 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'academic', label: 'Academic Details', icon: GraduationCap },
            { id: 'skills', label: 'Skills & Languages', icon: Code2 },
            { id: 'projects', label: `Projects (${projects.length})`, icon: FolderGit2 },
            { id: 'resume', label: 'Resume & Links', icon: FileText },
            { id: 'settings', label: 'Theme & Preferences', icon: Sun }
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition shrink-0 ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Verification Notice Banner */}
      {isVerified ? (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="min-w-0">
              <strong>Academic Records Verified:</strong> Your current records are approved. Saving a correction will send them for review again, and placement eligibility will pause until approval.
            </span>
          </div>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0 sm:self-auto self-start">
            <Lock className="w-3 h-3" /> Official Placement Seal
          </span>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            <strong>Pending Verification:</strong> Update your academic scores and submit. Placement officers will review and verify your records for drive shortlisting.
          </span>
        </div>
      )}

      {/* Tab 1: Academic & Personal Details */}
      {activeTab === 'academic' && (
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Personal & Academic Details
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Edit your personal and academic details. Changes to verified academic records are reviewed again by the placement department.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Student Name"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Institutional Email (Read Only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Contact Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                University / College Name
              </label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="College Name"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="md:col-span-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Academic Records
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isVerified
                  ? 'Correct any value that is inaccurate. Saving a change will return these records to pending verification.'
                  : 'Update your academic details. The placement department will verify them.'}
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Current CGPA (Scale: 0.0 - 10.0)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                />
                <span className="absolute right-3.5 top-2.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  / 10.0
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Active Academic Backlogs
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="100"
                required
                value={activeBacklogs}
                onChange={(e) => setActiveBacklogs(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Engineering Department
              </label>
              <select
                value={departmentCode}
                required
                onChange={(e) => {
                  const code = e.target.value
                  setDepartmentCode(code)
                  setBranch(e.target.selectedOptions[0]?.textContent.replace(/\s*\([^)]*\)$/, '') || '')
                }}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="">Select department</option>
                <option value="CSE">Computer Science & Engineering (CSE)</option>
                <option value="IT">Information Technology (IT)</option>
                <option value="ECE">Electronics & Communication (ECE)</option>
                <option value="ME">Mechanical Engineering (ME)</option>
                <option value="EE">Electrical Engineering (EE)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Graduation Batch Year
              </label>
              <input
                type="number"
                min="2000"
                max="2200"
                step="1"
                required
                value={graduationBatch}
                onChange={(e) => setGraduationBatch(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Technical Skills & Languages */}
      {activeTab === 'skills' && (
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Technical Stack & Programming Languages
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Highlight your specialized technical proficiencies for automated keyword matching.
            </p>
          </div>

          {/* Technical Skills */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
              Frameworks & Libraries ({skills.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 shadow-xs"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:text-rose-500 transition p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add Skill Field */}
            <div className="flex items-center gap-2 max-w-md pt-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="Add new skill (e.g. Next.js, Redux)..."
                className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              />
              <button
                type="button"
                onClick={() => addSkill()}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition"
              >
                Add Skill
              </button>
            </div>

            {/* Quick Add Suggestions */}
            <div className="pt-2">
              <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">Quick suggestions:</span>
              <div className="flex flex-wrap gap-1.5">
                {quickSkills.map((qs) => (
                  <button
                    key={qs}
                    type="button"
                    onClick={() => addSkill(qs)}
                    disabled={skills.includes(qs)}
                    className={`text-[10px] px-2.5 py-1 rounded-lg border transition ${
                      skills.includes(qs)
                        ? 'opacity-40 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'
                    }`}
                  >
                    + {qs}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Programming Languages */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
              Programming Languages ({programmingLanguages.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {programmingLanguages.map((lang) => (
                <span
                  key={lang}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-xs"
                >
                  <span>{lang}</span>
                  <button
                    type="button"
                    onClick={() => removeLanguage(lang)}
                    className="hover:text-rose-500 transition p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 max-w-md pt-2">
              <input
                type="text"
                value={newLanguage}
                onChange={(e) => setNewLanguage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                placeholder="Add language (e.g. Java, Go, Rust)..."
                className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              />
              <button
                type="button"
                onClick={addLanguage}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition"
              >
                Add Language
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Projects Portfolio */}
      {activeTab === 'projects' && (
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Featured Technical Projects
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Demonstrate hands-on software development and engineering accomplishments.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddProject(!showAddProject)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              {showAddProject ? 'Close Form' : 'Add New Project'}
            </button>
          </div>

          {/* Add Project Form Modal/Inline */}
          {showAddProject && (
            <form onSubmit={handleAddProject} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-indigo-500/30 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Add Project Details</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. AI-Powered Resume Parser"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Live Demo / GitHub URL
                  </label>
                  <input
                    type="url"
                    value={projectLink}
                    onChange={(e) => setProjectLink(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Technologies Used (Comma-separated)
                </label>
                <input
                  type="text"
                  value={projectTechStack}
                  onChange={(e) => setProjectTechStack(e.target.value)}
                  placeholder="e.g. React, Node.js, OpenAI API, PostgreSQL"
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Project Description
                </label>
                <textarea
                  rows={3}
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Describe the architectural design, problem solved, and key performance outcomes..."
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProject(false)}
                  className="px-4 py-2 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20"
                >
                  Save Project to Portfolio
                </button>
              </div>
            </form>
          )}

          {/* Projects List */}
          <div className="space-y-4">
            {projects.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <FolderGit2 className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                <p className="text-xs font-semibold">No projects added yet</p>
                <p className="text-[11px] text-slate-400">Click "Add New Project" to showcase your software work.</p>
              </div>
            ) : (
              projects.map((proj) => {
                const projectUrl = getSafeExternalUrl(proj.link || proj.liveUrl || proj.githubUrl)
                return (
                  <div
                    key={proj.id || proj._id}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:border-indigo-500/40 transition"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {proj.title}
                        </h4>
                        {projectUrl && (
                          <a
                            href={projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 text-[11px] font-medium"
                          >
                            <ExternalLink className="w-3 h-3" /> Link
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                        {proj.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(proj.techStack || []).map((tech) => (
                          <span
                            key={tech}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-200/60 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveProject(proj.id || proj._id)}
                      className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Resume & External Profiles */}
      {activeTab === 'resume' && (
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Technical Resume & Professional Portfolios
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Keep your resume PDF current. Recruiters can view or download your verified resume during application review.
            </p>
          </div>

          {/* Resume Upload Box */}
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 rounded-2xl p-8 text-center transition bg-slate-50/50 dark:bg-slate-950/40">
            <Upload className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mx-auto mb-3" />
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {(uploadingResume && resumeFile?.name) || currentResume?.fileName || 'Upload Your Technical Resume'}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Supports PDF documents up to 5MB
            </p>

            <div className="flex items-center justify-center gap-3 mt-4">
              <label className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shadow-md shadow-indigo-600/20 transition flex items-center gap-2">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingResume ? 'Uploading Resume...' : 'Choose PDF File'}</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleResumeChange}
                  className="hidden"
                />
              </label>

              {isSupportedResumeUrl(currentResume?.url) && (
                <button
                  type="button"
                  onClick={handleViewCurrentResume}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-300 dark:border-slate-700 transition flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  View Current Resume
                </button>
              )}
            </div>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Cover Letter</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {currentCoverLetter?.fileName || 'Upload a PDF or Word cover letter'}
              </p>
            </div>
            <label className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer transition">
              {uploadingCoverLetter ? 'Uploading...' : 'Choose Cover Letter'}
              <input type="file" accept=".pdf,.doc,.docx" onChange={handleCoverLetterChange} className="hidden" />
            </label>
          </div>

          {/* Professional Links */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Online Profiles & Developer Links
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5 flex items-center justify-between">
                  <span>GitHub Profile</span>
                  {safeGitHubUrl && (
                    <a href={safeGitHubUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5 flex items-center justify-between">
                  <span>LinkedIn Profile</span>
                  {safeLinkedInUrl && (
                    <a href={safeLinkedInUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5 flex items-center justify-between">
                  <span>Portfolio Website</span>
                  {safePortfolioUrl && (
                    <a href={safePortfolioUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourportfolio.com"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Theme & Preferences */}
      {activeTab === 'settings' && (
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sun className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Theme & Appearance Settings
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize your portal visual mode. Changes take effect across all application views immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Dark Theme Option */}
            <div
              onClick={() => setTheme('dark')}
              className={`p-5 rounded-2xl border-2 cursor-pointer transition ${
                theme === 'dark'
                  ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-slate-950 text-indigo-400 flex items-center justify-center font-bold">
                  <Moon className="w-5 h-5" />
                </div>
                {theme === 'dark' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                    Active
                  </span>
                )}
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Dark Theme (Deep Slate)</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                High-contrast modern interface with deep navy/slate backgrounds and vibrant accents.
              </p>
            </div>

            {/* Light Theme Option */}
            <div
              onClick={() => setTheme('light')}
              className={`p-5 rounded-2xl border-2 cursor-pointer transition ${
                theme === 'light'
                  ? 'border-indigo-600 bg-indigo-50/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                  <Sun className="w-5 h-5" />
                </div>
                {theme === 'light' && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                    Active
                  </span>
                )}
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Light Theme (Clean White)</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Bright, clean enterprise aesthetic with crisp typography, soft shadows, and high readability.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Save Bar */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Unsaved changes will be stored on your cloud profile.
        </span>
        <button
          onClick={handleSaveAll}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition active:scale-95 disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </div>
    </div>
  )
}
