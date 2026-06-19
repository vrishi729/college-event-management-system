// src/pages/EventDetailPage.jsx
// Full event detail page with status tag, register/cancel, and AI recommendations

import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

const CATS = ['Tech','Cultural','Sports','Career','Workshop','Social','Academic']

function getStatus(dateStr) {
  const today = new Date(); today.setHours(0,0,0,0)
  const evDate = new Date(dateStr); evDate.setHours(0,0,0,0)
  const diff = Math.round((evDate - today) / 86400000)
  if (diff < 0)  return { label: 'Past',      color: '#55556e', bg: 'rgba(85,85,110,.12)' }
  if (diff === 0) return { label: 'Today!',   color: '#43e8c3', bg: 'rgba(67,232,195,.12)' }
  if (diff <= 7)  return { label: 'This Week', color: '#ffd166', bg: 'rgba(255,209,102,.12)' }
  return              { label: 'Upcoming',    color: '#a78bfa', bg: 'rgba(108,99,255,.12)' }
}

const styles = `
.detail-back { display:inline-flex; align-items:center; gap:6px; color:#9090b8; font-size:.85rem;
  text-decoration:none; margin-bottom:20px; transition:color .2s; }
.detail-back:hover { color:#f0f0ff; }
.detail-hero { display:grid; grid-template-columns:1fr auto; gap:20px; align-items:flex-start; margin-bottom:28px; flex-wrap:wrap; }
.detail-title { font-family:Syne,sans-serif; font-size:2rem; font-weight:800; line-height:1.2; margin-bottom:12px; }
.detail-tags { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.status-tag { padding:4px 12px; border-radius:20px; font-size:.76rem; font-weight:600; }
.detail-grid { display:grid; grid-template-columns:2fr 1fr; gap:20px; align-items:start; }
.detail-main { display:flex; flex-direction:column; gap:18px; }
.detail-card { background:#111120; border:1px solid rgba(108,99,255,.14); border-radius:14px; padding:22px; }
.detail-section-title { font-family:Syne,sans-serif; font-size:.88rem; font-weight:700;
  text-transform:uppercase; letter-spacing:.08em; color:#6c63ff; margin-bottom:12px; }
.detail-desc { font-size:.92rem; color:#9090b8; line-height:1.75; }
.info-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.info-item { background:#18182c; border-radius:9px; padding:12px 14px; }
.info-label { font-size:.7rem; color:#55556e; text-transform:uppercase; letter-spacing:.06em; margin-bottom:4px; }
.info-value { font-size:.9rem; font-weight:500; color:#f0f0ff; }
.sidebar { display:flex; flex-direction:column; gap:16px; }
.register-card { background:#111120; border:1px solid rgba(108,99,255,.22); border-radius:14px; padding:22px; }
.reg-count { font-family:Syne,sans-serif; font-size:2.2rem; font-weight:800; color:#a78bfa; line-height:1; }
.reg-label { font-size:.76rem; color:#55556e; text-transform:uppercase; letter-spacing:.06em; margin-bottom:14px; }
.reg-full-btn { width:100%; padding:13px; font-size:.96rem; font-weight:600; border-radius:9px; margin-top:12px; }
.past-notice { background:rgba(85,85,110,.1); border:1px solid rgba(85,85,110,.2); border-radius:9px;
  padding:12px 14px; font-size:.84rem; color:#55556e; text-align:center; margin-top:12px; }
.rec-card { background:#111120; border:1px solid rgba(108,99,255,.14); border-radius:14px; padding:18px; }
.rec-item-link { display:flex; justify-content:space-between; align-items:center;
  padding:10px 12px; background:#18182c; border-radius:8px; margin-bottom:7px;
  text-decoration:none; transition:background .2s; border:1px solid transparent; }
.rec-item-link:hover { background:rgba(108,99,255,.1); border-color:rgba(108,99,255,.2); }
.rec-item-link:last-child { margin-bottom:0; }
.rec-item-name { font-size:.85rem; font-weight:500; color:#f0f0ff; }
.rec-item-date { font-size:.74rem; color:#55556e; }
@media(max-width:768px) {
  .detail-grid { grid-template-columns:1fr; }
  .detail-title { font-size:1.5rem; }
  .info-grid { grid-template-columns:1fr; }
}
`

