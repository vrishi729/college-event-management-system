// src/pages/AdminDashboard.jsx
// Admin analytics — stat cards, bar chart, donut chart, top events, send notifications

import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'

const styles = `
.admin-hero { margin-bottom: 30px; }
.admin-hero h1 { font-size: 2rem; font-weight: 800; margin-bottom: 4px; }
.grad-gold { background: linear-gradient(135deg,#ffd166,#fbbf24);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

.charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 24px; }
.chart-card { background: #111120; border: 1px solid rgba(108,99,255,.14); border-radius: 14px; padding: 20px;
  animation: fadeUp .5s ease forwards; opacity: 0; }
.chart-card:nth-child(1){ animation-delay:.1s }
.chart-card:nth-child(2){ animation-delay:.15s }
.chart-title { font-family:'Syne',sans-serif; font-size: .98rem; font-weight: 700; margin-bottom: 16px;
  display: flex; align-items: center; gap: 7px; }

.bar-chart { display: flex; flex-direction: column; gap: 9px; }
.bar-row { display: flex; align-items: center; gap: 9px; }
.bar-lbl { font-size: .75rem; color: #9090b8; width: 72px; text-align: right; flex-shrink: 0; }
.bar-track { flex: 1; height: 22px; background: rgba(255,255,255,.04); border-radius: 5px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 5px; display: flex; align-items: center; padding: 0 8px;
  font-size: .7rem; font-weight: 600; color: rgba(255,255,255,.9); transition: width 1s ease; min-width: 28px; }
.bf-Tech    { background: linear-gradient(90deg,#6c63ff,#a78bfa); }
.bf-Cultural{ background: linear-gradient(90deg,#ff6584,#fb7185); }
.bf-Sports  { background: linear-gradient(90deg,#43e8c3,#34d399); }
.bf-Career  { background: linear-gradient(90deg,#ffd166,#fbbf24); }
.bf-Workshop{ background: linear-gradient(90deg,#60a5fa,#818cf8); }
.bf-Social  { background: linear-gradient(90deg,#fb923c,#f43f5e); }
.bf-Academic{ background: linear-gradient(90deg,#c084fc,#e879f9); }

.donut-wrap { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.donut-legend { display: flex; flex-direction: column; gap: 7px; flex: 1; }
.leg-item { display: flex; align-items: center; gap: 7px; font-size: .78rem; }
.leg-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.leg-name { color: #9090b8; flex: 1; }
.leg-val { font-weight: 600; color: #f0f0ff; }

.pop-card { background: #111120; border: 1px solid rgba(108,99,255,.14); border-radius: 14px;
  padding: 20px; margin-bottom: 20px; animation: fadeUp .5s ease .2s forwards; opacity: 0; }
.pop-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px;
  background: #18182c; border: 1px solid rgba(108,99,255,.12); border-radius: 8px;
  margin-bottom: 7px; transition: all .2s; }
.pop-item:last-child { margin-bottom: 0; }
.pop-item:hover { border-color: rgba(108,99,255,.28); }
.pop-rank { font-family:'Syne',sans-serif; font-size: .88rem; font-weight: 800; width: 22px; color: #55556e; flex-shrink: 0; }
.pop-rank.gold { color: #ffd166; }
.pop-name { flex: 1; font-size: .88rem; font-weight: 500; }
.pop-regs { font-size: .76rem; color: #55556e; white-space: nowrap; }

.notif-form-card { background: #111120; border: 1px solid rgba(108,99,255,.14); border-radius: 14px;
  padding: 20px; animation: fadeUp .5s ease .3s forwards; opacity: 0; }
.notif-history { margin-top: 18px; display: flex; flex-direction: column; gap: 8px; }
.notif-entry { background: #18182c; border: 1px solid rgba(108,99,255,.1); border-radius: 8px;
  padding: 11px 14px; display: flex; align-items: flex-start; gap: 10px; }
.notif-entry-dot { width: 6px; height: 6px; border-radius: 50%; background: #6c63ff; flex-shrink: 0; margin-top: 5px; }
.notif-entry-msg { font-size: .84rem; flex: 1; }
.notif-entry-time { font-size: .72rem; color: #55556e; margin-top: 3px; }

@media(max-width:640px){ .charts-grid{ grid-template-columns:1fr; } }
`

