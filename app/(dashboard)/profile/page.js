'use client'
import { useState, useEffect } from 'react'
import { getUser, updateUser, getLeaderboard, getTournaments } from '@/lib/store'

const GAMES = ['valorant', 'csgo', 'lol', 'dota2', 'tft']
const GAME_LABELS = { valorant: 'Valorant', csgo: 'CS:GO', lol: 'League of Legends', dota2: 'Dota 2', tft: 'TFT' }

function EloBar({ elo }) {
  const pct = Math.min(((elo - 800) / 1200) * 100, 100)
  return (
    <div className="progress-bar mt-1">
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [rank, setRank] = useState(null)
  const [myTournaments, setMyTournaments] = useState([])

  useEffect(() => {
    const u = getUser()
    setUser(u)
    if (u) {
      setForm({ bio: u.bio || '', discord: u.discord || '', twitch: u.twitch || '' })
      const lb = getLeaderboard('overall', 999)
      const r = lb.findIndex(p => p.id === u.id)
      setRank(r !== -1 ? r + 1 : null)
      const ts = getTournaments().filter(t => t.participants?.includes(u.id) || t.organizerId === u.id)
      setMyTournaments(ts)
    }
  }, [])

  const handleSave = () => {
    setSaving(true)
    setTimeout(() => {
      const updated = updateUser(form)
      setUser(updated)
      setSaving(false)
      setEditing(false)
    }, 600)
  }

  if (!user) return null

  const wr = user.stats?.wins + user.stats?.losses > 0
    ? Math.round((user.stats.wins / (user.stats.wins + user.stats.losses)) * 100)
    : 0

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile header */}
      <div className="card-dark rounded-2xl overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-900/50 via-purple-900/50 to-blue-900/50 relative">
          <div className="absolute inset-0 bg-grid opacity-20" />
        </div>
        <div className="px-8 pb-8 -mt-12 relative">
          <div className="flex items-end justify-between mb-4">
            <div className="relative">
              <img src={user.avatar} alt={user.username} className="w-24 h-24 rounded-2xl ring-4 ring-dark-800" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-dark-800 flex items-center justify-center">
                <span className="text-xs">✓</span>
              </div>
            </div>
            <button onClick={() => setEditing(!editing)} className="btn-outline px-4 py-2 rounded-xl text-sm font-semibold">
              {editing ? 'Cancel' : '✏️ Edit Profile'}
            </button>
          </div>
          <h1 className="font-display text-3xl font-bold text-white">{user.username}</h1>
          {rank && <p className="text-blue-400 font-mono text-sm mt-1">Global Rank #{rank}</p>}
          <p className="text-slate-400 text-sm mt-2">{user.bio || 'No bio yet.'}</p>
          <div className="flex gap-4 mt-3">
            {user.discord && <span className="text-slate-400 text-sm">💬 {user.discord}</span>}
            {user.twitch && <span className="text-slate-400 text-sm">🎥 {user.twitch}</span>}
          </div>
          <p className="text-slate-600 text-xs mt-3 font-mono">Member since {new Date(user.joinDate).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Edit form */}
      {editing && (
        <div className="card-dark rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-xl font-bold text-white">Edit Profile</h3>
          {[
            { label: 'Bio', key: 'bio', placeholder: 'Tell the world who you are...', textarea: true },
            { label: 'Discord Username', key: 'discord', placeholder: 'username#0000' },
            { label: 'Twitch Username', key: 'twitch', placeholder: 'your_channel' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm text-slate-400 mb-2">{f.label}</label>
              {f.textarea ? (
                <textarea value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                  className="input-dark w-full px-4 py-3 rounded-xl resize-none h-20 text-sm" placeholder={f.placeholder} />
              ) : (
                <input value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm" placeholder={f.placeholder} />
              )}
            </div>
          ))}
          <button onClick={handleSave} disabled={saving} className="btn-primary px-6 py-2.5 rounded-xl font-bold relative z-10 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'ELO', val: user.elo?.overall || 1200, color: 'blue' },
          { label: 'Win Rate', val: `${wr}%`, color: 'green' },
          { label: 'Wins', val: user.stats?.wins || 0, color: 'purple' },
          { label: 'Tournaments', val: user.stats?.tournaments || 0, color: 'cyan' },
        ].map(s => (
          <div key={s.label} className="card-dark rounded-xl p-4 text-center">
            <p className="font-display text-2xl font-bold text-white">{s.val}</p>
            <p className="text-slate-400 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ELO per game */}
      <div className="card-dark rounded-2xl p-6">
        <h3 className="font-display text-xl font-bold text-white mb-5">ELO by Game</h3>
        <div className="space-y-4">
          {GAMES.map(g => (
            <div key={g}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-slate-300 text-sm">{GAME_LABELS[g]}</span>
                <span className="font-mono text-sm text-blue-400">{user.elo?.[g] || 1200}</span>
              </div>
              <EloBar elo={user.elo?.[g] || 1200} />
            </div>
          ))}
        </div>
      </div>

      {/* Tournament history */}
      <div className="card-dark rounded-2xl p-6">
        <h3 className="font-display text-xl font-bold text-white mb-4">Tournament History</h3>
        {myTournaments.length === 0 ? (
          <p className="text-slate-500 text-sm">No tournaments yet. Join one!</p>
        ) : (
          <div className="space-y-3">
            {myTournaments.map(t => {
              const sc = t.status === 'live' ? 'badge-live' : t.status === 'upcoming' ? 'badge-upcoming' : 'badge-completed'
              return (
                <div key={t.id} className="flex items-center gap-4 py-3 border-b border-dark-500">
                  <div className="flex-1">
                    <p className="text-white font-semibold text-sm">{t.name}</p>
                    <p className="text-slate-400 text-xs">{t.game} · {t.format}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${sc}`}>{t.status}</span>
                  {t.prize && <span className="text-amber-400 text-xs font-mono">🏆 {t.prize}</span>}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
