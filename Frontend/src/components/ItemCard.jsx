import React from 'react'
import { MapPin, Building2, Package, ArrowUpRight } from 'lucide-react'

const ItemCard = ({ item, onOpen }) => {
  const [imgError, setImgError] = React.useState(false)
  const imageSrc = !imgError && (item.imageFile || item.imageUrl) ? (item.imageFile || item.imageUrl) : null
  const isClaimed = (item.status || '').toLowerCase() === 'claimed'

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen?.(item)
    }
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen?.(item)}
      onKeyDown={handleKeyDown}
      className={`group relative flex flex-col overflow-hidden rounded-xl bg-white border border-slate-200 text-left cursor-pointer transition-all duration-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/8 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
        isClaimed ? 'opacity-90' : ''
      }`}
      aria-label={`View details for ${item.title}`}
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-indigo-50 to-violet-50">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={item.title}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              isClaimed ? 'grayscale-[30%]' : ''
            }`}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 border border-indigo-100">
              <Package className="h-6 w-6 text-indigo-400" strokeWidth={1.5} />
            </div>
            <span className="text-xs font-medium text-indigo-400">No photo available</span>
          </div>
        )}

        {/* Hover arrow */}
        <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-indigo-600 border border-indigo-100 shadow-sm opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className="font-mono text-[11px] font-medium text-slate-500 tabular-nums truncate max-w-[55%]"
            title={item.id}
          >
            {item.id?.length > 12 ? `${item.id.slice(0, 6)}…${item.id.slice(-4)}` : item.id}
          </span>
          <span className={isClaimed ? 'badge-claimed' : 'badge-available'}>
            {isClaimed ? 'Claimed' : 'Ready for pickup'}
          </span>
        </div>

        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-indigo-700 transition-colors">
          {item.title}
        </h3>

        <div className="mt-auto space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{item.foundAt}</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span className="truncate">Pickup: {item.currentPickupBlock}</span>
          </div>
        </div>
      </div>
    </article>
  )
}

export default ItemCard
