import React, { useState, useEffect, useContext, createContext, useCallback } from 'react'
import { authApi, itemsApi, adminApi } from '../services/api'

export const AuthContext = createContext(null)

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

const normalizeRole = (role) => {
  if (!role) return ''
  const r = role.toLowerCase().trim()
  if (r === 'dept_head' || r === 'depthead') return 'depthead'
  if (r === 'super_admin' || r === 'superadmin') return 'depthead'
  return r
}

const normalizeUser = (u) => {
  if (!u) return null
  return {
    ...u,
    id: u.id || u._id,
    role: normalizeRole(u.role),
    rawRole: u.role,
  }
}

const normalizeItem = (item) => {
  const desc = item.description || ''
  const pickupMatch = desc.match(/Pickup Block:\s*(.+)/i)
  return {
    ...item,
    id: item.id || item._id,
    foundAt: item.foundAt || item.location || 'Campus Grounds',
    currentPickupBlock:
      item.currentPickupBlock ||
      (pickupMatch ? pickupMatch[1].trim() : null) ||
      (item.department ? `${item.department} Department Office` : 'Main Lost & Found Desk'),
    imageFile: item.imageFile || item.imageUrl || null,
  }
}

export const AuthProvider = ({ children }) => {
  const [usersList, setUsersList] = useState([])
  const [itemsList, setItemsList] = useState([])
  const [itemsLoading, setItemsLoading] = useState(true)
  const [itemsError, setItemsError] = useState('')
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState('')
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem('lostandfound_token')))
  const [currentUser, setCurrentUser] = useState(null)

  const refreshItems = useCallback(async () => {
    try {
      setItemsLoading(true)
      setItemsError('')
      const res = await itemsApi.getAll()
      if (res?.success && Array.isArray(res.data)) {
        setItemsList(res.data.map(normalizeItem))
      } else {
        setItemsList([])
      }
    } catch (err) {
      setItemsError(err.message || 'Failed to load items from the server.')
    } finally {
      setItemsLoading(false)
    }
  }, [])

  const refreshUsers = useCallback(async () => {
    try {
      setUsersLoading(true)
      setUsersError('')
      const res = await adminApi.getUsers()
      if (res?.success && Array.isArray(res.data)) {
        setUsersList(res.data.map(normalizeUser))
      } else {
        setUsersList([])
      }
    } catch (err) {
      setUsersError(err.message || 'Failed to load staff users from the server.')
    } finally {
      setUsersLoading(false)
    }
  }, [])

  // Restore session and load items from MongoDB backend on mount
  useEffect(() => {
    refreshItems()
    const token = localStorage.getItem('lostandfound_token')
    if (token) {
      authApi
        .getMe()
        .then((res) => {
          if (res?.success && res?.user) {
            const normalized = normalizeUser(res.user)
            setCurrentUser(normalized)
            if (normalized.role === 'depthead') {
              refreshUsers()
            }
          }
        })
        .catch(() => {
          authApi.logout()
          setCurrentUser(null)
        })
        .finally(() => {
          setAuthLoading(false)
        })
    }
  }, [refreshItems, refreshUsers])

  const login = async (username, password) => {
    try {
      const res = await authApi.login(username.trim(), password)
      if (res?.success && res?.user) {
        if (res.token) {
          localStorage.setItem('lostandfound_token', res.token)
        }
        const normalized = normalizeUser(res.user)
        localStorage.setItem('lostandfound_user', JSON.stringify(normalized))
        setCurrentUser(normalized)
        await refreshItems()
        if (normalized.role === 'depthead') {
          await refreshUsers()
        }
        return normalized
      }
      return null
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        return null
      }
      throw err
    }
  }

  const logout = () => {
    authApi.logout()
    setCurrentUser(null)
    setUsersList([])
  }

  const addAdmin = async (newAdminObj) => {
    // super_admin may create dept heads; dept_head may only create students
    const requestedRole =
      newAdminObj.role ||
      (currentUser?.rawRole === 'super_admin' ? 'dept_head' : 'student')

    const res = await adminApi.createUser({
      ...newAdminObj,
      role: requestedRole,
      department:
        currentUser?.rawRole === 'dept_head'
          ? currentUser.department
          : newAdminObj.department,
    })
    if (res?.success && res?.data) {
      const created = normalizeUser(res.data)
      setUsersList((prev) => [...prev, created])
      return created
    }
    throw new Error(res?.message || 'Failed to add user.')
  }

  const removeAdmin = async (adminId) => {
    if (currentUser && adminId === currentUser.id) return
    if (currentUser?.rawRole !== 'super_admin') {
      throw new Error('Only elevated administrators can remove user accounts.')
    }
    await adminApi.deleteUser(adminId)
    setUsersList((prev) => prev.filter((u) => u.id !== adminId))
  }

  const addItem = async (newItem) => {
    let payload
    if (newItem.rawFile instanceof File) {
      const formData = new FormData()
      formData.append('title', newItem.title)
      formData.append('location', newItem.foundAt || newItem.location || '')
      formData.append('department', currentUser?.department || 'General')
      formData.append(
        'description',
        newItem.currentPickupBlock
          ? `Pickup Block: ${newItem.currentPickupBlock}`
          : newItem.description || ''
      )
      formData.append('image', newItem.rawFile)
      payload = formData
    } else {
      const isBlobPreview = typeof newItem.imageFile === 'string' && newItem.imageFile.startsWith('blob:')
      payload = {
        title: newItem.title,
        location: newItem.foundAt || newItem.location,
        department: currentUser?.department || 'General',
        description: newItem.currentPickupBlock
          ? `Pickup Block: ${newItem.currentPickupBlock}`
          : newItem.description || '',
        imageUrl: isBlobPreview ? null : newItem.imageFile || newItem.imageUrl || null,
      }
    }

    const res = await itemsApi.create(payload)
    if (res?.success && res?.data) {
      const normalized = normalizeItem({
        ...res.data,
        foundAt: newItem.foundAt || res.data.location,
        currentPickupBlock: newItem.currentPickupBlock || res.data.currentPickupBlock,
        imageFile: res.data.imageUrl || newItem.imageFile || null,
      })
      setItemsList((prev) => [normalized, ...prev])
      return normalized
    }
    throw new Error(res?.message || 'Failed to create item.')
  }

  const toggleItemStatus = async (itemId) => {
    const res = await itemsApi.updateStatus(itemId)
    if (res?.success && res?.data) {
      const updated = normalizeItem(res.data)
      setItemsList((prev) => prev.map((item) => (item.id === itemId ? updated : item)))
      return updated
    }
    throw new Error(res?.message || 'Failed to update item status.')
  }

  const deleteItem = async (itemId) => {
    await itemsApi.delete(itemId)
    setItemsList((prev) => prev.filter((item) => item.id !== itemId))
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        usersList,
        itemsList,
        itemsLoading,
        itemsError,
        usersLoading,
        usersError,
        login,
        logout,
        addAdmin,
        removeAdmin,
        addItem,
        toggleItemStatus,
        deleteItem,
        refreshItems,
        refreshUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
