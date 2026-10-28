import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  UserPlus,
  Users,
  ShieldCheck,
  Building2,
  Mail,
  KeyRound,
  LogOut,
  Eye,
  EyeOff,
  ExternalLink,
  Trash2,
  Pencil,
  X,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Menu,
  BadgeCheck,
  Package,
  UserX,
  UserCheck,
  Save,
} from 'lucide-react'
import { users as seedUsers, departments } from '../data/dummyData'

// ─── Seed only the dept_head accounts ───────────────────────────────────────
const initialHeads = seedUsers
  .filter((u) => u.role === 'dept_head')
  .map((u) => ({ ...u, status: 'active' })) // add runtime status field

// ─── Sidebar NavItem (mirrors DeptHeadDashboard) ───────────────────────────
const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all
      ${active
        ? 'bg-purple-50 text-purple-700 font-semibold shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
  >
    <Icon
      size={18}
      className={`shrink-0 ${active ? 'text-purple-600' : 'text-slate-400'}`}
    />
    {label}
  </button>
)

// ─── Status badge ───────────────────────────────────────────────────────────
const StatusBadge = ({ status }) =>
  status === 'active' ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20">
      <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
      Revoked
    </span>
  )

// ─── Avatar initials helper ─────────────────────────────────────────────────
const initials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