export default function EventDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [event,   setEvent]   = useState(null)
  const [allEvs,  setAllEvs]  = useState([])
  const [myIds,   setMyIds]   = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [busy,    setBusy]    = useState(false)

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [evRes, allRes, myRes] = await Promise.all([
        api.get(`/events/${id}`),
        api.get('/events'),
        api.get('/my-events'),
      ])
      setEvent(evRes.data)
      setAllEvs(allRes.data)
      setMyIds(new Set(myRes.data.map(e => e.id)))
    } catch {
      toast.error('Event not found.')
      navigate('/events')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async () => {
    setBusy(true)
    try {
      await api.post(`/events/${id}/register`)
      setMyIds(p => new Set([...p, event.id]))
      setEvent(p => ({ ...p, registered: p.registered + 1 }))
      toast.success(`Registered for "${event.name}"! 🎉`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed.')
    } finally { setBusy(false) }
  }

  const handleCancel = async () => {
    setBusy(true)
    try {
      await api.delete(`/events/${id}/register`)
      setMyIds(p => { const s = new Set(p); s.delete(event.id); return s })
      setEvent(p => ({ ...p, registered: p.registered - 1 }))
      toast.info('Registration cancelled.')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not cancel.')
    } finally { setBusy(false) }
  }

  if (loading) return <div style={{textAlign:'center',padding:80,color:'#55556e'}}>⏳ Loading event…</div>
  if (!event)  return null

  const isReg   = myIds.has(event.id)
  const isFull  = event.registered >= event.max_seats
  const isPast  = new Date(event.date) < new Date()
  const fillPct = Math.min(100, Math.round((event.registered / event.max_seats) * 100))
  const status  = getStatus(event.date)
  const recs    = allEvs.filter(e => e.category === event.category && e.id !== event.id).slice(0, 4)
  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'long', year:'numeric'})

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          <Link to="/events" className="detail-back">← Back to Events</Link>

          {/* Hero */}
          <div className="detail-hero">
            <div>
              <h1 className="detail-title">{event.name}</h1>
              <div className="detail-tags">
                <span className={`badge b-${event.category}`}>{event.category}</span>
                <span className="status-tag" style={{color:status.color, background:status.bg}}>
                  {status.label}
                </span>
                {isReg && <span style={{color:'#43e8c3',fontSize:'.82rem',fontWeight:600}}>✅ You're registered</span>}
              </div>
            </div>
          </div>

          <div className="detail-grid">
            {/* Main content */}
            <div className="detail-main">
              <div className="detail-card">
                <div className="detail-section-title">About this event</div>
                <p className="detail-desc">{event.description}</p>
              </div>

              <div className="detail-card">
                <div className="detail-section-title">Event Details</div>
                <div className="info-grid">
                  <div className="info-item">
                    <div className="info-label">📅 Date</div>
                    <div className="info-value">{fmtDate(event.date)}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">📍 Venue</div>
                    <div className="info-value">{event.venue}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">🏛️ Organiser</div>
                    <div className="info-value">{event.organiser}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">🏷️ Category</div>
                    <div className="info-value">{event.category}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">💺 Total Seats</div>
                    <div className="info-value">{event.max_seats}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">✅ Registered</div>
                    <div className="info-value">{event.registered} students</div>
                  </div>
                </div>
              </div>

              {/* Fill rate */}
              <div className="detail-card">
                <div className="detail-section-title">Registration Status</div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'.82rem',color:'#9090b8',marginBottom:8}}>
                  <span>{event.registered} of {event.max_seats} seats filled</span>
                  <span style={{fontWeight:600}}>{fillPct}%</span>
                </div>
                <div className="prog-track" style={{height:10,borderRadius:8}}>
                  <div className={`prog-fill ${fillPct>=90?'full':fillPct>=70?'warn':''}`}
                    style={{width:`${fillPct}%`,borderRadius:8}} />
                </div>
                {isFull && !isReg && (
                  <p style={{color:'#ff6584',fontSize:'.82rem',marginTop:10,textAlign:'center'}}>
                    🔒 This event is fully booked
                  </p>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="sidebar">
              {/* Register card */}
              <div className="register-card">
                <div className="reg-count">{event.registered}</div>
                <div className="reg-label">Students registered</div>
                <div className="prog-track">
                  <div className={`prog-fill ${fillPct>=90?'full':fillPct>=70?'warn':''}`}
                    style={{width:`${fillPct}%`}} />
                </div>
                {isPast ? (
                  <div className="past-notice">⏰ This event has already taken place</div>
                ) : isReg ? (
                  <button className="btn btn-danger reg-full-btn" disabled={busy} onClick={handleCancel}>
                    {busy ? '⏳…' : '🗑️ Cancel Registration'}
                  </button>
                ) : isFull ? (
                  <button className="btn reg-full-btn" disabled
                    style={{background:'rgba(85,85,110,.15)',color:'#55556e',cursor:'default',marginTop:12}}>
                    🔒 Event Full
                  </button>
                ) : (
                  <button className="btn btn-primary reg-full-btn" disabled={busy} onClick={handleRegister}>
                    {busy ? '⏳ Registering…' : '🎟️ Register Now'}
                  </button>
                )}
              </div>

              {/* AI Recommendations */}
              {recs.length > 0 && (
                <div className="rec-card">
                  <div className="detail-section-title" style={{fontSize:'.78rem'}}>🤖 Similar Events</div>
                  {recs.map(r => {
                    const s = getStatus(r.date)
                    return (
                      <Link key={r.id} to={`/events/${r.id}`} className="rec-item-link">
                        <div>
                          <div className="rec-item-name">{r.name}</div>
                          <div className="rec-item-date">
                            {new Date(r.date).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
                            {' · '}{r.venue}
                          </div>
                        </div>
                        <span style={{fontSize:'.7rem',color:s.color,background:s.bg,padding:'2px 8px',borderRadius:20,whiteSpace:'nowrap'}}>
                          {s.label}
                        </span>
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
