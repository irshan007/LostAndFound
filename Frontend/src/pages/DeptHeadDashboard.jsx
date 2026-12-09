import React, { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  Upload,
  Package,
  Users,
  LogOut,
  Compass,
  ImageIcon,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Menu,
  UserPlus,
  ExternalLink,
  Search,
  MapPin,
} from 'lucide-react'

/* ── Sidebar nav item ─────────────────────────────────────────────────────── */
const NavItem = ({ icon: Icon, label, active, badge, onClick }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
      active
        ? 'bg-indigo-500/15 text-indigo-200 font-semibold'
        : 'text-slate-400 hover:bg-white/8 hover:text-slate-200'
    }`}
  >
    <span className="flex items-center gap-2.5">
      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
      {label}
    </span>
    {badge !== undefined && (
      <span
        className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
          active ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/8 text-slate-500'
        }`}
      >
        {badge}
      </span>
    )}
  </button>
)

/* ── Toast ─────────────────────────────────────────────────────────────────── */
const Toast = ({ toast, onClose }) => {
  if (!toast) return null
  const isOk = toast.type === 'success'
  return (
    <div
      role="status"
      className={`sticky top-20 z-30 mb-5 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm backdrop-blur-md ${
        isOk
          ? 'border-teal-200 bg-teal-50 text-teal-800'
          : 'border-rose-200 bg-rose-50 text-rose-800'
      }`}
    >
      {isOk
        ? <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
        : <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />}
      <span className="flex-1 font-medium">{toast.message}</span>
      <button onClick={onClose} aria-label="Dismiss" className="text-current opacity-50 hover:opacity-100 cursor-pointer">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════ */
const DeptHeadDashboard = () => {
  const { currentUser, usersList, itemsList, itemsLoading, itemsError, refreshItems, addAdmin, removeAdmin, addItem, toggleItemStatus, deleteItem, logout } = useAuth()
  const navigate = useNavigate()

  const [activeSection, setActiveSection] = useState('inventory')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [itemSearch, setItemSearch] = useState('')
  const [confirmDeleteAdmin, setConfirmDeleteAdmin] = useState(null)
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null)

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  // ── Upload Form state ────────────────────────────────────────────────────
  const [uploadForm, setUploadForm] = useState({
    title: '',
    foundAt: '',
    currentPickupBlock: '',
  })
  const [rawImageFile, setRawImageFile] = useState(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null)

  const handleUploadChange = (e) => {
    const { name, value } = e.target
    setUploadForm((prev) => ({ ...prev, [name]: value }))
  }

  const [uploadBusy, setUploadBusy] = useState(false)
  const [staffBusy, setStaffBusy] = useState(false)
  const [actionBusyId, setActionBusyId] = useState(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl)
    setRawImageFile(file)
    setImagePreviewUrl(URL.createObjectURL(file))
  }

  const clearImage = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl)
    setRawImageFile(null)
    setImagePreviewUrl(null)
  }

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl)
    }
  }, [imagePreviewUrl])

  useEffect(() => {
    if (!confirmDeleteAdmin && !confirmDeleteItem) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setConfirmDeleteAdmin(null)
        setConfirmDeleteItem(null)
      }
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [confirmDeleteAdmin, confirmDeleteItem])

  const handleUploadSubmit = async (e) => {
    e.preventDefault()
    if (uploadBusy) return
    if (!uploadForm.title.trim() || !uploadForm.foundAt.trim() || !uploadForm.currentPickupBlock.trim()) {
      showToast('error', 'Please fill in all required fields.')
      return
    }
    setUploadBusy(true)
    try {
      const created = await addItem({
        title: uploadForm.title.trim(),
        foundAt: uploadForm.foundAt.trim(),
        currentPickupBlock: uploadForm.currentPickupBlock.trim(),
        imageFile: imagePreviewUrl || null,
        rawFile: rawImageFile,
      })
      setUploadForm({ title: '', foundAt: '', currentPickupBlock: '' })
      clearImage()
      showToast('success', `Logged "${created.title}" (${created.id}) to the Student Feed.`)
    } catch (err) {
      showToast('error', err.message || 'Failed to publish item.')
    } finally {
      setUploadBusy(false)
    }
  }

  // ── Add Staff Form state ─────────────────────────────────────────────────
  const [staffForm, setStaffForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    department: '',
    staffId: '',
  })

  const handleStaffChange = (e) => {
    const { name, value } = e.target
    setStaffForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddStaff = async (e) => {
    e.preventDefault()
    if (staffBusy) return
    if (!staffForm.name.trim() || !staffForm.username.trim() || !staffForm.password.trim()) {
      showToast('error', 'Name, username, and password are required.')
      return
    }
    if (staffForm.password.trim().length < 8) {
      showToast('error', 'Password must be at least 8 characters.')
      return
    }
    const exists = usersList.some(
      (u) => u.username.toLowerCase() === staffForm.username.trim().toLowerCase()
    )
    if (exists) {
      showToast('error', `Username "${staffForm.username}" is already taken.`)
      return
    }
    setStaffBusy(true)
    try {
      const created = await addAdmin({
        name: staffForm.name.trim(),
        username: staffForm.username.trim(),
        email: staffForm.email.trim() || `${staffForm.username.trim()}@campus.edu`,
        password: staffForm.password,
        department: currentUser?.department || 'General',
        staffId: staffForm.staffId.trim() || null,
        role: 'student',
      })
      const addedName = staffForm.name.trim()
      setStaffForm({ name: '', username: '', email: '', password: '', department: '', staffId: '' })
      showToast('success', `Added student account "${addedName}".`)
      return created
    } catch (err) {
      showToast('error', err.message || 'Failed to add user.')
    } finally {
      setStaffBusy(false)
    }
  }

  const managedUsers = useMemo(() => {
    return usersList.filter((u) => u.role === 'student' || u.rawRole === 'student')
  }, [usersList])

  const scopedItems = useMemo(() => {
    const dept = (currentUser?.department || '').toLowerCase()
    return itemsList.filter((item) => (item.department || '').toLowerCase() === dept)
  }, [itemsList, currentUser?.department])

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase()
    if (!q) return scopedItems
    return scopedItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.foundAt || '').toLowerCase().includes(q) ||
        (item.currentPickupBlock || '').toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    )
  }, [scopedItems, itemSearch])

  // Pickup block stats
  const blockCounts = useMemo(() => {
    const counts = {}
    scopedItems.forEach((item) => {
      const block = item.currentPickupBlock
      if (block) counts[block] = (counts[block] || 0) + 1
    })
    return counts
  }, [scopedItems])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const switchSection = (sec) => {
    setActiveSection(sec)
    setSidebarOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-gradient-brand text-slate-900">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Confirm delete dialog */}
      {confirmDeleteAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[3px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm remove department head"
        >
          <div className="surface-card w-full max-w-sm p-6 shadow-2xl shadow-indigo-500/10">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Remove student account?</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              This will revoke portal access for <span className="font-semibold text-slate-900">{confirmDeleteAdmin.name}</span>. This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={actionBusyId === confirmDeleteAdmin.id}
                onClick={() => setConfirmDeleteAdmin(null)}
                className="btn-secondary py-2 px-3.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusyId === confirmDeleteAdmin.id}
                onClick={async () => {
                  if (actionBusyId) return
                  setActionBusyId(confirmDeleteAdmin.id)
                  try {
                    await removeAdmin(confirmDeleteAdmin.id)
                    showToast('success', `Removed ${confirmDeleteAdmin.name}.`)
                  } catch (err) {
                    showToast('error', err.message || 'Failed to remove user.')
                  } finally {
                    setActionBusyId(null)
                    setConfirmDeleteAdmin(null)
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete item dialog */}
      {confirmDeleteItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[3px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete item"
        >
          <div className="surface-card w-full max-w-sm p-6 shadow-2xl shadow-indigo-500/10">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Delete item listing?</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              This will permanently remove <span className="font-semibold text-slate-900">{confirmDeleteItem.title}</span> from the directory.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="btn-secondary py-2 px-3.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusyId === confirmDeleteItem.id}
                onClick={async () => {
                  if (actionBusyId) return
                  setActionBusyId(confirmDeleteItem.id)
                  try {
                    await deleteItem(confirmDeleteItem.id)
                    showToast('success', `Deleted "${confirmDeleteItem.title}".`)
                  } catch (err) {
                    showToast('error', err.message || 'Failed to delete item.')
                  } finally {
                    setActionBusyId(null)
                    setConfirmDeleteItem(null)
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Sidebar (dark navy) ────────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)' }}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <Compass className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-white">Admin Portal</p>
              <p className="text-[11px] text-indigo-300/70">Campus Lost &amp; Found</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-white/10 hover:text-slate-300 lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 space-y-1 p-3">
          <NavItem
            icon={Package}
            label="Items Inventory"
            badge={scopedItems.length}
            active={activeSection === 'inventory'}
            onClick={() => switchSection('inventory')}
          />
          <NavItem
            icon={Upload}
            label="Log Found Item"
            active={activeSection === 'upload'}
            onClick={() => switchSection('upload')}
          />
          <NavItem
            icon={Users}
            label="Department Students"
            badge={managedUsers.length}
            active={activeSection === 'staff'}
            onClick={() => switchSection('staff')}
          />
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-3 space-y-2">
          <button
            onClick={() => navigate('/feed')}
            className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-indigo-200 hover:bg-white/10 cursor-pointer transition-colors"
          >
            <span>View Student Feed</span>
            <ExternalLink className="h-3.5 w-3.5 text-indigo-400/60" />
          </button>

          <div className="flex items-center justify-between rounded-lg px-2 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{currentUser?.name}</p>
              <p className="truncate text-[11px] text-indigo-300/60">{currentUser?.department || 'Dept Head'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer transition-colors"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-indigo-100 bg-white/90 backdrop-blur-md px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 lg:hidden cursor-pointer transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="text-lg font-bold text-slate-900">
              {activeSection === 'inventory' && 'Items Inventory'}
              {activeSection === 'upload' && 'Log Found Item'}
              {activeSection === 'staff' && 'Department Students'}
            </h1>
          </div>

          <button
            onClick={() => switchSection('upload')}
            className="btn-primary py-2 px-4 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Log Item</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-5xl w-full mx-auto">
          <Toast toast={toast} onClose={() => setToast(null)} />

          {/* ── SECTION: INVENTORY ──────────────────────────────────────── */}
          {activeSection === 'inventory' && (
            <div className="space-y-5">
              {itemsError && (
                <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  <span className="font-medium">{itemsError}</span>
                  <button type="button" onClick={refreshItems} className="btn-secondary py-1.5 px-3 text-xs">
                    Retry
                  </button>
                </div>
              )}
              {itemsLoading && scopedItems.length === 0 && (
                <div className="surface-card flex items-center justify-center gap-3 py-10 text-sm text-slate-600">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                  <span>Loading department inventory…</span>
                </div>
              )}
              {/* Summary stats row */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="surface-card p-4">
                  <p className="text-2xl font-bold text-indigo-600 tabular-nums">{scopedItems.length}</p>
                  <p className="text-xs font-medium text-slate-500">Total Items</p>
                </div>
                <div className="surface-card p-4">
                  <p className="text-2xl font-bold text-violet-600 tabular-nums">{Object.keys(blockCounts).length}</p>
                  <p className="text-xs font-medium text-slate-500">Pickup Desks</p>
                </div>
                <div className="surface-card p-4 col-span-2 sm:col-span-2">
                  <p className="text-xs font-medium text-slate-500 mb-1.5">By Location</p>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(blockCounts).map(([block, count]) => (
                      <span key={block} className="badge-available">
                        {block}: {count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Search + Table */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600">
                  <strong className="font-semibold text-slate-900 tabular-nums">{filteredItems.length}</strong> items in the directory.
                </p>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    placeholder="Filter items…"
                    aria-label="Filter inventory"
                    className="input-field !pl-9 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="surface-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Item</th>
                        <th className="px-4 py-3">Found At</th>
                        <th className="px-4 py-3">Pickup Block</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredItems.map((item) => {
                        const isClaimed = item.status === 'claimed'
                        return (
                          <tr key={item.id} className="hover:bg-indigo-50/40 transition-colors">
                            <td
                              className="px-4 py-3.5 font-mono text-xs text-indigo-500 tabular-nums whitespace-nowrap font-medium"
                              title={item.id}
                            >
                              {item.id?.length > 10 ? `${item.id.slice(0, 6)}…${item.id.slice(-4)}` : item.id}
                            </td>
                            <td className="px-4 py-3.5 font-medium text-slate-900 max-w-[220px]">
                              <span className="line-clamp-2 break-words">{item.title}</span>
                            </td>
                            <td className="px-4 py-3.5 text-slate-600">
                              <span className="flex items-center gap-1.5">
                                <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                                {item.foundAt}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="badge-available">
                                {item.currentPickupBlock}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  isClaimed
                                    ? 'bg-slate-100 text-slate-600'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {isClaimed ? 'Claimed' : 'Active'}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={actionBusyId === item.id}
                                  onClick={async () => {
                                    if (actionBusyId) return
                                    setActionBusyId(item.id)
                                    try {
                                      const updated = await toggleItemStatus(item.id)
                                      showToast('success', `Marked "${item.title}" as ${updated.status}.`)
                                    } catch (err) {
                                      showToast('error', err.message || 'Failed to update status.')
                                    } finally {
                                      setActionBusyId(null)
                                    }
                                  }}
                                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50 cursor-pointer transition-colors"
                                >
                                  {isClaimed ? 'Reactivate' : 'Mark Claimed'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteItem(item)}
                                  aria-label={`Delete ${item.title}`}
                                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                      {filteredItems.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-14 text-center">
                            <div className="flex flex-col items-center gap-2">
                              <Package className="h-8 w-8 text-slate-300" />
                              <p className="text-sm font-medium text-slate-500">No items match your filter.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── SECTION: UPLOAD ─────────────────────────────────────────── */}
          {activeSection === 'upload' && (
            <div className="surface-card max-w-2xl p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">Add a found item</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Items logged here appear immediately on the Student Feed.
                </p>
              </div>

              <form onSubmit={handleUploadSubmit} className="space-y-5">
                <div>
                  <label htmlFor="title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Item Title *
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    required
                    value={uploadForm.title}
                    onChange={handleUploadChange}
                    placeholder="e.g. Black Sony WH-1000XM5 Headphones"
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="foundAt" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Where it was found *
                    </label>
                    <input
                      id="foundAt"
                      name="foundAt"
                      type="text"
                      required
                      value={uploadForm.foundAt}
                      onChange={handleUploadChange}
                      placeholder="e.g. Main Library, 2nd Floor"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label htmlFor="currentPickupBlock" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Pickup Block / Desk *
                    </label>
                    <input
                      id="currentPickupBlock"
                      name="currentPickupBlock"
                      type="text"
                      required
                      value={uploadForm.currentPickupBlock}
                      onChange={handleUploadChange}
                      placeholder="e.g. Main Library Helpdesk"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Item Photo (optional)
                  </label>
                  {imagePreviewUrl ? (
                    <div className="relative overflow-hidden rounded-xl border border-slate-200">
                      <img
                        src={imagePreviewUrl}
                        alt="Preview"
                        className="h-52 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearImage}
                        className="absolute right-3 top-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 shadow-sm hover:bg-slate-100 cursor-pointer transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 px-4 py-10 text-center hover:border-indigo-400 hover:bg-indigo-50 transition-all duration-200">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-500 mb-3">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                      <span className="text-sm font-medium text-slate-700">
                        Click to upload a photo
                      </span>
                      <span className="mt-0.5 text-xs text-slate-500">
                        PNG, JPG, or WEBP
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                <div className="pt-2 flex justify-end">
                  <button type="submit" className="btn-primary" disabled={uploadBusy}>
                    <Upload className="h-4 w-4" />
                    {uploadBusy ? 'Publishing…' : 'Publish to Student Feed'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ── SECTION: STAFF ──────────────────────────────────────────── */}
          {activeSection === 'staff' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              {/* Staff list */}
              <div className="surface-card lg:col-span-3 overflow-hidden">
                <div className="border-b border-slate-200 bg-slate-50/60 px-5 py-4">
                  <h2 className="text-sm font-bold text-slate-900">
                    Students in your department
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {managedUsers.length} account{managedUsers.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <ul className="divide-y divide-slate-100">
                  {managedUsers.map((admin) => {
                    const isSelf = currentUser?.id === admin.id
                    return (
                      <li key={admin.id} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-indigo-50/30 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-indigo-700 bg-indigo-100">
                            {admin.avatarInitials || admin.name?.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-semibold text-slate-900">{admin.name}</p>
                              {isSelf && (
                                <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-slate-500">
                              {admin.department} · <span className="font-mono">{admin.username}</span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => setConfirmDeleteAdmin(admin)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label={`Remove ${admin.name}`}
                          title={isSelf ? 'Cannot remove yourself' : 'Remove student account'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    )
                  })}
                  {managedUsers.length === 0 && (
                    <li className="px-5 py-10 text-center text-sm text-slate-500">
                      No accounts to show yet.
                    </li>
                  )}
                </ul>
              </div>

              {/* Add staff form */}
              <div className="surface-card lg:col-span-2 p-5 h-fit">
                <div className="mb-4 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Add Student Account
                  </h2>
                </div>
                <form onSubmit={handleAddStaff} className="space-y-3">
                  <div>
                    <label htmlFor="staff-name" className="mb-1 block text-xs font-semibold text-slate-700">
                      Full Name *
                    </label>
                    <input
                      id="staff-name"
                      name="name"
                      type="text"
                      required
                      value={staffForm.name}
                      onChange={handleStaffChange}
                      placeholder="Enter full name"
                      className="input-field py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="staff-username" className="mb-1 block text-xs font-semibold text-slate-700">
                      Username *
                    </label>
                    <input
                      id="staff-username"
                      name="username"
                      type="text"
                      required
                      value={staffForm.username}
                      onChange={handleStaffChange}
                      placeholder="Enter username"
                      className="input-field py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="staff-password" className="mb-1 block text-xs font-semibold text-slate-700">
                      Password * (min 8 characters)
                    </label>
                    <input
                      id="staff-password"
                      name="password"
                      type="password"
                      required
                      minLength={8}
                      value={staffForm.password}
                      onChange={handleStaffChange}
                      placeholder="Temporary password"
                      className="input-field py-2 text-xs"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    New students are created in <strong>{currentUser?.department || 'your department'}</strong>.
                  </p>
                  <button type="submit" className="btn-primary w-full py-2.5 text-xs mt-1" disabled={staffBusy}>
                    <UserPlus className="h-3.5 w-3.5" />
                    {staffBusy ? 'Saving…' : 'Add Student'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default DeptHeadDashboard
