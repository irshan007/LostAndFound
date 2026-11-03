import React, { useState, useEffect } from 'react'
import { AuthContext } from './auth-context'
import { authApi } from '../services/api'
import { users as initialUsers, items as initialItems } from '../data/dummyData'

const normalizeRole = (role) => {
  if (!role) return ''
  const r = role.toLowerCase().trim()
  if (r === 'superadmin') return 'super_admin'
  if (r === 'depthead') return 'dept_head'
  return r
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lostandfound_user')
      if (!saved) return null
      const parsed = JSON.parse(saved)
      return parsed ? { ...parsed, role: normalizeRole(parsed.role) } : null
    } catch {
      return null
    }
  })

  const [usersList, setUsersList] = useState(() => {
    try {
      const saved = localStorage.getItem('lostandfound_users')
      return saved ? JSON.parse(saved) : initialUsers
    } catch {
      return initialUsers
    }
  })

  const [itemsList, setItemsList] = useState(() => {
    try {
      const saved = localStorage.getItem('lostandfound_items')
      return saved ? JSON.parse(saved) : initialItems
    } catch {
      return initialItems
    }
  })

  // Restore authenticated session from backend token on reload
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('lostandfound_token')
      if (token) {
        try {
          const res = await authApi.getMe()
          if (res?.success && res?.user) {
            const userObj = { ...res.user, role: normalizeRole(res.user.role) }
            setCurrentUser(userObj)
            localStorage.setItem('lostandfound_user', JSON.stringify(userObj))
          }
        } catch {
          // Token expired or server restarted with new secret
          authApi.logout()
          setCurrentUser(null)
        }
      }
    }
    restoreSession()
  }, [])

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('lostandfound_user', JSON.stringify(currentUser))
      } else {
        localStorage.removeItem('lostandfound_user')
      }
    } catch {
      // ignore storage errors
    }
  }, [currentUser])

  useEffect(() => {
    try {
      localStorage.setItem('lostandfound_users', JSON.stringify(usersList))
    } catch {
      // ignore storage errors
    }
  }, [usersList])

  useEffect(() => {
    try {
      localStorage.setItem('lostandfound_items', JSON.stringify(itemsList))
    } catch {
      // ignore storage errors
    }
  }, [itemsList])

  const login = async (identifier, password, endpointRole) => {
    // 1. Primary: Authenticate with MySQL + Express REST API
    try {
      const res = await authApi.login(identifier, password, endpointRole)
      if (res?.success && res?.user) {
        const standardizedRole = normalizeRole(res.user.role)
        const userObj = { ...res.user, role: standardizedRole }
        setCurrentUser(userObj)
        return standardizedRole
      }
    } catch (apiErr) {
      console.warn('API login error, checking fallback demo store:', apiErr.message)

      // 2. Offline fallback: match against local store
      const cleanId = (identifier || '').trim().toLowerCase()
      const matchedUser = usersList.find((u) => {
        const matchName = u.username?.toLowerCase() === cleanId || u.email?.toLowerCase() === cleanId
        const matchPass = u.password === password
        let matchRole = true
        if (endpointRole) {
          const normEndpoint = normalizeRole(endpointRole)
          matchRole = normalizeRole(u.role) === normEndpoint
        }
        return matchName && matchPass && matchRole
      })

      if (matchedUser) {
        const standardizedRole = normalizeRole(matchedUser.role)
        const userObj = { ...matchedUser, role: standardizedRole }
        setCurrentUser(userObj)
        return standardizedRole
      }

      throw apiErr
    }

    return null
  }

  const addAdmin = (newAdminObject) => {
    if (currentUser && currentUser.role !== 'super_admin') {
      return false
    }

    const adminWithId = {
      id: newAdminObject.id || `USR-${Date.now().toString().slice(-4)}`,
      role: 'dept_head',
      joinedDate: new Date().toISOString().split('T')[0],
      avatarInitials: (newAdminObject.name || 'DH')
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      ...newAdminObject,
    }

    setUsersList((prevList) => [...prevList, adminWithId])
    return true
  }

  const deleteAdmin = (id) => {
    if (currentUser && currentUser.role !== 'super_admin') {
      return false
    }
    setUsersList((prevList) => prevList.filter((admin) => admin.id !== id))
    return true
  }

  const addItem = (newItem) => {
    setItemsList((prev) => [newItem, ...prev])
  }

  const updateItemStatus = (id, newStatus) => {
    setItemsList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    )
  }

  const deleteItem = (id) => {
    setItemsList((prev) => prev.filter((item) => item.id !== id))
  }

  const logout = () => {
    authApi.logout()
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        user: currentUser,
        setCurrentUser,
        usersList,
        setUsersList,
        itemsList,
        setItemsList,
        addItem,
        updateItemStatus,
        deleteItem,
        login,
        logout,
        addAdmin,
        deleteAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
