import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Shield, KeyRound, Mail, ArrowLeft, ArrowRight, ShieldCheck, Sparkles, Building2 } from 'lucide-react'

export const Login = () => {
  const [selectedRole, setSelectedRole] = useState('head') // 'head' | 'admin'
  const [email, setEmail] = useState('head@campus.edu')
  const [password, setPassword] = useState('head123')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { login, isAuthenticated, role } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Update prefilled credentials when changing role tab
  const handleRoleTabChange = (targetRole) => {
    setSelectedRole(targetRole)
    setError('')
    if (targetRole === 'head') {
      setEmail('head@campus.edu')
      setPassword('head123')
    } else {
      setEmail('admin@campus.edu')
      setPassword('admin123')
    }
  }

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const destination =
        location.state?.from?.pathname ||
        (role === 'head' ? '/head/dashboard' : '/admin/dashboard')
      navigate(destination, { replace: true })
    }
  }, [isAuthenticated, role, navigate, location])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    setTimeout(() => {
      const res = login(email, password, selectedRole)
      if (res.success) {
        const destination =
          location.state?.from?.pathname ||
          (res.role === 'head' ? '/head/dashboard' : '/admin/dashboard')
        navigate(destination, { replace: true })
      } else {
        setError(res.message || 'Login failed. Please check your credentials.')
      }
      setIsLoading(false)
    }, 300)
  }

  const handleInstantLogin = (roleToLogin) => {
    setError('')
    setIsLoading(true)
    setTimeout(() => {
      const res = login(
        roleToLogin === 'head' ? 'head@campus.edu' : 'admin@campus.edu',
        roleToLogin === 'head' ? 'head123' : 'admin123',
        roleToLogin
      )
      if (res.success) {
        navigate(roleToLogin === 'head' ? '/head/dashboard' : '/admin/dashboard', {
          replace: true,
        })
      }
      setIsLoading(false)
    }, 200)
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50/70 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg space-y-6">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Student Feed
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Staff & Admin Auth
          </span>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Shield className="h-6 w-6 text-indigo-400" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Campus Staff & Admin Portal
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              Sign in with your authorized institutional role to manage items or administrative settings.
            </p>
          </div>

          {/* Quick Demo 1-Click Access Buttons */}
          <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-xs">
            <div className="flex items-center gap-1.5 text-indigo-900 font-semibold mb-2">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>Instant 1-Click Test Access (3-Tier Demo)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleInstantLogin('head')}
                disabled={isLoading}
                className="flex flex-col items-start p-2.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-left transition-all group shadow-2xs hover:border-indigo-300"
              >
                <div className="flex items-center gap-1.5 text-slate-900 font-semibold text-xs">
                  <Building2 className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Dept Head</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5">
                  Route: /head/dashboard
                </span>
                <span className="text-[10px] font-medium text-indigo-600 group-hover:translate-x-0.5 transition-transform mt-1 flex items-center gap-0.5">
                  Enter Portal →
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleInstantLogin('admin')}
                disabled={isLoading}
                className="flex flex-col items-start p-2.5 rounded-lg border border-purple-200 bg-white hover:bg-purple-50 text-left transition-all group shadow-2xs hover:border-purple-300"
              >
                <div className="flex items-center gap-1.5 text-slate-900 font-semibold text-xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                  <span>Super Admin</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5">
                  Route: /admin/dashboard
                </span>
                <span className="text-[10px] font-medium text-purple-600 group-hover:translate-x-0.5 transition-transform mt-1 flex items-center gap-0.5">
                  Enter Portal →
                </span>
              </button>
            </div>
          </div>

          {/* Role selector tabs */}
          <div className="mt-6">
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Your Access Tier
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleRoleTabChange('head')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                  selectedRole === 'head'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="h-3.5 w-3.5 text-indigo-600" />
                <span>Dept Head (Tier 2)</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleTabChange('admin')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                  selectedRole === 'admin'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                <span>Super Admin (Tier 3)</span>
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          {/* Standard Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder={
                    selectedRole === 'head' ? 'head@campus.edu' : 'admin@campus.edu'
                  }
                  className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isLoading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>
                    Sign in to {selectedRole === 'head' ? 'Dept Head' : 'Super Admin'} Dashboard
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer note on 3-tier architecture */}
          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <p className="text-[11px] text-slate-400">
              Role permissions: <strong className="text-slate-600">Students</strong> (Public read-only) •{' '}
              <strong className="text-slate-600">Dept Heads</strong> (Upload items) •{' '}
              <strong className="text-slate-600">Super Admins</strong> (Manage Dept Heads)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
