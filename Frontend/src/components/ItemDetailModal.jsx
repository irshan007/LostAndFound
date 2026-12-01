import React, { useEffect, useRef, useState } from 'react'
import { X, MapPin, Navigation, Package, CheckCircle2 } from 'lucide-react'

const ItemDetailModal = ({ item, onClose }) => {
  const overlayRef = useRef(null)
  const [failedSrc, setFailedSrc] = useState(null)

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

  const candidateSrc = item.imageFile || item.imageUrl || null
  const imageSrc = candidateSrc && candidateSrc !== failedSrc ? candidateSrc : null
  const isClaimed = (item.status || '').toLowerCase() === 'claimed'

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-[3px] p-0 sm:p-4"
      aria-modal="true"
      role="dialog"
      aria-label={`Details for ${item.title}`}
    >
      <div className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-indigo-500/10">
        {/* Cover image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-indigo-50 to-violet-50">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={item.title}
              className="h-full w-full object-cover"
              onError={() => setFailedSrc(candidateSrc)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 border border-indigo-100">
                <Package className="h-8 w-8 text-indigo-400" strokeWidth={1.3} />
              </div>
              <span className="text-xs font-medium text-indigo-400">No photo provided</span>
            </div>
          )}

          <button
            onClick={onClose}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-slate-700 border border-slate-200 shadow-sm hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-slate-500 tabular-nums truncate max-w-[50%]">
                {item.id}
              </span>
              <span className={`${isClaimed ? 'badge-claimed' : 'badge-available'} gap-1`}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isClaimed ? 'Claimed' : 'Available for pickup'}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold leading-snug text-slate-900 break-words">
              {item.title}
            </h2>
          </div>

          {/* Found location */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-600">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Where it was found</p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">{item.foundAt}</p>
              </div>
            </div>
          </div>

          {/* Pickup location */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Navigation className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-700">Pickup Location</p>
                <p className="mt-0.5 text-base font-bold text-slate-900">
                  {item.currentPickupBlock}
                </p>
                <p className="mt-1.5 text-xs text-indigo-600/80">
                  Bring your student ID card to verify ownership and collect this item.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-1 flex justify-end">
            <button onClick={onClose} className="btn-secondary w-full sm:w-auto">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ItemDetailModal
