'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { loginUser } from '@/lib/store'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    setTimeout(() => {
      const result = loginUser(form.identifier, form.password)
      if (result.error) { setError(result.error); setLoading(false) }
      else router.push('/dashboard')
    }, 600)
  }

  const demo = () => {
    setLoading(true)
    const { registerUser, loginUser } = require('@/lib/store')
    // Create demo account if not exists
    registerUser({ username: 'DemoPlayer', email: 'demo@nexus.gg', password: 'demo123' })
    const result = loginUser('demo@nexus.gg', 'demo123')
    if (result.user) router.push('/dashboard')
    else setLoading(false)
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center relative overflow-hidden">
      {/* BG */}
      <div className="fixed inset-0 bg-grid opacity-20" />
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900/20 via-dark-900 to-purple-900/20" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">N</div>
            <span className="font-display text-2xl font-bold text-white tracking-wider">NEXUS</span>
          </Link>
          <h1 className="font-display text-4xl font-bold text-white">Welcome Back</h1>
          <p className="text-slate-400 mt-2">Sign in to your account</p>
        </div>

        <div className="card-dark rounded-2xl p-8">
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-slate-400 mb-2">Username or Email</label>
              <input value={form.identifier} onChange={e => setForm({ ...form, identifier: e.target.value })}
                className="input-dark w-full px-4 py-3 rounded-xl text-sm" placeholder="Enter username or email" required />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Password</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="input-dark w-full px-4 py-3 rounded-xl text-sm" placeholder="Enter password" required />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-600" />
                Remember me
              </label>
              <a href="#" className="text-blue-400 hover:text-blue-300">Forgot password?</a>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 rounded-xl font-bold text-base relative z-10 disabled:opacity-50">
              {loading ? '...' : 'Sign In →'}
            </button>
          </form>

          <div className="mt-4 flex gap-3">
            <button onClick={demo} className="btn-outline flex-1 py-3 rounded-xl text-sm font-semibold">
              🎮 Try Demo
            </button>
          </div>

          <p className="text-center text-slate-500 text-sm mt-6">
            No account?{' '}
            <Link href="/auth/register" className="text-blue-400 hover:text-blue-300 font-semibold">Register free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
