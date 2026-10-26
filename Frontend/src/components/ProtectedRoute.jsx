import React from 'react'
import { Navigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ShieldAlert, ArrowLeft, RefreshCw, Compass } from 'lucide-react'

/**
 * ProtectedRoute Wrapper
 * Enforces role-based access control based on user authentication and dummy 'role' state.
 *
 * @param {React.ReactNode} children - The component to render if authorized
 * @param {Array<string>} allowedRoles - List of permitted roles (e.g. ['head'], ['admin'], or ['head', 'admin'])
 * @param {string} dummyRole - Optional dummy role override for testing
 */
export const ProtectedRoute = ({ children, allowedRoles = [], dummyRole = null }) => {
  const { isAuthenticated, role: authRole, user } = useAuth()
  const location = useLocation()

  // Resolve active role (prop override takes precedence, then context role, then user object role)
  const currentRole = dummyRole || authRole || user?.role || null

  // 1. Unauthenticated users are redirected to the shared login route
  if (!isAuthenticated && !dummyRole) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 2. Role Check: If allowedRoles is specified, verify current dummy role is permitted
  if (allowedRoles.length > 0 && (!currentRole || !allowedRoles.includes(currentRole))) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-slate-50">
        <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          {/* Icon */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-8 ring-rose-50/50">
            <ShieldAlert className="h-7 w-7" />
          </div>

          <h2 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
            Access Restricted
          </h2>

          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            You do not have permission to access this page. This route is restricted to authorized roles.
          </p>

          {/* Role Status Box */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Your Current Role:</span>
              <span className="inline-flex items-center rounded-md bg-rose-100 px-2 py-0.5 font-bold uppercase tracking-wider text-rose-800">
                {currentRole || 'Guest / Unassigned'}
              </span>
            </div>
            <div className="flex items-center justify-between py-1 pt-2">
              <span className="text-slate-500 font-medium">Required Role(s):</span>
              <span className="inline-flex items-center rounded-md bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800 uppercase tracking-wider">
                {allowedRoles.join(' or ')}
              </span>
            </div>
          </div>

          {/* Navigation Action Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Switch Role / Sign In</span>
            </Link>

            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Compass className="h-3.5 w-3.5 text-slate-500" />
              <span>Student Feed</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 3. User is authorized
  return children
}

export default ProtectedRoute
