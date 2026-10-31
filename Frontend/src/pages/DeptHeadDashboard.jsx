import React, { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Upload,
  LayoutDashboard,
  ClipboardList,
  LogOut,
  Building2,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Package,
  ImageIcon,
  MapPin,
  Calendar,
  FileText,
  ExternalLink,
  ChevronDown,
  Trash2,
  AlertCircle,
  X,
  Eye,
  Menu,
} from 'lucide-react'
import { items as seedItems, users, departments } from '../data/dummyData'

// ─── Category list (kept local to avoid coupling with mockItems) ─────────────
const CATEGORIES = [
  'Electronics',
  'Cards & IDs',
  'Bags & Luggage',
  'Keys & Accessories',
  'Books & Notes',
  'Personal Items',
  'Tools & Equipment',
  'Clothing & Accessories',
  'Other',
]

// ─── Status badge helper ─────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  if (status === 'claimed')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        Claimed
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Active
    </span>
  )
}

// ─── Sidebar nav link ────────────────────────────────────────────────────────
const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all
      ${active
        ? 'bg-brand-mint/15 text-brand-aubergine font-semibold shadow-sm ring-1 ring-brand-mint/30'
        : 'text-slate-600 hover:bg-brand-ice hover:text-brand-dark'}`}
  >
    <Icon className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-brand-mint' : 'text-slate-400'}`} size={18} />
    {label}
  </button>
)

