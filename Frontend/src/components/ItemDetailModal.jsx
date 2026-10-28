import React, { useEffect, useRef } from 'react'
import { X, MapPin, Calendar, Tag, User, Mail, Building2, BadgeCheck, Phone } from 'lucide-react'
import { users } from '../data/dummyData'

/**
 * ItemDetailModal
 * Full-screen overlay showing complete item details + dept head contact info.
 *
 * Props:
 *  - item    : item object | null — controls open/closed state
 *  - onClose : callback to close the modal
 */
const ItemDetailModal = ({ item, onClose }) => {
  const overlayRef = useRef(null)

  // Resolve the posting dept head from users array
  const postedByUser = item ? users.find((u) => u.id === item.postedBy) : null

  // Trap focus + handle Esc key
  useEffect(() => {
    if (!item) return
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [item, onClose])

  // Click outside to close
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose()
  }

  if (!item) return null

  const isClaimed = item.status === 'claimed'

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm px-0 sm:px-4 py-0 sm:py-6"
      aria-modal="true"
      role="dialog"
      aria-label={`Details for ${item.title}`}
    >
      {/* Modal Panel */}
      <div className="relative w-full max-w-xl max-h-[95dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl">

        {/* ── Cover image ─────────────────────────────────────────── */}
        <div className="relative h-52 sm:h-60 w-full overflow-hidden rounded-t-3xl sm:rounded-t-2xl bg-slate-100">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1586769852044-692d6e3703f0?w=600&auto=format&fit=crop'
            }}
          />
          {/* Gradient overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

          {/* Status pill on image */}
          <span
            className={`absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm
              ${isClaimed ? 'bg-slate-700/80 text-white' : 'bg-emerald-500/90 text-white'}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
            {isClaimed ? 'Claimed' : 'Available to Claim'}
          </span>

          {/* Category on image */}
          <span className="absolute bottom-4 right-4 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-slate-700 shadow-sm">
            {item.category}
          </span>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm hover:bg-white transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4 text-slate-700" />
          </button>
        </div>

        {/* ── Body ────────────────────────────────────────────────── */}
        <div className="p-5 sm:p-6 space-y-5">

          {/* Item ID + Title */}
          <div>
            <span className="font-mono text-[10px] font-medium tracking-widest text-slate-400 uppercase">
              {item.id}
            </span>
            <h2 className="mt-1 text-lg font-bold leading-snug text-slate-900">
              {item.title}
            </h2>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-slate-600">
            {item.description}
          </p>

          {/* Key details grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3 border border-slate-100">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                Location Found
              </span>
              <span className="text-xs font-semibold text-slate-800 leading-snug">
                {item.locationFound}
              </span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3 border border-slate-100">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                Date Found
              </span>
              <span className="text-xs font-semibold text-slate-800">
                {new Date(item.dateFound).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3 border border-slate-100">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Tag className="h-3.5 w-3.5 text-indigo-400" />
                Category
              </span>
              <span className="text-xs font-semibold text-slate-800">{item.category}</span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3 border border-slate-100">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <BadgeCheck className="h-3.5 w-3.5 text-indigo-400" />
                Item Type
              </span>
              <span className="text-xs font-semibold capitalize text-slate-800">{item.type}</span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-100" />

          {/* Dept Head Contact Card */}
          {postedByUser && (
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
                Contact Department Head
              </h3>
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
                {/* Head name + dept */}
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
                    {postedByUser.avatarInitials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{postedByUser.name}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Building2 className="h-3 w-3 text-indigo-400" />
                      {postedByUser.department} Department
                    </p>
                  </div>
                </div>

                {/* Contact details */}
                <div className="space-y-2 border-t border-indigo-100 pt-3">
                  <a
                    href={`mailto:${postedByUser.email}?subject=Item Claim: ${item.title} (${item.id})`}
                    className="flex items-center gap-2 text-xs text-slate-700 hover:text-indigo-700 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                    <span className="font-medium">{postedByUser.email}</span>
                  </a>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                    <span>{postedByUser.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <User className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                    <span>Staff ID: <span className="font-mono">{postedByUser.staffId}</span></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CTA */}
          {!isClaimed && (
            <a
              href={`mailto:${postedByUser?.email ?? ''}?subject=Item Claim: ${item.title} (${item.id})`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-700 transition-colors"
            >
              <Mail className="h-4 w-4" />
              Email to Claim This Item
            </a>
          )}

          {isClaimed && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-xs text-slate-500">
              This item has already been claimed. Contact the dept. head if you believe this is your item.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ItemDetailModal
