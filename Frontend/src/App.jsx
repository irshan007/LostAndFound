import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import StudentFeed from './pages/StudentFeed'
import Login from './pages/Login'
import DeptHeadDashboard from './pages/DeptHeadDashboard'
import SuperAdminDashboard from './pages/SuperAdminDashboard'
import { initialItems } from './data/mockItems'

export default function App() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('campus_lost_found_items')
    return saved ? JSON.parse(saved) : initialItems
  })

  // Persist items to localStorage
  useEffect(() => {
    localStorage.setItem('campus_lost_found_items', JSON.stringify(items))
  }, [items])

  const handleAddItem = (newItem) => {
    setItems((prev) => [newItem, ...prev])
  }

  const handleStatusChange = (id, newStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    )
  }

  const handleDeleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
          <Navbar />
          <div className="flex-1">
            <Routes>
              {/* Public route / for StudentFeed (read-only) */}
              <Route
                path="/"
                element={<StudentFeed items={items} readOnly={true} />}
              />

              {/* Shared /login route for staff and admins */}
              <Route path="/login" element={<Login />} />

              {/* Protected route /head/dashboard for DeptHeadDashboard (where they upload items) */}
              <Route
                path="/head/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['head', 'admin']}>
                    <DeptHeadDashboard
                      items={items}
                      onAddItem={handleAddItem}
                      onStatusChange={handleStatusChange}
                      onDeleteItem={handleDeleteItem}
                    />
                  </ProtectedRoute>
                }
              />

              {/* Protected route /admin/dashboard for SuperAdminDashboard (where they add new Dept Heads) */}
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
