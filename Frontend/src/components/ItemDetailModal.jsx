import React, { useEffect, useRef } from 'react'
import { X, MapPin, Calendar, Tag, User, Mail, Building2, BadgeCheck, Phone, Package } from 'lucide-react'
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
      <div className="relative w-full max-w-4xl max-h-[95dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl glass-card bg-dark-bg/95 border border-glass-border shadow-2xl">

        {/* ── Cover image ─────────────────────────────────────────── */}
        <div className="relative h-52 sm:h-60 w-full overflow-hidden rounded-t-3xl bg-dark-bg/80">
          {item.imageFile ? (
            <img
              src={item.imageFile}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-primary-green/40">
              <Package className="h-14 w-14" strokeWidth={1.25} />
            </div>
          )}
          {/* Gradient overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-transparent" />

          {/* Status pill on image */}
          <span
            className={`absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm
              ${isClaimed ? 'border border-glass-border bg-dark-bg/80 text-text-muted' : 'bg-primary-green text-black'}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
            {isClaimed ? 'Claimed' : 'Available to Claim'}
          </span>

          {/* Category on image */}
          <span className="absolute bottom-4 right-4 rounded-full border border-glass-border bg-dark-bg/80 px-2.5 py-0.5 text-xs font-medium text-soft-mint shadow-sm backdrop-blur-sm">
            {item.category}
          </span>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-glass-border bg-dark-bg/80 shadow-sm hover:bg-glass-surface transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4 text-white" />
          </button>
        </div>

        {/* ── Body ────────────────────────────────────────────────── */}
        <div className="space-y-5 p-5 sm:p-8">

          {/* Item ID + Title */}
          <div>
            <span className="font-mono text-[10px] font-medium tracking-widest text-text-muted uppercase">
              {item.id}
            </span>
            <h2 className="mt-1 text-lg font-bold leading-snug text-white">
              {item.title}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-text-muted">
                {item.description}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1 rounded-xl border border-glass-border bg-glass-surface p-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <Calendar className="h-3.5 w-3.5 text-primary-green" />
                    Date Found
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {new Date(item.dateFound).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex flex-col gap-1 rounded-xl border border-glass-border bg-glass-surface p-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <Tag className="h-3.5 w-3.5 text-primary-green" />
                    Category
                  </span>
                  <span className="text-xs font-semibold text-white">{item.category}</span>
                </div>
                <div className="col-span-2 flex flex-col gap-1 rounded-xl border border-glass-border bg-glass-surface p-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <BadgeCheck className="h-3.5 w-3.5 text-primary-green" />
                    Item Type
                  </span>
                  <span className="text-xs font-semibold capitalize text-white">{item.type}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                  <MapPin className="h-3.5 w-3.5 text-primary-green" />
                  Found At
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-white">
                  {item.foundAt}
                </p>
              </div>

              <div className="rounded-2xl border border-glass-border bg-glass-surface p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-soft-mint">
                  <Building2 className="h-4 w-4 text-primary-green" />
                  Pickup Instructions
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  Visit this location to claim your item:
                </p>
                <p className="mt-1 text-base font-bold leading-snug text-white">
                  {item.currentPickupBlock}
                </p>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-glass-border" />

          {/* Dept Head Contact Card */}
          {postedByUser && (
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-text-muted">
                Contact Department Head
              </h3>
              <div className="rounded-2xl border border-glass-border bg-glass-surface p-4 space-y-3">
                {/* Head name + dept */}
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-green text-sm font-bold text-black shadow-sm">
                    {postedByUser.avatarInitials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{postedByUser.name}</p>
                    <p className="flex items-center gap-1 text-xs text-text-muted">
                      <Building2 className="h-3 w-3 text-soft-mint" />
                      {postedByUser.department} Department
                    </p>
                  </div>
                </div>

                {/* Contact details */}
                <div className="space-y-2 border-t border-glass-border pt-3">
                  <a
                    href={`mailto:${postedByUser.email}?subject=Item Claim: ${item.title} (${item.id})`}
                    className="flex items-center gap-2 text-xs text-soft-mint hover:text-white transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-primary-green" />
                    <span className="font-medium">{postedByUser.email}</span>
                  </a>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-primary-green" />
                    <span>{postedByUser.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <User className="h-3.5 w-3.5 shrink-0 text-primary-green" />
                    <span>Staff ID: <span className="font-mono text-white">{postedByUser.staffId}</span></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CTA */}
          {!isClaimed && (
            <a
              href={`mailto:${postedByUser?.email ?? ''}?subject=Item Claim: ${item.title} (${item.id})`}
              className="btn-primary w-full py-3.5"
            >
              <Mail className="h-4 w-4" />
              Email to Claim This Item
            </a>
          )}

          {isClaimed && (
            <div className="rounded-xl border border-glass-border bg-glass-surface p-3 text-center text-xs text-text-muted">
              This item has already been claimed. Contact the dept. head if you believe this is your item.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ItemDetailModal
