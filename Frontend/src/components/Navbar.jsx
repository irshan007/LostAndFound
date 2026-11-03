import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  ShieldCheck,
  Search,
  LogOut,
  Compass,
  Building2,
  Lock,
} from 'lucide-react'

const normalizeRole = (role) => {
  if (!role) return ''
  const r = role.toLowerCase().trim()
  if (r === 'superadmin') return 'super_admin'
  if (r === 'depthead') return 'dept_head'
  return r
}

export const Navbar = () => {
  const { currentUser, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const isAuthenticated = Boolean(currentUser)
  const role = normalizeRole(currentUser?.role)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  const homeRoute =
    role === 'student'
      ? '/feed'
      : role === 'dept_head'
      ? '/admin/dashboard'
      : role === 'super_admin'
      ? '/superadmin/dashboard'
      : '/'

  const getRoleDisplayName = () => {
    if (role === 'super_admin') return 'Super Admin'
    if (role === 'dept_head') return 'Dept Head'
    if (role === 'student') return 'Student'
    return 'Guest'
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-dark-bg/80 border-b border-glass-border backdrop-blur-md transition-all">
      {/* ── Inner constraint ────────────────────────────────────────── */}
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-6 sm:px-8 lg:px-12">

        {/* ══════════════════════════════
            LEFT — Logo / Brand
        ══════════════════════════════ */}
        <Link
          to={homeRoute}
          className="group flex shrink-0 items-center gap-3"
          aria-label="Campus Lost & Found — home"
        >
          {/* Icon mark */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:border-soft-mint/40">
            <Compass className="h-5 w-5 text-primary-green" strokeWidth={2.2} />
            {/* Pulse dot */}
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-soft-mint opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary-green" />
            </span>
          </div>

          {/* Word mark */}
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-tight text-white transition-colors group-hover:text-soft-mint">
              Campus Lost &amp; Found
            </span>
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              3-Tier Portal
            </span>
          </div>
        </Link>

        {/* ══════════════════════════════
            CENTER — Nav links
        ══════════════════════════════ */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {/* Student view-only recovery feed */}
          {isAuthenticated && role === 'student' && (
            <NavLink to="/feed" active={isActive('/feed')}>
              <Search className="h-3.5 w-3.5" strokeWidth={2.2} />
              Browse Items
            </NavLink>
          )}

          {/* Dept Head — department item management */}
          {isAuthenticated && role === 'dept_head' && (
            <>
              <NavLink to="/admin/dashboard" active={isActive('/admin/dashboard')}>
                <Building2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                Department Hub
              </NavLink>
              <NavLink to="/feed" active={isActive('/feed')}>
                <Search className="h-3.5 w-3.5" strokeWidth={2.2} />
                Catalog Preview
              </NavLink>
            </>
          )}

          {/* Super Admin — system oversight & account provisioning */}
          {isAuthenticated && role === 'super_admin' && (
            <>
              <NavLink to="/superadmin/dashboard" active={isActive('/superadmin/dashboard')}>
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
                Admin Console
              </NavLink>
              <NavLink to="/admin/dashboard" active={isActive('/admin/dashboard')}>
                <Building2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                Department View
              </NavLink>
              <NavLink to="/feed" active={isActive('/feed')}>
                <Search className="h-3.5 w-3.5" strokeWidth={2.2} />
                Catalog Preview
              </NavLink>
            </>
          )}
        </nav>

        {/* ══════════════════════════════
            RIGHT — Actions
        ══════════════════════════════ */}
        <div className="flex shrink-0 items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* Role badge */}
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-glass-border bg-glass-surface px-3 py-1.5 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-primary-green" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-soft-mint">
                  {getRoleDisplayName()}
                </span>
                {currentUser?.name && (
                  <span className="text-[11px] text-text-muted truncate max-w-[120px]">
                    · {currentUser.name}
                  </span>
                )}
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-glass-surface px-4 py-2 text-xs font-semibold text-text-muted shadow-sm transition-all hover:border-rose-400/50 hover:bg-rose-500/10 hover:text-rose-400 active:scale-[0.97] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            /* ── Login CTA (unauthenticated) ── */
            <Link
              to="/"
              className="btn-secondary group inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.03] active:scale-[0.97]"
            >
              <Lock
                className="h-3.5 w-3.5 text-soft-mint transition-transform duration-300 group-hover:rotate-12"
                strokeWidth={2.5}
              />
              Sign In
            </Link>
          )}
        </div>

      </div>
    </header>
  )
}

/* ─── Reusable NavLink ─────────────────────────────────────────────────────── */
const NavLink = ({ to, active, children }) => (
  <Link
    to={to}
    className={`relative inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-xl
      ${active
        ? 'text-soft-mint font-semibold'
        : 'text-text-muted hover:text-white hover:bg-glass-surface'
      }`}
  >
    {children}
    {active && (
      <span className="absolute bottom-0.5 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-primary-green" />
    )}
  </Link>
)

export default Navbar
