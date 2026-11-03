import React, { useState, useEffect } from 'react'
import {
  ShieldCheck,
  UserPlus,
  Users,
  ChevronDown,
  CheckCircle2,
  KeyRound,
  Trash2,
  AlertCircle,
} from 'lucide-react'
import { adminApi } from '../services/api'
import { departments } from '../data/dummyData'

const departmentOptions = [
  'CSE',
  'Mechanical',
  'Library',
  ...departments.filter((d) => !['CSE', 'Mechanical', 'Library'].includes(d)),
]

export const SuperAdminDashboard = () => {
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    department: 'CSE',
  })
  const [notice, setNotice] = useState('')
  const [errorNotice, setErrorNotice] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch live department heads from MySQL on component mount
  const fetchAdmins = async () => {
    try {
      setLoading(true)
      setErrorNotice('')
      const res = await adminApi.getUsers('dept_head')
      setAdmins(res.data || [])
    } catch (err) {
      setErrorNotice(err.message || 'Failed to load department heads from database.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdmins()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Handle creating a new department head via MySQL API
  const handleSubmit = async (e) => {
    e.preventDefault()
    setNotice('')
    setErrorNotice('')

    if (!formData.name || !formData.username || !formData.password || !formData.department) {
      return
    }

    try {
      await adminApi.createUser({
        name: formData.name.trim(),
        username: formData.username.trim(),
        password: formData.password,
        department: formData.department,
        role: 'dept_head',
      })

      setNotice(`Admin account for ${formData.name.trim()} (${formData.department}) created successfully in MySQL!`)
      setFormData({
        name: '',
        username: '',
        password: '',
        department: 'CSE',
      })
      fetchAdmins() // Refresh list from database
      setTimeout(() => setNotice(''), 5000)
    } catch (err) {
      setErrorNotice(err.message || 'Failed to create department head.')
      setTimeout(() => setErrorNotice(''), 5000)
    }
  }

  // Handle deleting a department head from MySQL API
  const handleDeleteAdmin = async (adminId, adminName) => {
    setNotice('')
    setErrorNotice('')

    const confirmDelete = window.confirm(
      `Are you sure you want to remove administrator "${adminName}" from the database? This action will revoke their access immediately.`
    )
    if (!confirmDelete) return

    setIsDeleting(true)
    try {
      await adminApi.deleteUser(adminId)
      setNotice(`Administrator "${adminName}" has been successfully removed.`)
      setAdmins((prev) => prev.filter((admin) => admin.id !== adminId))
      setTimeout(() => setNotice(''), 5000)
    } catch (err) {
      setErrorNotice(err.message || 'Failed to delete administrator.')
      setTimeout(() => setErrorNotice(''), 5000)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <main className="min-h-[calc(100vh-4.5rem)] bg-dark-bg text-text-main px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-10">

        {/* ── Page Header ────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-green/30 bg-primary-green/10 px-3 py-1 text-xs font-semibold text-soft-mint mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Super Admin Console</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Department Head Management
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Provision administrative access or remove credentials for campus department heads.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-xl border border-glass-border bg-glass-surface px-4 py-2 text-xs font-medium text-text-muted">
              Total Active Heads: <strong className="text-white ml-1">{admins.length}</strong>
            </div>
          </div>
        </div>

        {/* ── Feedback Notices ────────────────────────────────────────── */}
        {notice && (
          <div className="flex items-center gap-2 rounded-xl border border-primary-green/30 bg-primary-green/10 px-4 py-3 text-sm text-soft-mint shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-green" />
            <span>{notice}</span>
          </div>
        )}

        {errorNotice && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 shadow-sm">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorNotice}</span>
          </div>
        )}

        {/* ── Main Section: Add New Department Head ──────────────────── */}
        <section className="glass-card overflow-hidden p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-glass-border pb-6 mb-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border text-primary-green shadow-sm">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Add New Department Head</h2>
              <p className="text-xs text-text-muted">
                Create new department head credentials stored directly in MySQL.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

              {/* Full Name */}
              <div>
                <label htmlFor="name" className="mb-2 block text-xs font-semibold text-text-main uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Dr. Rajesh Kumar"
                  className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                />
              </div>

              {/* Username */}
              <div>
                <label htmlFor="username" className="mb-2 block text-xs font-semibold text-text-main uppercase tracking-wider">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="e.g. cse_head"
                  className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="mb-2 block text-xs font-semibold text-text-main uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 pl-10 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                  />
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                </div>
              </div>

              {/* Department Dropdown */}
              <div>
                <label htmlFor="department" className="mb-2 block text-xs font-semibold text-text-main uppercase tracking-wider">
                  Department
                </label>
                <div className="relative">
                  <select
                    id="department"
                    name="department"
                    required
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-xl border border-glass-border bg-black/40 px-4 py-3 pr-10 text-sm text-text-main outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint [&>option]:bg-dark-bg [&>option]:text-text-main"
                  >
                    {departmentOptions.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                </div>
              </div>

            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full rounded-full bg-primary-green py-3.5 text-sm font-bold text-black transition-colors hover:bg-soft-mint focus:outline-none focus:ring-2 focus:ring-soft-mint/40 cursor-pointer shadow-sm"
              >
                Create Admin Account
              </button>
            </div>
          </form>
        </section>

        {/* ── Current Department Heads Table ───────────────────────────── */}
        <section className="glass-card overflow-hidden p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-glass-border pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-primary-green" />
              <h2 className="text-base font-bold text-white">Current Department Heads</h2>
            </div>
            <span className="text-xs text-text-muted">{admins.length} active heads</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-glass-border">
                  <th scope="col" className="pb-3 px-4 text-xs font-semibold uppercase tracking-wider text-soft-mint">
                    Admin Name
                  </th>
                  <th scope="col" className="pb-3 px-4 text-xs font-semibold uppercase tracking-wider text-soft-mint">
                    Username
                  </th>
                  <th scope="col" className="pb-3 px-4 text-xs font-semibold uppercase tracking-wider text-soft-mint">
                    Department
                  </th>
                  <th scope="col" className="pb-3 px-4 text-xs font-semibold uppercase tracking-wider text-soft-mint text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-text-muted animate-pulse">
                      Loading department records from database...
                    </td>
                  </tr>
                ) : admins.length > 0 ? (
                  admins.map((admin) => (
                    <tr
                      key={admin.id || admin.username}
                      className="border-b border-glass-border last:border-b-0 hover:bg-glass-surface/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium text-white">
                        {admin.name}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-text-muted">
                        {admin.username}
                      </td>
                      <td className="py-3.5 px-4 text-text-muted">
                        {admin.department || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDeleteAdmin(admin.id, admin.name || admin.username)}
                          title={`Delete administrator ${admin.name}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition-all hover:border-rose-400 hover:bg-rose-500/20 active:scale-[0.97] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-text-muted">
                      No department heads found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </main>
  )
}

export default SuperAdminDashboard