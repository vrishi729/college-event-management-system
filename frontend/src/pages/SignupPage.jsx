// src/pages/SignupPage.jsx
// New student self-registration — name, email, password, confirm password

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const styles = `
.signup-page {
  min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px;
}
.signup-card {
  width: 100%; max-width: 440px;
  background: #111120; border: 1px solid rgba(108,99,255,.18);
  border-radius: 20px; padding: 36px;
  animation: fadeUp .45s ease forwards;
}
.signup-logo {
  width: 52px; height: 52px; border-radius: 14px;
  background: linear-gradient(135deg,#43e8c3,#06b6d4);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.6rem; margin: 0 auto 18px; box-shadow: 0 6px 20px rgba(67,232,195,.3);
}
.signup-title { font-family:'Syne',sans-serif; font-size: 1.7rem; font-weight: 800;
  text-align: center; margin-bottom: 4px; }
.signup-sub { text-align: center; font-size: .88rem; color: #55556e; margin-bottom: 28px; }
.signup-error {
  background: rgba(255,101,132,.09); border: 1px solid rgba(255,101,132,.22);
  border-radius: 8px; padding: 10px 14px; font-size: .84rem; color: #ff6584;
  margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
}
.password-wrap { position: relative; }
.pw-toggle {
  position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
  background: none; border: none; color: #55556e; cursor: pointer; font-size: .82rem;
  font-family: 'DM Sans',sans-serif; padding: 2px 6px; transition: color .2s;
}
.pw-toggle:hover { color: #9090b8; }
.strength-bar { height: 3px; border-radius: 100px; margin-top: 6px; transition: all .3s; }
.strength-text { font-size: .72rem; margin-top: 3px; }
.submit-btn { width: 100%; padding: 12px; font-size: .96rem; font-weight: 600;
  border-radius: 9px; margin-top: 4px; }
.login-link { text-align: center; margin-top: 20px; font-size: .84rem; color: #55556e; }
.login-link a { color: #6c63ff; font-weight: 500; }
.login-link a:hover { text-decoration: underline; }
.req-list { margin-top: 6px; display: flex; flex-direction: column; gap: 3px; }
.req-item { font-size: .74rem; display: flex; align-items: center; gap: 5px; }
.req-item.met   { color: #43e8c3; }
.req-item.unmet { color: #55556e; }
`

// Password strength checker
function getStrength(pw) {
  if (!pw) return { score: 0, label: '', color: '' }
  let score = 0
  if (pw.length >= 6)  score++
  if (pw.length >= 10) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 1) return { score, label: 'Weak',   color: '#ff6584' }
  if (score <= 3) return { score, label: 'Medium', color: '#ffd166' }
  return               { score, label: 'Strong',  color: '#43e8c3' }
}

function validate(f) {
  const e = {}
  if (!f.name.trim() || f.name.trim().length < 2)
    e.name = 'Name must be at least 2 characters.'
  if (!f.email.trim() || !f.email.includes('@'))
    e.email = 'Enter a valid email address.'
  if (!f.password || f.password.length < 6)
    e.password = 'Password must be at least 6 characters.'
  if (f.password !== f.confirm)
    e.confirm = 'Passwords do not match.'
  return e
}

export default function SignupPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const toast = useToast()

  const [form,    setForm]    = useState({ name:'', email:'', password:'', confirm:'' })
  const [errors,  setErrors]  = useState({})
  const [apiErr,  setApiErr]  = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw,  setShowPw]  = useState(false)
  const [showCf,  setShowCf]  = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: undefined }))
    setApiErr('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', {
        name:     form.name.trim(),
        email:    form.email.trim(),
        password: form.password,
      })
      // Auto-login after signup
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      toast.success(`Welcome to EduPulse, ${data.user.name}! 🎉`)
      navigate('/events', { replace: true })
      // Reload so AuthContext picks up the new user
      window.location.href = '/events'
    } catch (err) {
      setApiErr(err.response?.data?.detail || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const strength = getStrength(form.password)
  const pw = form.password

  const requirements = [
    { label: 'At least 6 characters',    met: pw.length >= 6 },
    { label: 'At least one uppercase',   met: /[A-Z]/.test(pw) },
    { label: 'At least one number',      met: /[0-9]/.test(pw) },
  ]

  return (
    <>
      <style>{styles}</style>
      <div className="signup-page">
        <div className="signup-card">
          <div className="signup-logo">✨</div>
          <h1 className="signup-title">Create Account</h1>
          <p className="signup-sub">Join EduPulse and start registering for events</p>

          {apiErr && <div className="signup-error">⚠️ {apiErr}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {/* Name */}
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className={`form-control ${errors.name ? 'err' : ''}`}
                type="text" name="name" value={form.name} onChange={handleChange}
                placeholder="e.g. Riya Sharma" autoComplete="name" />
              {errors.name && <span className="form-error">⚠ {errors.name}</span>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input className={`form-control ${errors.email ? 'err' : ''}`}
                type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="you@college.edu" autoComplete="email" />
              {errors.email && <span className="form-error">⚠ {errors.email}</span>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password *</label>
              <div className="password-wrap">
                <input className={`form-control ${errors.password ? 'err' : ''}`}
                  type={showPw ? 'text' : 'password'}
                  name="password" value={form.password} onChange={handleChange}
                  placeholder="Min. 6 characters" autoComplete="new-password"
                  style={{ paddingRight: 60 }} />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)}>
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              {/* Strength bar */}
              {form.password && (
                <>
                  <div className="strength-bar"
                    style={{ background: strength.color, width: `${(strength.score / 5) * 100}%` }} />
                  <div className="strength-text" style={{ color: strength.color }}>
                    {strength.label} password
                  </div>
                </>
              )}
              {errors.password && <span className="form-error">⚠ {errors.password}</span>}
              {/* Requirements */}
              {form.password && (
                <div className="req-list">
                  {requirements.map(r => (
                    <div key={r.label} className={`req-item ${r.met ? 'met' : 'unmet'}`}>
                      {r.met ? '✓' : '○'} {r.label}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <div className="password-wrap">
                <input className={`form-control ${errors.confirm ? 'err' : ''}`}
                  type={showCf ? 'text' : 'password'}
                  name="confirm" value={form.confirm} onChange={handleChange}
                  placeholder="Re-enter your password" autoComplete="new-password"
                  style={{ paddingRight: 60 }} />
                <button type="button" className="pw-toggle" onClick={() => setShowCf(p => !p)}>
                  {showCf ? 'Hide' : 'Show'}
                </button>
              </div>
              {/* Match indicator */}
              {form.confirm && (
                <div style={{ fontSize:'.74rem', marginTop:4,
                  color: form.password === form.confirm ? '#43e8c3' : '#ff6584' }}>
                  {form.password === form.confirm ? '✓ Passwords match' : '✗ Passwords do not match'}
                </div>
              )}
              {errors.confirm && <span className="form-error">⚠ {errors.confirm}</span>}
            </div>

            <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
              {loading ? '⏳ Creating account…' : '✨ Create Account'}
            </button>
          </form>

          <div className="login-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </>
  )
}
