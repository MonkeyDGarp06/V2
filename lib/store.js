'use client'

// ─── Auth ────────────────────────────────────────────────────────────────────
export const getUser = () => {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem('nexus_user')) } catch { return null }
}
export const setUser = (u) => localStorage.setItem('nexus_user', JSON.stringify(u))
export const logout = () => { localStorage.removeItem('nexus_user'); window.location.href = '/auth/login' }
export const isAuth = () => !!getUser()

// ─── Users DB ────────────────────────────────────────────────────────────────
export const getUsers = () => {
  try { return JSON.parse(localStorage.getItem('nexus_users')) || [] } catch { return [] }
}
export const saveUsers = (u) => localStorage.setItem('nexus_users', JSON.stringify(u))

export const registerUser = (data) => {
  const users = getUsers()
  if (users.find(u => u.email === data.email)) return { error: 'Email already in use' }
  if (users.find(u => u.username === data.username)) return { error: 'Username taken' }
  const user = {
    id: crypto.randomUUID(), username: data.username, email: data.email,
    password: data.password, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.username}`,
    bio: '', discord: '', twitch: '', joinDate: new Date().toISOString(),
    elo: { overall: 1200, valorant: 1200, csgo: 1200, lol: 1200, dota2: 1200, tft: 1200 },
    stats: { wins: 0, losses: 0, tournaments: 0, kills: 0, deaths: 0, assists: 0 },
    achievements: [], clanId: null, role: 'player',
    notifications: [], matchHistory: []
  }
  users.push(user)
  saveUsers(users)
  return { user }
}

export const loginUser = (identifier, password) => {
  const users = getUsers()
  const user = users.find(u => (u.email === identifier || u.username === identifier) && u.password === password)
  if (!user) return { error: 'Invalid credentials' }
  setUser(user)
  return { user }
}

export const updateUser = (updates) => {
  const current = getUser()
  if (!current) return
  const users = getUsers()
  const idx = users.findIndex(u => u.id === current.id)
  if (idx === -1) return
  const updated = { ...current, ...updates }
  users[idx] = updated
  saveUsers(users)
  setUser(updated)
  return updated
}

export const getUserById = (id) => getUsers().find(u => u.id === id)

// ─── Tournaments ─────────────────────────────────────────────────────────────
export const getTournaments = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('nexus_tournaments'))
    if (stored) return stored
  } catch {}
  // Seed mock data
  const mock = generateMockTournaments()
  saveTournaments(mock)
  return mock
}
export const saveTournaments = (t) => localStorage.setItem('nexus_tournaments', JSON.stringify(t))
export const getTournamentById = (id) => getTournaments().find(t => t.id === id)

export const createTournament = (data) => {
  const user = getUser()
  if (!user) return { error: 'Not authenticated' }
  const t = {
    id: crypto.randomUUID(),
    ...data,
    organizerId: user.id,
    organizerName: user.username,
    status: 'upcoming',
    participants: [],
    bracket: null,
    matches: [],
    results: [],
    createdAt: new Date().toISOString(),
    inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
    checkedIn: [],
    streamUrl: '',
    currentRound: 0,
  }
  const all = getTournaments()
  all.unshift(t)
  saveTournaments(all)
  // notify followers
  addNotification(user.id, { type: 'tournament', title: `Tournament Created`, message: `${t.name} is ready!`, tournamentId: t.id })
  return { tournament: t }
}

export const joinTournament = (tournamentId) => {
  const user = getUser()
  if (!user) return { error: 'Not authenticated' }
  const all = getTournaments()
  const idx = all.findIndex(t => t.id === tournamentId)
  if (idx === -1) return { error: 'Tournament not found' }
  const t = all[idx]
  if (t.participants.includes(user.id)) return { error: 'Already registered' }
  if (t.participants.length >= t.maxPlayers) return { error: 'Tournament full' }
  if (t.status !== 'upcoming') return { error: 'Registration closed' }
  all[idx].participants.push(user.id)
  saveTournaments(all)
  // update user stats
  const updatedStats = { ...user.stats, tournaments: (user.stats.tournaments || 0) + 1 }
  updateUser({ stats: updatedStats })
  addNotification(user.id, { type: 'registration', title: 'Registered!', message: `You joined ${t.name}`, tournamentId })
  return { success: true }
}

export const startTournament = (tournamentId) => {
  const all = getTournaments()
  const idx = all.findIndex(t => t.id === tournamentId)
  if (idx === -1) return { error: 'Not found' }
  const t = all[idx]
  const bracket = generateBracket(t.participants, t.format)
  all[idx] = { ...t, status: 'live', bracket, currentRound: 1, matches: bracket.rounds[0] }
  saveTournaments(all)
  return { tournament: all[idx] }
}

export const submitMatchResult = (tournamentId, matchId, winnerId, score) => {
  const all = getTournaments()
  const idx = all.findIndex(t => t.id === tournamentId)
  if (idx === -1) return { error: 'Not found' }
  const t = { ...all[idx] }
  // find match
  let matchFound = false
  t.bracket.rounds = t.bracket.rounds.map(round =>
    round.map(match => {
      if (match.id !== matchId) return match
      matchFound = true
      return { ...match, winner: winnerId, score, status: 'completed' }
    })
  )
  if (!matchFound) return { error: 'Match not found' }
  // Check if round complete, advance bracket
  advanceBracket(t)
  // Update player stats
  const loser = t.bracket.rounds.flat().find(m => m.id === matchId)
  if (loser) {
    const loserId = loser.player1 === winnerId ? loser.player2 : loser.player1
    updatePlayerElo(winnerId, loserId, t.game)
  }
  // Check if tournament done
  const allComplete = t.bracket.rounds.flat().every(m => m.status === 'completed' || m.status === 'bye')
  if (allComplete) t.status = 'completed'
  all[idx] = t
  saveTournaments(all)
  return { success: true }
}

function advanceBracket(t) {
  const rounds = t.bracket.rounds
  for (let r = 0; r < rounds.length - 1; r++) {
    const round = rounds[r]
    const allDone = round.every(m => m.status === 'completed' || m.status === 'bye')
    if (!allDone) break
    const nextRound = rounds[r + 1]
    round.forEach((match, i) => {
      const nextMatchIdx = Math.floor(i / 2)
      if (!nextRound[nextMatchIdx]) return
      if (i % 2 === 0) nextRound[nextMatchIdx].player1 = match.winner || match.player1
      else nextRound[nextMatchIdx].player2 = match.winner || match.player2
    })
  }
}

function generateBracket(participants, format) {
  const size = Math.pow(2, Math.ceil(Math.log2(participants.length || 2)))
  const seeded = [...participants]
  while (seeded.length < size) seeded.push('BYE')
  const rounds = []
  let currentPlayers = seeded
  while (currentPlayers.length > 1) {
    const round = []
    for (let i = 0; i < currentPlayers.length; i += 2) {
      round.push({
        id: crypto.randomUUID(), player1: currentPlayers[i], player2: currentPlayers[i + 1],
        winner: null, score: null, status: currentPlayers[i + 1] === 'BYE' ? 'bye' : 'pending',
        scheduledAt: null
      })
    }
    rounds.push(round)
    currentPlayers = Array(currentPlayers.length / 2).fill(null)
  }
  return { rounds, format }
}

function updatePlayerElo(winnerId, loserId, game) {
  const users = getUsers()
  const wIdx = users.findIndex(u => u.id === winnerId)
  const lIdx = users.findIndex(u => u.id === loserId)
  if (wIdx === -1 || lIdx === -1) return
  const K = 32
  const expectedW = 1 / (1 + Math.pow(10, (users[lIdx].elo.overall - users[wIdx].elo.overall) / 400))
  const delta = Math.round(K * (1 - expectedW))
  const gameKey = game?.toLowerCase().replace(/[^a-z]/g, '') || 'overall'
  users[wIdx].elo.overall += delta
  users[wIdx].stats.wins = (users[wIdx].stats.wins || 0) + 1
  users[lIdx].elo.overall -= delta
  users[lIdx].stats.losses = (users[lIdx].stats.losses || 0) + 1
  if (users[wIdx].elo[gameKey] !== undefined) users[wIdx].elo[gameKey] += delta
  if (users[lIdx].elo[gameKey] !== undefined) users[lIdx].elo[gameKey] -= delta
  saveUsers(users)
  // Update current user if they were involved
  const current = getUser()
  if (current?.id === winnerId) setUser(users[wIdx])
  if (current?.id === loserId) setUser(users[lIdx])
}

// ─── Clans ───────────────────────────────────────────────────────────────────
export const getClans = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('nexus_clans'))
    if (stored) return stored
  } catch {}
  const mock = generateMockClans()
  saveClans(mock)
  return mock
}
export const saveClans = (c) => localStorage.setItem('nexus_clans', JSON.stringify(c))
export const getClanById = (id) => getClans().find(c => c.id === id)

export const createClan = (data) => {
  const user = getUser()
  if (!user) return { error: 'Not authenticated' }
  if (user.clanId) return { error: 'Already in a clan' }
  const clans = getClans()
  if (clans.find(c => c.tag === data.tag)) return { error: 'Tag already taken' }
  const clan = {
    id: crypto.randomUUID(), name: data.name, tag: data.tag.toUpperCase(),
    description: data.description || '', game: data.game || 'Multi-game',
    leaderId: user.id, officers: [], members: [user.id],
    createdAt: new Date().toISOString(), wins: 0, losses: 0,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${data.tag}&backgroundColor=3b82f6`,
    requirements: data.requirements || '', isOpen: data.isOpen !== false,
    maxMembers: data.maxMembers || 50
  }
  clans.push(clan)
  saveClans(clans)
  updateUser({ clanId: clan.id })
  addNotification(user.id, { type: 'clan', title: 'Clan Created!', message: `${clan.name} [${clan.tag}] is ready` })
  return { clan }
}

