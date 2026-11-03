import React, { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { itemsApi } from '../services/api'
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
import { categories } from '../data/dummyData'

// Helper for pure default date string
const getTodayDateString = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ─── Status badge helper ─────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  if (status === 'claimed')
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-glass-surface px-2.5 py-0.5 text-[11px] font-semibold text-text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
        Claimed
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-green/30 bg-primary-green/10 px-2.5 py-0.5 text-[11px] font-semibold text-soft-mint">
      <span className="h-1.5 w-1.5 rounded-full bg-primary-green animate-pulse" />
      Active
    </span>
  )
}

// ─── Sidebar nav link ────────────────────────────────────────────────────────
const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer
      ${active
        ? 'bg-primary-green text-black font-bold shadow-sm'
        : 'text-text-muted hover:bg-glass-surface hover:text-white'}`}
  >
    <Icon className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-black' : 'text-text-muted'}`} size={18} />
    {label}
  </button>
)

// ─── IMAGE URL PREVIEW ───────────────────────────────────────────────────────
const ImagePreview = ({ url }) => {
  const [error, setError] = useState(false)
  if (!url) return null
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-glass-border bg-black/40">
      {!error ? (
        <img
          src={url}
          alt="Preview"
          onError={() => setError(true)}
          className="h-36 w-full object-cover"
        />
      ) : (
        <div className="flex h-24 items-center justify-center gap-2 text-xs text-text-muted">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          Unable to preview image from URL
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export const DeptHeadDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const headDepartment = user?.department || 'Library'

  // State for live items from MySQL backend
  const [deptItems, setDeptItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState('upload') // 'upload' | 'items'
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Fetch items filtered by this department from backend
  const fetchDeptItems = async () => {
    try {
      setLoading(true)
      const res = await itemsApi.getItems()
      const allItems = res.data || []
      // Filter items belonging to this department
      const filtered = allItems.filter(
        (item) => (item.department || '').toLowerCase() === headDepartment.toLowerCase()
      )
      setDeptItems(filtered)
    } catch (err) {
      showToast('error', 'Failed to load department items from database.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDeptItems()
  }, [headDepartment])

  // Upload form state
  const [form, setForm] = useState(() => ({
    imageUrl: '',
    title: '',
    description: '',
    location: '',
    date: getTodayDateString(),
    category: 'Electronics',
  }))

  const [toast, setToast] = useState(null) // { type: 'success'|'error', message }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  // Handle posting new item to MySQL backend
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.location.trim()) {
      showToast('error', 'Please fill in all required fields.')
      return
    }

    try {
      const newItemData = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        department: headDepartment,
        date: form.date || getTodayDateString(),
        category: form.category || 'Other',
        imageUrl: form.imageUrl.trim() || null,
      }

      await itemsApi.createItem(newItemData)

      setForm({
        imageUrl: '',
        title: '',
        description: '',
        location: '',
        date: getTodayDateString(),
        category: 'Electronics',
      })

      showToast('success', `"${newItemData.title}" has been published to the student catalog!`)
      fetchDeptItems() // Refresh list from MySQL
      setActiveSection('items')
    } catch (err) {
      showToast('error', err.message || 'Failed to publish item to database.')
    }
  }

  // Handle status toggle (active <-> claimed)
  const handleStatusToggle = async (id) => {
    try {
      await itemsApi.toggleItemStatus(id)
      showToast('success', 'Item status updated successfully.')
      fetchDeptItems()
    } catch (err) {
      showToast('error', 'Failed to update item status.')
    }
  }

  // Handle deleting an item record
  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this item record?')
    if (!confirmed) return

    try {
      await itemsApi.deleteItem(id)
      showToast('success', 'Item record removed.')
      setDeptItems((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      showToast('error', 'Failed to delete item record.')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Stats
  const activeCount = deptItems.filter((i) => i.status === 'active').length
  const claimedCount = deptItems.filter((i) => i.status === 'claimed').length

  const displayCategories = categories.filter((c) => c !== 'All')

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] bg-dark-bg text-text-main">

      {/* ══════════════════════════════════════════════════════════════════
          SIDEBAR
      ══════════════════════════════════════════════════════════════════ */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 top-[4.5rem] z-40 flex w-64 flex-col border-r border-glass-border bg-dark-bg/95 backdrop-blur-xl shadow-xl transition-transform duration-300 ease-in-out
          lg:static lg:translate-x-0 lg:shadow-none lg:transition-none
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Profile block */}
        <div className="border-b border-glass-border p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border text-sm font-bold text-soft-mint shadow-sm">
              {user?.name?.substring(0, 2).toUpperCase() || 'DH'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {user?.name || 'Dept Head'}
              </p>
              <p className="flex items-center gap-1 truncate text-xs text-text-muted">
                <Building2 className="h-3 w-3 shrink-0 text-primary-green" />
                {headDepartment}
              </p>
            </div>
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary-green/30 bg-primary-green/10 px-2.5 py-1 text-[11px] font-semibold text-soft-mint">
            <ShieldCheck className="h-3 w-3" />
            Dept Head · MySQL Linked
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-text-muted">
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
            label={`Department Items (${deptItems.length})`}
            active={activeSection === 'items'}
            onClick={() => { setActiveSection('items'); setSidebarOpen(false) }}
          />

          <div className="my-4 border-t border-glass-border" />
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-text-muted">
            Quick Navigation
          </p>
          <Link
            to="/feed"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-text-muted hover:bg-glass-surface hover:text-white transition-colors"
          >
            <Eye size={18} className="shrink-0 text-soft-mint" />
            Student View
            <ExternalLink size={12} className="ml-auto text-text-muted" />
          </Link>
        </nav>

        {/* Logout */}
        <div className="border-t border-glass-border p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-text-muted hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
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

        {/* Mobile top bar */}
        <div className="flex items-center justify-between border-b border-glass-border bg-glass-surface px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-glass-border p-2 text-text-muted hover:text-white"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-white">
            {activeSection === 'upload' ? 'Upload New Item' : 'Department Items'}
          </span>
          <div className="w-8" />
        </div>

        {/* Toast notification */}
        {toast && (
          <div
            className={`mx-4 mt-4 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-md
              ${toast.type === 'success'
                ? 'border-primary-green/40 bg-primary-green/15 text-soft-mint'
                : 'border-rose-400/40 bg-rose-500/15 text-rose-300'}`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-green" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span className="flex-1 font-medium">{toast.message}</span>
            <button onClick={() => setToast(null)} aria-label="Dismiss">
              <X className="h-4 w-4 opacity-60 hover:opacity-100 transition-opacity" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">

          {/* Desktop header */}
          <div className="mb-8 hidden lg:flex lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-soft-mint mb-1.5">
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Department Custodian Portal</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white">
                {activeSection === 'upload' ? 'Post a Found Item' : 'Department Inventory'}
              </h1>
            </div>

            {/* Stats chips */}
            <div className="flex items-center gap-3 text-xs font-semibold">
              <div className="flex items-center gap-2 rounded-2xl border border-glass-border bg-glass-surface px-4 py-2.5 shadow-sm">
                <Package className="h-4 w-4 text-primary-green" />
                <span className="text-text-muted">Total:</span>
                <span className="text-white font-bold">{deptItems.length}</span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-primary-green/30 bg-primary-green/10 px-4 py-2.5 shadow-sm">
                <Clock className="h-4 w-4 text-primary-green" />
                <span className="text-soft-mint">Active: {activeCount}</span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-glass-border bg-glass-surface px-4 py-2.5 shadow-sm">
                <CheckCircle2 className="h-4 w-4 text-text-muted" />
                <span className="text-text-muted">Claimed: {claimedCount}</span>
              </div>
            </div>
          </div>

          {/* SECTION A: UPLOAD FORM */}
          {activeSection === 'upload' && (
            <div className="max-w-2xl">
              <div className="glass-card overflow-hidden">

                <div className="flex items-center gap-3 border-b border-glass-border p-6 sm:p-8">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border text-primary-green shadow-sm">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Log Found Property</h2>
                    <p className="text-xs text-text-muted mt-0.5">
                      Items submitted here immediately sync to MySQL and become visible on the public student portal.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">

                  {/* Image URL */}
                  <div>
                    <label htmlFor="imageUrl" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main">
                      <span className="flex items-center gap-1.5">
                        <ImageIcon className="h-3.5 w-3.5 text-primary-green" />
                        Image URL
                        <span className="font-normal text-text-muted">(optional — Unsplash or direct web link)</span>
                      </span>
                    </label>
                    <input
                      id="imageUrl"
                      name="imageUrl"
                      type="url"
                      value={form.imageUrl}
                      onChange={handleChange}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                    />
                    <ImagePreview url={form.imageUrl} />
                  </div>

                  {/* Item Title */}
                  <div>
                    <label htmlFor="title" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main">
                      Item Title &amp; Brand
                      <span className="ml-1 text-primary-green">*</span>
                    </label>
                    <input
                      id="title"
                      name="title"
                      type="text"
                      value={form.title}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Apple AirPods Pro (2nd Gen) — White Case"
                      className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label htmlFor="description" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main">
                      <span className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-primary-green" />
                        Detailed Description &amp; Distinct Marks
                        <span className="text-primary-green">*</span>
                      </span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      rows={4}
                      value={form.description}
                      onChange={handleChange}
                      required
                      placeholder="Describe the item: color, stickers, engravings, serial number, pouch details..."
                      className="w-full resize-none rounded-xl border border-glass-border bg-black/40 px-4 py-3 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                    />
                  </div>

                  {/* Location Found */}
                  <div>
                    <label htmlFor="location" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary-green" />
                        Where Was It Found?
                        <span className="text-primary-green">*</span>
                      </span>
                    </label>
                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={form.location}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 2nd Floor Study Cubicles near Row D"
                      className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                    />
                  </div>

                  {/* Department & Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main">
                        <span className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-primary-green" />
                          Department Custody
                        </span>
                      </label>
                      <input
                        type="text"
                        value={headDepartment}
                        readOnly
                        tabIndex={-1}
                        className="w-full cursor-not-allowed rounded-xl border border-glass-border bg-glass-surface/50 px-4 py-3 text-sm font-semibold text-soft-mint select-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="date" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-primary-green" />
                          Date Found
                          <span className="text-primary-green">*</span>
                        </span>
                      </label>
                      <input
                        id="date"
                        name="date"
                        type="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 text-sm text-text-main outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <label htmlFor="category" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main">
                      Category
                    </label>
                    <div className="relative">
                      <select
                        id="category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        className="w-full appearance-none rounded-xl border border-glass-border bg-black/40 px-4 py-3 pr-10 text-sm text-text-main outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint [&>option]:bg-dark-bg [&>option]:text-text-main"
                      >
                        {displayCategories.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                    </div>
                  </div>

                  {/* Submit / Reset Buttons */}
                  <div className="border-t border-glass-border pt-6 flex items-center gap-3">
                    <button
                      type="submit"
                      className="btn-primary flex-1 py-3 text-sm font-bold"
                    >
                      <Upload className="h-4 w-4" />
                      Publish to Student Directory
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          imageUrl: '',
                          title: '',
                          description: '',
                          location: '',
                          date: getTodayDateString(),
                          category: 'Electronics',
                        })
                      }
                      className="btn-secondary py-3 px-5 text-sm font-medium"
                    >
                      Reset
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* SECTION B: ITEMS TABLE */}
          {activeSection === 'items' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {headDepartment} Department Inventory
                  </h2>
                  <p className="text-xs text-text-muted">
                    Manage active records, claims, and collection verification synced from MySQL.
                  </p>
                </div>
                <button
                  onClick={() => setActiveSection('upload')}
                  className="btn-primary text-xs px-4 py-2"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Post New Item
                </button>
              </div>

              {loading ? (
                <div className="glass-card py-16 text-center text-text-muted animate-pulse">
                  Loading department inventory from MySQL...
                </div>
              ) : deptItems.length === 0 ? (
                <div className="glass-card flex flex-col items-center justify-center border-dashed py-16 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border text-soft-mint">
                    <Package className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">No items logged yet</h3>
                  <p className="mt-1.5 max-w-xs text-xs text-text-muted leading-relaxed">
                    Items uploaded by your department will be listed here for status verification.
                  </p>
                  <button
                    onClick={() => setActiveSection('upload')}
                    className="btn-primary mt-4 text-xs px-4 py-2"
                  >
                    Upload First Item
                  </button>
                </div>
              ) : (
                <div className="glass-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-glass-border bg-glass-surface/50 text-[11px] font-bold uppercase tracking-wider text-soft-mint">
                          <th className="py-3 px-5">Item</th>
                          <th className="py-3 px-4 hidden md:table-cell">Found Location</th>
                          <th className="py-3 px-4 hidden sm:table-cell">Date</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-glass-border">
                        {deptItems.map((item) => (
                          <tr key={item.id} className="hover:bg-glass-surface/50 transition-colors">
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-3">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.title}
                                    className="h-10 w-10 shrink-0 rounded-xl object-cover border border-glass-border"
                                  />
                                ) : (
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-glass-surface border border-glass-border text-primary-green">
                                    <Package className="h-5 w-5" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 mb-0.5">
                                    <span className="font-mono text-[10px] text-text-muted uppercase">
                                      {item.id}
                                    </span>
                                    <span className="rounded-full border border-primary-green/30 bg-primary-green/10 px-2 py-0.5 text-[9px] font-semibold text-soft-mint">
                                      {item.category}
                                    </span>
                                  </div>
                                  <p className="truncate font-semibold text-white max-w-xs sm:max-w-md">
                                    {item.title}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-xs text-text-muted hidden md:table-cell max-w-xs truncate">
                              {item.location}
                            </td>
                            <td className="py-4 px-4 text-xs text-text-muted hidden sm:table-cell whitespace-nowrap">
                              {item.date}
                            </td>
                            <td className="py-4 px-4">
                              <StatusBadge status={item.status} />
                            </td>
                            <td className="py-4 px-5 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  onClick={() => handleStatusToggle(item.id)}
                                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                                    item.status === 'active'
                                      ? 'bg-glass-surface border border-glass-border text-soft-mint hover:bg-glass-surface/80'
                                      : 'bg-primary-green text-black hover:bg-soft-mint'
                                  }`}
                                >
                                  {item.status === 'active' ? 'Mark Claimed' : 'Reactivate'}
                                </button>
                                <button
                                  onClick={() => handleDelete(item.id)}
                                  title="Delete item"
                                  className="rounded-xl border border-glass-border p-2 text-text-muted hover:border-rose-400 hover:text-rose-400 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between border-t border-glass-border px-5 py-3 text-xs text-text-muted">
                    <span>
                      {deptItems.length} record{deptItems.length !== 1 ? 's' : ''} in {headDepartment}
                    </span>
                    <span className="font-mono text-soft-mint">
                      Active: {activeCount} · Claimed: {claimedCount}
                    </span>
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