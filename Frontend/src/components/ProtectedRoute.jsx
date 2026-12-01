import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

/**
 * ProtectedRoute
 * Waits for session restoration before redirecting unauthenticated users to /.
 * Redirects users whose role is not in allowedRoles to their home route.
 */
const getHomeRoute = (role) => {
  if (role === 'depthead') return '/admin/dashboard'
  if (role === 'student') return '/feed'
  return '/'
}

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser, authLoading } = useAuth()

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-brand">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    )
  }

  if (!currentUser) {
    return <Navigate replace to="/" />
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return <Navigate replace to={getHomeRoute(currentUser.role)} />
  }

  return children
}

export default ProtectedRoute
