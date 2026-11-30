import React, { useState } from 'react'
import {
  Briefcase,
  Plus,
  Search,
  Building2,
  Calendar,
  Trash2,
  X
} from 'lucide-react'

export default function DrivesManagement({
  drives = [],
  companies = [],
  onCreateDrive,
  onCreateCompany,
  onPublishDrive,
  onCloseDrive,
  onDeleteDrive
}) {
  const [showModal, setShowModal] = useState(false)
  const [showNewCompanyForm, setShowNewCompanyForm] = useState(false)
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [companyId, setCompanyId] = useState('')
  const [newCompanyName, setNewCompanyName] = useState('')
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('')
  const [companyError, setCompanyError] = useState('')
  const [addingCompany, setAddingCompany] = useState(false)
  const [description, setDescription] = useState('')
  const [employmentType, setEmploymentType] = useState('Full-time')
  const [minLpa, setMinLpa] = useState('10')
  const [maxLpa, setMaxLpa] = useState('18')
  const [minCgpa, setMinCgpa] = useState('7.0')
  const [maxBacklogs, setMaxBacklogs] = useState('0')
  const [allowedBranches, setAllowedBranches] = useState(['CSE', 'IT'])
  const [requiredSkills, setRequiredSkills] = useState('')
  const [stipendPerMonth, setStipendPerMonth] = useState('15000')
  const [deadline, setDeadline] = useState(
    () => new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  )
  const [submitting, setSubmitting] = useState(false)
  const [driveError, setDriveError] = useState('')
  const [removingDriveId, setRemovingDriveId] = useState('')

  const handleRemoveDrive = async (drive) => {
    if (!window.confirm(`Remove "${drive.title}" from active placement drives? Existing applications will be preserved.`)) return
    const driveId = drive._id || drive.id
    setRemovingDriveId(driveId)
    try {
      await onDeleteDrive(driveId)
    } finally {
      setRemovingDriveId('')
    }
  }

  const handleAddCompany = async () => {
    const name = newCompanyName.trim()
    if (!name) {
      setCompanyError('Enter a company name.')
      return
    }

    const existingCompany = companies.find(
      (company) => company.name?.trim().toLowerCase() === name.toLowerCase()
    )
    if (existingCompany) {
      setCompanyId(existingCompany._id || existingCompany.id)
      setShowNewCompanyForm(false)
      setNewCompanyName('')
      setNewCompanyIndustry('')
      setCompanyError('')
      return
    }

    setAddingCompany(true)
    setCompanyError('')
    try {
      const company = await onCreateCompany({
        name,
        industry: newCompanyIndustry.trim() || 'Technology'
      })
      const id = company?._id || company?.id
      if (!id) {
        setCompanyError('Could not add the company. Please check the error notification and try again.')
        return
      }
      setCompanyId(id)
      setShowNewCompanyForm(false)
      setNewCompanyName('')
      setNewCompanyIndustry('')
    } catch (requestError) {
      setCompanyError(requestError.message || 'Could not add this company.')
    } finally {
      setAddingCompany(false)
    }
  }

  const handleBranchToggle = (branch) => {
    if (allowedBranches.includes(branch)) {
      setAllowedBranches(allowedBranches.filter((b) => b !== branch))
    } else {
      setAllowedBranches([...allowedBranches, branch])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setDriveError('')
    try {
      const drive = await onCreateDrive({
        title,
        company: companyId || undefined,
        description,
        employmentType,
        ctc: {
          minLpa: Number(minLpa),
          maxLpa: Number(maxLpa),
          stipendPerMonth: employmentType.includes('Internship') ? Number(stipendPerMonth) : 0
        },
        eligibility: {
          minimumCgpa: Number(minCgpa),
          maximumBacklogs: Number(maxBacklogs),
          allowedBranches,
          graduationBatches: [2027],
          requiredSkills: requiredSkills.split(',').map((skill) => skill.trim()).filter(Boolean)
        },
        deadline: new Date(deadline).toISOString()
      })
      if (!drive) {
        setDriveError('The placement drive was not created. Please try again.')
        return
      }
      setShowModal(false)
      setTitle('')
      setDescription('')
    } catch (requestError) {
      setDriveError(requestError.message || 'Could not create this placement drive.')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredDrives = drives.filter(
    (d) =>
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.company?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Campus Placement Drives
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Publish recruitment drives, set automated eligibility filters, and track active candidate applications.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create New Placement Drive
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search drives by title or company..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition shadow-xs"
          />
        </div>
      </div>

      {/* Drives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDrives.map((drive) => {
          const isPublished = drive.status === 'published'
          return (
            <div
              key={drive._id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-600/20 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-base">
                      {drive.company?.name?.[0] || 'C'}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{drive.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3" />
                        <span>{drive.company?.name}</span>
                      </p>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    isPublished
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30'
                  }`}>
                    {drive.status?.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Package (CTC):</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">₹{drive.ctc?.minLpa} - {drive.ctc?.maxLpa} LPA</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Min CGPA Required:</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{drive.eligibility?.minCgpa} CGPA</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Max Backlogs:</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{drive.eligibility?.maxActiveBacklogs ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Eligible Branches:</span>
                    <span className="font-semibold text-[11px] text-slate-900 dark:text-slate-100">
                      {(drive.eligibility?.allowedBranches || ['ALL']).join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Closes {new Date(drive.deadline).toLocaleDateString()}</span>
                </span>

                <div className="flex items-center gap-2">
                  {onDeleteDrive && (
                    <button
                      type="button"
                      disabled={removingDriveId === (drive._id || drive.id)}
                      onClick={() => handleRemoveDrive(drive)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 text-xs font-semibold transition disabled:opacity-60 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1">
                        <Trash2 className="w-3 h-3" />
                        {removingDriveId === (drive._id || drive.id) ? 'Removing...' : 'Remove Drive'}
                      </span>
                    </button>
                  )}
                  {!isPublished ? (
                    <button
                      onClick={() => onPublishDrive(drive._id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      onClick={() => onCloseDrive(drive._id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition cursor-pointer"
                    >
                      Close Drive
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create Drive Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 transition-colors">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-950/50">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Create Campus Placement Drive
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Drive / Role Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Software Development Engineer (SDE-1)"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Drive Description</label>
                <textarea
                  required
                  maxLength={3000}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the role, responsibilities, and selection details."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Company</label>
                  <select
                    required
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select Existing Company...</option>
                    {companies.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {onCreateCompany && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewCompanyForm(!showNewCompanyForm)
                        setCompanyError('')
                      }}
                      className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {showNewCompanyForm ? 'Cancel adding company' : '+ Add a company not listed'}
                    </button>
                  )}
                  {showNewCompanyForm && onCreateCompany && (
                    <div className="mt-2 space-y-2">
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={newCompanyName}
                        onChange={(e) => setNewCompanyName(e.target.value)}
                        placeholder="New company name"
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                      <input
                        type="text"
                        maxLength={80}
                        value={newCompanyIndustry}
                        onChange={(e) => setNewCompanyIndustry(e.target.value)}
                        placeholder="Industry (optional)"
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                      {companyError && <p className="text-xs text-red-500" role="alert">{companyError}</p>}
                      <button
                        type="button"
                        disabled={addingCompany}
                        onClick={handleAddCompany}
                        className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold"
                      >
                        {addingCompany ? 'Adding company…' : 'Add and select company'}
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Employment Type</label>
                  <select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Full-time">Full-Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Internship + PPO">Internship + PPO</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Minimum CTC (LPA)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={minLpa}
                    onChange={(e) => setMinLpa(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Maximum CTC (LPA)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={maxLpa}
                    onChange={(e) => setMaxLpa(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {employmentType.includes('Internship') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Monthly Stipend (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={stipendPerMonth}
                      onChange={(e) => setStipendPerMonth(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Required Skills</label>
                <input
                  type="text"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  placeholder="React, Node.js, SQL"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Minimum CGPA Required</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={minCgpa}
                    onChange={(e) => setMinCgpa(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Max Active Backlogs</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={maxBacklogs}
                    onChange={(e) => setMaxBacklogs(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">Eligible Branches</label>
                <div className="flex flex-wrap gap-2">
                  {['CSE', 'IT', 'ECE', 'ME', 'EE'].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => handleBranchToggle(b)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        allowedBranches.includes(b)
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Application Deadline</label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3 -mx-6 -mb-6 mt-6">
                {driveError && <p className="mr-auto text-xs text-red-600 dark:text-red-400" role="alert">{driveError}</p>}
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/30 transition cursor-pointer"
                >
                  {submitting ? 'Creating Drive...' : 'Create & Save Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
