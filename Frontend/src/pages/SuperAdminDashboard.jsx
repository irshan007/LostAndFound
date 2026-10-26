import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  UserPlus,
  ShieldCheck,
  Building2,
  Users,
  CheckCircle2,
  Trash2,
  Lock,
  Mail,
  BadgeCheck,
  ExternalLink,
} from 'lucide-react'

// Initial mock Department Heads
const initialDeptHeads = [
  {
    id: 'DH-101',
    name: 'Sarah Jenkins',
    department: 'Main Library & Sciences Desk',
    email: 'head@campus.edu',
    staffId: 'LIB-4091',
    role: 'head',
    status: 'Active',
    itemsManaged: 18,
    dateAdded: '2026-09-12',
  },
  {
    id: 'DH-102',
    name: 'Prof. Marcus Vance',
    department: 'Student Union Center',
    email: 'm.vance@campus.edu',
    staffId: 'STU-2180',
    role: 'head',
    status: 'Active',
    itemsManaged: 12,
    dateAdded: '2026-10-01',
  },
  {
    id: 'DH-103',
    name: 'Dr. Elena Rostova',
    department: 'Athletics & Recreation Complex',
    email: 'e.rostova@campus.edu',
    staffId: 'ATH-8831',
    role: 'head',
    status: 'Active',
    itemsManaged: 9,
    dateAdded: '2026-10-15',
  },
]

export const SuperAdminDashboard = () => {
  const { user } = useAuth()
  const [deptHeads, setDeptHeads] = useState(initialDeptHeads)
  const [successMessage, setSuccessMessage] = useState('')

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    department: 'Science & Engineering Complex',
    email: '',
    staffId: '',
    accessLevel: 'head',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddDeptHead = (e) => {
    e.preventDefault()

    const newHead = {
      id: `DH-${Date.now().toString().slice(-3)}`,
      name: formData.name,
      department: formData.department,
      email: formData.email,
      staffId: formData.staffId || `STF-${Math.floor(1000 + Math.random() * 9000)}`,
      role: formData.accessLevel,
      status: 'Active',
      itemsManaged: 0,
      dateAdded: new Date().toISOString().split('T')[0],
    }

    setDeptHeads((prev) => [newHead, ...prev])
    setSuccessMessage(`Department Head "${newHead.name}" successfully provisioned for ${newHead.department}!`)
    setTimeout(() => setSuccessMessage(''), 5000)

    // Reset Form
    setFormData({
      name: '',
      department: 'Science & Engineering Complex',
      email: '',
      staffId: '',
      accessLevel: 'head',
    })
  }

  const handleToggleStatus = (id) => {
    setDeptHeads((prev) =>
      prev.map((dh) =>
        dh.id === id
          ? { ...dh, status: dh.status === 'Active' ? 'Suspended' : 'Active' }
          : dh
      )
    )
  }

  const handleDeleteDeptHead = (id) => {
    setDeptHeads((prev) => prev.filter((dh) => dh.id !== id))
  }

  return (
    <div className="min-h-screen bg-slate-50/70 pb-16">
      {/* Top Banner */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-purple-50 border border-purple-200/60 px-2.5 py-1 text-xs font-semibold text-purple-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Tier 3: Super Admin Portal</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200/60 px-2.5 py-1 text-xs font-semibold text-amber-700">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Full Administrative Privileges</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Super Admin Dashboard
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Logged in as <strong className="text-slate-800">{user?.name || 'Dr. Arthur Vance'}</strong> (Campus Central Administration)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/head/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
              >
                <Building2 className="h-3.5 w-3.5 text-indigo-500" />
                <span>Visit Dept Head Desk</span>
              </Link>
              <Link
                to="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
              >
                <span>Student Feed</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100 pt-5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Active Dept Heads</span>
                <Users className="h-4 w-4 text-purple-600" />
              </div>
              <p className="mt-1 text-2xl font-bold text-slate-900">{deptHeads.length}</p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Covered Departments</span>
                <Building2 className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {new Set(deptHeads.map((d) => d.department)).size}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Access Architecture</span>
                <BadgeCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">3-Tier RBAC Active</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Success Alert */}
        {successMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800 shadow-2xs">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <div className="flex-1">{successMessage}</div>
            <button
              onClick={() => setSuccessMessage('')}
              className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Form to add new Dept Heads */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 mb-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Provision New Dept Head
                </h2>
                <p className="text-xs text-slate-500">
                  Grant department head access for item upload and verification.
                </p>
              </div>
            </div>

            <form onSubmit={handleAddDeptHead} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Department Head Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Dr. Rebecca Shaw"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Campus Department / Desk
                </label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  <option value="Main Library & Learning Commons">
                    Main Library & Learning Commons
                  </option>
                  <option value="Science & Engineering Complex">
                    Science & Engineering Complex
                  </option>
                  <option value="Student Union & Cafeteria Desk">
                    Student Union & Cafeteria Desk
                  </option>
                  <option value="Athletics & Gymnasium Hub">
                    Athletics & Gymnasium Hub
                  </option>
                  <option value="Campus Health & Medical Center">
                    Campus Health & Medical Center
                  </option>
                  <option value="Arts & Humanities Hall">
                    Arts & Humanities Hall
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Institutional Email (Login ID)
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="e.g. r.shaw@campus.edu"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Staff ID Code
                  </label>
                  <input
                    type="text"
                    name="staffId"
                    value={formData.staffId}
                    onChange={handleChange}
                    placeholder="e.g. ENG-5021"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Role Tier
                  </label>
                  <select
                    name="accessLevel"
                    value={formData.accessLevel}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="head">Dept Head (Tier 2)</option>
                    <option value="admin">Super Admin (Tier 3)</option>
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-purple-800 transition-colors cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>Authorize & Add Department Head</span>
              </button>
            </form>
          </div>

          {/* Right Column: Directory of Active Dept Heads */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Registered Department Heads ({deptHeads.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Staff members authorized to intake, upload, and release lost items.
                </p>
              </div>
            </div>

            {/* List */}
            <div className="space-y-3">
              {deptHeads.map((head) => (
                <div
                  key={head.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-slate-300"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700 font-bold text-sm">
                      {head.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          {head.name}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                          {head.staffId}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                            head.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {head.status}
                        </span>
                      </div>

                      <p className="text-xs font-medium text-slate-700 flex items-center gap-1">
                        <Building2 className="h-3 w-3 text-slate-400" />
                        <span>{head.department}</span>
                      </p>

                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Mail className="h-3 w-3 text-slate-400" />
                        <span>{head.email}</span>
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => handleToggleStatus(head.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        head.status === 'Active'
                          ? 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                      title="Toggle active status"
                    >
                      {head.status === 'Active' ? 'Suspend' : 'Activate'}
                    </button>

                    <button
                      onClick={() => handleDeleteDeptHead(head.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Revoke access"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SuperAdminDashboard
