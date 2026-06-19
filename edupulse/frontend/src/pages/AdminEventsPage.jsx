// src/pages/AdminEventsPage.jsx
// Admin: view all events, delete, see who registered, link to create/edit

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'

function getStatus(dateStr) {
  const today = new Date(); today.setHours(0,0,0,0)
  const evDate = new Date(dateStr); evDate.setHours(0,0,0,0)
  const diff = Math.round((evDate - today) / 86400000)
  if (diff < 0)   return { label:'Past',      color:'#55556e', bg:'rgba(85,85,110,.12)' }
  if (diff === 0) return { label:'Today!',    color:'#43e8c3', bg:'rgba(67,232,195,.12)' }
  if (diff <= 7)  return { label:'This Week', color:'#ffd166', bg:'rgba(255,209,102,.12)' }
  return               { label:'Upcoming',   color:'#a78bfa', bg:'rgba(108,99,255,.12)' }
}

const styles = `
.admin-ev-hero { margin-bottom: 28px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
.admin-ev-hero h1 { font-size: 2rem; font-weight: 800; }
.grad-purple { background: linear-gradient(135deg,#6c63ff,#a78bfa);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

.ev-tbl-row { cursor: pointer; }
.ev-tbl-row:hover td { background: rgba(108,99,255,.06); }

.registrants-modal {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(0,0,0,.7); display: flex; align-items: center; justify-content: center; padding: 20px;
}
.registrants-box {
  background: #111120; border: 1px solid rgba(108,99,255,.25); border-radius: 18px;
  padding: 28px; width: 100%; max-width: 520px; max-height: 80vh; overflow-y: auto;
  animation: fadeUp .3s ease;
}
.modal-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.modal-title { font-family:'Syne',sans-serif; font-size: 1.1rem; font-weight: 700; }
.close-btn { background: rgba(255,101,132,.1); border: 1px solid rgba(255,101,132,.2); color: #ff6584;
  border-radius: 8px; padding: 5px 13px; cursor: pointer; font-family:'DM Sans',sans-serif; font-size:.82rem; }

.reg-list { display: flex; flex-direction: column; gap: 8px; }
.reg-item { display: flex; align-items: center; justify-content: space-between;
  padding: 10px 13px; background: #18182c; border-radius: 8px; font-size: .85rem; }
.reg-name { font-weight: 500; }
.reg-email { color: #55556e; font-size: .76rem; }
.reg-time { color: #55556e; font-size: .72rem; }

.confirm-overlay {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(0,0,0,.75); display: flex; align-items: center; justify-content: center; padding: 20px;
}
.confirm-box {
  background: #111120; border: 1px solid rgba(255,101,132,.25); border-radius: 16px;
  padding: 28px; width: 100%; max-width: 380px; text-align: center; animation: fadeUp .3s ease;
}
.confirm-icon { font-size: 2.5rem; margin-bottom: 14px; }
.confirm-title { font-family:'Syne',sans-serif; font-size: 1.1rem; font-weight: 700; margin-bottom: 8px; }
.confirm-sub { font-size: .86rem; color: #9090b8; margin-bottom: 22px; }
.confirm-btns { display: flex; gap: 10px; justify-content: center; }
`

