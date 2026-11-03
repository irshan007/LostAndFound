/**
 * api.js
 * Centralized API client service with graceful offline/local fallback.
 *
 * Behavior:
 * - Attempts to call the local/remote backend server (e.g. http://localhost:5000/api).
 * - If the request succeeds, it returns the real server data.
 * - If the request fails due to a network error, backend not running, or 404/5xx during deployment (e.g. Vercel),
 *   it seamlessly falls back to reading/writing from browser localStorage (initialized from dummyData.js).
 * - Returns mock success structures ({ success: true, data: ... }) for all CRUD operations so the UI never crashes.
 */

import { items as initialItems, users as initialUsers, departments as initialDepartments } from '../data/dummyData'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ─── Local Storage Helper Functions ──────────────────────────────────────────

const STORAGE_KEYS = {
  ITEMS: 'lostandfound_items',
  USERS: 'lostandfound_users',
  DEPARTMENTS: 'lostandfound_departments',
  TOKEN: 'lostandfound_token',
  USER: 'lostandfound_user',
}

const getStored = (key, fallback) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : fallback
  } catch (err) {
    console.warn(`Error reading ${key} from localStorage:`, err)
    return fallback
  }
}

const setStored = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch (err) {
    console.warn(`Error writing ${key} to localStorage:`, err)
  }
}

// Ensure initial seed data is available in localStorage
export const ensureLocalStore = () => {
  if (!localStorage.getItem(STORAGE_KEYS.ITEMS)) {
    setStored(STORAGE_KEYS.ITEMS, initialItems)
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    setStored(STORAGE_KEYS.USERS, initialUsers)
  }
  if (!localStorage.getItem(STORAGE_KEYS.DEPARTMENTS)) {
    setStored(STORAGE_KEYS.DEPARTMENTS, initialDepartments)
  }
}

// ─── Network Request Wrapper with Fallback Support ───────────────────────────

const request = async (endpoint, options = {}, fallbackFn = null) => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN)

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 4000) // 4s timeout for quick fallback if offline

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      // If server returned an explicit auth error (e.g. wrong password), don't fallback to mock
      if (response.status === 401 || response.status === 403) {
        const error = new Error(data.message || `HTTP ${response.status}: Request failed`)
        error.status = response.status
        error.data = data
        throw error
      }
      throw new Error(data.message || `HTTP ${response.status}`)
    }

    return data
  } catch (err) {
    // If a fallback handler is provided and it's a network error or missing server, use local mock
    if (fallbackFn) {
      console.warn(`[API Fallback] Backend unreachable on ${endpoint} (${err.message}). Using local store fallback.`)
      ensureLocalStore()
      return fallbackFn()
    }
    throw err
  }
}

// ─── Authentication API ───────────────────────────────────────────────────────

export const authApi = {
  login: async (identifier, password, endpointRole) => {
    return request(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ identifier, password, endpointRole }),
      },
      () => {
        // Fallback: validate against local users store
        const usersList = getStored(STORAGE_KEYS.USERS, initialUsers)
        const cleanId = (identifier || '').trim().toLowerCase()

        const user = usersList.find((u) => {
          const matchId = u.username?.toLowerCase() === cleanId || u.email?.toLowerCase() === cleanId
          const matchPass = u.password === password
          return matchId && matchPass
        })

        if (!user) {
          const err = new Error('Invalid username/email or password.')
          err.status = 401
          throw err
        }

        const token = `mock-jwt-token-${user.id}-${Date.now()}`
        localStorage.setItem(STORAGE_KEYS.TOKEN, token)
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))

        return {
          success: true,
          message: 'Login successful (Offline Demo Mode)',
          token,
          user: {
            id: user.id,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            staffId: user.staffId || user.staff_id,
            phone: user.phone,
            avatarInitials: user.avatarInitials || user.avatar_initials,
          },
        }
      }
    )
  },

  getMe: async () => {
    return request(
      '/auth/me',
      { method: 'GET' },
      () => {
        const user = getStored(STORAGE_KEYS.USER, null)
        if (!user) {
          throw new Error('Not authenticated')
        }
        return { success: true, user }
      }
    )
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
  },
}