export const joinClan = (clanId) => {
  const user = getUser()
  if (!user) return { error: 'Not authenticated' }
  if (user.clanId) return { error: 'Already in a clan. Leave first.' }
  const clans = getClans()
  const idx = clans.findIndex(c => c.id === clanId)
  if (idx === -1) return { error: 'Clan not found' }
  if (clans[idx].members.length >= clans[idx].maxMembers) return { error: 'Clan full' }
  if (!clans[idx].isOpen) return { error: 'Clan is invite only' }
  clans[idx].members.push(user.id)
  saveClans(clans)
  updateUser({ clanId })
  addNotification(user.id, { type: 'clan', title: 'Joined Clan!', message: `Welcome to ${clans[idx].name}!` })
  return { success: true }
}

export const leaveClan = () => {
  const user = getUser()
  if (!user || !user.clanId) return { error: 'Not in a clan' }
  const clans = getClans()
  const idx = clans.findIndex(c => c.id === user.clanId)
  if (idx === -1) return { error: 'Clan not found' }
  if (clans[idx].leaderId === user.id) return { error: 'Transfer leadership before leaving' }
  clans[idx].members = clans[idx].members.filter(id => id !== user.id)
  saveClans(clans)
  updateUser({ clanId: null })
  return { success: true }
}

