'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { registerUser, setUser } from '@/lib/store'

const GAMES = ['Valorant', 'CS:GO', 'League of Legends', 'Dota 2', 'TFT', 'Other']

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', games: [] })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const toggleGame = (g) => {
    setForm(f => ({ ...f, games: f.games.includes(g) ? f.games.filter(x => x !== g) : [...f.games, g] }))
  }

  const handleSubmit = () => {
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    setTimeout(() => {
      const result = registerUser({ username: form.username, email: form.email, password: form.password, games: form.games })
      if (result.error) { setError(result.error); setLoading(false) }
      else { setUser(result.user); router.push('/dashboard') }
    }, 800)
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center relative overflow-hidden">
      <div className="fixed inset-0 bg-grid opacity-20" />
      <div className="fixed inset-0 bg-gradient-to-br from-purple-900/20 via-dark-900 to-blue-900/20" />

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">N</div>
            <span className="font-display text-2xl font-bold text-white tracking-wider">NEXUS</span>
          </Link>
          <h1 className="font-display text-4xl font-bold text-white">Create Account</h1>
          <p className="text-slate-400 mt-2">Join 850,000+ players</p>
          {/* Step indicator */}
          <div className="flex items-center justify-center gap-3 mt-4">
            {[1, 2].map(s => (
              <div key={s} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-blue-500 text-white' : 'bg-dark-500 text-slate-500'}`}>{s}</div>
                {s < 2 && <div className={`w-12 h-0.5 ${step > s ? 'bg-blue-500' : 'bg-dark-500'}`} />}
              </div>
            ))}
          </div>
        </div>

        <div className="card-dark rounded-2xl p-8">
          {error && <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>}

          {step === 1 ? (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Account Details</h2>
              {[
                { label: 'Username', key: 'username', placeholder: 'YourGamertag', type: 'text' },
                { label: 'Email', key: 'email', placeholder: 'you@email.com', type: 'email' },
                { label: 'Password', key: 'password', placeholder: '••••••••', type: 'password' },
                { label: 'Confirm Password', key: 'confirm', placeholder: '••••••••', type: 'password' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm text-slate-400 mb-2">{f.label}</label>
                  <input type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)}
                    className="input-dark w-full px-4 py-3 rounded-xl text-sm" placeholder={f.placeholder} required />
                </div>
              ))}
              <button onClick={() => {
                if (!form.username || !form.email || !form.password || !form.confirm) { setError('Fill all fields'); return }
                if (form.password !== form.confirm) { setError('Passwords do not match'); return }
                setError(''); setStep(2)
              }} className="btn-primary w-full py-3 rounded-xl font-bold relative z-10">
                Continue →
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Your Games</h2>
              <p className="text-slate-400 text-sm">Select your primary games (optional)</p>
              <div className="grid grid-cols-2 gap-3">
                {GAMES.map(g => (
                  <button key={g} onClick={() => toggleGame(g)}
                    className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all ${form.games.includes(g) ? 'border-blue-500 bg-blue-500/20 text-blue-400' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                    {g}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-outline flex-1 py-3 rounded-xl font-semibold">← Back</button>
                <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 py-3 rounded-xl font-bold relative z-10 disabled:opacity-50">
                  {loading ? '...' : '🎮 Enter NEXUS'}
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-slate-500 text-sm mt-6">
            Have an account?{' '}
            <Link href="/auth/login" className="text-blue-400 hover:text-blue-300 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
