// src/pages/CreateEditEvent.jsx
// Admin: create a new event OR edit an existing one (same form, different mode)

import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'

const CATS = ['Tech','Cultural','Sports','Career','Workshop','Social','Academic']

const EMPTY = { name:'', description:'', date:'', category:'', venue:'', max_seats:'100', organiser:'' }

function validate(f) {
  const e = {}
  if (!f.name.trim() || f.name.trim().length < 4)      e.name        = 'Name must be at least 4 characters.'
  if (!f.date)                                           e.date        = 'Date is required.'
  else if (new Date(f.date) < new Date())                e.date        = 'Date must be in the future.'
  if (!f.category)                                       e.category    = 'Please select a category.'
  if (!f.venue.trim())                                   e.venue       = 'Venue is required.'
  if (!f.organiser.trim())                               e.organiser   = 'Organiser name is required.'
  if (!f.description.trim() || f.description.length<20) e.description = 'Description must be at least 20 characters.'
  if (!f.max_seats || isNaN(f.max_seats) || +f.max_seats < 1) e.max_seats = 'Enter a valid number of seats (min 1).'
  return e
}

const styles = `
.ce-page { max-width: 720px; margin: 0 auto; }
.ce-hero { margin-bottom: 28px; }
.ce-hero h1 { font-size: 2rem; font-weight: 800; margin-bottom: 4px; }
.grad-purple { background: linear-gradient(135deg,#6c63ff,#a78bfa);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.form-card { background: #111120; border: 1px solid rgba(108,99,255,.16); border-radius: 18px;
  padding: 30px; animation: fadeUp .4s ease forwards; opacity: 0; }
.form-section { font-size: .72rem; font-weight: 600; text-transform: uppercase; letter-spacing: .1em;
  color: #55556e; margin-bottom: 14px; }
.form-divider { height: 1px; background: rgba(108,99,255,.12); margin: 22px 0; }
.preview-label { font-size: .72rem; font-weight: 600; text-transform: uppercase; letter-spacing: .08em;
  color: #43e8c3; margin-bottom: 10px; }
.preview-box { background: #18182c; border: 1px solid rgba(108,99,255,.12); border-radius: 10px; padding: 14px; }
.preview-name { font-family:'Syne',sans-serif; font-size: 1rem; font-weight: 700; margin-bottom: 6px; }
.preview-meta { display: flex; gap: 12px; flex-wrap: wrap; font-size: .76rem; color: #55556e; margin-top: 8px; }
.submit-row { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; }
.char-row { display: flex; justify-content: space-between; align-items: center; }
.char-count { font-size: .7rem; color: #55556e; }
.char-count.warn { color: #ffd166; }
`

