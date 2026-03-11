'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getTournaments, getUser } from '@/lib/store'

export default function BracketPage() {
  const [tournaments, setTournaments] = useState([])
  const [user, setUser] = useState(null)

  useEffect(() => {
    setUser(getUser())
    // Show tournaments with brackets or that user is in
    setTournaments(getTournaments().filter(t => t.bracket || t.participants?.includes(getUser()?.id)))
  }, [])

  const live = tournaments.filter(t => t.status === 'live')
  const mine = tournaments.filter(t => t.participants?.includes(user?.id))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-bold text-white">Brackets</h1>
        <p className="text-slate-400 mt-1">Track all active tournament brackets</p>
      </div>

      {live.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Live Now
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {live.map(t => (
              <Link key={t.id} href={`/tournaments/${t.id}?tab=bracket`} className="card-dark card-hover rounded-xl p-5 block">
                <div className="flex items-center gap-4">
                  <img src={t.image} className="w-14 h-14 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="text-white font-bold">{t.name}</p>
                    <p className="text-slate-400 text-sm">{t.game} · Round {t.currentRound}</p>
                    <p className="text-green-400 text-xs mt-1">🔴 Live · {t.participants?.length} players</p>
                  </div>
                  <span className="text-slate-400 text-lg">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {mine.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-bold text-white mb-4">My Tournaments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mine.map(t => (
              <Link key={t.id} href={`/tournaments/${t.id}`} className="card-dark card-hover rounded-xl p-5 block">
                <div className="flex items-center gap-4">
                  <img src={t.image} className="w-14 h-14 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="text-white font-bold">{t.name}</p>
                    <p className="text-slate-400 text-sm">{t.game} · {t.format}</p>
                    <span className={`text-xs mt-1 inline-block ${t.status === 'live' ? 'text-green-400' : t.status === 'upcoming' ? 'text-blue-400' : 'text-slate-400'}`}>
                      {t.status}
                    </span>
                  </div>
                  <span className="text-slate-400 text-lg">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {tournaments.length === 0 && (
        <div className="text-center py-20 text-slate-500">
          <p className="text-5xl mb-4">⚔️</p>
          <p>No brackets yet. Join a tournament to compete!</p>
          <Link href="/tournaments" className="mt-4 btn-primary px-6 py-2.5 rounded-xl font-bold relative z-10 inline-block">
            Browse Tournaments
          </Link>
        </div>
      )}
    </div>
  )
}
