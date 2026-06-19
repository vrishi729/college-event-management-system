// src/App.jsx
// Main router — maps URLs to pages, enforces auth and role guards

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { ProtectedRoute, RoleRoute } from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import LoginPage        from './pages/LoginPage'
import SignupPage       from './pages/SignupPage'
import EventsPage       from './pages/EventsPage'
import MyDashboard      from './pages/MyDashboard'
import AdminDashboard   from './pages/AdminDashboard'
import AdminEventsPage  from './pages/AdminEventsPage'
import AdminUsersPage   from './pages/AdminUsersPage'
import CreateEditEvent    from './pages/CreateEditEvent'
import EventDetailPage  from './pages/EventDetailPage'
import ProfilePage      from './pages/ProfilePage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Navbar />
          <Routes>
            {/* Public */}
            <Route path="/login"  element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Student routes */}
            <Route path="/events/:id" element={
              <ProtectedRoute><EventDetailPage /></ProtectedRoute>
            } />
            <Route path="/events" element={
              <RoleRoute role="student"><EventsPage /></RoleRoute>
            } />
            <Route path="/dashboard" element={
              <RoleRoute role="student"><MyDashboard /></RoleRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute><ProfilePage /></ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin" element={
              <RoleRoute role="admin"><AdminDashboard /></RoleRoute>
            } />
            <Route path="/admin/events" element={
              <RoleRoute role="admin"><AdminEventsPage /></RoleRoute>
            } />
            <Route path="/admin/events/create" element={
              <RoleRoute role="admin"><CreateEditEvent /></RoleRoute>
            } />
            <Route path="/admin/events/:id/edit" element={
              <RoleRoute role="admin"><CreateEditEvent /></RoleRoute>
            } />
            <Route path="/admin/users" element={
              <RoleRoute role="admin"><AdminUsersPage /></RoleRoute>
            } />

            {/* Redirects */}
            <Route path="/"  element={<Navigate to="/login" replace />} />
            <Route path="*"  element={<Navigate to="/login" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