// ─── Notifications ───────────────────────────────────────────────────────────
export const addNotification = (userId, notif) => {
  const users = getUsers()
  const idx = users.findIndex(u => u.id === userId)
  if (idx === -1) return
  users[idx].notifications = [
    { id: crypto.randomUUID(), ...notif, read: false, createdAt: new Date().toISOString() },
    ...(users[idx].notifications || [])
  ].slice(0, 50)
  saveUsers(users)
  const current = getUser()
  if (current?.id === userId) setUser(users[idx])
}

export const markNotifRead = (notifId) => {
  const user = getUser()
  if (!user) return
  const users = getUsers()
  const idx = users.findIndex(u => u.id === user.id)
  if (idx === -1) return
  users[idx].notifications = users[idx].notifications.map(n => n.id === notifId ? { ...n, read: true } : n)
  saveUsers(users)
  setUser(users[idx])
}

export const markAllNotifRead = () => {
  const user = getUser()
  if (!user) return
  const users = getUsers()
  const idx = users.findIndex(u => u.id === user.id)
  if (idx === -1) return
  users[idx].notifications = users[idx].notifications.map(n => ({ ...n, read: true }))
  saveUsers(users)
  setUser(users[idx])
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────
export const getLeaderboard = (game = 'overall', limit = 50) => {
  const users = getUsers()
  return users
    .filter(u => u.elo)
    .sort((a, b) => (b.elo[game] || b.elo.overall || 0) - (a.elo[game] || a.elo.overall || 0))
    .slice(0, limit)
    .map((u, i) => ({
      rank: i + 1, id: u.id, username: u.username, avatar: u.avatar,
      elo: u.elo[game] || u.elo.overall, wins: u.stats?.wins || 0,
      losses: u.stats?.losses || 0, tournaments: u.stats?.tournaments || 0
    }))
}

// ─── Mock Data Generators ────────────────────────────────────────────────────
function generateMockTournaments() {
  const now = new Date()
  const games = ['Valorant', 'CS:GO', 'League of Legends', 'Dota 2', 'TFT']
  const formats = ['Single Elimination', 'Double Elimination', 'Round Robin', 'Swiss']
  const prizes = ['$10,000', '$25,000', '$15,000', '$5,000', '$50,000', '$2,500']
  const imgs = [
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80',
    'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=600&q=80',
    'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&q=80',
    'https://images.unsplash.com/photo-1560253023-3ec5d502959f?w=600&q=80',
  ]
  const names = [
    'Spring Championship 2026', 'Counter-Strike Pro League', 'Valorant Masters',
    'LoL Grand Prix', 'Dota Invitational', 'TFT Open Series',
    'Winter Clash', 'Pro Series Season 4', 'ESL National Cup',
  ]
  return names.map((name, i) => {
    const maxPlayers = [8, 16, 32, 64][Math.floor(Math.random() * 4)]
    const participants = Array.from({ length: Math.floor(Math.random() * maxPlayers) }, () => crypto.randomUUID())
    const status = i < 2 ? 'upcoming' : i < 4 ? 'live' : i < 6 ? 'upcoming' : 'completed'
    const start = new Date(now)
    if (status === 'upcoming') start.setDate(start.getDate() + Math.floor(Math.random() * 30) + 1)
    else if (status === 'completed') start.setDate(start.getDate() - Math.floor(Math.random() * 60) - 7)
    const end = new Date(start)
    end.setDate(end.getDate() + Math.floor(Math.random() * 5) + 1)
    return {
      id: crypto.randomUUID(), name, game: games[i % games.length],
      format: formats[Math.floor(Math.random() * formats.length)],
      status, maxPlayers, participants,
      prize: prizes[i % prizes.length],
      image: imgs[i % imgs.length],
      startDate: start.toISOString(), endDate: end.toISOString(),
      organizerId: 'system', organizerName: 'NEXUS Staff',
      description: `Compete in the ${name} and prove your worth. Top players win cash prizes.`,
      type: Math.random() > 0.3 ? 'public' : 'private',
      bracket: status === 'live' || status === 'completed' ? generateBracket(participants.slice(0, 4), 'Single Elimination') : null,
      matches: [], results: [], createdAt: new Date(start).toISOString(),
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      currentRound: status === 'live' ? 1 : 0,
      checkedIn: [], streamUrl: status === 'live' ? 'https://twitch.tv/nexus_esports' : '',
      eloRequired: Math.random() > 0.5 ? Math.floor(Math.random() * 500 + 800) : 0,
      rules: `Standard competitive rules apply. No cheating. Best of ${Math.random() > 0.5 ? 3 : 1}.`,
    }
  })
}

function generateMockClans() {
  const names = ['Shadow Wolves', 'Apex Raiders', 'Storm Protocol', 'Digital Nomads', 'Iron Forge', 'Void Walkers']
  const tags = ['SWF', 'APX', 'STP', 'DNM', 'IRF', 'VWK']
  return names.map((name, i) => ({
    id: crypto.randomUUID(), name, tag: tags[i],
    description: `Elite ${name} clan. Serious players only.`,
    game: ['Valorant', 'CS:GO', 'League of Legends', 'Multi-game'][Math.floor(Math.random() * 4)],
    leaderId: 'system', officers: [], members: Array.from({ length: Math.floor(Math.random() * 15) + 3 }, () => crypto.randomUUID()),
    createdAt: new Date(Date.now() - Math.random() * 1e10).toISOString(),
    wins: Math.floor(Math.random() * 50), losses: Math.floor(Math.random() * 20),
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${tags[i]}&backgroundColor=3b82f6`,
    requirements: ['1200+ ELO', 'Discord required', 'No requirements'][Math.floor(Math.random() * 3)],
    isOpen: Math.random() > 0.3, maxMembers: 50,
  }))
}
