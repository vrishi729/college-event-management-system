// src/pages/LoginPage.jsx
// Public login page — shows demo credentials for easy testing

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const styles = `
.login-page {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  padding: 24px;
}
.login-card {
  width: 100%; max-width: 440px;
  background: #111120; border: 1px solid rgba(108,99,255,.18);
  border-radius: 20px; padding: 36px;
  animation: fadeUp .45s ease forwards;
}
.login-logo {
  width: 52px; height: 52px; border-radius: 14px;
  background: linear-gradient(135deg,#6c63ff,#a78bfa);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.6rem; margin: 0 auto 18px; box-shadow: 0 6px 20px rgba(108,99,255,.35);
}
.login-title { font-family:'Syne',sans-serif; font-size: 1.7rem; font-weight: 800;
  text-align: center; margin-bottom: 4px; }
.login-sub { text-align: center; font-size: .88rem; color: #55556e; margin-bottom: 28px; }

.demo-section { margin-bottom: 26px; }
.demo-label { font-size: .7rem; font-weight: 600; text-transform: uppercase;
  letter-spacing: .07em; color: #55556e; margin-bottom: 10px; }
.demo-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.demo-card {
  border-radius: 10px; padding: 12px 13px; cursor: pointer;
  border: 1px solid; transition: all .2s;
}
.demo-card.student {
  background: rgba(67,232,195,.07); border-color: rgba(67,232,195,.2);
}
.demo-card.student:hover { background: rgba(67,232,195,.13); border-color: rgba(67,232,195,.35); }
.demo-card.admin {
  background: rgba(255,209,102,.07); border-color: rgba(255,209,102,.2);
}
.demo-card.admin:hover { background: rgba(255,209,102,.13); border-color: rgba(255,209,102,.35); }
.demo-role { font-size: .7rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: .06em; margin-bottom: 5px; }
.demo-card.student .demo-role { color: #43e8c3; }
.demo-card.admin   .demo-role { color: #ffd166; }
.demo-email { font-size: .76rem; color: #9090b8; font-family: monospace; margin-bottom: 2px; }
.demo-pass  { font-size: .76rem; color: #55556e; font-family: monospace; }
.demo-hint  { font-size: .7rem; color: #55556e; margin-top: 4px; font-style: italic; }

.divider { display: flex; align-items: center; gap: 10px; margin: 18px 0; }
.divider-line { flex: 1; height: 1px; background: rgba(108,99,255,.14); }
.divider-text { font-size: .75rem; color: #55556e; }

.login-error {
  background: rgba(255,101,132,.09); border: 1px solid rgba(255,101,132,.22);
  border-radius: 8px; padding: 10px 14px; font-size: .84rem; color: #ff6584;
  margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
}
.submit-btn { width: 100%; padding: 12px; font-size: .96rem; font-weight: 600;
  border-radius: 9px; margin-top: 4px; }
`

export default function LoginPage() {
  const { login, loading } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }
    try {
      const user = await login(email.trim(), password)
      toast.success(`Welcome back, ${user.name}! 👋`)
      navigate(user.role === 'admin' ? '/admin' : '/events', { replace: true })
    } catch (err) {
      setError(err.message)
    }
  }

  // Fill form with demo credentials on card click
  const fillDemo = (role) => {
    if (role === 'student') {
      setEmail('student@edupulse.com')
      setPassword('student123')
    } else {
      setEmail('admin@edupulse.com')
      setPassword('admin123')
    }
    setError('')
  }

  return (
    <>
      <style>{styles}</style>
      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">🎓</div>
          <h1 className="login-title">EduPulse</h1>
          <p className="login-sub">Sign in to your college event portal</p>

          {/* Demo credential cards */}
          <div className="demo-section">
            <div className="demo-label">🚀 Quick demo — click to fill</div>
            <div className="demo-cards">
              <div className="demo-card student" onClick={() => fillDemo('student')}>
                <div className="demo-role">👨‍🎓 Student</div>
                <div className="demo-email">student@edupulse.com</div>
                <div className="demo-pass">student123</div>
                <div className="demo-hint">Click to auto-fill</div>
              </div>
              <div className="demo-card admin" onClick={() => fillDemo('admin')}>
                <div className="demo-role">🧑‍💼 Admin</div>
                <div className="demo-email">admin@edupulse.com</div>
                <div className="demo-pass">admin123</div>
                <div className="demo-hint">Click to auto-fill</div>
              </div>
            </div>
          </div>

          <div className="divider">
            <div className="divider-line" />
            <span className="divider-text">or enter manually</span>
            <div className="divider-line" />
          </div>

          {/* Error */}
          {error && (
            <div className="login-error">⚠️ {error}</div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                className="form-control"
                type="email"
                placeholder="you@edupulse.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-control"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => { setPassword(e.target.value); setError('') }}
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary submit-btn"
              disabled={loading}
            >
              {loading ? '⏳ Signing in…' : '🚀 Sign In'}
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:20, fontSize:'.84rem', color:'#55556e' }}>
            New to EduPulse?{' '}
            <Link to="/signup" style={{ color:'#6c63ff', fontWeight:500 }}>Create an account</Link>
          </div>
        </div>
      </div>
    </>
  )
}