export default function CreateEditEvent() {
  const { id } = useParams()         // if present → edit mode
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()

  const [form,    setForm]    = useState(EMPTY)
  const [errors,  setErrors]  = useState({})
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(isEdit)

  // If edit mode, load existing event data
  useEffect(() => {
    if (!isEdit) return
    api.get(`/events/${id}`)
      .then(({ data }) => {
        setForm({
          name:        data.name,
          description: data.description,
          date:        data.date,
          category:    data.category,
          venue:       data.venue,
          max_seats:   String(data.max_seats),
          organiser:   data.organiser,
        })
      })
      .catch(() => { toast.error('Could not load event.'); navigate('/admin/events') })
      .finally(() => setLoading(false))
  }, [id])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      const payload = { ...form, max_seats: Number(form.max_seats) }
      if (isEdit) {
        await api.put(`/events/${id}`, payload)
        toast.success(`"${form.name}" updated! ✅`)
      } else {
        await api.post('/events', payload)
        toast.success(`"${form.name}" created! 🎉`)
      }
      navigate('/admin/events')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  const fmtDate = d => { try { return new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) } catch { return d } }
  const descLen = form.description.length

  if (loading) return <div style={{ textAlign:'center', padding:60, color:'#55556e' }}>⏳ Loading event…</div>

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          <div className="ce-page">
            <div className="ce-hero">
              <h1>{isEdit ? 'Edit' : 'Create'} <span className="grad-purple">Event</span></h1>
              <p style={{ color:'#55556e', fontSize:'.88rem', marginTop:4 }}>
                {isEdit ? 'Update the details below and save.' : 'Fill in all fields. The event will be visible to all students immediately.'}
              </p>
            </div>

            <div className="form-card">
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-section">📋 Basic Information</div>

                <div className="form-group">
                  <label className="form-label">Event Name *</label>
                  <input className={`form-control ${errors.name?'err':''}`}
                    name="name" value={form.name} onChange={handleChange}
                    placeholder="e.g. HackSphere 2025" maxLength={80} />
                  {errors.name && <span className="form-error">⚠ {errors.name}</span>}
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input className={`form-control ${errors.date?'err':''}`}
                      type="date" name="date" value={form.date} onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]} />
                    {errors.date && <span className="form-error">⚠ {errors.date}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className={`form-control ${errors.category?'err':''}`}
                      name="category" value={form.category} onChange={handleChange}>
                      <option value="">Select category…</option>
                      {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.category && <span className="form-error">⚠ {errors.category}</span>}
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Venue *</label>
                    <input className={`form-control ${errors.venue?'err':''}`}
                      name="venue" value={form.venue} onChange={handleChange}
                      placeholder="e.g. Main Auditorium" />
                    {errors.venue && <span className="form-error">⚠ {errors.venue}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Seats *</label>
                    <input className={`form-control ${errors.max_seats?'err':''}`}
                      type="number" name="max_seats" value={form.max_seats} onChange={handleChange}
                      min="1" max="10000" />
                    {errors.max_seats && <span className="form-error">⚠ {errors.max_seats}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Organiser *</label>
                  <input className={`form-control ${errors.organiser?'err':''}`}
                    name="organiser" value={form.organiser} onChange={handleChange}
                    placeholder="e.g. CSE Department, E-Cell" />
                  {errors.organiser && <span className="form-error">⚠ {errors.organiser}</span>}
                </div>

                <div className="form-group">
                  <div className="char-row">
                    <label className="form-label">Description *</label>
                    <span className={`char-count ${descLen > 400 ? 'warn' : ''}`}>{descLen}/500</span>
                  </div>
                  <textarea className={`form-control ${errors.description?'err':''}`}
                    name="description" value={form.description} onChange={handleChange}
                    placeholder="Describe the event, what attendees will gain, any requirements…"
                    maxLength={500} rows={4} />
                  {errors.description && <span className="form-error">⚠ {errors.description}</span>}
                </div>

                {/* Live preview */}
                {form.name && (
                  <>
                    <div className="form-divider" />
                    <div className="preview-label">👁 Live Preview</div>
                    <div className="preview-box">
                      <div className="preview-name">{form.name}</div>
                      {form.category && <span className={`badge b-${form.category}`}>{form.category}</span>}
                      {form.description && (
                        <p style={{ fontSize:'.82rem', color:'#9090b8', marginTop:8, lineHeight:1.55 }}>{form.description}</p>
                      )}
                      <div className="preview-meta">
                        {form.date     && <span>📅 {fmtDate(form.date)}</span>}
                        {form.venue    && <span>📍 {form.venue}</span>}
                        {form.max_seats && <span>👥 {form.max_seats} seats</span>}
                        {form.organiser && <span>🏛️ {form.organiser}</span>}
                      </div>
                    </div>
                  </>
                )}

                <div className="submit-row">
                  <button type="button" className="btn btn-secondary"
                    onClick={() => navigate('/admin/events')}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}
                    style={{ padding:'11px 28px', fontSize:'.96rem' }}>
                    {saving ? '⏳ Saving…' : isEdit ? '💾 Save Changes' : '🚀 Publish Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
