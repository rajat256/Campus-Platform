import React, { useEffect, useState } from 'react'
import { Award, CalendarDays, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api.js'
import { getSafeExternalUrl } from '../../lib/safeUrl.js'

const emptyForm = { title: '', issuer: '', issueDate: '', credentialId: '', credentialUrl: '' }

export default function CertificatesView() {
  const [certificates, setCertificates] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadCertificates = async () => {
    try {
      const response = await api.getCertificates()
      setCertificates(response.data?.certificates || response.certificates || [])
    } catch (requestError) {
      setError(requestError.message || 'Could not load certificates.')
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { loadCertificates() }, [])

  const editCertificate = (certificate) => {
    setEditingId(certificate._id)
    setForm({
      title: certificate.title || '',
      issuer: certificate.issuer || '',
      issueDate: certificate.issueDate ? new Date(certificate.issueDate).toISOString().slice(0, 10) : '',
      credentialId: certificate.credentialId || '',
      credentialUrl: certificate.credentialUrl || ''
    })
    setError('')
    setOpen(true)
  }

  const saveCertificate = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = editingId
        ? await api.updateCertificate(editingId, form)
        : await api.createCertificate(form)
      const saved = response.data?.certificate || response.certificate
      setCertificates((items) => editingId
        ? items.map((item) => item._id === editingId ? saved : item)
        : [saved, ...items])
      setOpen(false)
    } catch (requestError) {
      setError(requestError.message || 'Could not save this certificate.')
    } finally {
      setSaving(false)
    }
  }

  const deleteCertificate = async (id) => {
    setError('')
    try {
      await api.deleteCertificate(id)
      setCertificates((items) => items.filter((item) => item._id !== id))
    } catch (requestError) {
      setError(requestError.message || 'Could not delete this certificate.')
    }
  }

  const startCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setOpen(true)
  }

  return (
    <section className="portal-page">
      <div className="portal-heading">
        <div className="portal-title-icon"><Award /></div>
        <div><h1>My Certificates</h1><p>Manage your professional certifications and achievements</p></div>
        <button className="portal-primary portal-heading-action" onClick={startCreate}><Plus size={17} /> Add Certificate</button>
      </div>
      {error && !open && <div className="portal-alert portal-alert-error">{error}</div>}
      {loading ? <div className="portal-empty">Loading certificates…</div> : certificates.length === 0 ? (
        <div className="portal-empty">
          <div className="portal-empty-icon"><Award /></div>
          <h2>No Certificates Yet</h2>
          <p>Add credentials to showcase the skills and qualifications you have earned.</p>
          <button className="portal-primary" onClick={startCreate}><Plus size={17} /> Add Your First Certificate</button>
        </div>
      ) : (
        <div className="portal-card-grid">
          {certificates.map((certificate) => (
            <article className="portal-record-card certificate-card" key={certificate._id}>
              <div className="portal-record-actions">
                <button aria-label={`Edit ${certificate.title}`} onClick={() => editCertificate(certificate)}><Pencil size={16} /></button>
                <button aria-label={`Delete ${certificate.title}`} className="portal-danger-icon" onClick={() => deleteCertificate(certificate._id)}><Trash2 size={16} /></button>
              </div>
              <div className="portal-small-icon"><Award /></div>
              <h2>{certificate.title}</h2>
              <div className="portal-record-meta">
                <span>{certificate.issuer}</span>
                {certificate.issueDate && <span><CalendarDays size={15} />{new Date(certificate.issueDate).toLocaleDateString()}</span>}
                {certificate.credentialId && <span>Credential ID: {certificate.credentialId}</span>}
              </div>
              {getSafeExternalUrl(certificate.credentialUrl) && (
                <a className="portal-card-link" href={getSafeExternalUrl(certificate.credentialUrl)} target="_blank" rel="noopener noreferrer">View Certificate <ExternalLink size={15} /></a>
              )}
            </article>
          ))}
        </div>
      )}
      {open && (
        <div className="portal-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <form className="portal-modal" onSubmit={saveCertificate}>
            <div className="portal-modal-heading">
              <div><h2>{editingId ? 'Edit Certificate' : 'Add Certificate'}</h2><p>Enter the details exactly as shown on your credential.</p></div>
              <button type="button" className="portal-icon-button" aria-label="Close" onClick={() => setOpen(false)}><X size={19} /></button>
            </div>
            {error && <div className="portal-alert portal-alert-error">{error}</div>}
            <div className="portal-form-grid">
              <label>Certificate title<input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <label>Issuing organization<input required maxLength={120} value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} /></label>
              <label>Issue date<input type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} /></label>
              <label>Credential ID<input value={form.credentialId} onChange={(e) => setForm({ ...form, credentialId: e.target.value })} /></label>
              <label className="portal-form-wide">Credential URL<input type="url" value={form.credentialUrl} onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })} placeholder="https://" /></label>
            </div>
            <div className="portal-modal-footer">
              <button type="button" className="portal-secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button className="portal-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Certificate'}</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