// ─── Password visibility toggle input ──────────────────────────────────────
const PasswordInput = ({ id, name, value, onChange, placeholder }) => {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        id={id}
        name={name}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        required
        placeholder={placeholder || '••••••••'}
        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 transition-all"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// EDIT MODAL
// ═══════════════════════════════════════════════════════════════════════════════
const EditModal = ({ head, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: head.name,
    email: head.email,
    department: head.department,
    password: head.password || '',
  })
  const overlayRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ ...head, ...form })
    onClose()
  }

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose() }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4"
      aria-modal="true"
      role="dialog"
      aria-label={`Edit ${head.name}`}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-sm font-bold text-white">
              {initials(head.name)}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Edit Department Head</p>
              <p className="font-mono text-[11px] text-slate-400">{head.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Name */}
          <div>
            <label htmlFor="edit-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="edit-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 transition-all"
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="edit-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="edit-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 transition-all"
              />
            </div>
          </div>

          {/* Department */}
          <div>
            <label htmlFor="edit-dept" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Department <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                id="edit-dept"
                name="department"
                value={form.department}
                onChange={handleChange}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 pr-9 text-sm text-slate-900 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 transition-all"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="edit-password" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Reset Password
              <span className="ml-1.5 font-normal text-slate-400">(leave unchanged to keep current)</span>
            </label>
            <PasswordInput
              id="edit-password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter new password"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 active:scale-[0.98] transition-all shadow-xs"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const SuperAdminDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // ── State ─────────────────────────────────────────────────────────────────
  const [activeSection, setActiveSection] = useState('create') // 'create' | 'directory'
  const [sidebarOpen, setSidebarOpen]     = useState(false)
  const [heads, setHeads]                 = useState(initialHeads)
  const [editTarget, setEditTarget]       = useState(null) // head object being edited
  const [toast, setToast]                 = useState(null) // { type, message }
  const [revokeConfirm, setRevokeConfirm] = useState(null) // head id pending revoke

  // ── Create form state ─────────────────────────────────────────────────────
  const blankForm = {
    name: '',
    email: '',
    password: '',
    department: departments[0],
  }
  const [form, setForm] = useState(blankForm)

  const handleFormChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4500)
  }

  // ── Create dept head ──────────────────────────────────────────────────────
  const handleCreate = (e) => {
    e.preventDefault()
    // Prevent duplicate email
    if (heads.some((h) => h.email.toLowerCase() === form.email.toLowerCase())) {
      showToast('error', `A dept head with email "${form.email}" already exists.`)
      return
    }
    const newHead = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      name: form.name,
      email: form.email,
      password: form.password,
      department: form.department,
      role: 'dept_head',
      staffId: `STF-${Math.floor(1000 + Math.random() * 9000)}`,
      phone: 'N/A',
      avatarInitials: initials(form.name),
      joinedDate: new Date().toISOString().split('T')[0],
      isActive: true,
      status: 'active',
    }
    setHeads((prev) => [newHead, ...prev])
    setForm(blankForm)
    showToast('success', `Dept Head "${newHead.name}" provisioned for ${newHead.department}.`)
    setActiveSection('directory')
  }

  // ── Save edits ────────────────────────────────────────────────────────────
  const handleSaveEdit = (updated) => {
    setHeads((prev) => prev.map((h) => (h.id === updated.id ? updated : h)))
    showToast('success', `"${updated.name}" details updated successfully.`)
  }

  // ── Revoke / restore access ───────────────────────────────────────────────
  const handleRevokeToggle = (id) => {
    setHeads((prev) =>
      prev.map((h) =>
        h.id === id
          ? { ...h, status: h.status === 'active' ? 'revoked' : 'active' }
          : h
      )
    )
    const head = heads.find((h) => h.id === id)
    const action = head?.status === 'active' ? 'revoked' : 'restored'
    showToast('success', `Access ${action} for "${head?.name}".`)
    setRevokeConfirm(null)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // ── Stats ─────────────────────────────────────────────────────────────────
  const activeCount  = heads.filter((h) => h.status === 'active').length
  const revokedCount = heads.filter((h) => h.status === 'revoked').length
  const deptCount    = new Set(heads.filter((h) => h.status === 'active').map((h) => h.department)).size

  const adminProfile = user
  const adminInitials = adminProfile?.name
    ? adminProfile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'SA'

  return (
    <>
      {/* ── Edit Modal ──────────────────────────────────────────────────── */}
      {editTarget && (
        <EditModal
          head={editTarget}
          onSave={handleSaveEdit}
          onClose={() => setEditTarget(null)}
        />
      )}

      <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50">

        {/* ══════════════════════════════════════════════════════════════════
            SIDEBAR
        ══════════════════════════════════════════════════════════════════ */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-slate-900/30 backdrop-blur-xs lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 top-16 z-30 flex w-64 flex-col border-r border-slate-200 bg-white shadow-sm transition-transform duration-300 ease-in-out
            lg:static lg:translate-x-0 lg:shadow-none lg:transition-none
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          {/* ── Profile block ─────────────────────────────────────────── */}
          <div className="border-b border-slate-100 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-sm font-bold text-white shadow-sm">
                {adminInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {adminProfile?.name || 'Dr. Arthur Vance'}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {adminProfile?.email || 'admin@campus.edu'}
                </p>
              </div>
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-700">
              <ShieldCheck className="h-3 w-3" />
              Super Admin · Tier 3
            </div>
          </div>

          {/* ── Navigation ─────────────────────────────────────────────── */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Administration
            </p>
            <NavItem
              icon={UserPlus}
              label="Create Dept Head"
              active={activeSection === 'create'}
              onClick={() => { setActiveSection('create'); setSidebarOpen(false) }}
            />
            <NavItem
              icon={Users}
              label={`Directory (${heads.length})`}
              active={activeSection === 'directory'}
              onClick={() => { setActiveSection('directory'); setSidebarOpen(false) }}
            />

            <div className="my-3 border-t border-slate-100" />
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Quick Links
            </p>
            <Link
              to="/head/dashboard"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Building2 size={18} className="shrink-0 text-slate-400" />
              Dept Head Portal
            </Link>
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Eye size={18} className="shrink-0 text-slate-400" />
              Student Feed
              <ExternalLink size={12} className="ml-auto text-slate-300" />
            </Link>
          </nav>

          {/* ── Logout ─────────────────────────────────────────────────── */}
          <div className="border-t border-slate-100 p-3">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
            >
              <LogOut size={18} className="shrink-0" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* ══════════════════════════════════════════════════════════════════
            MAIN CONTENT
        ══════════════════════════════════════════════════════════════════ */}
        <div className="flex flex-1 flex-col overflow-hidden">

          {/* ── Mobile top bar ─────────────────────────────────────────── */}
          <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-slate-800">
              {activeSection === 'create' ? 'Create Dept Head' : 'Head Directory'}
            </span>
          </div>

          {/* ── Toast ──────────────────────────────────────────────────── */}
          {toast && (
            <div
              className={`mx-4 mt-4 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm
                ${toast.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'}`}
            >
              {toast.type === 'success'
                ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                : <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />}
              <span className="flex-1 font-medium">{toast.message}</span>
              <button onClick={() => setToast(null)}>
                <X className="h-4 w-4 opacity-60 hover:opacity-100 transition-opacity" />
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">

            {/* ── Desktop page header + stats ─────────────────────────── */}
            <div className="mb-6 hidden lg:flex lg:items-start lg:justify-between">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Super Admin Portal
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {activeSection === 'create' ? 'Create Department Head' : 'Dept Head Directory'}
                </h1>
              </div>

              {/* Stats row */}
              <div className="flex items-center gap-3 text-xs font-semibold">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs">
                  <Users className="h-4 w-4 text-slate-400" />
                  <span className="text-slate-500">Total:</span>
                  <span className="text-slate-900">{heads.length}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-2.5 shadow-xs">
                  <BadgeCheck className="h-4 w-4 text-emerald-500" />
                  <span className="text-emerald-700">Active: {activeCount}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-purple-100 bg-purple-50 px-3.5 py-2.5 shadow-xs">
                  <Building2 className="h-4 w-4 text-purple-500" />
                  <span className="text-purple-700">Depts: {deptCount}</span>
                </div>
                {revokedCount > 0 && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-2.5 shadow-xs">
                    <UserX className="h-4 w-4 text-rose-500" />
                    <span className="text-rose-700">Revoked: {revokedCount}</span>
                  </div>
                )}
              </div>
            </div>

            {/* ╔══════════════════════════════════════════════════════════╗
                SECTION A: CREATE FORM
            ╚══════════════════════════════════════════════════════════╝ */}
            {activeSection === 'create' && (
              <div className="max-w-2xl">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">

                  {/* Card header */}
                  <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/60 px-6 py-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-700 text-white shadow-xs">
                      <UserPlus className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Provision New Department Head
                      </h2>
                      <p className="text-xs text-slate-500">
                        Create a Tier 2 account with item upload and management permissions.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleCreate} className="space-y-5 p-6">

                    {/* Full Name */}
                    <div>
                      <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleFormChange}
                        required
                        placeholder="e.g. Dr. Rebecca Shaw"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 transition-all"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Institutional Email <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="email"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={handleFormChange}
                          required
                          placeholder="e.g. r.shaw@campus.edu"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 transition-all"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Temporary Password <span className="text-rose-500">*</span>
                      </label>
                      <PasswordInput
                        id="password"
                        name="password"
                        value={form.password}
                        onChange={handleFormChange}
                        placeholder="Set a strong temporary password"
                      />
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        The head should change this on first login.
                      </p>
                    </div>

                    {/* Department */}
                    <div>
                      <label htmlFor="department" className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Assign to Department <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <select
                          id="department"
                          name="department"
                          value={form.department}
                          onChange={handleFormChange}
                          required
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm text-slate-900 focus:border-purple-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-100 transition-all"
                        >
                          {departments.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      </div>
                    </div>

                    {/* Role badge — read only */}
                    <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-3.5 flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 shrink-0 text-purple-500" />
                      <div>
                        <p className="text-xs font-semibold text-purple-800">
                          Role: Department Head (Tier 2)
                        </p>
                        <p className="text-[11px] text-purple-600 mt-0.5">
                          Can upload items, manage dept inventory, mark items as claimed.
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                      <button
                        type="submit"
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-purple-800 active:scale-[0.98] transition-all"
                      >
                        <UserPlus className="h-4 w-4" />
                        Create Department Head
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm(blankForm)}
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ╔══════════════════════════════════════════════════════════╗
                SECTION B: DEPT HEAD DIRECTORY TABLE
            ╚══════════════════════════════════════════════════════════╝ */}
            {activeSection === 'directory' && (
              <div>
                {/* Section sub-header */}
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Department Head Directory</h2>
                    <p className="text-xs text-slate-500">
                      {activeCount} active · {revokedCount} revoked · {heads.length} total
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSection('create')}
                    className="hidden sm:flex items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800 transition-colors shadow-xs"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add New
                  </button>
                </div>

                {heads.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                      <Users className="h-6 w-6 text-slate-400" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800">No department heads yet</h3>
                    <p className="mt-1 max-w-xs text-xs text-slate-500 leading-relaxed">
                      Create the first department head account to get started.
                    </p>
                    <button
                      onClick={() => setActiveSection('create')}
                      className="mt-4 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800 transition-colors"
                    >
                      Create First Head
                    </button>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">

                    {/* Table header */}
                    <div className="hidden grid-cols-[auto_1.8fr_1.4fr_1fr_1fr_auto] items-center gap-4 border-b border-slate-100 bg-slate-50/80 px-5 py-3 text-[11px] font-bold uppercase tracking-widest text-slate-400 sm:grid">
                      <span>{/* avatar */}</span>
                      <span>Name &amp; Email</span>
                      <span>Department</span>
                      <span>Staff ID</span>
                      <span>Status</span>
                      <span>Actions</span>
                    </div>

                    {/* Rows */}
                    <ul className="divide-y divide-slate-100">
                      {heads.map((head) => (
                        <li
                          key={head.id}
                          className={`grid grid-cols-1 gap-3 px-5 py-4 transition-colors sm:grid-cols-[auto_1.8fr_1.4fr_1fr_1fr_auto] sm:items-center sm:gap-4
                            ${head.status === 'revoked' ? 'bg-slate-50/60 opacity-70' : 'hover:bg-slate-50/40'}`}
                        >
                          {/* Avatar */}
                          <div
                            className={`hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-xs
                              ${head.status === 'active' ? 'bg-purple-600' : 'bg-slate-400'}`}
                          >
                            {head.avatarInitials || initials(head.name)}
                          </div>

                          {/* Name + email */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {/* Mobile avatar */}
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white sm:hidden
                                  ${head.status === 'active' ? 'bg-purple-600' : 'bg-slate-400'}`}
                              >
                                {head.avatarInitials || initials(head.name)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {head.name}
                                </p>
                                <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                                  <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                                  {head.email}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Department */}
                          <div className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate text-xs font-medium text-slate-700">
                              {head.department}
                            </span>
                          </div>

                          {/* Staff ID */}
                          <span className="hidden rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 sm:inline-block w-fit">
                            {head.staffId}
                          </span>

                          {/* Status */}
                          <div>
                            <StatusBadge status={head.status} />
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1.5">
                            {/* Edit */}
                            <button
                              onClick={() => setEditTarget(head)}
                              title="Edit details"
                              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 transition-all shadow-xs"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Edit</span>
                            </button>

                            {/* Revoke / Restore */}
                            {head.status === 'active' ? (
                              revokeConfirm === head.id ? (
                                // Inline confirm
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => handleRevokeToggle(head.id)}
                                    className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => setRevokeConfirm(null)}
                                    className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50 transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setRevokeConfirm(head.id)}
                                  title="Revoke access"
                                  className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                                >
                                  <UserX className="h-3.5 w-3.5" />
                                  <span className="hidden sm:inline">Revoke</span>
                                </button>
                              )
                            ) : (
                              <button
                                onClick={() => handleRevokeToggle(head.id)}
                                title="Restore access"
                                className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Restore</span>
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>

                    {/* Table footer */}
                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500">
                      <span>
                        {heads.length} registered · {activeCount} active · {deptCount} department{deptCount !== 1 ? 's' : ''} covered
                      </span>
                      <span className="font-mono text-slate-400">3-Tier RBAC · Tier 2</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default SuperAdminDashboard
