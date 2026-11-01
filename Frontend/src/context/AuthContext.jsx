import React, { useState, useEffect } from 'react'
import { AuthContext } from './auth-context'
import { users as initialUsers, items as initialItems } from '../data/dummyData'

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lostandfound_user')
      return saved ? JSON.parse(saved) : null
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

  const login = (identifier, password, endpointRole) => {
    const cleanId = (identifier || '').trim().toLowerCase()
    const matchedUser = usersList.find((u) => {
      const matchName = u.username?.toLowerCase() === cleanId || u.email?.toLowerCase() === cleanId
      const matchPass = u.password === password
      let matchRole = true
      if (endpointRole) {
        const normEndpoint =
          endpointRole === 'superadmin'
            ? 'super_admin'
            : endpointRole === 'depthead'
            ? 'dept_head'
            : endpointRole
        matchRole = u.role === normEndpoint || u.role === endpointRole
      }
      return matchName && matchPass && matchRole
    })

    if (!matchedUser) {
      return null
    }

    const standardizedRole =
      matchedUser.role === 'superadmin'
        ? 'super_admin'
        : matchedUser.role === 'depthead'
        ? 'dept_head'
        : matchedUser.role

    const userObj = { ...matchedUser, role: standardizedRole }
    setCurrentUser(userObj)
    return standardizedRole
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
    setCurrentUser(null)
    localStorage.removeItem('lostandfound_user')
    localStorage.removeItem('lostandfound_token')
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
