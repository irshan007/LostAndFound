import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  CheckCircle,
  Clock,
  AlertTriangle,
  FolderOpen,
  Search,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react'
import ReportModal from '../components/ReportModal'

export const AdminDashboard = ({ items, onStatusChange, onAddItem, onDeleteItem }) => {
  const { user } = useAuth()
  const [filterStatus, setFilterStatus] = useState('all') // 'all' | 'open' | 'claimed' | 'resolved'
  const [search, setSearch] = useState('')
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)

  // Filtered items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase()) ||
      item.contactName?.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      filterStatus === 'all' || item.status === filterStatus

    return matchesSearch && matchesStatus
  })

  // Metrics
  const total = items.length
  const openCount = items.filter((i) => i.status === 'open').length
  const claimedCount = items.filter((i) => i.status === 'claimed').length
  const resolvedCount = items.filter((i) => i.status === 'resolved').length

  return (
    <div className="min-h-screen bg-slate-50/70 pb-16">
      {/* Top Admin Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Operations Dashboard</span>
                <span>•</span>
                <span>{user?.department || 'Campus Safety'}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Lost & Found Registry Management
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Logged in as <strong className="text-slate-800">{user?.email}</strong>. Review claims, update verification states, and manage inventory.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
              >
                <span>View Public Feed</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-slate-800 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Log New Item</span>
              </button>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium uppercase tracking-wider">Total Cataloged</span>
                <FolderOpen className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">{total}</span>
                <span className="text-xs text-slate-400">items</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between text-emerald-600">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Active Listings</span>
                <Clock className="h-4 w-4" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-emerald-600">{openCount}</span>
                <span className="text-xs text-slate-400">unclaimed</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between text-blue-600">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Under Review</span>
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-blue-600">{claimedCount}</span>
                <span className="text-xs text-slate-400">in process</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between text-slate-600">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Resolved / Returned</span>
                <CheckCircle className="h-4 w-4" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">{resolvedCount}</span>
                <span className="text-xs text-slate-400">closed</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table / Management Container */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          {/* Table Filters & Search */}
          <div className="border-b border-slate-200 p-4 sm:flex sm:items-center sm:justify-between gap-4">
            <div className="relative max-w-md w-full mb-3 sm:mb-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by ID, item name, location, or reporter..."
                className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            {/* Status Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {[
                { key: 'all', label: 'All Items' },
                { key: 'open', label: 'Open' },
                { key: 'claimed', label: 'Claimed' },
                { key: 'resolved', label: 'Resolved' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilterStatus(tab.key)}
                  className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                    filterStatus === tab.key
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">ID / Item</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Type & Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Location</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Date Logged</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Current Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* ID / Item */}
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-slate-400 text-[11px]">{item.id}</div>
                        <div className="font-semibold text-slate-900 text-sm mt-0.5">{item.title}</div>
                        <div className="text-slate-500 text-[11px] line-clamp-1 mt-0.5">{item.description}</div>
                      </td>

                      {/* Type & Category */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider mr-1.5 ${
                            item.type === 'lost'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.type}
                        </span>
                        <span className="text-slate-600 font-medium">{item.category}</span>
                      </td>

                      {/* Location */}
                      <td className="px-4 py-3.5">
                        <div className="text-slate-800 font-medium">{item.location}</div>
                        <div className="text-slate-400 text-[11px]">By {item.contactName}</div>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                        {item.date}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {item.status === 'resolved' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                            <CheckCircle2 className="h-3 w-3 text-slate-500" />
                            Resolved
                          </span>
                        )}
                        {item.status === 'claimed' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                            Claimed
                          </span>
                        )}
                        {item.status === 'open' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                            Open
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {item.status !== 'resolved' ? (
                            <button
                              onClick={() => onStatusChange(item.id, 'resolved')}
                              className="rounded bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
                              title="Mark resolved and close item"
                            >
                              Resolve
                            </button>
                          ) : (
                            <button
                              onClick={() => onStatusChange(item.id, 'open')}
                              className="rounded bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                              title="Re-open listing"
                            >
                              Re-open
                            </button>
                          )}

                          {item.status === 'open' && (
                            <button
                              onClick={() => onStatusChange(item.id, 'claimed')}
                              className="rounded bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                              title="Mark claim in progress"
                            >
                              Claim
                            </button>
                          )}

                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Delete entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                      No reports found matching your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500 flex items-center justify-between">
            <span>
              Showing {filteredItems.length} of {total} records
            </span>
            <span className="text-slate-400">
              Campus Security Records Management
            </span>
          </div>
        </div>
      </main>

      {/* Log modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onAddItem={onAddItem}
      />
    </div>
  )
}

export default AdminDashboard
