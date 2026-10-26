import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  ShieldCheck,
  Search,
  LogOut,
  Compass,
  Building2,
  Lock,
} from 'lucide-react'

export const Navbar = () => {
  const { isAuthenticated, logout, role, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm transition-transform group-hover:scale-105">
            <Compass className="h-5 w-5 text-indigo-400" />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              Campus Lost & Found
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5">
              3-Tier Portal
            </span>
          </div>
        </Link>

        {/* Navigation links */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {/* Public Student Feed */}
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
              isActive('/')
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Student Feed</span>
          </Link>

          {isAuthenticated ? (
            <>
              {/* Dept Head Dashboard Link (Visible to Dept Head and Super Admin) */}
              {(role === 'head' || role === 'admin') && (
                <Link
                  to="/head/dashboard"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    isActive('/head/dashboard')
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  <span>Dept Head</span>
                </Link>
              )}

              {/* Super Admin Dashboard Link (Visible to Super Admin) */}
              {role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    isActive('/admin/dashboard')
                      ? 'bg-purple-50 text-purple-700 border border-purple-200/80 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 text-purple-600" />
                  <span>Admin</span>
                </Link>
              )}

              <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

              {/* Current Role Pill */}
              <div className="hidden md:flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    role === 'admin'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {role === 'admin' ? 'Super Admin' : 'Dept Head'}
                </span>
                <span className="text-xs text-slate-500 truncate max-w-[120px]">
                  {user?.name?.split(' ')[0]}
                </span>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                title="Sign out of portal"
              >
                <LogOut className="h-3.5 w-3.5 text-slate-500" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            /* Shared Login Link when unauthenticated */
            <Link
              to="/login"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                isActive('/login')
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <Lock className="h-3.5 w-3.5 text-indigo-300" />
              <span>Staff & Admin Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
