import React, { useEffect, useRef } from 'react'
import { X, MapPin, Calendar, Tag, User, Mail, Building2, BadgeCheck, Phone, Package } from 'lucide-react'
import { users } from '../data/dummyData'

/**
 * ItemDetailModal
 * Full-screen overlay showing complete item details + dept head contact info.
 */
const ItemDetailModal = ({ item, onClose }) => {
  const overlayRef = useRef(null)

  // Resolve the posting dept head from users array
  const postedByUser = item
    ? users.find((u) => u.id === item.postedBy || u.department === item.department)
    : null

  // Trap focus + handle Esc key
  useEffect(() => {
    if (!item) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [item, onClose])

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose()
  }

  if (!item) return null

  const isClaimed = item.status === 'claimed'
  const imageSrc = item.imageUrl || item.imageFile
  const locationText = item.location || item.foundAt || 'Campus Grounds'
  const dateText = item.date || item.dateFound
  const departmentName = item.department || postedByUser?.department || 'Campus Department'
  const pickupLocation =
    item.currentPickupBlock || `${departmentName} Department Custody Desk`

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm px-0 sm:px-4 py-0 sm:py-6"
      aria-modal="true"
      role="dialog"
      aria-label={`Details for ${item.title}`}
    >
      {/* Modal Panel */}
      <div className="relative w-full max-w-4xl max-h-[95dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl glass-card bg-dark-bg/95 border border-glass-border shadow-2xl">

        {/* ── Cover image ─────────────────────────────────────────── */}
        <div className="relative h-52 sm:h-64 w-full overflow-hidden rounded-t-3xl bg-dark-bg/80">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-primary-green/40">
              <Package className="h-16 w-16" strokeWidth={1.25} />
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
            {item.category || departmentName}
          </span>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-glass-border bg-dark-bg/80 shadow-sm hover:bg-glass-surface transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4 text-white" />
          </button>
        </div>

        {/* ── Body ────────────────────────────────────────────────── */}
        <div className="space-y-6 p-6 sm:p-8">

          {/* Item ID + Title */}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-medium tracking-widest text-text-muted uppercase">
                {item.id}
              </span>
              <span className="rounded-full border border-primary-green/30 bg-primary-green/10 px-2 py-0.5 text-[9px] font-semibold text-soft-mint uppercase">
                {departmentName}
              </span>
            </div>
            <h2 className="mt-1 text-2xl font-bold leading-snug text-white">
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
                    Date Logged
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {dateText
                      ? new Date(dateText).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'Recently'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 rounded-xl border border-glass-border bg-glass-surface p-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <Tag className="h-3.5 w-3.5 text-primary-green" />
                    Category
                  </span>
                  <span className="text-xs font-semibold text-white">{item.category || 'General'}</span>
                </div>
                <div className="col-span-2 flex flex-col gap-1 rounded-xl border border-glass-border bg-glass-surface p-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <BadgeCheck className="h-3.5 w-3.5 text-primary-green" />
                    Campus Department
                  </span>
                  <span className="text-xs font-semibold text-white">{departmentName}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                  <MapPin className="h-3.5 w-3.5 text-primary-green" />
                  Where Item Was Found
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-white">
                  {locationText}
                </p>
              </div>

              <div className="rounded-2xl border border-glass-border bg-glass-surface p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-soft-mint">
                  <Building2 className="h-4 w-4 text-primary-green" />
                  Pickup &amp; Claim Instructions
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  Present your campus ID and collect your item at:
                </p>
                <p className="mt-1.5 text-base font-bold leading-snug text-white">
                  {pickupLocation}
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
                Authorized Department Custodian
              </h3>
              <div className="rounded-2xl border border-glass-border bg-glass-surface p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-green text-sm font-bold text-black shadow-sm">
                    {postedByUser.avatarInitials || 'DH'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{postedByUser.name}</p>
                    <p className="flex items-center gap-1 text-xs text-text-muted">
                      <Building2 className="h-3 w-3 text-soft-mint" />
                      {postedByUser.department} Department Head
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-glass-border pt-3">
                  <a
                    href={`mailto:${postedByUser.email}?subject=Lost Item Claim: ${item.title} (${item.id})`}
                    className="flex items-center gap-2 text-xs text-soft-mint hover:text-white transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-primary-green" />
                    <span className="font-medium">{postedByUser.email}</span>
                  </a>
                  {postedByUser.phone && (
                    <div className="flex items-center gap-2 text-xs text-text-muted">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-primary-green" />
                      <span>{postedByUser.phone}</span>
                    </div>
                  )}
                  {postedByUser.staffId && (
                    <div className="flex items-center gap-2 text-xs text-text-muted">
                      <User className="h-3.5 w-3.5 shrink-0 text-primary-green" />
                      <span>Staff ID: <span className="font-mono text-white">{postedByUser.staffId}</span></span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          {!isClaimed && (
            <a
              href={`mailto:${postedByUser?.email ?? 'lostfound@campus.edu'}?subject=Lost Item Claim: ${item.title} (${item.id})`}
              className="btn-primary w-full py-3.5"
            >
              <Mail className="h-4 w-4" />
              Email Custodian to Verify &amp; Claim Item
            </a>
          )}

          {isClaimed && (
            <div className="rounded-xl border border-glass-border bg-glass-surface p-3 text-center text-xs text-text-muted">
              This item has been claimed by its owner. Contact the department office if you require clarification.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ItemDetailModal
