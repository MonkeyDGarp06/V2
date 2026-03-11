'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getTournaments, getUser, joinTournament } from '@/lib/store'

const GAMES = ['All', 'Valorant', 'CS:GO', 'League of Legends', 'Dota 2', 'TFT']
const FORMATS = ['All', 'Single Elimination', 'Double Elimination', 'Round Robin', 'Swiss']
const STATUSES = ['All', 'Live', 'Upcoming', 'Completed']

export default function TournamentsPage() {
  const [all, setAll] = useState([])
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('All')
  const [game, setGame] = useState('All')
  const [search, setSearch] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => { setAll(getTournaments()); setUser(getUser()) }, [refresh])

  const filtered = all.filter(t => {
    if (status !== 'All' && t.status.toLowerCase() !== status.toLowerCase()) return false
    if (game !== 'All' && t.game !== game) return false
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const handleJoin = (id) => {
    const r = joinTournament(id)
    if (r.error) alert(r.error)
    else setRefresh(x => x + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">Tournaments</h1>
          <p className="text-slate-400 mt-1">{all.length} total · {all.filter(t => t.status === 'live').length} live now</p>
        </div>
        <Link href="/tournaments/create" className="btn-primary px-5 py-2.5 rounded-xl font-bold relative z-10">+ Create</Link>
      </div>

      {/* Filters */}
      <div className="card-dark rounded-xl p-4 space-y-4">
        <input value={search} onChange={e => setSearch(e.target.value)}
          className="input-dark w-full px-4 py-2.5 rounded-xl text-sm" placeholder="🔍  Search tournaments..." />
        <div className="flex flex-wrap gap-2">
          <span className="text-slate-500 text-xs self-center">Status:</span>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${status === s ? 'bg-blue-500 text-white' : 'bg-dark-600 text-slate-400 border border-dark-500 hover:text-white'}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-slate-500 text-xs self-center">Game:</span>
          {GAMES.map(g => (
            <button key={g} onClick={() => setGame(g)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${game === g ? 'bg-purple-500 text-white' : 'bg-dark-600 text-slate-400 border border-dark-500 hover:text-white'}`}>
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <p className="text-5xl mb-4">🎮</p>
          <p>No tournaments match your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(t => {
            const isJoined = t.participants?.includes(user?.id)
            const isFull = t.participants?.length >= t.maxPlayers
            const pct = Math.round((t.participants?.length || 0) / t.maxPlayers * 100)
            const sc = t.status === 'live' ? 'badge-live' : t.status === 'upcoming' ? 'badge-upcoming' : 'badge-completed'
            return (
              <div key={t.id} className="card-dark card-hover rounded-2xl overflow-hidden flex flex-col">
                <div className="relative h-40">
                  <img src={t.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80'} alt={t.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-dark-900/90" />
                  <span className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-mono uppercase ${sc}`}>{t.status}</span>
                  {t.prize && <span className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full text-amber-400 bg-black/50 border border-amber-400/30 font-mono">🏆 {t.prize}</span>}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-display text-lg font-bold text-white mb-1">{t.name}</h3>
                  <p className="text-slate-400 text-sm mb-3">🎮 {t.game} · {t.format}</p>
                  <div className="text-xs text-slate-500 space-y-1 mb-3">
                    <div>📅 {new Date(t.startDate).toLocaleDateString()}</div>
                    <div>👥 {t.participants?.length || 0}/{t.maxPlayers} Players</div>
                  </div>
                  <div className="progress-bar mb-4">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex gap-2 mt-auto">
                    <Link href={`/tournaments/${t.id}`} className="btn-outline flex-1 py-2 rounded-lg text-xs font-semibold text-center">View</Link>
                    {t.status === 'upcoming' && !isJoined && !isFull && (
                      <button onClick={() => handleJoin(t.id)} className="btn-primary flex-1 py-2 rounded-lg text-xs font-bold relative z-10">Join</button>
                    )}
                    {isJoined && <span className="flex-1 py-2 text-center text-xs text-green-400">✓ Joined</span>}
                    {isFull && !isJoined && <span className="flex-1 py-2 text-center text-xs text-slate-500">Full</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