// ─── Items Management API ─────────────────────────────────────────────────────

export const itemsApi = {
  getAll: async (params = {}) => {
    const query = new URLSearchParams()
    if (params.department && params.department !== 'All Departments') {
      query.append('department', params.department)
    }
    if (params.status && params.status !== 'all') {
      query.append('status', params.status)
    }
    if (params.search && params.search.trim()) {
      query.append('search', params.search.trim())
    }
    if (params.category && params.category !== 'All') {
      query.append('category', params.category)
    }

    const qs = query.toString() ? `?${query.toString()}` : ''

    return request(
      `/items${qs}`,
      { method: 'GET' },
      () => {
        let itemsList = getStored(STORAGE_KEYS.ITEMS, initialItems)

        // Local filtering
        if (params.department && params.department !== 'All Departments') {
          const dep = params.department.toLowerCase()
          itemsList = itemsList.filter(
            (i) => (i.department || '').toLowerCase().includes(dep) || (i.location || '').toLowerCase().includes(dep)
          )
        }
        if (params.status && params.status !== 'all') {
          itemsList = itemsList.filter((i) => (i.status || '').toLowerCase() === params.status.toLowerCase())
        }
        if (params.category && params.category !== 'All') {
          itemsList = itemsList.filter((i) => (i.category || '').toLowerCase() === params.category.toLowerCase())
        }
        if (params.search && params.search.trim()) {
          const term = params.search.trim().toLowerCase()
          itemsList = itemsList.filter(
            (i) =>
              (i.title || '').toLowerCase().includes(term) ||
              (i.description || '').toLowerCase().includes(term) ||
              (i.location || '').toLowerCase().includes(term) ||
              (i.department || '').toLowerCase().includes(term)
          )
        }

        return {
          success: true,
          count: itemsList.length,
          data: itemsList,
        }
      }
    )
  },

  getById: async (id) => {
    return request(
      `/items/${id}`,
      { method: 'GET' },
      () => {
        const itemsList = getStored(STORAGE_KEYS.ITEMS, initialItems)
        const item = itemsList.find((i) => i.id === id)
        if (!item) {
          const error = new Error(`Item ${id} not found`)
          error.status = 404
          throw error
        }
        return { success: true, data: item }
      }
    )
  },

  create: async (itemData) => {
    return request(
      '/items',
      {
        method: 'POST',
        body: JSON.stringify(itemData),
      },
      () => {
        const itemsList = getStored(STORAGE_KEYS.ITEMS, initialItems)
        const currentUser = getStored(STORAGE_KEYS.USER, {})

        const newItem = {
          id: `ITEM-${Date.now().toString().slice(-4)}`,
          title: itemData.title,
          description: itemData.description || '',
          location: itemData.location || '',
          department: itemData.department || currentUser.department || 'General',
          date: itemData.date || new Date().toISOString().split('T')[0],
          status: 'active',
          category: itemData.category || 'General',
          imageUrl: itemData.imageUrl || itemData.image_url || null,
          postedBy: currentUser.id || 'USR-LOCAL',
          posterName: currentUser.name || 'Department Custodian',
          posterPhone: currentUser.phone || '',
          posterEmail: currentUser.email || '',
          posterStaffId: currentUser.staffId || currentUser.staff_id || '',
          createdAt: new Date().toISOString(),
        }

        const updated = [newItem, ...itemsList]
        setStored(STORAGE_KEYS.ITEMS, updated)

        return {
          success: true,
          message: 'Item listing created successfully (Offline Store)',
          data: newItem,
        }
      }
    )
  },

  updateStatus: async (id, status) => {
    return request(
      `/items/${id}/status`,
      {
        method: 'PUT',
        body: JSON.stringify({ status }),
      },
      () => {
        const itemsList = getStored(STORAGE_KEYS.ITEMS, initialItems)
        let updatedItem = null

        const updated = itemsList.map((item) => {
          if (item.id === id) {
            const nextStatus = status || (item.status === 'active' ? 'claimed' : 'active')
            updatedItem = { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
            return updatedItem
          }
          return item
        })

        setStored(STORAGE_KEYS.ITEMS, updated)

        return {
          success: true,
          message: `Item status updated to '${updatedItem?.status || 'updated'}'.`,
          data: updatedItem,
        }
      }
    )
  },

  delete: async (id) => {
    return request(
      `/items/${id}`,
      { method: 'DELETE' },
      () => {
        const itemsList = getStored(STORAGE_KEYS.ITEMS, initialItems)
        const updated = itemsList.filter((item) => item.id !== id)
        setStored(STORAGE_KEYS.ITEMS, updated)

        return {
          success: true,
          message: 'Item removed successfully (Offline Store)',
          deletedId: id,
        }
      }
    )
  },

  // Aliases for component ergonomics
  getItems: (params) => itemsApi.getAll(params),
  getItemById: (id) => itemsApi.getById(id),
  createItem: (itemData) => itemsApi.create(itemData),
  toggleItemStatus: (id, status) => itemsApi.updateStatus(id, status),
  deleteItem: (id) => itemsApi.delete(id),
}

// ─── Admin Management API ─────────────────────────────────────────────────────

export const adminApi = {
  createUser: async (userData) => {
    return request(
      '/admin/users',
      {
        method: 'POST',
        body: JSON.stringify(userData),
      },
      () => {
        const usersList = getStored(STORAGE_KEYS.USERS, initialUsers)

        const initials = (userData.name || 'DH')
          .trim()
          .split(' ')
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()

        const newUser = {
          id: `USR-${Date.now().toString().slice(-4)}`,
          username: userData.username?.toLowerCase().trim(),
          name: userData.name?.trim(),
          email: userData.email || `${userData.username}@campus.edu`,
          password: userData.password,
          role: userData.role || 'dept_head',
          department: userData.department || 'CSE',
          staffId: userData.staffId || `STF-${Math.floor(1000 + Math.random() * 9000)}`,
          phone: userData.phone || '+91-98401-00000',
          avatarInitials: initials,
          createdAt: new Date().toISOString(),
        }

        const updated = [...usersList, newUser]
        setStored(STORAGE_KEYS.USERS, updated)

        return {
          success: true,
          message: `User '${newUser.name}' created successfully (Offline Store)`,
          data: newUser,
        }
      }
    )
  },

  getUsers: async (params = {}) => {
    const options = typeof params === 'string' ? { role: params } : params
    const query = new URLSearchParams()
    if (options.role) query.append('role', options.role)
    if (options.department) query.append('department', options.department)
    const qs = query.toString() ? `?${query.toString()}` : ''

    return request(
      `/admin/users${qs}`,
      { method: 'GET' },
      () => {
        let usersList = getStored(STORAGE_KEYS.USERS, initialUsers)

        if (options.role) {
          const r = options.role.toLowerCase()
          usersList = usersList.filter((u) => (u.role || '').toLowerCase() === r)
        }
        if (options.department && options.department !== 'All Departments') {
          const d = options.department.toLowerCase()
          usersList = usersList.filter((u) => (u.department || '').toLowerCase() === d)
        }

        return {
          success: true,
          count: usersList.length,
          data: usersList,
        }
      }
    )
  },

  deleteUser: async (userId) => {
    return request(
      `/admin/users/${userId}`,
      { method: 'DELETE' },
      () => {
        const usersList = getStored(STORAGE_KEYS.USERS, initialUsers)
        const updated = usersList.filter((u) => u.id !== userId)
        setStored(STORAGE_KEYS.USERS, updated)

        return {
          success: true,
          message: 'User removed successfully (Offline Store)',
          deletedId: userId,
        }
      }
    )
  },

  getDepartments: async () => {
    return request(
      '/admin/departments',
      { method: 'GET' },
      () => {
        const depts = getStored(STORAGE_KEYS.DEPARTMENTS, initialDepartments)
        return {
          success: true,
          data: depts,
        }
      }
    )
  },
}

export default {
  auth: authApi,
  items: itemsApi,
  admin: adminApi,
  ensureLocalStore,
}
