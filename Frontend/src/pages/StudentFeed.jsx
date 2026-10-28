import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronDown, Compass, Lock, X } from 'lucide-react'
import ItemCard from '../components/ItemCard'
import ItemDetailModal from '../components/ItemDetailModal'
import { items, departments } from '../data/dummyData'

/**
 * StudentFeed — Public, read-only landing page.
 *
 * Features:
 *  - Hero header with site branding and description
 *  - Search bar (searches title, description, location)
 *  - Department filter dropdown
 *  - Status toggle (All / Available / Claimed)
 *  - Responsive 3-column item grid using ItemCard
 *  - ItemDetailModal on card click
 */
const StudentFeed = () => {
  const [search, setSearch]           = useState('')
  const [department, setDepartment]   = useState('All Departments')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'active' | 'claimed'
  const [selectedItem, setSelectedItem] = useState(null)  // controls modal

  // Derive poster department for each item (for dept filter)
  // We filter by the dept head's department name, not the item directly
  const filtered = useMemo(() => {
    // Import users inside useMemo to avoid re-import on every render
    return items.filter((item) => {
      const q = search.toLowerCase()
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.locationFound.toLowerCase().includes(q)

      const matchesDept =
        department === 'All Departments' ||
        item.locationFound.toLowerCase().includes(department.toLowerCase())

      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter

      return matchesSearch && matchesDept && matchesStatus
    })
  }, [search, department, statusFilter])

  const totalActive  = items.filter((i) => i.status === 'active').length
  const totalClaimed = items.filter((i) => i.status === 'claimed').length

  return (
    <>
      {/* ── MODAL ─────────────────────────────────────────────────────── */}
      <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />

      <div className="min-h-screen bg-slate-50">

        {/* ════════════════════════════════════════════════════════════
            HERO HEADER
        ════════════════════════════════════════════════════════════ */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              {/* ── Left: Branding ─────────────────────────────────── */}
              <div className="max-w-xl">
                {/* Badge */}
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  <Compass className="h-3.5 w-3.5 text-indigo-500" />
                  Public Student Portal — Read Only
                </div>

                {/* Headline */}
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Campus Lost &amp; Found
                  <span className="block text-indigo-600">Directory</span>
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
                  Browse verified listings posted by Department Heads across campus.
                  Found something familiar? Click a card to view full details and contact the relevant desk.
                </p>

                {/* Quick stats */}
                <div className="mt-6 flex items-center gap-6 border-t border-slate-100 pt-5 text-sm">
                  <div>
                    <span className="text-2xl font-bold text-emerald-600">{totalActive}</span>
                    <p className="text-xs text-slate-500">Available</p>
                  </div>
                  <div className="h-8 w-px bg-slate-200" />
                  <div>
                    <span className="text-2xl font-bold text-slate-400">{totalClaimed}</span>
                    <p className="text-xs text-slate-500">Claimed</p>
                  </div>
                  <div className="h-8 w-px bg-slate-200" />
                  <div>
                    <span className="text-2xl font-bold text-slate-900">{items.length}</span>
                    <p className="text-xs text-slate-500">Total Items</p>
                  </div>
                </div>
              </div>

              {/* ── Right: Staff CTA card ──────────────────────────── */}
              <div className="w-full max-w-xs rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-xs">
                <p className="text-xs font-semibold text-slate-700">Staff &amp; Department Heads</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Need to post a found item or manage your department's listings? Sign in to your portal.
                </p>
                <Link
                  to="/login"
                  className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 transition-colors shadow-xs"
                >
                  <Lock className="h-3.5 w-3.5 text-indigo-300" />
                  Staff &amp; Admin Login
                </Link>
              </div>

            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            FILTER BAR
        ════════════════════════════════════════════════════════════ */}
        <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs">
          <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

              {/* Search input */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="student-feed-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by item name, location, description…"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Department dropdown */}
              <div className="relative">
                <select
                  id="department-filter"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-4 pr-9 text-sm text-slate-700 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all sm:w-48"
                >
                  <option value="All Departments">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>

              {/* Status toggle */}
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
                {[
                  { value: 'all',     label: 'All' },
                  { value: 'active',  label: 'Available' },
                  { value: 'claimed', label: 'Claimed' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setStatusFilter(value)}
                    className={`rounded-lg px-3 py-1.5 transition-all
                      ${statusFilter === value
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            ITEMS GRID
        ════════════════════════════════════════════════════════════ */}
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">

          {/* Result count + reset */}
          <div className="mb-5 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-800">{filtered.length}</strong> of{' '}
              <strong className="text-slate-800">{items.length}</strong> items
            </span>
            {(search || department !== 'All Departments' || statusFilter !== 'all') && (
              <button
                onClick={() => { setSearch(''); setDepartment('All Departments'); setStatusFilter('all') }}
                className="flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onOpen={setSelectedItem}
                />
              ))}
            </div>
          ) : (
            /* Empty state */
            <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">No items match your filters</h3>
              <p className="mt-1.5 max-w-xs text-xs text-slate-500 leading-relaxed">
                Try adjusting your search term, department, or status filter to find what you're looking for.
              </p>
              <button
                onClick={() => { setSearch(''); setDepartment('All Departments'); setStatusFilter('all') }}
                className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
              >
                Clear all filters
              </button>
            </div>
          )}
        </main>

        {/* ── Footer ──────────────────────────────────────────────── */}
        <footer className="mt-4 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
          Campus Lost &amp; Found · Public Directory · Managed by Department Heads
        </footer>
      </div>
    </>
  )
}

export default StudentFeed
