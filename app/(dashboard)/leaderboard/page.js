'use client'
import { useState, useEffect } from 'react'
import { getLeaderboard, getUser, getTournaments } from '@/lib/store'

const GAMES = ['overall', 'valorant', 'csgo', 'lol', 'dota2', 'tft']
const GAME_LABELS = { overall: 'Overall', valorant: 'Valorant', csgo: 'CS:GO', lol: 'League', dota2: 'Dota 2', tft: 'TFT' }

const RANK_COLORS = { 1: 'text-amber-400', 2: 'text-slate-300', 3: 'text-amber-600' }
const RANK_ICONS = { 1: '🥇', 2: '🥈', 3: '🥉' }

function EloTier(elo) {
  if (elo >= 2000) return { label: 'Grandmaster', color: 'text-amber-400' }
  if (elo >= 1700) return { label: 'Diamond', color: 'text-cyan-400' }
  if (elo >= 1500) return { label: 'Platinum', color: 'text-purple-400' }
  if (elo >= 1300) return { label: 'Gold', color: 'text-yellow-400' }
  if (elo >= 1100) return { label: 'Silver', color: 'text-slate-300' }
  return { label: 'Bronze', color: 'text-amber-700' }
}

export default function LeaderboardPage() {
  const [game, setGame] = useState('overall')
  const [board, setBoard] = useState([])
  const [user, setUser] = useState(null)
  const [myRank, setMyRank] = useState(null)
  const [tourneyLeader, setTourneyLeader] = useState([])

  useEffect(() => {
    const u = getUser()
    setUser(u)
    const lb = getLeaderboard(game, 50)
    setBoard(lb)
    if (u) {
      const rank = lb.findIndex(p => p.id === u.id)
      setMyRank(rank !== -1 ? rank + 1 : null)
    }
    // Tournament leaderboard - most wins
    const allT = getTournaments()
    const map = {}
    allT.forEach(t => {
      t.bracket?.rounds?.flat().forEach(m => {
        if (m.winner) map[m.winner] = (map[m.winner] || 0) + 1
      })
    })
    setTourneyLeader(Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5))
  }, [game])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-bold text-white">Leaderboard</h1>
        <p className="text-slate-400 mt-1">Global ELO rankings across all games</p>
      </div>

      {/* My rank banner */}
      {user && myRank && (
        <div className="card-dark rounded-xl p-5 flex items-center gap-5 border border-blue-500/30 glow-blue">
          <img src={user.avatar} className="w-12 h-12 rounded-full ring-2 ring-blue-500/60" />
          <div className="flex-1">
            <p className="text-white font-bold">{user.username} — Your Rank</p>
            <p className="text-slate-400 text-sm">{EloTier(user.elo?.overall || 1200).label} · {user.elo?.overall || 1200} ELO</p>
          </div>
          <div className="font-display text-4xl font-bold gradient-text">#{myRank}</div>
        </div>
      )}

      {/* Game selector */}
      <div className="flex flex-wrap gap-2">
        {GAMES.map(g => (
          <button key={g} onClick={() => setGame(g)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${game === g ? 'bg-blue-500 text-white' : 'card-dark text-slate-400 hover:text-white border border-blue-500/10'}`}>
            {GAME_LABELS[g]}
          </button>
        ))}
      </div>

      {/* Top 3 */}
      {board.length >= 3 && (
        <div className="grid grid-cols-3 gap-4">
          {[board[1], board[0], board[2]].map((p, i) => {
            if (!p) return null
            const realRank = i === 1 ? 1 : i === 0 ? 2 : 3
            const tier = EloTier(p.elo)
            return (
              <div key={p.id} className={`card-dark rounded-2xl p-6 text-center ${realRank === 1 ? 'md:scale-105 border-amber-400/20 glow-blue' : ''}`}>
                <div className="text-3xl mb-3">{RANK_ICONS[realRank]}</div>
                <img src={p.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.username}`}
                  className="w-16 h-16 rounded-full mx-auto mb-3 ring-2 ring-blue-500/40" />
                <p className="font-display font-bold text-white">{p.username}</p>
                <p className={`text-sm font-mono font-bold ${tier.color}`}>{p.elo} ELO</p>
                <p className="text-slate-500 text-xs mt-1">{tier.label}</p>
                <div className="mt-3 flex justify-center gap-4 text-xs text-slate-400">
                  <span>W: {p.wins}</span>
                  <span>L: {p.losses}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full table */}
      <div className="card-dark rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-dark-500 flex items-center justify-between">
          <h2 className="font-display font-bold text-white">Full Rankings — {GAME_LABELS[game]}</h2>
          <span className="text-slate-500 text-sm font-mono">{board.length} players</span>
        </div>
        <div className="divide-y divide-dark-500">
          {board.length === 0 ? (
            <div className="text-center py-12 text-slate-500">No ranked players yet. Play tournaments to earn ELO!</div>
          ) : (
            board.map((p, i) => {
              const tier = EloTier(p.elo)
              const isMe = p.id === user?.id
              return (
                <div key={p.id} className={`flex items-center gap-4 px-6 py-4 hover:bg-dark-600/50 transition-colors ${isMe ? 'bg-blue-500/5' : ''}`}>
                  <span className={`w-8 text-center font-mono font-bold text-sm ${RANK_COLORS[p.rank] || 'text-slate-500'}`}>
                    {RANK_ICONS[p.rank] || `#${p.rank}`}
                  </span>
                  <img src={p.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.username}`}
                    className="w-9 h-9 rounded-full ring-1 ring-blue-500/20" />
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm truncate ${isMe ? 'text-blue-400' : 'text-white'}`}>
                      {p.username} {isMe && <span className="text-blue-500 text-xs">(You)</span>}
                    </p>
                    <p className={`text-xs ${tier.color}`}>{tier.label}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-white text-sm">{p.elo}</p>
                    <p className="text-slate-500 text-xs">ELO</p>
                  </div>
                  <div className="text-right w-16">
                    <p className="text-green-400 text-sm font-mono">{p.wins}W</p>
                    <p className="text-red-400 text-xs font-mono">{p.losses}L</p>
                  </div>
                  <div className="text-right w-12 text-slate-400 text-xs">{p.tournaments}T</div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
