/**
 * api.js
 * Centralized API client service for connecting to the Express & PostgreSQL backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Helper for making authenticated requests
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('lostandfound_token')

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || `HTTP ${response.status}: Request failed`)
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}

// ─── Authentication API ───────────────────────────────────────────────────────
export const authApi = {
  login: async (identifier, password, endpointRole) => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, endpointRole }),
    })
    if (res.token) {
      localStorage.setItem('lostandfound_token', res.token)
    }
    return res
  },

  getMe: async () => {
    return request('/auth/me')
  },

  logout: () => {
    localStorage.removeItem('lostandfound_token')
    localStorage.removeItem('lostandfound_user')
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
    return request(`/items${qs}`)
  },

  getById: async (id) => {
    return request(`/items/${id}`)
  },

  create: async (itemData) => {
    return request('/items', {
      method: 'POST',
      body: JSON.stringify(itemData),
    })
  },

  updateStatus: async (id, status) => {
    return request(`/items/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    })
  },

  delete: async (id) => {
    return request(`/items/${id}`, {
      method: 'DELETE',
    })
  },
}

// ─── Admin Management API ─────────────────────────────────────────────────────
export const adminApi = {
  createUser: async (userData) => {
    return request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  },

  getUsers: async (params = {}) => {
    const query = new URLSearchParams()
    if (params.role) query.append('role', params.role)
    if (params.department) query.append('department', params.department)
    const qs = query.toString() ? `?${query.toString()}` : ''
    return request(`/admin/users${qs}`)
  },

  deleteUser: async (userId) => {
    return request(`/admin/users/${userId}`, {
      method: 'DELETE',
    })
  },

  getDepartments: async () => {
    return request('/admin/departments')
  },
}

export default {
  auth: authApi,
  items: itemsApi,
  admin: adminApi,
}
