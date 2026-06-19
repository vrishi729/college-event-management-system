// src/components/Navbar.jsx
import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../api/axios'

const styles = `
.navbar {
  position: sticky; top: 0; z-index: 100;
  height: 62px;
  background: rgba(10,10,19,.92); backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(108,99,255,.14);
  display: flex; align-items: center;
}
.nav-inner {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%; max-width: 1160px; margin: 0 auto; padding: 0 20px; gap: 12px;
}
.nav-brand { display: flex; align-items: center; gap: 9px; text-decoration: none; flex-shrink: 0; }
.nav-logo {
  width: 34px; height: 34px; border-radius: 9px;
  background: linear-gradient(135deg,#6c63ff,#a78bfa);
  display: flex; align-items: center; justify-content: center; font-size: 15px;
  box-shadow: 0 3px 10px rgba(108,99,255,.4);
}
.nav-title { font-family: Syne,sans-serif; font-size: 1.15rem; font-weight: 800;
  background: linear-gradient(135deg,#6c63ff,#a78bfa);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.nav-sub { font-size: .62rem; color: #55556e; letter-spacing: .07em; text-transform: uppercase; margin-top: 1px; }
.nav-links { display: flex; align-items: center; gap: 3px;
  background: #111120; border: 1px solid rgba(108,99,255,.14); border-radius: 10px; padding: 3px; }
.nav-link {
  padding: 6px 15px; border-radius: 7px; font-size: .83rem; font-weight: 500;
  color: #55556e; cursor: pointer; transition: all .2s; text-decoration: none; border: none;
  background: transparent; font-family: DM Sans,sans-serif; white-space: nowrap;
  display: flex; align-items: center; gap: 6px; position: relative;
}
.nav-link:hover { color: #9090b8; background: rgba(108,99,255,.08); }
.nav-link.active { background: linear-gradient(135deg,#6c63ff,#a78bfa); color: #fff; }
.notif-badge {
  position: absolute; top: 2px; right: 2px;
  width: 8px; height: 8px; border-radius: 50%;
  background: #ff6584; border: 2px solid #111120;
  animation: pulse-b 2s ease infinite;
}
@keyframes pulse-b { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.3);opacity:.7} }
.nav-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.role-pill { padding: 3px 10px; border-radius: 20px; font-size: .7rem; font-weight: 600; border: 1px solid; }
.role-pill.student { background: rgba(67,232,195,.1); color: #43e8c3; border-color: rgba(67,232,195,.22); }
.role-pill.admin   { background: rgba(255,209,102,.1); color: #ffd166; border-color: rgba(255,209,102,.22); }
.nav-user { font-size: .82rem; color: #9090b8; }
.hamburger { display: none; flex-direction: column; gap: 4px; cursor: pointer; background: none; border: none; padding: 4px; }
.hamburger span { display: block; width: 20px; height: 2px; background: #9090b8; border-radius: 2px; transition: all .2s; }
.mobile-menu {
  display: none; position: fixed; top: 62px; left: 0; right: 0;
  background: rgba(10,10,19,.97); backdrop-filter: blur(18px);
  border-bottom: 1px solid rgba(108,99,255,.14);
  padding: 14px 20px; flex-direction: column; gap: 6px; z-index: 99;
  animation: fadeUp .2s ease;
}
.mobile-menu.open { display: flex; }
.mobile-link {
  padding: 11px 14px; border-radius: 9px; font-size: .9rem; font-weight: 500;
  color: #9090b8; cursor: pointer; transition: all .2s; text-decoration: none;
  border: none; background: transparent; font-family: DM Sans,sans-serif; text-align: left; width: 100%;
  display: flex; align-items: center; gap: 8px;
}
.mobile-link:hover { background: rgba(108,99,255,.1); color: #f0f0ff; }
.mobile-link.active { background: rgba(108,99,255,.15); color: #6c63ff; }
@media(max-width:700px) { .nav-links{display:none} .hamburger{display:flex} .nav-user{display:none} }
`

export default function Navbar() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [hasNotif, setHasNotif] = useState(false)

  const isActive = (path) => location.pathname.startsWith(path)
  const isAuthPage = ['/login', '/signup'].includes(location.pathname)

  useEffect(() => {
    if (!user || user.role !== 'student' || isAuthPage) return
    const check = async () => {
      try {
        const { data } = await api.get('/notifications')
        const lastSeen = parseInt(localStorage.getItem('lastSeenNotif') || '0')
        setHasNotif(data.some(n => new Date(n.created_at).getTime() > lastSeen))
      } catch {}
    }
    check()
    const id = setInterval(check, 30000)
    return () => clearInterval(id)
  }, [user, isAuthPage])

  if (isAuthPage) return null

  const handleLogout = () => {
    logout()
    toast.info('Logged out successfully.')
    navigate('/login')
    setOpen(false)
  }

  const markSeen = () => {
    localStorage.setItem('lastSeenNotif', Date.now().toString())
    setHasNotif(false)
  }

  const studentLinks = [
    { to: '/events',    label: 'Events',    icon: '🗓️' },
    { to: '/dashboard', label: 'My Events', icon: '🎟️', badge: hasNotif, onClick: markSeen },
    { to: '/profile',   label: 'Profile',   icon: '👤' },
  ]
  const adminLinks = [
    { to: '/admin',        label: 'Dashboard', icon: '📊' },
    { to: '/admin/events', label: 'Events',    icon: '🗓️' },
    { to: '/admin/users',  label: 'Users',     icon: '👥' },
    { to: '/profile',      label: 'Profile',   icon: '👤' },
  ]
  const links = user?.role === 'admin' ? adminLinks : studentLinks

  return (
    <>
      <style>{styles}</style>
      <nav className="navbar">
        <div className="nav-inner">
          <Link to={user?.role === 'admin' ? '/admin' : '/events'} className="nav-brand">
            <div className="nav-logo">🎓</div>
            <div>
              <div className="nav-title">EduPulse</div>
              <div className="nav-sub">Event Hub</div>
            </div>
          </Link>

          {user && (
            <div className="nav-links">
              {links.map(l => (
                <Link key={l.to} to={l.to}
                  className={`nav-link ${isActive(l.to) ? 'active' : ''}`}
                  onClick={l.onClick}>
                  {l.icon} {l.label}
                  {l.badge && <span className="notif-badge" />}
                </Link>
              ))}
            </div>
          )}

          <div className="nav-right">
            {user && (
              <>
                <span className={`role-pill ${user.role}`}>
                  {user.role === 'admin' ? '🧑‍💼 Admin' : '👨‍🎓 Student'}
                </span>
                <span className="nav-user">{user.name}</span>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
                <button className="hamburger" onClick={() => setOpen(!open)}>
                  <span /><span /><span />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {user && (
        <div className={`mobile-menu ${open ? 'open' : ''}`}>
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`mobile-link ${isActive(l.to) ? 'active' : ''}`}
              onClick={() => { setOpen(false); l.onClick?.() }}>
              {l.icon} {l.label}
            </Link>
          ))}
          <button className="mobile-link" onClick={handleLogout}>🚪 Logout</button>
        </div>
      )}
    </>
  )
}