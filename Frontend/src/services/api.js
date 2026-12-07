/**
 * api.js
 * Centralized REST API client for the Express + MongoDB backend.
 * Throws explicit errors on network or HTTP failures so the UI can display
 * accurate loading, empty, and error states without silent fake-data fallbacks.
 */

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
const API_BASE_URL =
  rawApiUrl ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '')

const STORAGE_KEYS = {
  TOKEN: 'lostandfound_token',
  USER: 'lostandfound_user',
}

const request = async (endpoint, options = {}) => {
  if (!API_BASE_URL) {
    throw new Error('API URL is not configured. Set VITE_API_URL in your deployment environment.')
  }

  const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 20000)

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      if (response.status === 401 && !endpoint.startsWith('/auth/login')) {
        localStorage.removeItem(STORAGE_KEYS.TOKEN)
        localStorage.removeItem(STORAGE_KEYS.USER)
        window.dispatchEvent(new CustomEvent('auth:unauthorized'))
      }
      const error = new Error(data.message || `HTTP ${response.status}: Request failed`)
      error.status = response.status
      error.data = data
      throw error
    }

    return data
  } catch (err) {
    clearTimeout(timeoutId)
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('Request timed out. Please ensure the backend server is running.')
      timeoutErr.status = 504
      throw timeoutErr
    }
    throw err
  }
}

// ─── Authentication API ───────────────────────────────────────────────────────

export const authApi = {
  login: async (identifier, password, endpointRole) => {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, endpointRole }),
    })
  },

  getMe: async () => {
    return request('/auth/me', { method: 'GET' })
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
    return request(`/items${qs}`, { method: 'GET' })
  },

  getById: async (id) => {
    return request(`/items/${id}`, { method: 'GET' })
  },

  create: async (itemData) => {
    const isFormData = itemData instanceof FormData
    return request('/items', {
      method: 'POST',
      body: isFormData ? itemData : JSON.stringify(itemData),
    })
  },

  updateStatus: async (id, status) => {
    return request(`/items/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    })
  },

  delete: async (id) => {
    return request(`/items/${id}`, { method: 'DELETE' })
  },

  getItems: (params) => itemsApi.getAll(params),
  getItemById: (id) => itemsApi.getById(id),
  createItem: (itemData) => itemsApi.create(itemData),
  toggleItemStatus: (id, status) => itemsApi.updateStatus(id, status),
  deleteItem: (id) => itemsApi.delete(id),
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
    const options = typeof params === 'string' ? { role: params } : params
    const query = new URLSearchParams()
    if (options.role) query.append('role', options.role)
    if (options.department) query.append('department', options.department)
    const qs = query.toString() ? `?${query.toString()}` : ''

    return request(`/admin/users${qs}`, { method: 'GET' })
  },

  deleteUser: async (userId) => {
    return request(`/admin/users/${userId}`, { method: 'DELETE' })
  },

  getDepartments: async () => {
    return request('/admin/departments', { method: 'GET' })
  },
}

export default {
  auth: authApi,
  items: itemsApi,
  admin: adminApi,
}
