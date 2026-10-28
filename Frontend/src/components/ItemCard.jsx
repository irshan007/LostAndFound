import React from 'react'
import { MapPin, Calendar, ArrowUpRight } from 'lucide-react'

/**
 * ItemCard
 * Image-first card for the public StudentFeed grid.
 *
 * Props:
 *  - item     : item object from dummyData.js
 *  - onOpen   : callback(item) — opens the detail modal
 *  - isAdmin  : (optional) shows admin controls instead of modal trigger
 *  - onStatusChange / onDeleteItem : admin-only handlers
 */
export const ItemCard = ({ item, onOpen, isAdmin = false, onStatusChange, onDeleteItem }) => {
  const isClaimed = item.status === 'claimed'

  return (
    <article
      onClick={() => !isAdmin && onOpen?.(item)}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all duration-300
        ${!isAdmin ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300' : ''}
        ${isClaimed ? 'border-slate-200 opacity-75' : 'border-slate-200'}`}
    >
      {/* ── Cover Image ─────────────────────────────────────────── */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1586769852044-692d6e3703f0?w=600&auto=format&fit=crop'
          }}
        />

        {/* Status badge — top-left */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm
            ${isClaimed
              ? 'bg-slate-800/80 text-slate-200'
              : 'bg-emerald-500/90 text-white'}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${isClaimed ? 'bg-slate-300' : 'bg-white'}`} />
          {isClaimed ? 'Claimed' : 'Available'}
        </span>

        {/* Category chip — top-right */}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-sm">
          {item.category}
        </span>

        {/* Arrow icon on hover — public mode */}
        {!isAdmin && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-colors duration-300 group-hover:bg-slate-900/10">
            <div className="flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="h-4 w-4 text-slate-800" />
            </div>
          </div>
        )}
      </div>

      {/* ── Card Body ───────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        {/* Item ID */}
        <span className="font-mono text-[10px] font-medium tracking-widest text-slate-400 uppercase">
          {item.id}
        </span>

        {/* Title */}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 group-hover:text-indigo-700 transition-colors">
          {item.title}
        </h3>

        {/* Meta row */}
        <div className="mt-auto flex items-center justify-between pt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{item.locationFound}</span>
          </span>
          <span className="ml-2 flex shrink-0 items-center gap-1 text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(item.dateFound).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
            })}
          </span>
        </div>

        {/* Admin controls */}
        {isAdmin && (
          <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
            <button
              onClick={() => onStatusChange?.(item.id, item.status === 'active' ? 'claimed' : 'active')}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors
                ${item.status === 'active'
                  ? 'bg-slate-900 text-white hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {item.status === 'active' ? 'Mark Claimed' : 'Reopen'}
            </button>
            <button
              onClick={() => onDeleteItem?.(item.id)}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

export default ItemCard