export default function AdminEventsPage() {
  const toast = useToast()
  const [events,      setEvents]      = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [registrants, setRegistrants] = useState(null)   // { eventName, list }
  const [deleteTarget, setDeleteTarget] = useState(null) // event object

  useEffect(() => { fetchEvents() }, [])

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/events')
      setEvents(data)
    } catch {
      toast.error('Failed to load events.')
    } finally {
      setLoading(false)
    }
  }

  const openRegistrants = async (e) => {
    try {
      const { data } = await api.get(`/admin/events/${e.id}/registrations`)
      setRegistrants({ eventName: e.name, list: data })
    } catch {
      toast.error('Could not load registrants.')
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await api.delete(`/events/${deleteTarget.id}`)
      setEvents(p => p.filter(e => e.id !== deleteTarget.id))
      toast.info(`"${deleteTarget.name}" deleted.`)
    } catch {
      toast.error('Delete failed.')
    } finally {
      setDeleteTarget(null)
    }
  }

  const filtered = events.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase())
  )
  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
  const fmtTime = d => new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })

  const exportCSV = async (e) => {
    try {
      const { data } = await api.get(`/admin/events/${e.id}/registrations`)
      if (data.length === 0) { toast.info('No registrations to export.'); return }
      const rows = [['Name','Email','Registered At'], ...data.map(r => [r.name, r.email, fmtTime(r.registered_at)])]
      const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url  = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url
      a.download = `${e.name.replace(/\s+/g,'-')}-registrations.csv`
      a.click(); URL.revokeObjectURL(url)
      toast.success(`Exported ${data.length} registrations as CSV!`)
    } catch { toast.error('Export failed.') }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          <div className="admin-ev-hero">
            <h1><span className="grad-purple">Manage</span> Events</h1>
            <Link to="/admin/events/create" className="btn btn-primary">✨ Create New Event</Link>
          </div>

          <div style={{ marginBottom:18 }}>
            <input className="form-control" style={{ maxWidth:360 }}
              placeholder="🔍 Search events…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div style={{ textAlign:'center', padding:60, color:'#55556e' }}>⏳ Loading…</div>
          ) : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Status</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Venue</th>
                    <th>Seats</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign:'center', color:'#55556e', padding:40 }}>No events found.</td></tr>
                  ) : filtered.map(e => {
                    const fillPct = Math.round((e.registered / e.max_seats) * 100)
                    return (
                      <tr key={e.id} className="ev-tbl-row">
                        <td>
                          <div style={{ fontWeight:600, fontSize:'.9rem' }}>{e.name}</div>
                          <div style={{ fontSize:'.76rem', color:'#55556e' }}>{e.organiser}</div>
                        </td>
                        <td>{(() => { const s=getStatus(e.date); return <span style={{padding:'3px 9px',borderRadius:20,fontSize:'.72rem',fontWeight:600,color:s.color,background:s.bg}}>{s.label}</span>})()}</td>
                        <td><span className={`badge b-${e.category}`}>{e.category}</span></td>
                        <td style={{ fontSize:'.84rem', color:'#9090b8' }}>{fmtDate(e.date)}</td>
                        <td style={{ fontSize:'.84rem', color:'#9090b8' }}>{e.venue}</td>
                        <td>
                          <div style={{ fontSize:'.84rem', marginBottom:4 }}>{e.registered}/{e.max_seats}</div>
                          <div className="prog-track" style={{ width:80 }}>
                            <div className={`prog-fill ${fillPct>=90?'full':fillPct>=70?'warn':''}`} style={{ width:`${fillPct}%` }} />
                          </div>
                        </td>
                        <td>
                          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                            <button className="btn btn-secondary btn-sm"
                              onClick={() => openRegistrants(e)}>
                              👥 {e.registered}
                            </button>
                            <Link to={`/admin/events/${e.id}/edit`} className="btn btn-secondary btn-sm">✏️ Edit</Link>
                            <button className="btn btn-secondary btn-sm"
                              onClick={() => exportCSV(e)}>📥 CSV</button>
                            <button className="btn btn-danger btn-sm"
                              onClick={() => setDeleteTarget(e)}>🗑️ Delete</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Registrants modal */}
      {registrants && (
        <div className="registrants-modal" onClick={() => setRegistrants(null)}>
          <div className="registrants-box" onClick={e => e.stopPropagation()}>
            <div className="modal-hdr">
              <div className="modal-title">👥 {registrants.eventName}</div>
              <button className="close-btn" onClick={() => setRegistrants(null)}>✕ Close</button>
            </div>
            {registrants.list.length === 0 ? (
              <p style={{ color:'#55556e', textAlign:'center', padding:'20px 0' }}>No registrations yet.</p>
            ) : (
              <div className="reg-list">
                {registrants.list.map(r => (
                  <div key={r.id} className="reg-item">
                    <div>
                      <div className="reg-name">{r.name}</div>
                      <div className="reg-email">{r.email}</div>
                    </div>
                    <div className="reg-time">{fmtTime(r.registered_at)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete confirm dialog */}
      {deleteTarget && (
        <div className="confirm-overlay">
          <div className="confirm-box">
            <div className="confirm-icon">🗑️</div>
            <div className="confirm-title">Delete this event?</div>
            <div className="confirm-sub">
              "{deleteTarget.name}" and all its registrations will be permanently removed. This cannot be undone.
            </div>
            <div className="confirm-btns">
              <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
