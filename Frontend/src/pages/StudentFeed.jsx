import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import ItemCard from '../components/ItemCard'
import ItemDetailModal from '../components/ItemDetailModal'
import { Search, LogOut, X, Compass, LayoutDashboard, PackageSearch, MapPin } from 'lucide-react'

const StudentFeed = () => {
  const { currentUser, itemsList, itemsLoading, itemsError, refreshItems, logout } = useAuth()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [selectedBlock, setSelectedBlock] = useState('All')
  const [statusFilter, setStatusFilter] = useState('active')
  const [selectedItem, setSelectedItem] = useState(null)

  const pickupBlocks = useMemo(() => {
    const blocks = Array.from(new Set(itemsList.map((i) => i.currentPickupBlock).filter(Boolean)))
    return ['All', ...blocks]
  }, [itemsList])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return itemsList.filter((item) => {
      const status = (item.status || 'active').toLowerCase()
      if (statusFilter !== 'all' && status !== statusFilter) return false
      const matchesBlock = selectedBlock === 'All' || item.currentPickupBlock === selectedBlock
      if (!matchesBlock) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        (item.foundAt || '').toLowerCase().includes(q) ||
        (item.currentPickupBlock || '').toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      )
    })
  }, [itemsList, search, selectedBlock, statusFilter])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const clearFilters = () => {
    setSearch('')
    setSelectedBlock('All')
    setStatusFilter('active')
  }

  // Count items per pickup block for stat display
  const blockCounts = useMemo(() => {
    const counts = {}
    itemsList.forEach((item) => {
      const block = item.currentPickupBlock
      if (block) counts[block] = (counts[block] || 0) + 1
    })
    return counts
  }, [itemsList])

  const topBlocks = useMemo(() => {
    return Object.entries(blockCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
  }, [blockCounts])

  return (
    <>
      <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />

      <div className="min-h-screen bg-gradient-brand text-slate-900">
        {/* ── Navbar ──────────────────────────────────────────────────── */}
        <header className="sticky top-0 z-30 border-b border-indigo-100 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Compass className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight text-slate-900">Campus Lost &amp; Found</p>
                <p className="text-[11px] text-slate-500">
                  Hi, <span className="font-medium text-indigo-600">{currentUser?.name}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentUser?.role === 'depthead' && (
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Admin Portal</span>
                </button>
              )}
              <button
                onClick={handleLogout}
                className="btn-ghost py-1.5 px-3 text-xs text-slate-500 hover:text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* ── Hero Section ────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-gradient-hero">
          {/* Decorative orbs */}
          <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-violet-500/15 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 h-32 w-32 rounded-full bg-teal-400/10 blur-2xl -translate-x-1/2" />

          <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Found Items Directory
                </h1>
                <p className="mt-2 max-w-lg text-sm text-indigo-200 leading-relaxed">
                  Browse items turned in to campus departments. Select any item to see where it was found and where to pick it up.
                </p>
              </div>

              {/* Quick stats */}
              <div className="flex gap-3">
                <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
                  <p className="text-2xl font-bold text-white tabular-nums">{itemsList.length}</p>
                  <p className="text-[11px] font-medium text-indigo-300">Items Listed</p>
                </div>
                <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
                  <p className="text-2xl font-bold text-white tabular-nums">{Object.keys(blockCounts).length}</p>
                  <p className="text-[11px] font-medium text-indigo-300">Pickup Desks</p>
                </div>
              </div>
            </div>

            {/* Search bar in hero */}
            <div className="mt-6 relative max-w-2xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-indigo-300" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by item name, location, or ID…"
                aria-label="Search found items"
                className="w-full rounded-xl border border-white/20 bg-white/10 py-3.5 pl-12 pr-10 text-sm text-white placeholder:text-indigo-300/70 outline-none backdrop-blur-sm transition-all duration-200 focus:bg-white/15 focus:border-white/40 focus:ring-2 focus:ring-indigo-400/30"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-indigo-300 hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── Pickup location blocks ──────────────────────────────────── */}
        {topBlocks.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 sm:px-6 -mt-5 relative z-10">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {topBlocks.map(([block, count], i) => {
                const colors = [
                  { bg: 'bg-indigo-50', border: 'border-indigo-200', icon: 'text-indigo-500', text: 'text-indigo-700' },
                  { bg: 'bg-violet-50', border: 'border-violet-200', icon: 'text-violet-500', text: 'text-violet-700' },
                  { bg: 'bg-teal-50', border: 'border-teal-200', icon: 'text-teal-600', text: 'text-teal-700' },
                ][i]
                return (
                  <button
                    key={block}
                    type="button"
                    onClick={() => setSelectedBlock(selectedBlock === block ? 'All' : block)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 cursor-pointer ${
                      selectedBlock === block
                        ? `${colors.bg} ${colors.border} shadow-sm`
                        : `bg-white border-slate-200 hover:${colors.border} hover:shadow-sm`
                    }`}
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${colors.bg} ${colors.icon}`}>
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{block}</p>
                      <p className={`text-xs font-medium ${colors.text}`}>{count} item{count !== 1 ? 's' : ''}</p>
                    </div>
                    {selectedBlock === block && (
                      <span className="text-[10px] font-bold text-indigo-600">ACTIVE</span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {/* ── Filter chips ────────────────────────────────────────────── */}
        {pickupBlocks.length > 2 && (
          <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {pickupBlocks.map((block) => {
                const active = selectedBlock === block
                return (
                  <button
                    key={block}
                    type="button"
                    onClick={() => setSelectedBlock(block)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    {block}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Items Grid ──────────────────────────────────────────────── */}
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-slate-500">
                Showing <strong className="font-semibold text-slate-900 tabular-nums">{filtered.length}</strong> of{' '}
                <strong className="font-semibold text-slate-900 tabular-nums">{itemsList.length}</strong> items
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5" role="group" aria-label="Status filter">
                {[
                  { id: 'active', label: 'Available' },
                  { id: 'claimed', label: 'Claimed' },
                  { id: 'all', label: 'All' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      statusFilter === opt.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {(search || selectedBlock !== 'All' || statusFilter !== 'active') && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer transition-colors"
              >
                <X className="h-3 w-3" />
                Reset filters
              </button>
            )}
          </div>

          {itemsLoading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-slate-200 px-6 py-16 text-center shadow-sm">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent mb-3" />
              <p className="text-sm font-medium text-slate-600">Loading found items...</p>
            </div>
          ) : itemsError ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-rose-200 px-6 py-16 text-center shadow-sm">
              <h2 className="text-lg font-bold text-rose-700">Failed to load items</h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-600">{itemsError}</p>
              <button onClick={refreshItems} className="btn-secondary mt-5 text-xs">
                Retry
              </button>
            </div>
          ) : filtered.length > 0 ? (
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
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-slate-200 px-6 py-16 text-center shadow-sm">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                <PackageSearch className="h-7 w-7" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">No matching items</h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                Try adjusting your search keywords or clearing the pickup location filter.
              </p>
              <button
                onClick={clearFilters}
                className="btn-secondary mt-5 text-xs"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            </div>
          )}
        </main>
      </div>
    </>
  )
}

export default StudentFeed
