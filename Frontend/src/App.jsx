import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import StudentFeed from './pages/StudentFeed'
import DeptHeadDashboard from './pages/DeptHeadDashboard'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Root → Login */}
          <Route path="/" element={<LoginPage />} />

          {/* Student Feed — accessible to students and dept heads */}
          <Route
            path="/feed"
            element={
              <ProtectedRoute allowedRoles={['student', 'depthead']}>
                <StudentFeed />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard — strictly dept heads only */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['depthead']}>
                <DeptHeadDashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
