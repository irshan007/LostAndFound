import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { Lock, User, KeyRound, Sparkles } from 'lucide-react'

export const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login, currentUser } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'super_admin' || currentUser.role === 'superadmin') {
        navigate('/superadmin/dashboard', { replace: true })
      } else if (currentUser.role === 'dept_head' || currentUser.role === 'depthead') {
        navigate('/admin/dashboard', { replace: true })
      } else if (currentUser.role === 'student') {
        navigate('/feed', { replace: true })
      }
    }
  }, [currentUser, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const role = await login(username.trim(), password)

      if (!role) {
        setError('Invalid username/email or password. Please try again.')
        setIsLoading(false)
        return
      }

      switch (role) {
        case 'super_admin':
        case 'superadmin':
          navigate('/superadmin/dashboard', { replace: true })
          break
        case 'dept_head':
        case 'depthead':
          navigate('/admin/dashboard', { replace: true })
          break
        case 'student':
          navigate('/feed', { replace: true })
          break
        default:
          setError('Unrecognized user role. Access denied.')
      }
    } catch (err) {
      setError(err?.message || 'Login failed. Please check your credentials.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFillDemo = (demoUser, demoPass) => {
    setUsername(demoUser)
    setPassword(demoPass)
    setError('')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-dark-bg px-4 py-10 sm:px-6">
      <section className="glass-card w-full max-w-md p-8 sm:p-10">
        {/* Brand Icon & Heading */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border text-primary-green shadow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
            Sign In to Campus Portal
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Enter your credentials to access your campus lost &amp; found dashboard.
          </p>
        </div>

        {/* Demo Quick Select */}
        <div className="mt-6 rounded-2xl border border-glass-border bg-glass-surface/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-soft-mint mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Quick Demo Logins (Click to autofill)</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handleFillDemo('student', '123')}
              className="rounded-lg border border-glass-border bg-glass-surface px-2 py-1.5 text-center text-text-main hover:border-soft-mint hover:text-soft-mint transition-colors cursor-pointer"
            >
              <div className="font-semibold">Student</div>
              <div className="text-[10px] text-text-muted">student/123</div>
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('cse_head', '123')}
              className="rounded-lg border border-glass-border bg-glass-surface px-2 py-1.5 text-center text-text-main hover:border-soft-mint hover:text-soft-mint transition-colors cursor-pointer"
            >
              <div className="font-semibold">Dept Head</div>
              <div className="text-[10px] text-text-muted">cse_head/123</div>
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('super', '123')}
              className="rounded-lg border border-glass-border bg-glass-surface px-2 py-1.5 text-center text-text-main hover:border-soft-mint hover:text-soft-mint transition-colors cursor-pointer"
            >
              <div className="font-semibold">Super Admin</div>
              <div className="text-[10px] text-text-muted">super/123</div>
            </button>
          </div>
        </div>

        {/* Form */}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-main"
            >
              Username or Campus Email
            </label>
            <div className="relative">
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. student or cse_head"
                className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 pl-10 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
              />
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-main"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (e.g. 123)"
                className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3 pl-10 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
              />
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-full bg-primary-green py-3 text-sm font-bold text-black transition-all duration-300 hover:bg-soft-mint hover:shadow-[0_0_20px_rgba(127,224,161,0.35)] focus:outline-none focus:ring-2 focus:ring-soft-mint/40 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
        </form>

        {/* Error notification below form */}
        {error && (
          <p
            role="alert"
            className="mt-4 text-center text-sm font-medium text-rose-400"
          >
            {error}
          </p>
        )}

        {/* Footer info */}
        <div className="mt-8 text-center border-t border-glass-border pt-5">
          <p className="text-xs text-text-muted">
            Lost &amp; Found Campus Portal · Multi-Role Security
          </p>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
