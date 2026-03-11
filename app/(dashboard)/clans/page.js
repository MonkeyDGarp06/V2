'use client'
import { useState, useEffect } from 'react'
import { getClans, getUser, createClan, joinClan, leaveClan, getClanById } from '@/lib/store'

function CreateClanModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', tag: '', description: '', game: 'Multi-game', isOpen: true, maxMembers: 50 })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleCreate = () => {
    if (!form.name || !form.tag) { setError('Name and tag required'); return }
    if (form.tag.length > 5) { setError('Tag max 5 characters'); return }
    setLoading(true); setError('')
    setTimeout(() => {
      const result = createClan(form)
      if (result.error) { setError(result.error); setLoading(false) }
      else { onCreated(); onClose() }
    }, 600)
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card-dark rounded-2xl p-8 w-full max-w-md border border-blue-500/20">
        <h2 className="font-display text-2xl font-bold text-white mb-6">Create Clan</h2>
        {error && <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs text-slate-400 mb-1.5">Clan Name *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} className="input-dark w-full px-4 py-2.5 rounded-xl text-sm" placeholder="Shadow Wolves" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Tag * (≤5)</label>
              <input value={form.tag} onChange={e => set('tag', e.target.value.toUpperCase())} className="input-dark w-full px-4 py-2.5 rounded-xl text-sm font-mono uppercase" placeholder="SWF" maxLength={5} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Primary Game</label>
            <select value={form.game} onChange={e => set('game', e.target.value)} className="input-dark w-full px-4 py-2.5 rounded-xl text-sm">
              {['Multi-game', 'Valorant', 'CS:GO', 'League of Legends', 'Dota 2', 'TFT'].map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} className="input-dark w-full px-4 py-2.5 rounded-xl text-sm resize-none h-16" placeholder="Elite players only..." />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Max Members</label>
            <input type="number" value={form.maxMembers} onChange={e => set('maxMembers', parseInt(e.target.value))} className="input-dark w-full px-4 py-2.5 rounded-xl text-sm" min={2} max={100} />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isOpen} onChange={e => set('isOpen', e.target.checked)} className="accent-blue-500 w-4 h-4" />
            <span className="text-slate-300 text-sm">Open recruitment (anyone can join)</span>
          </label>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-outline flex-1 py-2.5 rounded-xl font-semibold">Cancel</button>
          <button onClick={handleCreate} disabled={loading} className="btn-primary flex-1 py-2.5 rounded-xl font-bold relative z-10 disabled:opacity-50">
            {loading ? '...' : '⚔️ Create Clan'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ClansPage() {
  const [clans, setClans] = useState([])
  const [user, setUser] = useState(null)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [tab, setTab] = useState('all')

  useEffect(() => {
    setClans(getClans())
    setUser(getUser())
  }, [refresh])

  const myClan = user?.clanId ? getClanById(user.clanId) : null

  const filtered = clans.filter(c => {
    if (tab === 'mine') return c.id === user?.clanId
    if (search) return c.name.toLowerCase().includes(search.toLowerCase()) || c.tag.toLowerCase().includes(search.toLowerCase())
    return true
  })

  const handleJoin = (clanId) => {
    const r = joinClan(clanId)
    if (r.error) alert(r.error)
    else setRefresh(x => x + 1)
  }

  const handleLeave = () => {
    if (!window.confirm('Leave your clan?')) return
    const r = leaveClan()
    if (r.error) alert(r.error)
    else setRefresh(x => x + 1)
  }

  return (
    <div className="space-y-6">
      {showCreate && <CreateClanModal onClose={() => setShowCreate(false)} onCreated={() => setRefresh(x => x + 1)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">Clans</h1>
          <p className="text-slate-400 mt-1">{clans.length} clans registered</p>
        </div>
        {!user?.clanId && (
          <button onClick={() => setShowCreate(true)} className="btn-primary px-5 py-2.5 rounded-xl font-bold relative z-10">+ Create Clan</button>
        )}
      </div>

      {/* My Clan banner */}
      {myClan && (
        <div className="card-dark rounded-2xl p-6 border border-blue-500/30 glow-blue flex items-center gap-6">
          <img src={myClan.avatar} className="w-16 h-16 rounded-2xl" />
          <div className="flex-1">
            <p className="text-slate-400 text-xs font-mono mb-1">YOUR CLAN</p>
            <h2 className="font-display text-2xl font-bold text-white">{myClan.name}</h2>
            <p className="text-blue-400 font-mono">[{myClan.tag}] · {myClan.members.length} members · {myClan.wins}W {myClan.losses}L</p>
          </div>
          {myClan.leaderId !== user.id && (
            <button onClick={handleLeave} className="px-4 py-2 rounded-xl text-sm text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-all">Leave</button>
          )}
        </div>
      )}

      {/* Tabs + Search */}
      <div className="flex gap-4 items-center">
        <div className="flex gap-1">
          {[{ k: 'all', l: 'All Clans' }, { k: 'mine', l: 'My Clan' }].map(({ k, l }) => (
            <button key={k} onClick={() => setTab(k)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === k ? 'bg-blue-500 text-white' : 'card-dark text-slate-400 hover:text-white'}`}>
              {l}
            </button>
          ))}
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search clans..."
          className="input-dark flex-1 px-4 py-2 rounded-xl text-sm" />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map(c => {
          const isMyClан = c.id === user?.clanId
          const isFull = c.members.length >= c.maxMembers
          return (
            <div key={c.id} className={`card-dark card-hover rounded-2xl p-6 ${isMyClан ? 'border-blue-500/30' : ''}`}>
              <div className="flex items-center gap-4 mb-4">
                <img src={c.avatar} className="w-14 h-14 rounded-xl" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg font-bold text-white truncate">{c.name}</h3>
                  <p className="text-blue-400 font-mono text-sm">[{c.tag}]</p>
                </div>
                {!c.isOpen && <span className="text-xs px-2 py-0.5 rounded-full border border-slate-600 text-slate-400">🔒 Invite</span>}
              </div>
              <p className="text-slate-400 text-sm mb-4 line-clamp-2">{c.description}</p>
              <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
                <span>🎮 {c.game}</span>
                <span>👥 {c.members.length}/{c.maxMembers}</span>
                <span>🏆 {c.wins}W</span>
              </div>
              {isMyClан ? (
                <span className="w-full py-2 text-center text-sm text-blue-400 font-semibold block">✓ Your Clan</span>
              ) : user?.clanId ? (
                <span className="w-full py-2 text-center text-xs text-slate-500 block">Leave current clan first</span>
              ) : isFull ? (
                <span className="w-full py-2 text-center text-xs text-slate-500 block">Full</span>
              ) : !c.isOpen ? (
                <span className="w-full py-2 text-center text-xs text-slate-500 block">Invite only</span>
              ) : (
                <button onClick={() => handleJoin(c.id)} className="btn-primary w-full py-2 rounded-xl text-sm font-bold relative z-10">
                  Join Clan
                </button>
              )}
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <p className="text-4xl mb-4">⚔️</p>
          <p>No clans found</p>
          {!user?.clanId && <button onClick={() => setShowCreate(true)} className="mt-4 btn-primary px-6 py-2.5 rounded-xl font-bold relative z-10">Create One</button>}
        </div>
      )}
    </div>
  )
}
