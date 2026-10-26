import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Upload,
  CheckCircle,
  MapPin,
  Calendar,
  ShieldCheck,
  Building2,
  Trash2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react'
import { categories, initialItems } from '../data/mockItems'

export const DeptHeadDashboard = ({
  items = initialItems,
  onAddItem,
  onStatusChange,
  onDeleteItem,
}) => {
  const { user } = useAuth()

  // Form State for uploading new items
  const [formData, setFormData] = useState(() => ({
    title: '',
    type: 'found',
    category: 'Electronics',
    location: user?.department ? `${user.department} Counter` : 'Main Library Desk',
    date: new Date().toISOString().split('T')[0],
    description: '',
    contactEmail: user?.email || 'head@campus.edu',
    contactName: user?.name || 'Department Staff',
  }))

  const [localItems, setLocalItems] = useState(items)
  const [successMessage, setSuccessMessage] = useState('')
  const [filterType, setFilterType] = useState('all')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()

    const newItem = {
      id: `LF-${Date.now().toString().slice(-4)}`,
      ...formData,
      status: 'open',
      reportedBy: `Dept Head (${user?.department || 'Department Staff'})`,
    }

    // Call prop if provided
    if (onAddItem) {
      onAddItem(newItem)
    }

    // Also update local list for immediate reflection
    setLocalItems((prev) => [newItem, ...prev])

    setSuccessMessage(`Item "${newItem.title}" was successfully uploaded & published to the Student Feed!`)
    setTimeout(() => setSuccessMessage(''), 5000)

    // Reset form fields
    setFormData({
      title: '',
      type: 'found',
      category: 'Electronics',
      location: user?.department ? `${user.department} Counter` : 'Main Library Desk',
      date: new Date().toISOString().split('T')[0],
      description: '',
      contactEmail: user?.email || 'head@campus.edu',
      contactName: user?.name || 'Department Staff',
    })
  }

  const handleStatusToggle = (id, currentStatus) => {
    const newStatus = currentStatus === 'resolved' ? 'open' : 'resolved'
    if (onStatusChange) {
      onStatusChange(id, newStatus)
    }
    setLocalItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    )
  }

  const handleDelete = (id) => {
    if (onDeleteItem) {
      onDeleteItem(id)
    }
    setLocalItems((prev) => prev.filter((item) => item.id !== id))
  }

  const displayedItems = localItems.filter((i) => {
    if (filterType === 'all') return true
    return i.type === filterType
  })

  return (
    <div className="min-h-screen bg-slate-50/70 pb-16">
      {/* Top Banner */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 border border-indigo-200/60 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Tier 2: Department Head Portal</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Upload & Intake Permissions</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Department Head Dashboard
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Logged in as <strong className="text-slate-800">{user?.name || 'Sarah Jenkins'}</strong> ({user?.department || 'Main Library & Sciences Desk'})
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
              >
                <span>View Live Student Feed</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Two Columns (Upload Form + Item Inventory) */}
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
          {/* Left Column: Upload New Item Form (Sticky/Featured) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 mb-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Upload className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upload New Belonging
                </h2>
                <p className="text-xs text-slate-500">
                  Log newly turned-in or reported lost items into the campus registry.
                </p>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              {/* Type Switcher */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Registry Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, type: 'found' }))}
                    className={`flex items-center justify-center gap-2 py-2 rounded-lg font-semibold transition-all border ${
                      formData.type === 'found'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>Found (Turned In)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, type: 'lost' }))}
                    className={`flex items-center justify-center gap-2 py-2 rounded-lg font-semibold transition-all border ${
                      formData.type === 'lost'
                        ? 'bg-amber-50 border-amber-300 text-amber-800 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>Lost (Reported Missing)</span>
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Item Title & Brand
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Sony WH-1000XM4 Headphones (Black)"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              {/* Category & Location */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    {categories.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Date Logged
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>

              {/* Department Location */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Location / Department Custody Desk
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Main Library 1st Floor Desk, Cubicle 14"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Detailed Description & Identifying Marks
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  required
                  placeholder="Distinguishing features, stickers, casing color, serial details..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 resize-none"
                />
              </div>

              {/* Contact Staff */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Staff Contact Name
                  </label>
                  <input
                    type="text"
                    name="contactName"
                    value={formData.contactName}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>Publish Item to Campus Registry</span>
              </button>
            </form>
          </div>

          {/* Right Column: Uploaded Items / Inventory Management */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Department Inventory ({displayedItems.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Manage statuses, mark items returned, or remove expired records.
                </p>
              </div>

              {/* Filter tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-2.5 py-1 rounded font-medium ${
                    filterType === 'all'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterType('found')}
                  className={`px-2.5 py-1 rounded font-medium ${
                    filterType === 'found'
                      ? 'bg-white text-emerald-800 shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Found
                </button>
                <button
                  onClick={() => setFilterType('lost')}
                  className={`px-2.5 py-1 rounded font-medium ${
                    filterType === 'lost'
                      ? 'bg-white text-amber-800 shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Lost
                </button>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3">
              {displayedItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-slate-300"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          item.type === 'found'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {item.id}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${
                          item.status === 'resolved'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.status === 'resolved' ? 'Returned / Resolved' : 'Active / In Custody'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {item.title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span className="truncate">{item.location}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        <span>{item.date}</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => handleStatusToggle(item.id, item.status)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        item.status === 'resolved'
                          ? 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                      title="Toggle resolution status"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>{item.status === 'resolved' ? 'Reopen' : 'Mark Returned'}</span>
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete record"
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

export default DeptHeadDashboard
