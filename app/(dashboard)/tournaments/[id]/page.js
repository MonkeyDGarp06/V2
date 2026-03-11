'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getTournamentById, getUser, joinTournament, startTournament, submitMatchResult, getUserById, getTournaments, saveTournaments } from '@/lib/store'

function PlayerName({ id }) {
  if (!id || id === 'BYE') return <span className="text-slate-600 italic text-xs">BYE</span>
  const u = getUserById(id)
  const user = getUser()
  return <span className={`text-sm font-mono ${id === user?.id ? 'text-blue-400' : 'text-slate-300'}`}>{u?.username || id.slice(0, 8) + '...'}</span>
}

function MatchCard({ match, onResult, isOrganizer, currentUserId }) {
  const [submitting, setSubmitting] = useState(false)
  const [score, setScore] = useState('')
  const [showing, setShowing] = useState(false)
  const isInvolved = match.player1 === currentUserId || match.player2 === currentUserId
  const canSubmit = (isOrganizer || isInvolved) && match.status === 'pending'

  const handleWin = (winnerId) => {
    setSubmitting(true)
    setTimeout(() => { onResult(match.id, winnerId, score); setSubmitting(false); setShowing(false) }, 400)
  }

  return (
    <div className={`card-dark rounded-xl overflow-hidden border ${match.status === 'completed' ? 'border-green-500/20' : match.status === 'bye' ? 'border-slate-700/30' : 'border-blue-500/20'}`}>
      {/* P1 */}
      <div className={`flex items-center justify-between px-4 py-3 ${match.winner === match.player1 ? 'bg-green-500/10' : ''}`}>
        <PlayerName id={match.player1} />
        {match.winner === match.player1 && <span className="text-green-400 text-xs font-mono">WIN</span>}
      </div>
      <div className="h-px bg-dark-500" />
      {/* P2 */}
      <div className={`flex items-center justify-between px-4 py-3 ${match.winner === match.player2 ? 'bg-green-500/10' : ''}`}>
        <PlayerName id={match.player2} />
        {match.winner === match.player2 && <span className="text-green-400 text-xs font-mono">WIN</span>}
      </div>
      {/* Status */}
      {match.status === 'pending' && (
        <div className="border-t border-dark-500 px-4 py-2 bg-dark-700">
          {canSubmit && !showing && (
            <button onClick={() => setShowing(true)} className="text-blue-400 text-xs hover:text-blue-300">Submit Result →</button>
          )}
          {showing && (
            <div className="space-y-2 py-1">
              <input value={score} onChange={e => setScore(e.target.value)} placeholder="Score (e.g. 2-1)" className="input-dark w-full px-3 py-1.5 rounded-lg text-xs" />
              <div className="flex gap-2">
                <button onClick={() => handleWin(match.player1)} disabled={submitting}
                  className="flex-1 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 text-xs border border-blue-500/30 hover:bg-blue-500/30 transition-all">
                  P1 Wins
                </button>
                <button onClick={() => handleWin(match.player2)} disabled={submitting}
                  className="flex-1 py-1.5 rounded-lg bg-purple-500/20 text-purple-400 text-xs border border-purple-500/30 hover:bg-purple-500/30 transition-all">
                  P2 Wins
                </button>
              </div>
            </div>
          )}
          {!canSubmit && <span className="text-slate-600 text-xs">Waiting...</span>}
        </div>
      )}
      {match.status === 'bye' && (
        <div className="border-t border-dark-500 px-4 py-2 bg-dark-700">
          <span className="text-slate-500 text-xs">Auto advance</span>
        </div>
      )}
    </div>
  )
}

