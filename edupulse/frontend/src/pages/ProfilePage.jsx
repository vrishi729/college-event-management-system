// src/pages/ProfilePage.jsx
// Edit name and change password for any logged-in user

import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../api/axios'

const styles = `
.profile-page { max-width: 540px; margin: 0 auto; }
.profile-hero { margin-bottom: 28px; }
.profile-hero h1 { font-size: 2rem; font-weight: 800; margin-bottom: 4px; }
.grad-teal { background: linear-gradient(135deg,#43e8c3,#06b6d4);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.avatar-section {
  display: flex; align-items: center; gap: 20px; margin-bottom: 28px;
  background: #111120; border: 1px solid rgba(108,99,255,.14); border-radius: 14px; padding: 22px;
}
.avatar-big {
  width: 64px; height: 64px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg,#6c63ff,#a78bfa);
  display: flex; align-items: center; justify-content: center;
  font-family: Syne,sans-serif; font-size: 1.5rem; font-weight: 800; color: white;
}
.avatar-info .av-name { font-family: Syne,sans-serif; font-size: 1.1rem; font-weight: 700; }
.avatar-info .av-email { font-size: .84rem; color: #9090b8; margin-top: 2px; }
.avatar-info .av-role { margin-top: 6px; }
.profile-card { background: #111120; border: 1px solid rgba(108,99,255,.14); border-radius: 14px; padding: 24px; margin-bottom: 18px; }
.profile-section { font-size: .72rem; font-weight: 600; text-transform: uppercase; letter-spacing: .1em; color: #55556e; margin-bottom: 16px; }
.save-row { display: flex; justify-content: flex-end; margin-top: 8px; }
.success-msg { background: rgba(67,232,195,.08); border: 1px solid rgba(67,232,195,.2);
  border-radius: 8px; padding: 10px 14px; font-size: .84rem; color: #43e8c3;
  margin-top: 12px; display: flex; align-items: center; gap: 7px; }
.error-msg { background: rgba(255,101,132,.08); border: 1px solid rgba(255,101,132,.2);
  border-radius: 8px; padding: 10px 14px; font-size: .84rem; color: #ff6584;
  margin-top: 12px; display: flex; align-items: center; gap: 7px; }
`

export default function ProfilePage() {
  const { user, login } = useAuth()
  const toast = useToast()

  const initials = user?.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '?'

  const [name,     setName]     = useState(user?.name || '')
  const [nameMsg,  setNameMsg]  = useState('')
  const [nameErr,  setNameErr]  = useState('')
  const [savingN,  setSavingN]  = useState(false)

  const [oldPw,    setOldPw]    = useState('')
  const [newPw,    setNewPw]    = useState('')
  const [confPw,   setConfPw]   = useState('')
  const [pwMsg,    setPwMsg]    = useState('')
  const [pwErr,    setPwErr]    = useState('')
  const [savingPw, setSavingPw] = useState(false)
  const [showPws,  setShowPws]  = useState(false)

  const saveName = async (e) => {
    e.preventDefault()
    setNameMsg(''); setNameErr('')
    if (!name.trim() || name.trim().length < 2) { setNameErr('Name must be at least 2 characters.'); return }
    setSavingN(true)
    try {
      await api.put('/profile/name', { name: name.trim() })
      // Update localStorage so navbar reflects new name
      const updated = { ...user, name: name.trim() }
      localStorage.setItem('user', JSON.stringify(updated))
      setNameMsg('Name updated successfully!')
      toast.success('Name updated!')
    } catch (err) {
      setNameErr(err.response?.data?.detail || 'Update failed.')
    } finally { setSavingN(false) }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setPwMsg(''); setPwErr('')
    if (!oldPw) { setPwErr('Enter your current password.'); return }
    if (newPw.length < 6) { setPwErr('New password must be at least 6 characters.'); return }
    if (newPw !== confPw) { setPwErr('New passwords do not match.'); return }
    setSavingPw(true)
    try {
      await api.put('/profile/password', { old_password: oldPw, new_password: newPw })
      setPwMsg('Password changed successfully!')
      setOldPw(''); setNewPw(''); setConfPw('')
      toast.success('Password changed!')
    } catch (err) {
      setPwErr(err.response?.data?.detail || 'Could not change password.')
    } finally { setSavingPw(false) }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="container">
          <div className="profile-page">
            <div className="profile-hero">
              <h1>My <span className="grad-teal">Profile</span></h1>
              <p style={{color:'#55556e',fontSize:'.88rem',marginTop:4}}>Manage your account details</p>
            </div>

            {/* Avatar */}
            <div className="avatar-section">
              <div className="avatar-big">{initials}</div>
              <div className="avatar-info">
                <div className="av-name">{user?.name}</div>
                <div className="av-email">{user?.email}</div>
                <div className="av-role">
                  <span className={`role-pill ${user?.role}`}>
                    {user?.role === 'admin' ? '🧑‍💼 Admin' : '👨‍🎓 Student'}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit name */}
            <div className="profile-card">
              <div className="profile-section">✏️ Update Name</div>
              <form onSubmit={saveName}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-control" type="text" value={name}
                    onChange={e => { setName(e.target.value); setNameMsg(''); setNameErr('') }}
                    placeholder="Your full name" maxLength={60} />
                </div>
                {nameMsg && <div className="success-msg">✅ {nameMsg}</div>}
                {nameErr && <div className="error-msg">⚠️ {nameErr}</div>}
                <div className="save-row">
                  <button type="submit" className="btn btn-primary" disabled={savingN}>
                    {savingN ? '⏳ Saving…' : '💾 Save Name'}
                  </button>
                </div>
              </form>
            </div>

            {/* Change password */}
            <div className="profile-card">
              <div className="profile-section">🔒 Change Password</div>
              <form onSubmit={savePassword}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input className="form-control" type={showPws ? 'text' : 'password'}
                    value={oldPw} onChange={e => { setOldPw(e.target.value); setPwErr(''); setPwMsg('') }}
                    placeholder="Your current password" />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input className="form-control" type={showPws ? 'text' : 'password'}
                    value={newPw} onChange={e => { setNewPw(e.target.value); setPwErr(''); setPwMsg('') }}
                    placeholder="Min. 6 characters" />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input className="form-control" type={showPws ? 'text' : 'password'}
                    value={confPw} onChange={e => { setConfPw(e.target.value); setPwErr(''); setPwMsg('') }}
                    placeholder="Re-enter new password" />
                </div>
                <label style={{display:'flex',alignItems:'center',gap:8,fontSize:'.82rem',color:'#9090b8',cursor:'pointer',marginBottom:8}}>
                  <input type="checkbox" checked={showPws} onChange={e => setShowPws(e.target.checked)} />
                  Show passwords
                </label>
                {pwMsg && <div className="success-msg">✅ {pwMsg}</div>}
                {pwErr && <div className="error-msg">⚠️ {pwErr}</div>}
                <div className="save-row">
                  <button type="submit" className="btn btn-primary" disabled={savingPw}>
                    {savingPw ? '⏳ Saving…' : '🔒 Change Password'}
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
