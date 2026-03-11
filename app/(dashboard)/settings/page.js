'use client'
import { useState, useEffect } from 'react'
import { getUser, updateUser, logout } from '@/lib/store'

export default function SettingsPage() {
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('account')
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' })
  const [pwError, setPwError] = useState('')

  useEffect(() => {
    const u = getUser()
    setUser(u)
    setForm({ username: u?.username || '', email: u?.email || '', bio: u?.bio || '', discord: u?.discord || '', twitch: u?.twitch || '', region: u?.region || 'Global' })
  }, [])

  const save = (updates) => {
    setSaving(true)
    setTimeout(() => {
      const updated = updateUser(updates)
      setUser(updated)
      setSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }, 600)
  }

  const handlePassword = () => {
    if (pwForm.current !== user.password) { setPwError('Current password incorrect'); return }
    if (pwForm.next.length < 6) { setPwError('Min 6 characters'); return }
    if (pwForm.next !== pwForm.confirm) { setPwError('Passwords do not match'); return }
    save({ password: pwForm.next })
    setPwForm({ current: '', next: '', confirm: '' })
    setPwError('')
  }

  const TABS = [
    { k: 'account', l: '👤 Account' },
    { k: 'security', l: '🔒 Security' },
    { k: 'notifications', l: '🔔 Notifications' },
    { k: 'privacy', l: '🛡️ Privacy' },
    { k: 'danger', l: '⚠️ Danger Zone' },
  ]

  if (!user) return null

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your account preferences</p>
      </div>

      {saved && (
        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm">✓ Settings saved successfully!</div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-dark-500 overflow-x-auto">
        {TABS.map(({ k, l }) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-all ${tab === k ? 'tab-active' : 'text-slate-400 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'account' && (
        <div className="card-dark rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-white">Account Info</h2>
          {[
            { label: 'Username', key: 'username', placeholder: 'Your gamertag' },
            { label: 'Email', key: 'email', placeholder: 'your@email.com', type: 'email' },
            { label: 'Region', key: 'region', options: ['Global', 'NA', 'EU', 'APAC', 'LATAM', 'ME'] },
            { label: 'Bio', key: 'bio', placeholder: 'About you...', textarea: true },
            { label: 'Discord', key: 'discord', placeholder: 'username#0000' },
            { label: 'Twitch', key: 'twitch', placeholder: 'twitch_username' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm text-slate-400 mb-2">{f.label}</label>
              {f.options ? (
                <select value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm">
                  {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : f.textarea ? (
                <textarea value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm resize-none h-20" placeholder={f.placeholder} />
              ) : (
                <input type={f.type || 'text'} value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm" placeholder={f.placeholder} />
              )}
            </div>
          ))}
          <button onClick={() => save(form)} disabled={saving} className="btn-primary px-6 py-2.5 rounded-xl font-bold relative z-10 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Account'}
          </button>
        </div>
      )}

      {tab === 'security' && (
        <div className="card-dark rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-white">Change Password</h2>
          {pwError && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{pwError}</div>}
          {[
            { label: 'Current Password', key: 'current' },
            { label: 'New Password', key: 'next' },
            { label: 'Confirm New Password', key: 'confirm' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm text-slate-400 mb-2">{f.label}</label>
              <input type="password" value={pwForm[f.key]} onChange={e => setPwForm(x => ({ ...x, [f.key]: e.target.value }))}
                className="input-dark w-full px-4 py-3 rounded-xl text-sm" placeholder="••••••••" />
            </div>
          ))}
          <button onClick={handlePassword} className="btn-primary px-6 py-2.5 rounded-xl font-bold relative z-10">
            Update Password
          </button>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="card-dark rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Notification Preferences</h2>
          {[
            ['Match reminders', 'Get notified before your match starts', true],
            ['Result notifications', 'When match results are submitted', true],
            ['Tournament updates', 'Bracket changes, round start, etc.', true],
            ['Clan activity', 'New members, clan matches', false],
            ['Platform announcements', 'New features and events', false],
          ].map(([label, desc, def]) => (
            <div key={label} className="flex items-center justify-between py-3 border-b border-dark-500">
              <div>
                <p className="text-white text-sm font-medium">{label}</p>
                <p className="text-slate-500 text-xs">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked={def} className="sr-only peer" />
                <div className="w-11 h-6 bg-dark-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
          ))}
        </div>
      )}

      {tab === 'privacy' && (
        <div className="card-dark rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Privacy Settings</h2>
          {[
            ['Public Profile', 'Anyone can view your profile and stats'],
            ['Show ELO on Profile', 'Display your ELO rating publicly'],
            ['Show Match History', 'Others can see your past matches'],
            ['Allow Clan Invites', 'Receive clan invitations from other leaders'],
          ].map(([label, desc]) => (
            <div key={label} className="flex items-center justify-between py-3 border-b border-dark-500">
              <div>
                <p className="text-white text-sm font-medium">{label}</p>
                <p className="text-slate-500 text-xs">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-dark-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
          ))}
        </div>
      )}

      {tab === 'danger' && (
        <div className="card-dark rounded-2xl p-6 space-y-4 border border-red-500/20">
          <h2 className="font-display text-xl font-bold text-red-400">Danger Zone</h2>
          <p className="text-slate-400 text-sm">These actions are permanent and cannot be undone.</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-xl bg-dark-700 border border-dark-500">
              <div>
                <p className="text-white font-medium text-sm">Reset Statistics</p>
                <p className="text-slate-500 text-xs">Clear all your wins, losses, and ELO</p>
              </div>
              <button onClick={() => { if (window.confirm('Reset all stats? This cannot be undone.')) save({ stats: { wins: 0, losses: 0, tournaments: 0 }, elo: { overall: 1200, valorant: 1200, csgo: 1200, lol: 1200, dota2: 1200, tft: 1200 } }) }}
                className="px-4 py-2 rounded-xl text-sm text-orange-400 border border-orange-500/30 hover:bg-orange-500/10 transition-all">
                Reset
              </button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-dark-700 border border-red-500/20">
              <div>
                <p className="text-white font-medium text-sm">Sign Out</p>
                <p className="text-slate-500 text-xs">Log out from all devices</p>
              </div>
              <button onClick={logout} className="px-4 py-2 rounded-xl text-sm text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-all">
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
