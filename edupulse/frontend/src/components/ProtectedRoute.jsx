// src/components/ProtectedRoute.jsx
// Redirects unauthenticated users to /login
// RoleRoute also redirects if the user's role doesn't match

import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

export function RoleRoute({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) {
    // Send each role to their home
    return <Navigate to={user.role === 'admin' ? '/admin' : '/events'} replace />
  }
  return children
}
