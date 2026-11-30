import React, { useEffect, useState } from 'react'
import { BriefcaseBusiness, CalendarDays, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api.js'

const emptyForm = {
  company: '',
  role: '',
  location: '',
  startDate: '',
  endDate: '',
  stipend: '',
  isCurrent: false,
  hasPpo: false,
  description: '',
  supervisorName: '',
  supervisorFeedback: '',
  completionStatus: 'ongoing'
}

export default function InternshipsView() {
  const [internships, setInternships] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadInternships = async () => {
    try {
      const response = await api.getInternships()
      setInternships(response.data?.internships || response.internships || [])
    } catch (requestError) {
      setError(requestError.message || 'Could not load internships.')
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { loadInternships() }, [])

  const startCreate = () => {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setOpen(true)
  }

  const startEdit = (internship) => {
    setForm({
      company: internship.company || '',
      role: internship.role || '',
      location: internship.location || '',
      startDate: internship.startDate ? new Date(internship.startDate).toISOString().slice(0, 10) : '',
      endDate: internship.endDate ? new Date(internship.endDate).toISOString().slice(0, 10) : '',
      stipend: internship.stipend ?? '',
      isCurrent: Boolean(internship.isCurrent),
      hasPpo: Boolean(internship.hasPpo),
      description: internship.description || '',
      supervisorName: internship.supervisorName || '',
      supervisorFeedback: internship.supervisorFeedback || '',
      completionStatus: internship.completionStatus || 'ongoing'
    })
    setEditingId(internship._id)
    setError('')
    setOpen(true)
  }

  const saveInternship = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        endDate: form.isCurrent ? '' : form.endDate,
        stipend: form.stipend === '' ? null : Number(form.stipend)
      }
      const response = editingId
        ? await api.updateInternship(editingId, payload)
        : await api.createInternship(payload)
      const saved = response.data?.internship || response.internship
      setInternships((items) => editingId
        ? items.map((item) => item._id === editingId ? saved : item)
        : [saved, ...items])
      setOpen(false)
    } catch (requestError) {
      setError(requestError.message || 'Could not save this internship.')
    } finally {
      setSaving(false)
    }
  }

  const deleteInternship = async (id) => {
    setError('')
    try {
      await api.deleteInternship(id)
      setInternships((items) => items.filter((item) => item._id !== id))
    } catch (requestError) {
      setError(requestError.message || 'Could not delete this internship.')
    }
  }

  return (
    <section className="portal-page">
      <div className="portal-heading">
        <div className="portal-title-icon"><BriefcaseBusiness /></div>
        <div>
          <h1>My Internships</h1>
          <p>Manage your internship records and PPO details</p>
        </div>
        <button className="portal-primary portal-heading-action" onClick={startCreate}>
          <Plus size={17} /> Add Internship
        </button>
      </div>

      {error && !open && <div className="portal-alert portal-alert-error">{error}</div>}
      {loading ? (
        <div className="portal-empty">Loading internship records…</div>
      ) : internships.length === 0 ? (
        <div className="portal-empty internship-empty">
          <div className="portal-empty-icon"><BriefcaseBusiness /></div>
          <h2>No Internships Yet</h2>
          <p>Start building your professional portfolio by adding your internship records.</p>
          <button className="portal-primary" onClick={startCreate}><Plus size={17} /> Add Your First Internship</button>
        </div>
      ) : (
        <div className="portal-card-grid">
          {internships.map((internship) => (
            <article className="portal-record-card" key={internship._id}>
              <div className="portal-record-actions">
                <button aria-label={`Edit ${internship.company} internship`} onClick={() => startEdit(internship)}><Pencil size={16} /></button>
                <button aria-label={`Delete ${internship.company} internship`} className="portal-danger-icon" onClick={() => deleteInternship(internship._id)}><Trash2 size={16} /></button>
              </div>
              <div className="portal-small-icon"><BriefcaseBusiness /></div>
              <h2>{internship.role}</h2>
              <p className="portal-record-subtitle">{internship.company}</p>
              <div className="portal-record-meta">
                {internship.location && <span><MapPin size={15} />{internship.location}</span>}
                <span><CalendarDays size={15} />{new Date(internship.startDate).toLocaleDateString()} – {internship.isCurrent ? 'Present' : internship.endDate ? new Date(internship.endDate).toLocaleDateString() : '—'}</span>
                {internship.stipend != null && <span>Stipend: ₹{Number(internship.stipend).toLocaleString()}/month</span>}
              </div>
              {internship.description && <p className="portal-record-description">{internship.description}</p>}
              {internship.hasPpo && <span className="portal-status-pill">PPO opportunity</span>}
              {internship.supervisorName && <p className="portal-record-description">Supervisor: {internship.supervisorName}</p>}
              {internship.supervisorFeedback && <p className="portal-record-description">Feedback: {internship.supervisorFeedback}</p>}
            </article>
          ))}
        </div>
      )}

      {open && (
        <div className="portal-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <form className="portal-modal" onSubmit={saveInternship}>
            <div className="portal-modal-heading">
              <div><h2>{editingId ? 'Edit Internship' : 'Add Internship'}</h2><p>Keep your experience details up to date.</p></div>
              <button type="button" className="portal-icon-button" aria-label="Close" onClick={() => setOpen(false)}><X size={19} /></button>
            </div>
            {error && <div className="portal-alert portal-alert-error">{error}</div>}
            <div className="portal-form-grid">
              <label>Company<input required maxLength={120} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></label>
              <label>Role<input required maxLength={120} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></label>
              <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
              <label>Monthly stipend (₹)<input type="number" min="0" value={form.stipend} onChange={(e) => setForm({ ...form, stipend: e.target.value })} /></label>
              <label>Start date<input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
              {!form.isCurrent && <label>End date<input type="date" min={form.startDate || undefined} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>}
              <label className="portal-checkbox"><input type="checkbox" checked={form.isCurrent} onChange={(e) => setForm({ ...form, isCurrent: e.target.checked, endDate: '' })} /> I currently work here</label>
              <label className="portal-checkbox"><input type="checkbox" checked={form.hasPpo} onChange={(e) => setForm({ ...form, hasPpo: e.target.checked })} /> PPO opportunity</label>
              <label>Supervisor name<input maxLength={120} value={form.supervisorName} onChange={(e) => setForm({ ...form, supervisorName: e.target.value })} /></label>
              <label>Completion status
                <select value={form.completionStatus} onChange={(e) => setForm({ ...form, completionStatus: e.target.value })}>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="approved">Approved</option>
                </select>
              </label>
              <label className="portal-form-wide">Supervisor feedback<textarea rows="3" maxLength={2000} value={form.supervisorFeedback} onChange={(e) => setForm({ ...form, supervisorFeedback: e.target.value })} /></label>
              <label className="portal-form-wide">Description<textarea rows="3" maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            </div>
            <div className="portal-modal-footer">
              <button type="button" className="portal-secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button className="portal-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Internship'}</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
