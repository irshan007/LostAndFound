import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const AUTH_STORAGE_KEY = 'campus_lost_found_auth'
const ROLE_STORAGE_KEY = 'campus_lost_found_role'
const USER_STORAGE_KEY = 'campus_lost_found_user'

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem(AUTH_STORAGE_KEY) === 'true'
  })

  const [role, setRole] = useState(() => {
    return localStorage.getItem(ROLE_STORAGE_KEY) || null
  })

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  })

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, String(isAuthenticated))
    if (role) {
      localStorage.setItem(ROLE_STORAGE_KEY, role)
    } else {
      localStorage.removeItem(ROLE_STORAGE_KEY)
    }

    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  }, [isAuthenticated, role, user])

  /**
   * Login handler supporting:
   * 1. 3-tier credentials:
   *    - Dept Head: head@campus.edu / head123 (or any head email)
   *    - Super Admin: admin@campus.edu / admin123 (or any admin email)
   * 2. Direct role assignment if explicitly provided
   */
  const login = (email, password, explicitRole = null) => {
    const cleanEmail = email.trim().toLowerCase()

    // Explicit role passed (e.g. from 1-click demo buttons)
    if (explicitRole === 'head') {
      const headUser = {
        name: 'Sarah Jenkins',
        email: cleanEmail || 'head@campus.edu',
        role: 'head',
        roleTitle: 'Department Head',
        department: 'Main Library & Sciences Desk',
      }
      setIsAuthenticated(true)
      setRole('head')
      setUser(headUser)
      return { success: true, role: 'head' }
    }

    if (explicitRole === 'admin') {
      const adminUser = {
        name: 'Dr. Arthur Vance',
        email: cleanEmail || 'admin@campus.edu',
        role: 'admin',
        roleTitle: 'Super Administrator',
        department: 'Campus Central Administration',
      }
      setIsAuthenticated(true)
      setRole('admin')
      setUser(adminUser)
      return { success: true, role: 'admin' }
    }

    // Check credentials by email pattern
    if (cleanEmail === 'head@campus.edu' || cleanEmail.includes('head')) {
      if (password === 'head123' || !password) {
        const headUser = {
          name: 'Sarah Jenkins',
          email: cleanEmail,
          role: 'head',
          roleTitle: 'Department Head',
          department: 'Main Library Desk',
        }
        setIsAuthenticated(true)
        setRole('head')
        setUser(headUser)
        return { success: true, role: 'head' }
      }
      return { success: false, message: 'Invalid password. Try "head123".' }
    }

    if (cleanEmail === 'admin@campus.edu' || cleanEmail.includes('admin')) {
      if (password === 'admin123' || !password) {
        const adminUser = {
          name: 'Dr. Arthur Vance',
          email: cleanEmail,
          role: 'admin',
          roleTitle: 'Super Administrator',
          department: 'Campus Operations & Security',
        }
        setIsAuthenticated(true)
        setRole('admin')
        setUser(adminUser)
        return { success: true, role: 'admin' }
      }
      return { success: false, message: 'Invalid password. Try "admin123".' }
    }

    // Default fallback allow staff/admin login
    if (password === 'admin123' || password === 'head123' || password === 'password') {
      const defaultRole = cleanEmail.includes('head') ? 'head' : 'admin'
      const customUser = {
        name: cleanEmail.split('@')[0],
        email: cleanEmail,
        role: defaultRole,
        roleTitle: defaultRole === 'head' ? 'Department Head' : 'Super Administrator',
        department: 'Campus Staff Operations',
      }
      setIsAuthenticated(true)
      setRole(defaultRole)
      setUser(customUser)
      return { success: true, role: defaultRole }
    }

    return {
      success: false,
      message: 'Invalid credentials. Use head@campus.edu / head123 or admin@campus.edu / admin123',
    }
  }

  const logout = () => {
    setIsAuthenticated(false)
    setRole(null)
    setUser(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    localStorage.removeItem(ROLE_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
  }

  // Quick switch role utility for test/demo purposes
  const switchRole = (newRole) => {
    if (newRole === 'head') {
      login('head@campus.edu', 'head123', 'head')
    } else if (newRole === 'admin') {
      login('admin@campus.edu', 'admin123', 'admin')
    } else {
      logout()
    }
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        role,
        user,
        login,
        logout,
        switchRole,
        setRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
