'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createTournament } from '@/lib/store'

const GAMES = ['Valorant', 'CS:GO', 'League of Legends', 'Dota 2', 'TFT', 'Fortnite', 'Apex Legends', 'Rocket League', 'Other']
const FORMATS = ['Single Elimination', 'Double Elimination', 'Round Robin', 'Swiss', 'Group Stage + Playoffs']
const TYPES = [
  { val: 'public', label: 'Public', desc: 'Anyone can join', icon: '🌐' },
  { val: 'private', label: 'Private', desc: 'Invite code only', icon: '🔒' },
  { val: 'clan', label: 'Clan Wars', desc: 'Clans only', icon: '⚔️' },
]

export default function CreateTournamentPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', game: 'Valorant', format: 'Single Elimination', type: 'public',
    maxPlayers: 16, prize: '', startDate: '', endDate: '', description: '',
    rules: '', eloRequired: 0, streamUrl: '', checkInRequired: false,
    bestOf: '1', maps: '', region: 'Global',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const TOTAL_STEPS = 3

  const handleSubmit = () => {
    setLoading(true); setError('')
    setTimeout(() => {
      const result = createTournament(form)
      if (result.error) { setError(result.error); setLoading(false) }
      else router.push(`/tournaments/${result.tournament.id}`)
    }, 1000)
  }

  const next = () => {
    if (step === 1 && (!form.name || !form.game || !form.format)) { setError('Fill all required fields'); return }
    if (step === 2 && (!form.startDate || !form.endDate)) { setError('Set tournament dates'); return }
    setError(''); setStep(s => s + 1)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-white">Create Tournament</h1>
        <p className="text-slate-400 mt-1">Set up your event in minutes</p>
        {/* Progress */}
        <div className="flex items-center gap-3 mt-6">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > s ? 'bg-green-500 text-white' : step === s ? 'bg-blue-500 text-white' : 'bg-dark-500 text-slate-500'}`}>
                {step > s ? '✓' : s}
              </div>
              <span className={`text-sm ${step === s ? 'text-white' : 'text-slate-500'}`}>
                {['Basic Info', 'Schedule & Rules', 'Review'][s - 1]}
              </span>
              {s < 3 && <div className={`flex-1 h-px w-12 ${step > s ? 'bg-blue-500' : 'bg-dark-500'}`} />}
            </div>
          ))}
        </div>
      </div>

      {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>}

      <div className="card-dark rounded-2xl p-8">
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-white">Basic Info</h2>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Tournament Name *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)}
                className="input-dark w-full px-4 py-3 rounded-xl" placeholder="e.g. Spring Championship 2026" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Game *</label>
              <div className="grid grid-cols-3 gap-2">
                {GAMES.map(g => (
                  <button key={g} onClick={() => set('game', g)}
                    className={`py-2.5 px-3 rounded-xl text-sm border transition-all ${form.game === g ? 'border-blue-500 bg-blue-500/20 text-blue-400' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Format *</label>
              <div className="space-y-2">
                {FORMATS.map(f => (
                  <label key={f} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${form.format === f ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 hover:border-slate-500'}`}>
                    <input type="radio" name="format" checked={form.format === f} onChange={() => set('format', f)} className="accent-blue-500" />
                    <span className={`text-sm ${form.format === f ? 'text-white' : 'text-slate-400'}`}>{f}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Tournament Type</label>
              <div className="grid grid-cols-3 gap-3">
                {TYPES.map(t => (
                  <button key={t.val} onClick={() => set('type', t.val)}
                    className={`p-4 rounded-xl border text-left transition-all ${form.type === t.val ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 hover:border-slate-500'}`}>
                    <div className="text-2xl mb-1">{t.icon}</div>
                    <div className={`text-sm font-semibold ${form.type === t.val ? 'text-white' : 'text-slate-300'}`}>{t.label}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Max Players</label>
              <div className="flex gap-3">
                {[8, 16, 32, 64, 128].map(n => (
                  <button key={n} onClick={() => set('maxPlayers', n)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-mono border transition-all ${form.maxPlayers === n ? 'border-blue-500 bg-blue-500/20 text-blue-400' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-white">Schedule & Rules</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Start Date *</label>
                <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)}
                  className="input-dark w-full px-4 py-3 rounded-xl" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">End Date *</label>
                <input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)}
                  className="input-dark w-full px-4 py-3 rounded-xl" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Prize Pool</label>
              <input value={form.prize} onChange={e => set('prize', e.target.value)}
                className="input-dark w-full px-4 py-3 rounded-xl" placeholder="e.g. $10,000 or Glory only" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Min ELO Required</label>
              <input type="number" value={form.eloRequired} onChange={e => set('eloRequired', parseInt(e.target.value))}
                className="input-dark w-full px-4 py-3 rounded-xl" placeholder="0 = No requirement" min="0" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Best of</label>
              <div className="flex gap-3">
                {['1', '2', '3', '5'].map(n => (
                  <button key={n} onClick={() => set('bestOf', n)}
                    className={`flex-1 py-2.5 rounded-xl text-sm border transition-all ${form.bestOf === n ? 'border-blue-500 bg-blue-500/20 text-blue-400' : 'border-slate-700 text-slate-400'}`}>
                    BO{n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)}
                className="input-dark w-full px-4 py-3 rounded-xl resize-none h-24 text-sm" placeholder="Describe your tournament..." />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Rules</label>
              <textarea value={form.rules} onChange={e => set('rules', e.target.value)}
                className="input-dark w-full px-4 py-3 rounded-xl resize-none h-24 text-sm" placeholder="No cheating, screenshots required..." />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Stream URL (optional)</label>
              <input value={form.streamUrl} onChange={e => set('streamUrl', e.target.value)}
                className="input-dark w-full px-4 py-3 rounded-xl" placeholder="https://twitch.tv/your_channel" />
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.checkInRequired} onChange={e => set('checkInRequired', e.target.checked)} className="accent-blue-500 w-4 h-4" />
              <span className="text-slate-300 text-sm">Require check-in before match</span>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-white">Review & Launch</h2>
            <div className="space-y-3">
              {[
                ['Name', form.name],
                ['Game', form.game],
                ['Format', form.format],
                ['Type', form.type],
                ['Max Players', form.maxPlayers],
                ['Prize', form.prize || 'No prize'],
                ['Start', form.startDate ? new Date(form.startDate).toDateString() : '—'],
                ['End', form.endDate ? new Date(form.endDate).toDateString() : '—'],
                ['Min ELO', form.eloRequired || 'None'],
                ['Best of', `BO${form.bestOf}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2 border-b border-dark-500">
                  <span className="text-slate-400 text-sm">{k}</span>
                  <span className="text-white text-sm font-medium">{v}</span>
                </div>
              ))}
            </div>
            {form.description && (
              <div className="p-4 bg-dark-700 rounded-xl">
                <p className="text-slate-400 text-xs mb-1">Description</p>
                <p className="text-slate-300 text-sm">{form.description}</p>
              </div>
            )}
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-300 text-sm">
              ⚡ Tournament will be created as <strong>upcoming</strong>. Start it manually when ready.
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <button onClick={() => setStep(s => s - 1)} className="btn-outline px-6 py-3 rounded-xl font-semibold">← Back</button>
          )}
          {step < TOTAL_STEPS ? (
            <button onClick={next} className="btn-primary flex-1 py-3 rounded-xl font-bold relative z-10">Continue →</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 py-3 rounded-xl font-bold relative z-10 disabled:opacity-50">
              {loading ? '⚡ Creating...' : '🚀 Launch Tournament'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
