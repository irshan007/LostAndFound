import React, { useState } from 'react'
import { MapPin, Calendar, Tag, Mail, User, CheckCircle2, AlertCircle } from 'lucide-react'

export const ItemCard = ({ item, onStatusChange, isAdmin = false }) => {
  const [showDetails, setShowDetails] = useState(false)

  const isLost = item.type === 'lost'

  const getStatusBadge = () => {
    switch (item.status) {
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            <CheckCircle2 className="h-3 w-3 text-slate-500" />
            Resolved
          </span>
        )
      case 'claimed':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
            Claim Pending
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            Active Listing
          </span>
        )
    }
  }

  return (
    <div className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm">
      <div>
        {/* Top badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                isLost
                  ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                  : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
              }`}
            >
              {isLost ? 'Lost Item' : 'Found Item'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono">
              {item.id}
            </span>
          </div>
          {getStatusBadge()}
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
          {item.title}
        </h3>

        {/* Description */}
        <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {/* Meta Info */}
        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{item.date}</span>
            </div>
            <div className="flex items-center gap-1">
              <Tag className="h-3.5 w-3.5 text-slate-400" />
              <span>{item.category}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs font-medium text-slate-600 hover:text-slate-900 underline-offset-2 hover:underline"
        >
          {showDetails ? 'Hide details' : 'Contact & Details'}
        </button>

        {isAdmin ? (
          <div className="flex items-center gap-1.5">
            {item.status !== 'resolved' && (
              <button
                onClick={() => onStatusChange(item.id, 'resolved')}
                className="rounded px-2.5 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                Resolve
              </button>
            )}
            {item.status === 'open' && (
              <button
                onClick={() => onStatusChange(item.id, 'claimed')}
                className="rounded px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
              >
                Mark Claimed
              </button>
            )}
            {item.status !== 'open' && (
              <button
                onClick={() => onStatusChange(item.id, 'open')}
                className="rounded px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Reopen
              </button>
            )}
          </div>
        ) : (
          <a
            href={`mailto:${item.contactEmail}?subject=Inquiry regarding: ${item.title} (${item.id})`}
            className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors shadow-2xs"
          >
            <Mail className="h-3 w-3" />
            Claim / Contact
          </a>
        )}
      </div>

      {/* Expandable details */}
      {showDetails && (
        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 border border-slate-100 space-y-1.5 animate-fadeIn">
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <User className="h-3.5 w-3.5 text-slate-500" />
            <span>Contact Person: {item.contactName} ({item.reportedBy})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-mono">{item.contactEmail}</span>
          </div>
          <p className="text-slate-500 pt-1 text-[11px] leading-relaxed">
            Note: Proof of ownership or identifying serial details required when claiming electronics or official IDs.
          </p>
        </div>
      )}
    </div>
  )
}

export default ItemCard
