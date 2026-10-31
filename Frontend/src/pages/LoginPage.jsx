import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Lock, User, KeyRound, ArrowLeft } from 'lucide-react'

export const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const role = await login(username.trim(), password)

      if (!role) {
        setError('Invalid username or password. Please try again.')
        return
      }

      switch (role) {
        case 'superadmin':
          navigate('/superadmin/dashboard')
          break
        case 'depthead':
          navigate('/admin/dashboard')
          break
        case 'student':
          navigate('/feed')
          break
        default:
          setError('Unrecognized user role. Access denied.')
      }
    } catch (err) {
      setError(err?.message || 'Login failed. Please check your credentials.')
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-dark-bg px-4 py-10 sm:px-6">
      <section className="glass-card w-full max-w-md p-10">
        {/* Brand Icon & Heading */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border text-primary-green shadow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
            Sign In to Campus Portal
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Enter your credentials to access your campus dashboard.
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main"
            >
              Username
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
                placeholder="Enter your username"
                className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3.5 pl-10 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
              />
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-main"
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
                placeholder="Enter your password"
                className="w-full rounded-xl border border-glass-border bg-black/40 px-4 py-3.5 pl-10 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-1 focus:ring-soft-mint"
              />
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full rounded-full bg-primary-green py-3.5 text-sm font-bold text-black transition-all duration-300 hover:bg-soft-mint hover:shadow-[0_0_20px_rgba(127,224,161,0.35)] focus:outline-none focus:ring-2 focus:ring-soft-mint/40 cursor-pointer shadow-sm"
            >
              Login
            </button>
          </div>
        </form>

        {/* Error notification below form */}
        {error && (
          <p
            role="alert"
            className="mt-4 text-center text-sm font-medium text-red-400"
          >
            {error}
          </p>
        )}

        {/* Footer info */}
        <div className="mt-8 text-center border-t border-glass-border pt-6">
          <p className="text-xs text-text-muted">
            Lost &amp; Found Campus Portal · Secure Multi-Role Access
          </p>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
