'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getUser, getTournaments, joinTournament } from '@/lib/store'

const TABS = ['All', 'Live', 'Upcoming', 'Completed']
const GAME_ICONS = { 'Valorant': '🔴', 'CS:GO': '💚', 'League of Legends': '🟡', 'Dota 2': '🔵', 'TFT': '⚪' }

function TournamentCard({ t, onJoin }) {
  const [joining, setJoining] = useState(false)
  const user = getUser()
  const isJoined = t.participants?.includes(user?.id)
  const isFull = t.participants?.length >= t.maxPlayers
  const pct = Math.round((t.participants?.length || 0) / t.maxPlayers * 100)
  const statusColor = t.status === 'live' ? 'badge-live' : t.status === 'upcoming' ? 'badge-upcoming' : 'badge-completed'
  const statusLabel = t.status === 'live' ? '🔴 Live' : t.status === 'upcoming' ? 'Upcoming' : 'Completed'

  const handleJoin = async () => {
    setJoining(true)
    const result = joinTournament(t.id)
    setTimeout(() => { setJoining(false); onJoin && onJoin() }, 500)
    if (result.error) alert(result.error)
  }

  return (
    <div className="card-dark card-hover rounded-2xl overflow-hidden">
      {/* Image */}
      <div className="relative h-44 bg-dark-600 overflow-hidden">
        <img src={t.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80'}
          alt={t.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-dark-900/95" />
        <span className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-mono uppercase ${statusColor}`}>
          {statusLabel}
        </span>
        <span className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full font-mono font-bold text-amber-400 bg-black/50 border border-amber-400/30">
          🏆 {t.prize}
        </span>
      </div>
      {/* Body */}
      <div className="p-5">
        <h3 className="font-display text-lg font-bold text-white mb-1 leading-tight">{t.name}</h3>
        <p className="text-slate-400 text-sm mb-4">{GAME_ICONS[t.game] || '🎮'} {t.game}</p>
        {/* Meta */}
        <div className="space-y-2 text-xs text-slate-400 mb-4">
          <div className="flex items-center gap-2">
            <span>📅</span>
            <span>{new Date(t.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – {new Date(t.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>👥</span>
            <span>{t.participants?.length || 0}/{t.maxPlayers} Players</span>
          </div>
          <div className="flex items-center gap-2">
            <span>⏱️</span>
            <span>{t.format}</span>
          </div>
        </div>
        {/* Progress */}
        <div className="progress-bar mb-4">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        {/* Actions */}
        <div className="flex gap-2">
          <Link href={`/tournaments/${t.id}`} className="btn-outline flex-1 py-2 rounded-lg text-xs font-semibold text-center">
            View
          </Link>
          {t.status === 'upcoming' && !isJoined && !isFull && (
            <button onClick={handleJoin} disabled={joining}
              className="btn-primary flex-1 py-2 rounded-lg text-xs font-bold relative z-10 disabled:opacity-50">
              {joining ? '...' : 'Join'}
            </button>
          )}
          {isJoined && <span className="flex-1 py-2 text-center text-xs text-green-400 font-semibold">✓ Registered</span>}
          {isFull && !isJoined && <span className="flex-1 py-2 text-center text-xs text-slate-500 font-semibold">Full</span>}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color = 'blue' }) {
  return (
    <div className="card-dark rounded-xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-${color}-500/10`}>{icon}</div>
      <div>
        <p className="text-slate-400 text-xs">{label}</p>
        <p className="font-display text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [tab, setTab] = useState('All')
  const [tournaments, setTournaments] = useState([])
  const [user, setUser] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    setUser(getUser())
    setTournaments(getTournaments())
  }, [refresh])

  const filtered = tab === 'All' ? tournaments : tournaments.filter(t => t.status.toLowerCase() === tab.toLowerCase())
  const myTournaments = tournaments.filter(t => t.participants?.includes(user?.id) || t.organizerId === user?.id)
  const liveCount = tournaments.filter(t => t.status === 'live').length

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">
            Welcome, <span className="gradient-text">{user?.username}</span>
          </h1>
          <p className="text-slate-400 mt-1">{liveCount > 0 ? `${liveCount} tournament${liveCount > 1 ? 's' : ''} live right now` : 'No live tournaments — check upcoming events'}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="ELO Rating" value={user?.elo?.overall || 1200} icon="⚡" color="blue" />
        <StatCard label="Tournaments" value={user?.stats?.tournaments || 0} icon="🏆" color="purple" />
        <StatCard label="Win Rate" value={user?.stats?.wins || user?.stats?.losses ? `${Math.round((user.stats.wins / (user.stats.wins + user.stats.losses)) * 100)}%` : '—'} icon="📈" color="green" />
        <StatCard label="Clan" value={user?.clanId ? '✓ Member' : 'No Clan'} icon="👥" color="cyan" />
      </div>

      {/* My active tournaments */}
      {myTournaments.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-bold text-white mb-4">My Tournaments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {myTournaments.slice(0, 3).map(t => <TournamentCard key={t.id} t={t} onJoin={() => setRefresh(r => r + 1)} />)}
          </div>
        </div>
      )}

      {/* All Tournaments */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-white">Tournaments</h2>
          <Link href="/tournaments" className="text-blue-400 hover:text-blue-300 text-sm">View all →</Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${tab === t ? 'bg-blue-500 text-white' : 'bg-dark-600 text-slate-400 hover:text-white border border-blue-500/20'}`}>
              {t}
              {t === 'Live' && liveCount > 0 && (
                <span className="ml-2 w-4 h-4 rounded-full bg-green-500 text-white text-xs inline-flex items-center justify-center">{liveCount}</span>
              )}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <p className="text-4xl mb-4">🎮</p>
            <p>No {tab.toLowerCase()} tournaments</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(t => <TournamentCard key={t.id} t={t} onJoin={() => setRefresh(r => r + 1)} />)}
          </div>
        )}
      </div>
    </div>
  )
}
