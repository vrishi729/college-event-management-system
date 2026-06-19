// src/pages/MyDashboard.jsx
// Student dashboard — registered events, cancellation, notifications, conflict detection

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const styles = `
.dash-hero { margin-bottom: 30px; }
.dash-hero h1 { font-size: 2rem; font-weight: 800; margin-bottom: 4px; }
.grad-teal { background: linear-gradient(135deg,#43e8c3,#06b6d4);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

.my-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(300px,1fr)); gap: 16px; margin-bottom: 32px; }
.my-card {
  background: #111120; border: 1px solid rgba(108,99,255,.14);
  border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 12px;
  transition: all .25s; animation: fadeUp .4s ease forwards; opacity: 0;
}
.my-card:hover { border-color: rgba(108,99,255,.32); transform: translateY(-3px); }
.my-card-hdr { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.my-card-name { font-family:'Syne',sans-serif; font-size: .98rem; font-weight: 700; line-height: 1.3; }
.my-card-meta { display: flex; flex-wrap: wrap; gap: 8px; }
.my-mi { font-size: .76rem; color: #55556e; display: flex; align-items: center; gap: 4px; }
.my-card-actions { display: flex; gap: 8px; margin-top: auto; }

.conflict-badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 10px; border-radius: 20px; font-size: .72rem; font-weight: 600;
  background: rgba(255,209,102,.1); color: #ffd166; border: 1px solid rgba(255,209,102,.22);
}

.section-title {
  font-family:'Syne',sans-serif; font-size: 1.1rem; font-weight: 700;
  margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
}

.notif-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 32px; }
.notif-item {
  background: #111120; border: 1px solid rgba(108,99,255,.14);
  border-radius: 12px; padding: 14px 16px;
  display: flex; align-items: flex-start; gap: 12px;
}
.notif-dot { width: 8px; height: 8px; border-radius: 50%; background: #6c63ff; flex-shrink: 0; margin-top: 5px; }
.notif-msg { font-size: .86rem; color: #f0f0ff; flex: 1; }
.notif-time { font-size: .74rem; color: #55556e; margin-top: 3px; }

.reg-date { font-size: .72rem; color: #55556e; }
`

// Detect same-date conflicts among registered events
function findConflicts(events) {
  const conflicts = new Set()
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      if (events[i].date === events[j].date) {
        conflicts.add(events[i].id)
        conflicts.add(events[j].id)
      }
    }
  }
  return conflicts
}

