import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import AdminUploadForm from './components/AdminUploadForm'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import StudentFeed from './pages/StudentFeed'
import SuperAdminDashboard from './pages/SuperAdminDashboard'

const AppRoutes = () => {
  const { pathname } = useLocation()
  const isLoginPage = pathname === '/login' || pathname === '/admin/login' || pathname === '/superadmin/login'

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg text-text-main font-sans antialiased">
      {!isLoginPage && <Navbar />}
      <div className="flex-1">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<StudentFeed />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/superadmin/login" element={<LoginPage />} />

          {/* Protected routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['depthead']}>
                <AdminUploadForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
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