const CAT_COLORS = {
  Tech:'#a78bfa', Cultural:'#fb7185', Sports:'#34d399',
  Career:'#fbbf24', Workshop:'#60a5fa', Social:'#fb923c', Academic:'#c084fc'
}

export default function AdminDashboard() {
  const toast = useToast()
  const [data,    setData]    = useState(null)
  const [notifs,  setNotifs]  = useState([])
  const [msg,     setMsg]     = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [aRes, nRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/notifications'),
      ])
      setData(aRes.data)
      setNotifs(nRes.data)
    } catch {
      toast.error('Failed to load analytics.')
    } finally {
      setLoading(false)
    }
  }

  const sendNotif = async (e) => {
    e.preventDefault()
    if (!msg.trim()) return
    setSending(true)
    try {
      await api.post('/admin/notifications', { message: msg.trim() })
      toast.success('Notification sent to all students! 📣')
      setMsg('')
      const nRes = await api.get('/admin/notifications')
      setNotifs(nRes.data)
    } catch {
      toast.error('Failed to send notification.')
    } finally {
      setSending(false)
    }
  }

  const fmtTime = d => new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })

  if (loading) return <div style={{ textAlign:'center', padding:60, color:'#55556e' }}>⏳ Loading analytics…</div>
  if (!data) return null

  // Build donut SVG data
  const donutData = (data.events_by_cat || []).map(r => ({ name: r.category, count: r.count, color: CAT_COLORS[r.category] || '#6c63ff' }))
  const donutTotal = donutData.reduce((s, d) => s + d.count, 0) || 1
  const C = 2 * Math.PI * 50
  let offset = 0
  const donutPaths = donutData.map(d => {
    const pct = d.count / donutTotal
    const dash = pct * C, gap = C - dash
    const rot = (offset / donutTotal) * 360 - 90
    offset += d.count
    return { ...d, dash, gap, rot }
  })

  const maxReg = Math.max(...(data.by_category || []).map(r => r.count), 1)

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          <div className="admin-hero">
            <h1>Analytics <span className="grad-gold">Dashboard</span></h1>
            <p style={{ color:'#55556e', fontSize:'.88rem', marginTop:4 }}>Real-time insights across all campus events</p>
          </div>

          {/* Stat cards */}
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-icon">🗓️</span>
              <div className="stat-val" style={{ color:'#a78bfa' }}>{data.total_events}</div>
              <div className="stat-lbl">Total Events</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">👥</span>
              <div className="stat-val" style={{ color:'#43e8c3' }}>{data.total_students}</div>
              <div className="stat-lbl">Students</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🎟️</span>
              <div className="stat-val" style={{ color:'#ffd166' }}>{data.total_regs}</div>
              <div className="stat-lbl">Registrations</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">📊</span>
              <div className="stat-val" style={{ color:'#fb923c' }}>{data.avg_fill_rate}%</div>
              <div className="stat-lbl">Avg Fill Rate</div>
            </div>
          </div>

          {/* Charts */}
          <div className="charts-grid">
            {/* Bar chart — registrations by category */}
            <div className="chart-card">
              <div className="chart-title">📊 Registrations by Category</div>
              <div className="bar-chart">
                {(data.by_category || []).filter(r => r.count > 0).map(r => {
                  const pct = Math.max(8, (r.count / maxReg) * 100)
                  return (
                    <div key={r.category} className="bar-row">
                      <span className="bar-lbl">{r.category}</span>
                      <div className="bar-track">
                        <div className={`bar-fill bf-${r.category}`} style={{ width:`${pct}%` }}>{r.count}</div>
                      </div>
                    </div>
                  )
                })}
                {(data.by_category || []).length === 0 && (
                  <p style={{ color:'#55556e', fontSize:'.84rem' }}>No registrations yet.</p>
                )}
              </div>
            </div>

            {/* Donut chart — events by category */}
            <div className="chart-card">
              <div className="chart-title">🍩 Events by Category</div>
              <div className="donut-wrap">
                <svg width="130" height="130" viewBox="0 0 130 130" style={{ flexShrink:0 }}>
                  <circle cx="65" cy="65" r="50" fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="20" />
                  {donutPaths.map((d, i) => (
                    <circle key={i} cx="65" cy="65" r="50" fill="none"
                      stroke={d.color} strokeWidth="20"
                      strokeDasharray={`${d.dash.toFixed(2)} ${d.gap.toFixed(2)}`}
                      transform={`rotate(${d.rot.toFixed(1)} 65 65)`} />
                  ))}
                  <text x="65" y="60" textAnchor="middle" fill="white" fontSize="18" fontWeight="700" fontFamily="Syne,sans-serif">{donutTotal}</text>
                  <text x="65" y="76" textAnchor="middle" fill="#55556e" fontSize="9" fontFamily="DM Sans,sans-serif">EVENTS</text>
                </svg>
                <div className="donut-legend">
                  {donutData.filter(d => d.count > 0).map(d => (
                    <div key={d.name} className="leg-item">
                      <div className="leg-dot" style={{ background: d.color }} />
                      <span className="leg-name">{d.name}</span>
                      <span className="leg-val">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Top events */}
          <div className="pop-card">
            <div className="chart-title" style={{ fontFamily:'Syne,sans-serif', fontSize:'.98rem', fontWeight:700, marginBottom:16, display:'flex', alignItems:'center', gap:7 }}>
              🔥 Most Popular Events
            </div>
            {(data.top_events || []).length === 0 ? (
              <p style={{ color:'#55556e', fontSize:'.84rem' }}>No data yet.</p>
            ) : (
              data.top_events.map((e, i) => {
                const pct = Math.round((e.registered / e.max_seats) * 100)
                return (
                  <div key={i} className="pop-item">
                    <span className={`pop-rank ${i === 0 ? 'gold' : ''}`}>
                      {['🥇','🥈','🥉'][i] || `#${i+1}`}
                    </span>
                    <span className="pop-name">{e.name}</span>
                    <span className={`badge b-${e.category}`} style={{ fontSize:'.65rem' }}>{e.category}</span>
                    <span className="pop-regs">{e.registered} reg.</span>
                    <div className="prog-track" style={{ width:70 }}>
                      <div className={`prog-fill ${pct >= 90 ? 'full' : pct >= 70 ? 'warn' : ''}`} style={{ width:`${pct}%` }} />
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Send notification */}
          <div className="notif-form-card">
            <div className="chart-title" style={{ fontFamily:'Syne,sans-serif', fontSize:'.98rem', fontWeight:700, marginBottom:16, display:'flex', alignItems:'center', gap:7 }}>
              📣 Broadcast Notification
            </div>
            <form onSubmit={sendNotif} style={{ display:'flex', gap:10 }}>
              <input className="form-control" style={{ flex:1 }}
                placeholder="Type an announcement for all students…"
                value={msg} onChange={e => setMsg(e.target.value)} maxLength={300} />
              <button type="submit" className="btn btn-primary" disabled={sending || !msg.trim()}>
                {sending ? '⏳…' : '📣 Send'}
              </button>
            </form>

            {notifs.length > 0 && (
              <div className="notif-history">
                <div style={{ fontSize:'.74rem', color:'#55556e', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:4 }}>Recent announcements</div>
                {notifs.slice(0, 5).map(n => (
                  <div key={n.id} className="notif-entry">
                    <div className="notif-entry-dot" />
                    <div>
                      <div className="notif-entry-msg">{n.message}</div>
                      <div className="notif-entry-time">{fmtTime(n.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