// ─── IMAGE URL PREVIEW ───────────────────────────────────────────────────────
const ImagePreview = ({ url }) => {
  const [error, setError] = useState(false)
  if (!url) return null
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      {!error ? (
        <img
          src={url}
          alt="Preview"
          onError={() => setError(true)}
          className="h-32 w-full object-cover"
        />
      ) : (
        <div className="flex h-24 items-center justify-center gap-2 text-xs text-slate-400">
          <AlertCircle className="h-4 w-4" />
          Unable to load image from URL
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const DeptHeadDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // ── Resolve the logged-in head's profile from dummyData.users ────────────
  // Falls back gracefully if using AuthContext demo login (non-dummyData user)
  const headProfile = useMemo(
    () =>
      users.find((u) => u.email === user?.email) ||
      users.find((u) => u.role === 'dept_head') || // first dept_head as fallback
      null,
    [user]
  )

  const headDepartment = headProfile?.department || user?.department || 'My Department'

  // ── All items owned by this head ─────────────────────────────────────────
  const [localItems, setLocalItems] = useState(() =>
    headProfile
      ? seedItems.filter((i) => i.postedBy === headProfile.id)
      : []
  )

  // ── Active sidebar section ───────────────────────────────────────────────
  const [activeSection, setActiveSection] = useState('upload') // 'upload' | 'items'
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // ── Upload form state ────────────────────────────────────────────────────
  const blankForm = {
    imageUrl: '',
    title: '',
    description: '',
    locationFound: '',
    dateFound: new Date().toISOString().split('T')[0],
    category: 'Electronics',
    type: 'found',
  }
  const [form, setForm] = useState(blankForm)
  const [toast, setToast] = useState(null) // { type: 'success'|'error', message }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4500)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newItem = {
      id: `ITEM-${Date.now().toString().slice(-5)}`,
      ...form,
      status: 'active',
      postedBy: headProfile?.id || 'USR-002',
    }
    setLocalItems((prev) => [newItem, ...prev])
    setForm(blankForm)
    showToast('success', `"${newItem.title}" published to the Student Feed!`)
    setActiveSection('items')
  }

  // ── Status toggle (active ↔ claimed) ────────────────────────────────────
  const handleStatusToggle = (id) => {
    setLocalItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'active' ? 'claimed' : 'active' }
          : item
      )
    )
  }

  // ── Delete ───────────────────────────────────────────────────────────────
  const handleDelete = (id) => {
    setLocalItems((prev) => prev.filter((item) => item.id !== id))
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // ── Stats ────────────────────────────────────────────────────────────────
  const activeCount  = localItems.filter((i) => i.status === 'active').length
  const claimedCount = localItems.filter((i) => i.status === 'claimed').length

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-brand-ice">

      {/* ══════════════════════════════════════════════════════════════════
          SIDEBAR
      ══════════════════════════════════════════════════════════════════ */}
      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/30 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 top-16 z-30 flex w-64 flex-col border-r border-brand-silver bg-white shadow-sm transition-transform duration-300 ease-in-out
          lg:static lg:translate-x-0 lg:shadow-none lg:transition-none
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* ── Profile block ─────────────────────────────────────────── */}
        <div className="border-b border-brand-silver p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-aubergine text-sm font-bold text-white shadow-sm">
              {headProfile?.avatarInitials ||
                (user?.name ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : 'DH')}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {headProfile?.name || user?.name || 'Dept Head'}
              </p>
              <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                <Building2 className="h-3 w-3 shrink-0 text-brand-mint" />
                {headDepartment}
              </p>
            </div>
          </div>

          {/* Role badge */}
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-aubergine/10 px-2.5 py-1 text-[11px] font-semibold text-brand-aubergine">
            <ShieldCheck className="h-3 w-3" />
            Dept Head · Tier 2
          </div>
        </div>

        {/* ── Navigation ─────────────────────────────────────────────── */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Management
          </p>
          <NavItem
            icon={Upload}
            label="Upload New Item"
            active={activeSection === 'upload'}
            onClick={() => { setActiveSection('upload'); setSidebarOpen(false) }}
          />
          <NavItem
            icon={ClipboardList}
            label={`My Items (${localItems.length})`}
            active={activeSection === 'items'}
            onClick={() => { setActiveSection('items'); setSidebarOpen(false) }}
          />

          <div className="my-3 border-t border-brand-silver" />
          <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Quick Links
          </p>
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-brand-ice hover:text-brand-dark transition-colors"
          >
            <Eye size={18} className="shrink-0 text-slate-400" />
            View Student Feed
            <ExternalLink size={12} className="ml-auto text-slate-300" />
          </Link>
        </nav>

        {/* ── Logout ─────────────────────────────────────────────────── */}
        <div className="border-t border-brand-silver p-3">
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

        {/* ── Top bar (mobile hamburger + page title) ─────────────────── */}
        <div className="flex items-center gap-3 border-b border-brand-silver bg-white px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Open sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-slate-800">
            {activeSection === 'upload' ? 'Upload New Item' : 'My Posted Items'}
          </span>
        </div>

        {/* ── Toast notification ──────────────────────────────────────── */}
        {toast && (
          <div
            className={`mx-4 mt-4 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm
              ${toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'}`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            )}
            <span className="flex-1 font-medium">{toast.message}</span>
            <button onClick={() => setToast(null)} aria-label="Dismiss">
              <X className="h-4 w-4 opacity-60 hover:opacity-100 transition-opacity" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">

          {/* ── Page header (desktop) ──────────────────────────────────── */}
          <div className="mb-6 hidden lg:flex lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Department Head Portal</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {activeSection === 'upload' ? 'Upload New Item' : 'My Posted Items'}
              </h1>
            </div>

            {/* Stats chips */}
            <div className="flex items-center gap-3 text-xs font-semibold">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs">
                <Package className="h-4 w-4 text-slate-400" />
                <span className="text-slate-500">Total:</span>
                <span className="text-slate-900">{localItems.length}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-2.5 shadow-xs">
                <Clock className="h-4 w-4 text-emerald-500" />
                <span className="text-emerald-700">Active: {activeCount}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 shadow-xs">
                <CheckCircle2 className="h-4 w-4 text-slate-400" />
                <span className="text-slate-600">Claimed: {claimedCount}</span>
              </div>
            </div>
          </div>

          {/* ╔══════════════════════════════════════════════════════════╗
              SECTION A: UPLOAD FORM
          ╚══════════════════════════════════════════════════════════╝ */}
          {activeSection === 'upload' && (
            <div className="max-w-2xl">
              <div className="rounded-2xl border border-brand-silver bg-white shadow-sm overflow-hidden">

                {/* Card header */}
                <div className="flex items-center gap-3 border-b border-brand-silver bg-brand-ice/50 px-6 py-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-aubergine text-white shadow-sm">
                    <Upload className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Post a Found Item</h2>
                    <p className="text-xs text-slate-500">
                      Fill in the details below. This item will appear on the public Student Feed.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">

                  {/* ── Image URL ────────────────────────────── */}
                  <div>
                    <label htmlFor="imageUrl" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
                        Image URL
                        <span className="font-normal text-slate-400">(optional — Unsplash or direct link)</span>
                      </span>
                    </label>
                    <input
                      id="imageUrl"
                      name="imageUrl"
                      type="url"
                      value={form.imageUrl}
                      onChange={handleChange}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-brand-silver bg-brand-ice/60 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-slate-400 focus:border-brand-mint focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-mint/20 transition-all"
                    />
                    <ImagePreview url={form.imageUrl} />
                  </div>

                  {/* ── Item Name ────────────────────────────── */}
                  <div>
                    <label htmlFor="title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Item Name &amp; Brand
                      <span className="ml-1 text-rose-500">*</span>
                    </label>
                    <input
                      id="title"
                      name="title"
                      type="text"
                      value={form.title}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Sony WH-1000XM4 Headphones (Black)"
                      className="w-full rounded-xl border border-brand-silver bg-brand-ice/60 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-slate-400 focus:border-brand-mint focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-mint/20 transition-all"
                    />
                  </div>

                  {/* ── Description ──────────────────────────── */}
                  <div>
                    <label htmlFor="description" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        Description &amp; Identifying Marks
                        <span className="text-rose-500">*</span>
                      </span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      rows={4}
                      value={form.description}
                      onChange={handleChange}
                      required
                      placeholder="Describe the item in detail — color, brand markings, serial number, stickers, case type, etc. The more specific, the easier for the owner to identify."
                      className="w-full resize-none rounded-xl border border-brand-silver bg-brand-ice/60 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-slate-400 focus:border-brand-mint focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-mint/20 transition-all"
                    />
                  </div>

                  {/* ── Location Found ────────────────────────── */}
                  <div>
                    <label htmlFor="locationFound" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        Location Found
                        <span className="text-rose-500">*</span>
                      </span>
                    </label>
                    <input
                      id="locationFound"
                      name="locationFound"
                      type="text"
                      value={form.locationFound}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Library — 2nd Floor, Table 14 near window"
                      className="w-full rounded-xl border border-brand-silver bg-brand-ice/60 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-slate-400 focus:border-brand-mint focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-mint/20 transition-all"
                    />
                  </div>

                  {/* ── Department (read-only) + Date row ─────── */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          Department
                          <span className="rounded bg-slate-100 px-1 py-0.5 text-[10px] font-medium text-slate-500">
                            Auto-filled
                          </span>
                        </span>
                      </label>
                      <input
                        type="text"
                        value={headDepartment}
                        readOnly
                        tabIndex={-1}
                        className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-700 select-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="dateFound" className="mb-1.5 block text-xs font-semibold text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          Date Found
                          <span className="text-rose-500">*</span>
                        </span>
                      </label>
                      <input
                        id="dateFound"
                        name="dateFound"
                        type="date"
                        value={form.dateFound}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-brand-silver bg-brand-ice/60 px-3.5 py-2.5 text-sm text-brand-dark focus:border-brand-mint focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-mint/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* ── Category ─────────────────────────────── */}
                  <div>
                    <label htmlFor="category" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Category
                    </label>
                    <div className="relative">
                      <select
                        id="category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        className="w-full appearance-none rounded-xl border border-brand-silver bg-brand-ice/60 px-3.5 py-2.5 pr-10 text-sm text-brand-dark focus:border-brand-mint focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-mint/20 transition-all"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>

                  {/* ── Divider + Actions ────────────────────── */}
                  <div className="border-t border-brand-silver pt-4 flex items-center gap-3">
                    <button
                      type="submit"
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-aubergine px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark active:scale-[0.98] transition-all"
                    >
                      <Upload className="h-4 w-4" />
                      Publish to Student Feed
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
              SECTION B: ITEMS TABLE
          ╚══════════════════════════════════════════════════════════╝ */}
          {activeSection === 'items' && (
            <div>
              {/* Section header */}
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Items Posted by You
                  </h2>
                  <p className="text-xs text-slate-500">
                    Showing items from the <strong>{headDepartment}</strong> department
                  </p>
                </div>
                <button
                  onClick={() => setActiveSection('upload')}
                  className="hidden sm:flex items-center gap-1.5 rounded-xl bg-brand-aubergine px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark transition-colors shadow-sm"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Post New Item
                </button>
              </div>

              {localItems.length === 0 ? (
                /* Empty state */
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                    <Package className="h-6 w-6 text-slate-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-800">No items posted yet</h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 leading-relaxed">
                    Items you upload will appear here. Use the Upload form to add your first entry.
                  </p>
                  <button
                    onClick={() => setActiveSection('upload')}
                    className="mt-4 rounded-xl bg-brand-aubergine px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark transition-colors"
                  >
                    Upload First Item
                  </button>
                </div>
              ) : (
                /* Data table */
                <div className="overflow-hidden rounded-2xl border border-brand-silver bg-white shadow-sm">
                  {/* Table header row */}
                  <div className="hidden grid-cols-[2fr_1.2fr_1fr_1fr_auto] gap-4 border-b border-brand-silver bg-brand-ice/80 px-5 py-3 text-[11px] font-bold uppercase tracking-widest text-slate-400 sm:grid">
                    <span>Item</span>
                    <span>Location</span>
                    <span>Date</span>
                    <span>Status</span>
                    <span>Actions</span>
                  </div>

                  {/* Table rows */}
                  <ul className="divide-y divide-brand-silver">
                    {localItems.map((item) => (
                      <li
                        key={item.id}
                        className="grid grid-cols-1 gap-3 px-5 py-4 transition-colors hover:bg-slate-50/60 sm:grid-cols-[2fr_1.2fr_1fr_1fr_auto] sm:items-center sm:gap-4"
                      >
                        {/* Item title + id + category */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-mono text-[10px] font-medium tracking-widest text-slate-400">
                              {item.id}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                              {item.category}
                            </span>
                          </div>
                          <p className="truncate text-sm font-semibold text-slate-900" title={item.title}>
                            {item.title}
                          </p>
                          {/* Show on mobile only */}
                          <p className="mt-1 truncate text-xs text-slate-500 sm:hidden">
                            {item.locationFound}
                          </p>
                        </div>

                        {/* Location */}
                        <p className="hidden truncate text-xs text-slate-600 sm:block" title={item.locationFound}>
                          {item.locationFound}
                        </p>

                        {/* Date */}
                        <p className="hidden text-xs text-slate-600 sm:block">
                          {new Date(item.dateFound).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>

                        {/* Status */}
                        <div className="flex items-center sm:block">
                          <StatusBadge status={item.status} />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleStatusToggle(item.id)}
                            title={item.status === 'active' ? 'Mark as Claimed' : 'Reopen as Active'}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all
                              ${item.status === 'active'
                                ? 'bg-brand-aubergine text-white hover:bg-brand-dark'
                                : 'border border-brand-silver bg-white text-slate-600 hover:bg-brand-ice'}`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span className="hidden sm:inline">
                              {item.status === 'active' ? 'Mark Claimed' : 'Reopen'}
                            </span>
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            title="Delete record"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Table footer */}
                  <div className="flex items-center justify-between border-t border-brand-silver bg-brand-ice/50 px-5 py-3 text-xs text-slate-500">
                    <span>
                      {localItems.length} item{localItems.length !== 1 ? 's' : ''} total
                      · {activeCount} active · {claimedCount} claimed
                    </span>
                    <span className="font-mono text-slate-400">{headDepartment} Dept</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DeptHeadDashboard
