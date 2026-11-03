import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const normalizeRole = (role) => {
  if (!role) return ''
  const r = role.toLowerCase().trim()
  if (r === 'superadmin') return 'super_admin'
  if (r === 'depthead') return 'dept_head'
  return r
}

const getHomeRoute = (role) => {
  const norm = normalizeRole(role)
  if (norm === 'super_admin') return '/superadmin/dashboard'
  if (norm === 'dept_head') return '/admin/dashboard'
  if (norm === 'student') return '/feed'
  return '/login'
}

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser } = useAuth()

  if (!currentUser) {
    return <Navigate replace to="/login" />
  }

  const userRole = normalizeRole(currentUser.role)
  const normalizedAllowed = allowedRoles.map(normalizeRole)

  if (normalizedAllowed.length > 0 && !normalizedAllowed.includes(userRole)) {
    return <Navigate replace to={getHomeRoute(userRole)} />
  }

  return children
}

export default ProtectedRoute
