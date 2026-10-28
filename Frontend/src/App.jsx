import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import StudentFeed from './pages/StudentFeed'
import Login from './pages/Login'
import DeptHeadDashboard from './pages/DeptHeadDashboard'
import SuperAdminDashboard from './pages/SuperAdminDashboard'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
          <Navbar />
          <div className="flex-1">
            <Routes>
              {/* Public route — StudentFeed self-sources from dummyData.js (read-only) */}
              <Route path="/" element={<StudentFeed />} />

              {/* Shared /login route for staff and admins */}
              <Route path="/login" element={<Login />} />

              {/* Protected route — Dept Head uploads & manages items */}
              <Route
                path="/head/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['head', 'admin']}>
                    <DeptHeadDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected route — Super Admin manages dept heads */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <SuperAdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Aliases & fallback redirects */}
              <Route path="/admin" element={<Navigate to="/login" replace />} />
              <Route path="/head" element={<Navigate to="/head/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
