import React, { useState } from 'react'
import { Building2, Plus, Users, GraduationCap, X } from 'lucide-react'

export default function DepartmentsManagement({
  departments = [],
  onCreateDepartment
}) {
  const [showModal, setShowModal] = useState(false)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [batches, setBatches] = useState('4')
  const [submitting, setSubmitting] = useState(false)

  const defaultDepts = [
    { code: 'CSE', name: 'Computer Science & Engineering', studentsCount: 140, facultyCoordinator: 'Dr. Ramesh Sharma' },
    { code: 'IT', name: 'Information Technology', studentsCount: 95, facultyCoordinator: 'Dr. Sunita Sen' },
    { code: 'ECE', name: 'Electronics & Communication', studentsCount: 85, facultyCoordinator: 'Prof. Amit Verma' },
    { code: 'ME', name: 'Mechanical Engineering', studentsCount: 60, facultyCoordinator: 'Prof. Rajesh Nair' },
    { code: 'EE', name: 'Electrical Engineering', studentsCount: 55, facultyCoordinator: 'Dr. Anand Joshi' }
  ]

  const list = departments.length > 0 ? departments : defaultDepts

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (onCreateDepartment) {
        await onCreateDepartment({ code, name })
      }
      setShowModal(false)
      setCode('')
      setName('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Academic Departments</h2>
          <p className="text-xs text-slate-400">
            Configure institutional academic departments, graduation cohorts, and student capacity.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-lg shadow-amber-600/30 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Department
        </button>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((dept) => (
          <div
            key={dept.code}
            className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center font-extrabold text-amber-400 text-base">
                {dept.code}
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                ACTIVE
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{dept.name}</h3>
              <p className="text-xs text-slate-400 mt-1">
                Faculty Lead: {dept.facultyCoordinator || 'Department Coordinator'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>{dept.studentsCount || 80} Enrolled Students</span>
              </span>
              <span className="text-slate-500">4 Cohorts</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Department Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-400" />
                Add Academic Department
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Department Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. AI-DS, CSE, CHE"
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Full Department Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Artificial Intelligence & Data Science"
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="p-4 bg-slate-950/50 border-t border-slate-800 flex justify-end gap-3 -mx-6 -mb-6 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-lg shadow-amber-600/30 transition"
                >
                  {submitting ? 'Creating...' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
