import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Sparkles, Eye, Info } from 'lucide-react'
import ItemCard from '../components/ItemCard'
import { categories, initialItems } from '../data/mockItems'

export const StudentFeed = ({ items = initialItems, readOnly = true }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [typeFilter, setTypeFilter] = useState('all') // 'all' | 'lost' | 'found'

  // Safe items fallback
  const safeItems = items && items.length > 0 ? items : initialItems

  // Filter items based on search, category, and type
  const filteredItems = safeItems.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory

    const matchesType =
      typeFilter === 'all' || item.type === typeFilter

    return matchesSearch && matchesCategory && matchesType
  })

  const totalLost = safeItems.filter((i) => i.type === 'lost').length
  const totalFound = safeItems.filter((i) => i.type === 'found').length
  const totalResolved = safeItems.filter((i) => i.status === 'resolved').length

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Hero / Header Banner */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Public Student Portal</span>
                </span>
                {readOnly && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 border border-slate-200">
                    <Eye className="h-3 w-3 text-slate-500" />
                    <span>Read-Only Feed</span>
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Campus Lost & Found Directory
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                Search verified listings from department desks across campus. If you lost an item, browse below or visit your department head desk to file a claim.
              </p>
            </div>

            {/* Role architecture info card for students */}
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600 max-w-xs shadow-2xs">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">Staff & Dept Heads:</span>
                    <p className="mt-0.5 text-[11px] leading-normal text-slate-500">
                      Need to register or upload newly turned-in items? Sign in to access your Department Head portal.
                    </p>
                    <Link
                      to="/login"
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline underline-offset-2"
                    >
                      Staff & Admin Sign In →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-100 pt-6 max-w-xl text-xs sm:text-sm">
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-bold text-slate-900">{totalLost}</span>
              <span className="text-slate-500 text-xs">Lost Inquiries</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-bold text-emerald-600">{totalFound}</span>
              <span className="text-slate-500 text-xs">Items Turned In</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-bold text-indigo-600">{totalResolved}</span>
              <span className="text-slate-500 text-xs">Returned to Owners</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Search & Filter Controls */}
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          {/* Top row: search + type toggles */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search items by keyword, location, or serial details..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 transition-colors"
              />
            </div>

            {/* Type buttons */}
            <div className="flex items-center rounded-lg border border-slate-200 p-1 bg-slate-50 w-full sm:w-auto self-stretch">
              <button
                onClick={() => setTypeFilter('all')}
                className={`flex-1 sm:flex-initial rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  typeFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Items
              </button>
              <button
                onClick={() => setTypeFilter('lost')}
                className={`flex-1 sm:flex-initial rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  typeFilter === 'lost'
                    ? 'bg-white text-amber-800 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lost Only
              </button>
              <button
                onClick={() => setTypeFilter('found')}
                className={`flex-1 sm:flex-initial rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  typeFilter === 'found'
                    ? 'bg-white text-emerald-800 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Found Only
              </button>
            </div>
          </div>

          {/* Categories chip list */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
            <span className="text-slate-400 font-medium mr-1 flex items-center gap-1 shrink-0">
              <Filter className="h-3 w-3" /> Filter:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1 whitespace-nowrap font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Header */}
        <div className="mt-6 flex items-center justify-between text-xs text-slate-500 px-1">
          <span>
            Showing <strong className="text-slate-800">{filteredItems.length}</strong> items in directory
          </span>
          {(searchQuery || selectedCategory !== 'All' || typeFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('All')
                setTypeFilter('all')
              }}
              className="text-indigo-600 hover:underline font-medium"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-900">No matching items found</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              We couldn't find any belongings matching your current search criteria.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default StudentFeed
