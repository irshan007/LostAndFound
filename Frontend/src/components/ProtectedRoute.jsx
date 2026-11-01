import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser } = useAuth()

  if (!currentUser || (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role))) {
    return <Navigate replace to="/" />
  }

  return children
}

export default ProtectedRoute
