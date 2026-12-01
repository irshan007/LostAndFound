import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { Compass, User, KeyRound, AlertCircle, ArrowRight } from 'lucide-react'

const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login, currentUser, authLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (authLoading || !currentUser) return
    if (currentUser.role === 'student') navigate('/feed', { replace: true })
    else if (currentUser.role === 'depthead') navigate('/admin/dashboard', { replace: true })
  }, [authLoading, currentUser, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const user = await login(username, password)

      if (!user) {
        setError('Invalid username or password. Please check your credentials and try again.')
        setIsLoading(false)
        return
      }

      if (user.role === 'student') {
        navigate('/feed', { replace: true })
        return
      }
      if (user.role === 'depthead') {
        navigate('/admin/dashboard', { replace: true })
        return
      }
      setError('Unrecognised role. Access denied.')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const fillDemo = (u, p) => {
    setUsername(u)
    setPassword(p)
    setError('')
  }

  return (
    <main className="flex min-h-screen bg-gradient-brand">
      {/* Left decorative panel – visible on large screens */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-hero relative overflow-hidden items-center justify-center">
        {/* Decorative circles */}
        <div className="absolute top-20 -left-16 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-20 right-10 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 h-40 w-40 rounded-full bg-teal-400/10 blur-2xl" />

        <div className="relative z-10 max-w-md px-12 text-white">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/20">
            <Compass className="h-7 w-7 text-indigo-300" />
          </div>
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Lost something<br />on campus?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-indigo-200">
            Our campus recovery system helps students and departments reunite lost items with their owners — quickly and reliably.
          </p>

          <div className="mt-10 space-y-3">
            {[
              'Browse found items instantly',
              'Get notified when your item is located',
              'Pick up at your nearest department desk',
            ].map((text) => (
              <div key={text} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/30 text-indigo-200">
                  <ArrowRight className="h-3 w-3" />
                </span>
                <span className="text-sm text-indigo-100">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Login form */}
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <section className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto lg:mx-0 mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <Compass className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Sign in to access the Campus Lost &amp; Found portal.
            </p>
          </div>

          {/* Form card */}
          <div className="surface-card p-6 sm:p-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="username" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Username or Email
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. student or cse_head"
                    className="input-field"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full"
              >
                {isLoading ? 'Signing in…' : 'Sign In'}
                {!isLoading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {/* Demo credentials — Vite DEV only */}
            {import.meta.env.DEV && (
              <div className="mt-6 border-t border-slate-200 pt-5">
                <p className="mb-3 text-xs font-medium text-slate-500">
                  Demo accounts — click to auto-fill
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fillDemo('student', '123')}
                    className="group rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-2.5 text-left transition-all duration-200 hover:border-indigo-300 hover:bg-indigo-50 hover:shadow-sm cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-indigo-700 group-hover:text-indigo-800">Student</div>
                    <div className="mt-0.5 font-mono text-[11px] text-indigo-500/80">student / 123</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('cse_head', '123')}
                    className="group rounded-lg border border-violet-100 bg-violet-50/50 px-3 py-2.5 text-left transition-all duration-200 hover:border-violet-300 hover:bg-violet-50 hover:shadow-sm cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-violet-700 group-hover:text-violet-800">Dept Head</div>
                    <div className="mt-0.5 font-mono text-[11px] text-violet-500/80">cse_head / 123</div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

export default LoginPage
