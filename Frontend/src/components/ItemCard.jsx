import React from 'react'
import { MapPin, Calendar, ArrowUpRight, CheckCircle2, RotateCcw, Trash2, Package } from 'lucide-react'
import { users } from '../data/dummyData'

/**
 * ItemCard
 * Premium glassmorphic card for the public StudentFeed grid.
 *
 * Props:
 *  - item              : item object from dummyData.js
 *  - onOpen            : callback(item) — opens the detail modal (public mode)
 *  - isAdmin           : (optional) shows admin controls instead of modal trigger
 *  - onStatusChange    : admin-only handler (id, newStatus)
 *  - onDeleteItem      : admin-only handler (id)
 */
export const ItemCard = ({ item, onOpen, isAdmin = false, onStatusChange, onDeleteItem }) => {
  const isClaimed = item.status === 'claimed'
  const postedUser = users.find((u) => u.id === item.postedBy)
  const departmentName = postedUser?.department || item.category

  return (
    <article
      onClick={() => !isAdmin && onOpen?.(item)}
      className={`glass-card group relative flex flex-col overflow-hidden transition-all duration-300
        ${!isAdmin
          ? 'cursor-pointer hover:-translate-y-1.5 hover:border-soft-mint/30 hover:shadow-2xl'
          : ''
        }
        ${isClaimed ? 'opacity-80' : ''}`}
      aria-label={`${item.title} — ${isClaimed ? 'Claimed' : 'Available'}`}
    >

      {/* ════════════════════════════════════════════
          TOP HALF — Image with rounded-t-3xl
      ════════════════════════════════════════════ */}
      <div className="relative h-56 w-full overflow-hidden rounded-t-3xl bg-dark-bg/60">
        {item.imageFile ? (
          <img
            src={item.imageFile}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-primary-green/40">
            <Package className="h-14 w-14" strokeWidth={1.25} />
          </div>
        )}

        {/* ── Status badge — floats over the bottom-left image corner ── */}
        <span
          className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full border border-primary-green/30 bg-primary-green/10 px-3 py-1 text-[11px] font-semibold text-soft-mint shadow-sm backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-soft-mint animate-pulse" />
          {isClaimed ? 'Claimed' : 'Found'}
        </span>

        {/* Department name pill tag — top-right */}
        <span className="absolute right-3.5 top-3.5 inline-flex items-center rounded-full border border-primary-green/30 bg-primary-green/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-soft-mint uppercase shadow-sm backdrop-blur-md">
          {departmentName}
        </span>

        {/* ── Hover reveal: click-to-view arrow (public mode only) ── */}
        {!isAdmin && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-10 w-10 translate-y-3 items-center justify-center rounded-full bg-primary-green text-black opacity-0 shadow-lg ring-2 ring-soft-mint/30 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="h-4.5 w-4.5 text-black" strokeWidth={2.5} />
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════
          BOTTOM HALF — Content body
      ════════════════════════════════════════════ */}
      <div className="flex flex-1 flex-col gap-3 p-6">

        {/* Item ID — subtle monospaced label */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-medium tracking-widest text-text-muted uppercase">
            {item.id}
          </span>
          {item.category && item.category !== departmentName && (
            <span className="inline-flex items-center rounded-full border border-primary-green/30 bg-primary-green/10 px-2 py-0.5 text-[9px] font-semibold text-soft-mint uppercase">
              {item.category}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-text-main transition-colors duration-200 group-hover:text-soft-mint">
          {item.title}
        </h3>

        {/* ── Meta row: location + date ─────────────────── */}
        <div className="mt-auto flex items-center justify-between border-t border-glass-border pt-4 text-xs text-text-muted">
          {/* Location */}
          <span className="flex min-w-0 items-center gap-1.5 truncate text-text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-soft-mint" strokeWidth={2} />
            <span className="truncate text-text-muted">{item.foundAt}</span>
          </span>

          {/* Date */}
          <span className="ml-3 flex shrink-0 items-center gap-1 text-text-muted">
            <Calendar className="h-3.5 w-3.5 text-text-muted" strokeWidth={2} />
            <span className="text-text-muted">
              {new Date(item.dateFound).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
              })}
            </span>
          </span>
        </div>

        {/* ── Admin controls (only when isAdmin=true) ──────────── */}
        {isAdmin && (
          <div className="flex items-center gap-2 border-t border-glass-border pt-4">
            <button
              onClick={(e) => {
                e.stopPropagation()
                onStatusChange?.(item.id, isClaimed ? 'active' : 'claimed')
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-all active:scale-[0.97]
                ${isClaimed
                  ? 'btn-secondary py-2 text-xs'
                  : 'btn-primary py-2 text-xs'
                }`}
            >
              {isClaimed
                ? <><RotateCcw className="h-3.5 w-3.5" /> Reopen</>
                : <><CheckCircle2 className="h-3.5 w-3.5" /> Mark Claimed</>
              }
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDeleteItem?.(item.id)
              }}
              className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 transition-all hover:bg-rose-500/20 active:scale-[0.97]"
              title="Delete item"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

export default ItemCard