export default function MyDashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const [myEvents,   setMyEvents]   = useState([])
  const [notifs,     setNotifs]     = useState([])
  const [loading,    setLoading]    = useState(true)
  const [cancelLoad, setCancelLoad] = useState({})

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [evRes, nRes] = await Promise.all([
        api.get('/my-events'),
        api.get('/notifications'),
      ])
      setMyEvents(evRes.data)
      setNotifs(nRes.data)
    } catch {
      toast.error('Failed to load dashboard.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (eventId, eventName) => {
    setCancelLoad(p => ({ ...p, [eventId]: true }))
    try {
      await api.delete(`/events/${eventId}/register`)
      setMyEvents(p => p.filter(e => e.id !== eventId))
      toast.info(`Cancelled registration for "${eventName}".`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not cancel.')
    } finally {
      setCancelLoad(p => ({ ...p, [eventId]: false }))
    }
  }

  const conflicts = findConflicts(myEvents)

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
  const fmtTime = d => new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })

  if (loading) return <div style={{ textAlign:'center', padding:60, color:'#55556e' }}>⏳ Loading…</div>

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          {/* Hero */}
          <div className="dash-hero">
            <h1>My <span className="grad-teal">Dashboard</span></h1>
            <p style={{ color:'#55556e', fontSize:'.88rem', marginTop:4 }}>
              Welcome back, {user.name} · {myEvents.length} event{myEvents.length !== 1 ? 's' : ''} registered
            </p>
          </div>

          {/* Stats row */}
          <div className="stat-grid" style={{ marginBottom:28 }}>
            <div className="stat-card">
              <span className="stat-icon">🎟️</span>
              <div className="stat-val" style={{ color:'#a78bfa' }}>{myEvents.length}</div>
              <div className="stat-lbl">Registered Events</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">⚠️</span>
              <div className="stat-val" style={{ color:'#ffd166' }}>{conflicts.size > 0 ? Math.floor(conflicts.size / 2) : 0}</div>
              <div className="stat-lbl">Schedule Conflicts</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🔔</span>
              <div className="stat-val" style={{ color:'#43e8c3' }}>{notifs.length}</div>
              <div className="stat-lbl">Notifications</div>
            </div>
          </div>

          {/* Conflict warning */}
          {conflicts.size > 0 && (
            <div style={{
              background:'rgba(255,209,102,.08)', border:'1px solid rgba(255,209,102,.22)',
              borderRadius:12, padding:'14px 18px', marginBottom:24,
              display:'flex', alignItems:'flex-start', gap:10
            }}>
              <span style={{ fontSize:'1.2rem', flexShrink:0 }}>⚠️</span>
              <div>
                <div style={{ fontWeight:600, color:'#ffd166', marginBottom:4 }}>Schedule Conflict Detected</div>
                <div style={{ fontSize:'.84rem', color:'#9090b8' }}>
                  Some of your registered events fall on the same date. Events marked with ⚠️ below conflict with each other. Consider cancelling one.
                </div>
              </div>
            </div>
          )}

          {/* My events */}
          <div className="section-title">🎟️ My Registered Events</div>
          {myEvents.length === 0 ? (
            <div className="empty" style={{ marginBottom:32 }}>
              <div className="empty-icon">📭</div>
              <div className="empty-title">No registrations yet</div>
              <p className="empty-sub">Browse the Events tab and register for something exciting!</p>
              <Link to="/events" className="btn btn-primary" style={{ marginTop:16, display:'inline-flex' }}>
                Browse Events →
              </Link>
            </div>
          ) : (
            <div className="my-grid">
              {myEvents.map((e, i) => {
                const hasConflict = conflicts.has(e.id)
                const fillPct = Math.min(100, Math.round((e.registered / e.max_seats) * 100))
                return (
                  <div key={e.id} className="my-card" style={{ animationDelay: `${i * 0.06}s` }}>
                    <div className="my-card-hdr">
                      <div className="my-card-name">
                        {hasConflict && '⚠️ '}{e.name}
                      </div>
                      <span className={`badge b-${e.category}`}>{e.category}</span>
                    </div>
                    {hasConflict && (
                      <span className="conflict-badge">⚠️ Date conflict</span>
                    )}
                    <div className="my-card-meta">
                      <span className="my-mi">📅 {fmtDate(e.date)}</span>
                      <span className="my-mi">📍 {e.venue}</span>
                      <span className="my-mi">👥 {e.registered}/{e.max_seats}</span>
                    </div>
                    <div>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'.72rem', color:'#55556e', marginBottom:4 }}>
                        <span>Fill rate</span><span>{fillPct}%</span>
                      </div>
                      <div className="prog-track">
                        <div className={`prog-fill ${fillPct >= 90 ? 'full' : fillPct >= 70 ? 'warn' : ''}`}
                          style={{ width:`${fillPct}%` }} />
                      </div>
                    </div>
                    <div className="reg-date">Registered: {fmtTime(e.registered_at)}</div>
                    <div className="my-card-actions">
                      <Link to={`/events/${e.id}`} className="btn btn-secondary btn-sm">Details</Link>
                      <button className="btn btn-danger btn-sm"
                        disabled={cancelLoad[e.id]}
                        onClick={() => handleCancel(e.id, e.name)}>
                        {cancelLoad[e.id] ? '…' : '🗑️ Cancel'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Notifications */}
          <div className="section-title">🔔 Announcements</div>
          {notifs.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🔕</div>
              <div className="empty-title">No announcements yet</div>
            </div>
          ) : (
            <div className="notif-list">
              {notifs.map(n => (
                <div key={n.id} className="notif-item">
                  <div className="notif-dot" />
                  <div>
                    <div className="notif-msg">{n.message}</div>
                    <div className="notif-time">{fmtTime(n.created_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
