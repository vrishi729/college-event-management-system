// src/pages/EventsPage.jsx
// Student: browse all events with search, filter, category pills, AI recommendations

import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

const CATS = ['All','Tech','Cultural','Sports','Career','Workshop','Social','Academic']
const CAT_EMOJI = { All:'🌐', Tech:'💻', Cultural:'🎭', Sports:'⚽', Career:'💼', Workshop:'🔧', Social:'🎉', Academic:'📚' }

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
.events-hero { margin-bottom: 30px; }
.events-hero h1 { font-size: 2.1rem; font-weight: 800; margin-bottom: 4px; }
.grad-text { background: linear-gradient(135deg,#6c63ff,#a78bfa);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.filter-row { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.search-wrap { position: relative; flex: 1; min-width: 180px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input { padding-left: 38px !important; }
.cat-pills { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 22px; }
.cat-pill {
  padding: 5px 14px; border-radius: 100px; font-size: .78rem; font-weight: 500;
  border: 1px solid rgba(108,99,255,.15); background: transparent; color: #9090b8;
  cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all .2s;
}
.cat-pill:hover { border-color: #6c63ff; color: #f0f0ff; }
.cat-pill.active { background: rgba(108,99,255,.16); border-color: #6c63ff; color: #6c63ff; font-weight: 600; }
.pill-n { background: rgba(255,255,255,.08); border-radius: 10px; padding: 1px 6px; font-size: .68rem; margin-left: 3px; }

.events-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(320px,1fr)); gap: 18px; }

.ev-card {
  background: #111120; border: 1px solid rgba(108,99,255,.14);
  border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 13px;
  transition: all .27s; position: relative; overflow: hidden;
  animation: fadeUp .4s ease forwards; opacity: 0;
}
.ev-card::before { content:""; position:absolute; top:0; left:0; right:0; height:3px; opacity:0; transition: opacity .25s; }
.ev-card:hover { border-color: rgba(108,99,255,.35); transform: translateY(-4px); box-shadow: 0 14px 40px rgba(0,0,0,.32); }
.ev-card:hover::before { opacity: 1; }
.ev-card.Tech::before    { background: linear-gradient(90deg,#6c63ff,#a78bfa); }
.ev-card.Cultural::before{ background: linear-gradient(90deg,#ff6584,#fb7185); }
.ev-card.Sports::before  { background: linear-gradient(90deg,#43e8c3,#34d399); }
.ev-card.Career::before  { background: linear-gradient(90deg,#ffd166,#fbbf24); }
.ev-card.Workshop::before{ background: linear-gradient(90deg,#60a5fa,#818cf8); }
.ev-card.Social::before  { background: linear-gradient(90deg,#fb923c,#f43f5e); }
.ev-card.Academic::before{ background: linear-gradient(90deg,#c084fc,#e879f9); }

.ev-card:nth-child(1){animation-delay:.04s}
.ev-card:nth-child(2){animation-delay:.08s}
.ev-card:nth-child(3){animation-delay:.12s}
.ev-card:nth-child(4){animation-delay:.16s}
.ev-card:nth-child(5){animation-delay:.20s}
.ev-card:nth-child(6){animation-delay:.24s}

.status-tag { padding:3px 10px; border-radius:20px; font-size:.7rem; font-weight:600; }
.ev-hdr { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.ev-name { font-family:'Syne',sans-serif; font-size: 1rem; font-weight: 700; line-height: 1.3; flex: 1; }
.ev-desc { font-size: .82rem; color: #9090b8; line-height: 1.55;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ev-meta { display: flex; flex-wrap: wrap; gap: 10px; }
.ev-mi { display: flex; align-items: center; gap: 4px; font-size: .76rem; color: #55556e; }
.fill-label { display: flex; justify-content: space-between; font-size: .72rem; color: #55556e; margin-bottom: 4px; }
.fill-pct { font-weight: 600; color: #9090b8; }
.ev-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: auto; }
.reg-pill { display: flex; align-items: center; gap: 4px; padding: 5px 11px; border-radius: 20px;
  background: rgba(67,232,195,.1); color: #43e8c3; border: 1px solid rgba(67,232,195,.2); font-size: .76rem; font-weight: 600; }
.full-pill { display: flex; align-items: center; gap: 4px; padding: 5px 11px; border-radius: 20px;
  background: rgba(255,101,132,.1); color: #ff6584; border: 1px solid rgba(255,101,132,.2); font-size: .76rem; font-weight: 600; }

.ai-banner {
  background: linear-gradient(135deg,rgba(108,99,255,.08),rgba(67,232,195,.04));
  border: 1px solid rgba(108,99,255,.18); border-radius: 12px;
  padding: 12px 16px; margin-bottom: 20px;
  display: flex; align-items: center; gap: 10px; font-size: .84rem; color: #9090b8;
}
.ai-banner strong { color: #6c63ff; }

.rec-box { background: rgba(108,99,255,.05); border: 1px solid rgba(108,99,255,.13);
  border-radius: 10px; padding: 12px; }
.rec-ttl { font-size: .7rem; font-weight: 600; text-transform: uppercase; letter-spacing: .08em;
  color: #6c63ff; margin-bottom: 8px; }
.rec-item { display: flex; justify-content: space-between; align-items: center;
  padding: 5px 8px; background: rgba(108,99,255,.07); border-radius: 6px; margin-bottom: 4px;
  font-size: .78rem; cursor: pointer; transition: background .2s; text-decoration: none; }
.rec-item:hover { background: rgba(108,99,255,.15); }
.rec-item:last-child { margin-bottom: 0; }
.rec-name { color: #f0f0ff; font-weight: 500; }
.rec-date { color: #55556e; font-size: .7rem; }

.loading { text-align: center; padding: 60px; color: #55556e; font-size: .9rem; }
@media(max-width:640px){ .events-grid{ grid-template-columns: 1fr; } }
`

export default function EventsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const [events,   setEvents]   = useState([])
  const [myIds,    setMyIds]    = useState(new Set())
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [cat,      setCat]      = useState('All')
  const [sort,     setSort]     = useState('date')
  const [showRec,  setShowRec]  = useState({})
  const [regLoading, setRegLoading] = useState({})

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [evRes, myRes] = await Promise.all([
        api.get('/events'),
        api.get('/my-events'),
      ])
      setEvents(evRes.data)
      setMyIds(new Set(myRes.data.map(e => e.id)))
    } catch {
      toast.error('Failed to load events.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (eventId, eventName) => {
    setRegLoading(p => ({ ...p, [eventId]: true }))
    try {
      await api.post(`/events/${eventId}/register`)
      setMyIds(p => new Set([...p, eventId]))
      setEvents(p => p.map(e => e.id === eventId ? { ...e, registered: e.registered + 1 } : e))
      toast.success(`Registered for "${eventName}"! 🎉`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed.')
    } finally {
      setRegLoading(p => ({ ...p, [eventId]: false }))
    }
  }

  const handleCancel = async (eventId, eventName) => {
    setRegLoading(p => ({ ...p, [eventId]: true }))
    try {
      await api.delete(`/events/${eventId}/register`)
      setMyIds(p => { const s = new Set(p); s.delete(eventId); return s })
      setEvents(p => p.map(e => e.id === eventId ? { ...e, registered: e.registered - 1 } : e))
      toast.info(`Registration cancelled for "${eventName}".`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Cancellation failed.')
    } finally {
      setRegLoading(p => ({ ...p, [eventId]: false }))
    }
  }

  // Category counts
  const catCounts = useMemo(() => {
    const c = { All: events.length }
    CATS.slice(1).forEach(ct => { c[ct] = events.filter(e => e.category === ct).length })
    return c
  }, [events])

  // AI recommendations — same category, not registered, not the current event
  const getRecs = (category, eid) =>
    events.filter(e => e.category === category && e.id !== eid && !myIds.has(e.id)).slice(0, 3)

  // Filter + sort
  const filtered = useMemo(() => {
    let r = [...events]
    if (cat !== 'All') r = r.filter(e => e.category === cat)
    if (search.trim()) {
      const q = search.toLowerCase()
      r = r.filter(e => e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q) || e.organiser.toLowerCase().includes(q))
    }
    if (sort === 'date')    r.sort((a,b) => new Date(a.date) - new Date(b.date))
    if (sort === 'popular') r.sort((a,b) => b.registered - a.registered)
    if (sort === 'seats')   r.sort((a,b) => (b.max_seats - b.registered) - (a.max_seats - a.registered))
    return r
  }, [events, cat, search, sort])

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
  const fillPct = e => Math.min(100, Math.round((e.registered / e.max_seats) * 100))

  if (loading) return <div className="loading">⏳ Loading events…</div>

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          {/* Hero */}
          <div className="events-hero">
            <h1>Explore <span className="grad-text">Campus Events</span></h1>
            <p style={{ color:'#55556e', fontSize:'.88rem', marginTop:4 }}>
              {events.length} events this semester · Browse, register, and manage your schedule
            </p>
          </div>

          {/* Search + Sort */}
          <div className="filter-row">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input className="form-control search-input" type="text"
                placeholder="Search events, organisers…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="form-control" style={{ width:170 }} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="date">📅 By Date</option>
              <option value="popular">🔥 Most Popular</option>
              <option value="seats">💺 Seats Available</option>
            </select>
          </div>

          {/* Category pills */}
          <div className="cat-pills">
            {CATS.map(c => (
              <button key={c} className={`cat-pill ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                {CAT_EMOJI[c]} {c}
                {catCounts[c] > 0 && <span className="pill-n">{catCounts[c]}</span>}
              </button>
            ))}
          </div>

          {/* AI banner */}
          {cat !== 'All' && (
            <div className="ai-banner">
              🤖 <span><strong>AI Recommendations On</strong> — filtering {cat} events. Each card shows similar events you might like.</span>
            </div>
          )}

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🔭</div>
              <div className="empty-title">No events found</div>
              <p className="empty-sub">{search ? `No results for "${search}"` : 'No events in this category yet.'}</p>
            </div>
          ) : (
            <div className="events-grid">
              {filtered.map(e => {
                const pct = fillPct(e)
                const isReg = myIds.has(e.id)
                const isFull = e.registered >= e.max_seats
                const recs = getRecs(e.category, e.id)
                const busy = regLoading[e.id]

                return (
                  <div key={e.id} className={`ev-card ${e.category}`}>
                    <div className="ev-hdr">
                      <div className="ev-name">{e.name}</div>
                      <span className={`badge b-${e.category}`}>{e.category}</span>
                    </div>
                    {(() => { const s = getStatus(e.date); return (
                      <span className="status-tag" style={{color:s.color,background:s.bg}}>{s.label}</span>
                    )})()}
                    <p className="ev-desc">{e.description}</p>
                    <div className="ev-meta">
                      <span className="ev-mi">📅 {fmtDate(e.date)}</span>
                      <span className="ev-mi">📍 {e.venue}</span>
                      <span className="ev-mi">👥 {e.registered}/{e.max_seats}</span>
                    </div>
                    {/* Fill rate bar */}
                    <div>
                      <div className="fill-label">
                        <span>Fill rate</span>
                        <span className="fill-pct">{pct}%</span>
                      </div>
                      <div className="prog-track">
                        <div className={`prog-fill ${pct >= 90 ? 'full' : pct >= 70 ? 'warn' : ''}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    {/* Actions */}
                    <div className="ev-actions">
                      {isReg ? (
                        <>
                          <span className="reg-pill">✅ Registered</span>
                          <button className="btn btn-danger btn-sm" disabled={busy}
                            onClick={() => handleCancel(e.id, e.name)}>
                            {busy ? '…' : 'Cancel'}
                          </button>
                        </>
                      ) : isFull ? (
                        <span className="full-pill">🔒 Full</span>
                      ) : (
                        <button className="btn btn-primary btn-sm" disabled={busy}
                          onClick={() => handleRegister(e.id, e.name)}>
                          {busy ? '⏳…' : '🎟️ Register'}
                        </button>
                      )}
                      <Link to={`/events/${e.id}`} className="btn btn-secondary btn-sm">Details</Link>
                      {recs.length > 0 && (
                        <button className="btn btn-secondary btn-sm"
                          onClick={() => setShowRec(p => ({ ...p, [e.id]: !p[e.id] }))}>
                          🤖 {showRec[e.id] ? 'Hide' : 'Similar'}
                        </button>
                      )}
                    </div>
                    {/* AI Recommendations panel */}
                    {showRec[e.id] && recs.length > 0 && (
                      <div className="rec-box">
                        <div className="rec-ttl">🤖 You might also like</div>
                        {recs.map(r => (
                          <Link key={r.id} to={`/events/${r.id}`} className="rec-item">
                            <span className="rec-name">{r.name}</span>
                            <span className="rec-date">{fmtDate(r.date)}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
