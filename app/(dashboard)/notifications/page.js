'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getUser, markNotifRead, markAllNotifRead } from '@/lib/store'

const ICONS = { tournament: '⚔️', clan: '👥', registration: '✅', match: '🎮', result: '🏆', system: '📢' }

export default function NotificationsPage() {
  const [user, setUser] = useState(null)
  const [filter, setFilter] = useState('all')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => { setUser(getUser()) }, [refresh])

  const notifs = user?.notifications || []
  const filtered = filter === 'all' ? notifs : filter === 'unread' ? notifs.filter(n => !n.read) : notifs.filter(n => n.type === filter)
  const unread = notifs.filter(n => !n.read).length

  const handleRead = (id) => { markNotifRead(id); setRefresh(x => x + 1) }
  const handleReadAll = () => { markAllNotifRead(); setRefresh(x => x + 1) }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">Notifications</h1>
          <p className="text-slate-400 mt-1">{unread > 0 ? `${unread} unread` : 'All caught up!'}</p>
        </div>
        {unread > 0 && (
          <button onClick={handleReadAll} className="btn-outline px-4 py-2 rounded-xl text-sm font-semibold">Mark all read</button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'unread', 'tournament', 'clan', 'match', 'system'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${filter === f ? 'bg-blue-500 text-white' : 'card-dark text-slate-400 border border-dark-500 hover:text-white'}`}>
            {f === 'all' ? 'All' : ICONS[f] ? `${ICONS[f]} ${f}` : f}
            {f === 'unread' && unread > 0 && ` (${unread})`}
          </button>
        ))}
      </div>

      {/* Notifications */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-4xl mb-4">🔔</p>
            <p>No notifications here</p>
          </div>
        ) : (
          filtered.map(n => (
            <div key={n.id} onClick={() => !n.read && handleRead(n.id)}
              className={`card-dark rounded-xl p-5 flex items-start gap-4 transition-all cursor-pointer hover:border-blue-500/30 ${!n.read ? 'border-blue-500/20' : 'opacity-60'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${!n.read ? 'bg-blue-500/20' : 'bg-dark-600'}`}>
                {ICONS[n.type] || '📢'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-white font-semibold text-sm">{n.title}</p>
                  {!n.read && <span className="notif-dot" />}
                </div>
                <p className="text-slate-400 text-sm">{n.message}</p>
                <p className="text-slate-600 text-xs mt-1 font-mono">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {n.tournamentId && (
                <Link href={`/tournaments/${n.tournamentId}`} onClick={e => e.stopPropagation()}
                  className="text-blue-400 hover:text-blue-300 text-xs whitespace-nowrap">View →</Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
