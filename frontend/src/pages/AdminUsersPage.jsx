// src/pages/AdminUsersPage.jsx
// Admin: view all students, see their registration counts, remove accounts

import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'

const styles = `
.users-hero { margin-bottom: 28px; }
.users-hero h1 { font-size: 2rem; font-weight: 800; }
.grad-pink { background: linear-gradient(135deg,#ff6584,#fb7185);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

.avatar {
  width: 34px; height: 34px; border-radius: 50%;
  background: linear-gradient(135deg,#6c63ff,#a78bfa);
  display: flex; align-items: center; justify-content: center;
  font-size: .8rem; font-weight: 700; color: white; flex-shrink: 0;
}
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

export default function AdminUsersPage() {
  const toast = useToast()
  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [target,  setTarget]  = useState(null)

  useEffect(() => { fetchUsers() }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/admin/users')
      setUsers(data)
    } catch {
      toast.error('Failed to load users.')
    } finally {
      setLoading(false)
    }
  }

  const confirmRemove = async () => {
    if (!target) return
    try {
      await api.delete(`/admin/users/${target.id}`)
      setUsers(p => p.filter(u => u.id !== target.id))
      toast.info(`${target.name} removed.`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not remove user.')
    } finally {
      setTarget(null)
    }
  }

  const initials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
  const fmtDate  = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )
  const students = filtered.filter(u => u.role === 'student')
  const admins   = filtered.filter(u => u.role === 'admin')

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          <div className="users-hero">
            <h1>Manage <span className="grad-pink">Users</span></h1>
            <p style={{ color:'#55556e', fontSize:'.88rem', marginTop:4 }}>
              {users.filter(u => u.role === 'student').length} students · {users.filter(u => u.role === 'admin').length} admins
            </p>
          </div>

          {/* Stats */}
          <div className="stat-grid" style={{ marginBottom:24 }}>
            <div className="stat-card">
              <span className="stat-icon">👨‍🎓</span>
              <div className="stat-val" style={{ color:'#43e8c3' }}>{users.filter(u=>u.role==='student').length}</div>
              <div className="stat-lbl">Students</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🧑‍💼</span>
              <div className="stat-val" style={{ color:'#ffd166' }}>{users.filter(u=>u.role==='admin').length}</div>
              <div className="stat-lbl">Admins</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🎟️</span>
              <div className="stat-val" style={{ color:'#a78bfa' }}>{users.reduce((s,u)=>s+u.event_count,0)}</div>
              <div className="stat-lbl">Total Registrations</div>
            </div>
          </div>

          <div style={{ marginBottom:18 }}>
            <input className="form-control" style={{ maxWidth:360 }}
              placeholder="🔍 Search by name or email…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div style={{ textAlign:'center', padding:60, color:'#55556e' }}>⏳ Loading users…</div>
          ) : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Registrations</th>
                    <th>Joined</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign:'center', color:'#55556e', padding:40 }}>No users found.</td></tr>
                  ) : [...admins, ...students].map(u => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <div className="avatar">{initials(u.name)}</div>
                          <span style={{ fontWeight:500 }}>{u.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize:'.84rem', color:'#9090b8' }}>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'b-Career' : 'b-Tech'}`}>
                          {u.role === 'admin' ? '🧑‍💼 Admin' : '👨‍🎓 Student'}
                        </span>
                      </td>
                      <td style={{ fontSize:'.88rem' }}>{u.event_count}</td>
                      <td style={{ fontSize:'.84rem', color:'#9090b8' }}>{fmtDate(u.created_at)}</td>
                      <td>
                        {u.role === 'student' ? (
                          <button className="btn btn-danger btn-sm" onClick={() => setTarget(u)}>
                            🗑️ Remove
                          </button>
                        ) : (
                          <span style={{ fontSize:'.76rem', color:'#55556e' }}>Protected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Confirm delete */}
      {target && (
        <div className="confirm-overlay">
          <div className="confirm-box">
            <div className="confirm-icon">⚠️</div>
            <div className="confirm-title">Remove this student?</div>
            <div className="confirm-sub">
              {target.name} ({target.email}) will be removed along with all their registrations. This cannot be undone.
            </div>
            <div className="confirm-btns">
              <button className="btn btn-secondary" onClick={() => setTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmRemove}>Yes, Remove</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
