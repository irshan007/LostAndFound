import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import StudentFeed from './pages/StudentFeed'
import DeptHeadDashboard from './pages/DeptHeadDashboard'
import SuperAdminDashboard from './pages/SuperAdminDashboard'

const AppRoutes = () => {
  const { pathname } = useLocation()
  const isLoginPage = pathname === '/' || pathname === '/login'

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg text-text-main font-sans antialiased">
      {!isLoginPage && <Navbar />}
      <div className="flex-1">
        <Routes>
          {/* Default landing & Login */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Recovery Feed — Accessible to students (primary view) and staff */}
          <Route
            path="/feed"
            element={
              <ProtectedRoute allowedRoles={['student', 'dept_head', 'super_admin']}>
                <StudentFeed />
              </ProtectedRoute>
            }
          />

          {/* Department Head Dashboard — Item creation, status toggles, dept management */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['dept_head', 'super_admin']}>
                <DeptHeadDashboard />
              </ProtectedRoute>
            }
          />

          {/* Super Admin Dashboard — System oversight & account provisioning */}
          <Route
            path="/superadmin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
