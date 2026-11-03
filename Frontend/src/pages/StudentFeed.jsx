import React, { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronDown, ShieldCheck, X, AlertCircle } from 'lucide-react'
import ItemCard from '../components/ItemCard'
import ItemDetailModal from '../components/ItemDetailModal'
import { itemsApi } from '../services/api'
import { departments } from '../data/dummyData'

const StudentFeed = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All Departments')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'active' | 'claimed'
  const [selectedItem, setSelectedItem] = useState(null)

  // Fetch live items from MySQL backend via Express REST API
  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await itemsApi.getItems()
        setItems(res.data || [])
      } catch (err) {
        setError(err.message || 'Failed to load lost items from the server.')
      } finally {
        setLoading(false)
      }
    }
    fetchItems()
  }, [])

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = search.trim().toLowerCase()
      const title = (item.title || '').toLowerCase()
      const description = (item.description || '').toLowerCase()
      const location = (item.location || item.foundAt || '').toLowerCase()
      const dept = (item.department || '').toLowerCase()

      const matchesSearch =
        !q ||
        title.includes(q) ||
        description.includes(q) ||
        location.includes(q) ||
        dept.includes(q)

      const matchesDept =
        department === 'All Departments' ||
        dept === department.toLowerCase() ||
        location.includes(department.toLowerCase())

      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter

      return matchesSearch && matchesDept && matchesStatus
    })
  }, [items, search, department, statusFilter])

  const totalActive = items.filter((i) => i.status === 'active').length

  return (
    <>
      {/* ── MODAL ─────────────────────────────────────────────────────── */}
      <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />

      <div className="min-h-screen bg-dark-bg text-text-main">

        {/* ════════════════════════════════════════════════════════════
            HERO HEADER
        ════════════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary-green/10 blur-3xl" />
          <div className="pointer-events-none absolute top-1/2 -right-24 h-96 w-96 rounded-full bg-soft-mint/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

              {/* Left: Hero copy */}
              <div className="max-w-2xl">
                <div className="mb-6 inline-flex items-center rounded-full border border-glass-border bg-glass-surface backdrop-blur-md px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-soft-mint">
                  STUDENT RECOVERY DIRECTORY
                </div>

                <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Find what matters, right here on campus.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-7 text-text-muted sm:text-lg sm:leading-8">
                  Browse verified lost and found listings uploaded directly by department heads. A misplaced item could be just a few clicks away from finding its way home.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#items"
                    className="btn-primary"
                  >
                    Browse Items
                  </a>
                  <Link
                    to="/"
                    className="btn-secondary"
                  >
                    Portal Sign In
                  </Link>
                </div>
              </div>

              {/* Right: Campus image and live stats */}
              <div className="relative pb-8">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop"
                  alt="Students spending time together on campus"
                  className="h-[340px] w-full rounded-3xl object-cover border border-glass-border shadow-2xl sm:h-[400px] lg:h-[460px]"
                />
                <div className="glass-card absolute top-4 right-4 hidden sm:flex items-center gap-2 px-3.5 py-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-soft-mint opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-green" />
                  </span>
                  <span className="text-xs font-medium text-white">MySQL Live Feed</span>
                </div>

                <div className="glass-card absolute -bottom-1 left-4 flex items-center gap-3 p-4 sm:left-8">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-green/20">
                    <ShieldCheck className="h-5 w-5 text-primary-green" />
                  </div>
                  <div>
                    <p className="text-lg font-bold leading-tight text-white">{totalActive}</p>
                    <p className="mt-1 text-xs text-text-muted">items waiting to be claimed</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            FILTER BAR
        ════════════════════════════════════════════════════════════ */}
        <div className="sticky top-[4.5rem] z-30 border-b border-glass-border bg-dark-bg/85 backdrop-blur-md shadow-sm">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

              {/* Search input */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="student-feed-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by item name, department, location, description…"
                  className="w-full rounded-xl border border-glass-border bg-glass-surface py-2.5 pl-10 pr-4 text-sm text-text-main placeholder:text-text-muted focus:border-soft-mint focus:bg-glass-surface focus:outline-none focus:ring-1 focus:ring-soft-mint/30 transition-all"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors cursor-pointer"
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
                  className="w-full appearance-none rounded-xl border border-glass-border bg-glass-surface py-2.5 pl-4 pr-9 text-sm text-text-main focus:border-soft-mint focus:outline-none focus:ring-1 focus:ring-soft-mint/30 transition-all sm:w-52 [&>option]:bg-dark-bg [&>option]:text-text-main cursor-pointer"
                >
                  <option value="All Departments">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              </div>

              {/* Status toggle */}
              <div className="flex items-center rounded-xl border border-glass-border bg-glass-surface/60 p-1 text-xs font-semibold">
                {[
                  { value: 'all', label: 'All' },
                  { value: 'active', label: 'Available' },
                  { value: 'claimed', label: 'Claimed' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setStatusFilter(value)}
                    className={`rounded-lg px-3.5 py-1.5 transition-all cursor-pointer
                      ${statusFilter === value
                        ? 'bg-primary-green text-black font-bold shadow-sm'
                        : 'text-text-muted hover:text-white'}`}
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
        <main id="items" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

          {/* Error Banner if API fails */}
          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Result count + reset */}
          <div className="mb-6 flex items-center justify-between text-xs text-text-muted">
            <span>
              Showing <strong className="text-white">{filtered.length}</strong> of{' '}
              <strong className="text-white">{items.length}</strong> items from database
            </span>
            {(search || department !== 'All Departments' || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearch('')
                  setDepartment('All Departments')
                  setStatusFilter('all')
                }}
                className="flex items-center gap-1 font-medium text-soft-mint hover:text-primary-green transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="py-20 text-center text-text-muted animate-pulse">
              Loading live lost items from MySQL database...
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
            <div className="glass-card mt-12 flex flex-col items-center justify-center border-dashed py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-glass-surface text-soft-mint border border-glass-border">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-white">No items match your filters</h3>
              <p className="mt-1.5 max-w-xs text-xs text-text-muted leading-relaxed">
                Try adjusting your search query, department, or availability filter to find what you are looking for.
              </p>
              <button
                onClick={() => {
                  setSearch('')
                  setDepartment('All Departments')
                  setStatusFilter('all')
                }}
                className="btn-secondary mt-4 px-4 py-2 text-xs font-semibold"
              >
                Clear all filters
              </button>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-8 border-t border-glass-border bg-transparent py-6 text-center text-xs text-text-muted">
          Campus Lost &amp; Found · Student Recovery Directory · Powered by MySQL &amp; Express
        </footer>
      </div>
    </>
  )
}

export default StudentFeed