export default function TournamentDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [t, setT] = useState(null)
  const [tab, setTab] = useState('overview')
  const [user, setUser] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    setUser(getUser())
    const tournament = getTournamentById(id)
    if (!tournament) { router.push('/tournaments'); return }
    setT(tournament)
  }, [id, refresh])

  if (!t) return <div className="text-slate-400 p-8 text-center">Loading...</div>

  const isOrganizer = t.organizerId === user?.id
  const isJoined = t.participants?.includes(user?.id)
  const isFull = t.participants?.length >= t.maxPlayers

  const handleJoin = () => {
    const result = joinTournament(t.id)
    if (result.error) alert(result.error)
    else setRefresh(r => r + 1)
  }

  const handleStart = () => {
    if (!window.confirm('Start the tournament? Bracket will be generated.')) return
    const result = startTournament(t.id)
    if (result.error) alert(result.error)
    else { setRefresh(r => r + 1); setTab('bracket') }
  }

  const handleResult = (matchId, winnerId, score) => {
    submitMatchResult(t.id, matchId, winnerId, score)
    setRefresh(r => r + 1)
  }

  const statusColor = t.status === 'live' ? 'badge-live' : t.status === 'upcoming' ? 'badge-upcoming' : 'badge-completed'

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="relative rounded-2xl overflow-hidden h-56">
        <img src={t.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&q=80'} alt={t.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/60 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className={`text-xs px-2.5 py-1 rounded-full font-mono uppercase ${statusColor}`}>{t.status}</span>
            <span className="text-slate-400 text-sm">{t.game}</span>
            <span className="text-slate-400 text-sm">·</span>
            <span className="text-slate-400 text-sm">{t.format}</span>
          </div>
          <h1 className="font-display text-4xl font-bold text-white">{t.name}</h1>
          <p className="text-slate-300 mt-1">By {t.organizerName} · 🏆 {t.prize || 'No prize'}</p>
        </div>
        {/* Actions */}
        <div className="absolute top-4 right-4 flex gap-2">
          {isOrganizer && t.status === 'upcoming' && t.participants.length >= 2 && (
            <button onClick={handleStart} className="btn-primary px-4 py-2 rounded-lg text-sm font-bold relative z-10">
              ▶ Start Tournament
            </button>
          )}
          {!isJoined && t.status === 'upcoming' && !isFull && (
            <button onClick={handleJoin} className="btn-primary px-4 py-2 rounded-lg text-sm font-bold relative z-10">
              Join
            </button>
          )}
          {isJoined && t.status === 'upcoming' && (
            <span className="px-4 py-2 rounded-lg text-sm font-bold bg-green-500/20 text-green-400 border border-green-500/30">✓ Registered</span>
          )}
        </div>
      </div>

      {/* Stream embed */}
      {t.streamUrl && t.status === 'live' && (
        <div className="card-dark rounded-xl p-4 flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-white text-sm font-semibold">Live Stream:</span>
          <a href={t.streamUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline text-sm">{t.streamUrl}</a>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-dark-500">
        {[
          { k: 'overview', l: 'Overview' },
          { k: 'bracket', l: 'Bracket' },
          { k: 'participants', l: `Participants (${t.participants?.length || 0})` },
          { k: 'rules', l: 'Rules' },
          ...(isOrganizer ? [{ k: 'manage', l: '⚙️ Manage' }] : []),
        ].map(({ k, l }) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-5 py-3 text-sm font-medium transition-all ${tab === k ? 'tab-active' : 'text-slate-400 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="card-dark rounded-xl p-6">
              <h3 className="font-display text-lg font-bold text-white mb-3">About</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{t.description || 'No description provided.'}</p>
            </div>
          </div>
          <div className="space-y-4">
            {[
              ['Status', t.status.toUpperCase()],
              ['Format', t.format],
              ['Players', `${t.participants?.length}/${t.maxPlayers}`],
              ['Prize', t.prize || '—'],
              ['Start', t.startDate ? new Date(t.startDate).toLocaleDateString() : '—'],
              ['End', t.endDate ? new Date(t.endDate).toLocaleDateString() : '—'],
              ['Min ELO', t.eloRequired || 'None'],
              ['Best of', `BO${t.bestOf || 1}`],
              ...(t.inviteCode && t.type !== 'public' ? [['Invite Code', t.inviteCode]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-dark-500">
                <span className="text-slate-500 text-sm">{k}</span>
                <span className="text-white text-sm font-mono">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'bracket' && (
        <div>
          {!t.bracket ? (
            <div className="text-center py-16 text-slate-500">
              <p className="text-4xl mb-4">⚔️</p>
              <p className="text-lg mb-2">Bracket not generated yet</p>
              {isOrganizer && t.participants.length >= 2 ? (
                <button onClick={handleStart} className="btn-primary px-6 py-3 rounded-xl font-bold mt-4 relative z-10">Start Tournament</button>
              ) : (
                <p className="text-sm">Waiting for organizer to start</p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="flex gap-8 min-w-max pb-4">
                {t.bracket.rounds.map((round, ri) => (
                  <div key={ri} className="flex flex-col gap-4">
                    <h3 className="font-display font-bold text-slate-400 text-sm mb-2">
                      {ri === t.bracket.rounds.length - 1 ? 'FINAL' : ri === t.bracket.rounds.length - 2 ? 'SEMI-FINAL' : `Round ${ri + 1}`}
                    </h3>
                    <div className="flex flex-col gap-4" style={{ justifyContent: 'space-around', minHeight: `${round.length * 120}px` }}>
                      {round.map((match) => (
                        <MatchCard key={match.id} match={match} onResult={handleResult} isOrganizer={isOrganizer} currentUserId={user?.id} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'participants' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {t.participants?.length === 0 ? (
            <p className="text-slate-500 col-span-2">No participants yet.</p>
          ) : (
            t.participants.map(pid => {
              const p = getUserById(pid)
              return (
                <div key={pid} className="card-dark rounded-xl p-4 flex items-center gap-4">
                  <img src={p?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pid}`} className="w-10 h-10 rounded-full" />
                  <div>
                    <p className="text-white font-semibold text-sm">{p?.username || pid.slice(0, 12)}</p>
                    <p className="text-slate-500 text-xs font-mono">ELO {p?.elo?.overall || '—'}</p>
                  </div>
                  {pid === t.organizerId && <span className="ml-auto text-xs badge-upcoming px-2 py-0.5 rounded-full">Organizer</span>}
                </div>
              )
            })
          )}
        </div>
      )}

      {tab === 'rules' && (
        <div className="card-dark rounded-xl p-6">
          <h3 className="font-display text-lg font-bold text-white mb-4">Tournament Rules</h3>
          <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">{t.rules || 'No rules specified. Standard competitive rules apply.'}</p>
        </div>
      )}

      {tab === 'manage' && isOrganizer && (
        <div className="space-y-6">
          <div className="card-dark rounded-xl p-6">
            <h3 className="font-display text-lg font-bold text-white mb-4">Tournament Controls</h3>
            <div className="flex flex-wrap gap-3">
              {t.status === 'upcoming' && t.participants.length >= 2 && (
                <button onClick={handleStart} className="btn-primary px-5 py-2.5 rounded-xl font-bold relative z-10">▶ Start Tournament</button>
              )}
              {t.status === 'live' && (
                <button onClick={() => {
                  const all = getTournaments()
                  const idx = all.findIndex(x => x.id === t.id)
                  if (idx !== -1) { all[idx].status = 'completed'; saveTournaments(all) }
                  setRefresh(r => r + 1)
                }} className="px-5 py-2.5 rounded-xl font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 transition-all">
                  End Tournament
                </button>
              )}
            </div>
          </div>
          {t.inviteCode && (
            <div className="card-dark rounded-xl p-6">
              <h3 className="font-display text-lg font-bold text-white mb-2">Invite Code</h3>
              <p className="font-mono text-2xl text-blue-400 glow-blue">{t.inviteCode}</p>
              <p className="text-slate-500 text-sm mt-2">Share this code for private registration</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
