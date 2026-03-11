'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { getUser, logout } from '@/lib/store'

const NAV = [
  { href: '/dashboard', icon: '◈', label: 'Dashboard' },
  { href: '/tournaments', icon: '⚔️', label: 'Tournaments' },
  { href: '/bracket', icon: '🏆', label: 'Bracket' },
  { href: '/leaderboard', icon: '📊', label: 'Leaderboard' },
  { href: '/clans', icon: '👥', label: 'Clans' },
  { href: '/profile', icon: '👤', label: 'Profile' },
  { href: '/notifications', icon: '🔔', label: 'Notifications' },
  { href: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function DashboardLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const u = getUser()
    if (!u) { router.push('/auth/login'); return }
    setUser(u)
    // Refresh user data periodically
    const interval = setInterval(() => {
      const fresh = getUser()
      if (fresh) setUser(fresh)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  if (!user) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 animate-pulse" />
        <p className="text-slate-400 font-mono text-sm">Loading NEXUS...</p>
      </div>
    </div>
  )

  const unreadCount = user.notifications?.filter(n => !n.read).length || 0

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* SIDEBAR */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-dark-800 border-r border-blue-500/10 z-30 flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        {/* Logo */}
        <div className="p-6 border-b border-blue-500/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">N</div>
            <span className="font-display text-xl font-bold text-white tracking-wider">NEXUS</span>
          </div>
        </div>

        {/* User card */}
        <div className="p-4 border-b border-blue-500/10">
          <div className="flex items-center gap-3">
            <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full ring-2 ring-blue-500/40" />
            <div className="min-w-0">
              <p className="text-white font-semibold text-sm truncate">{user.username}</p>
              <p className="text-slate-500 text-xs font-mono">ELO {user.elo?.overall || 1200}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV.map(item => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
            return (
              <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all relative ${active ? 'sidebar-active text-blue-400' : 'text-slate-400 hover:text-white hover:bg-dark-600'}`}>
                <span className="text-base">{item.icon}</span>
                {item.label}
                {item.label === 'Notifications' && unreadCount > 0 && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-mono">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-blue-500/10">
          <button onClick={logout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all w-full">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-dark-800/80 backdrop-blur-xl border-b border-blue-500/10 h-14 flex items-center px-6 gap-4">
          <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <div className="flex-1">
            <div className="relative max-w-xs">
              <input className="input-dark w-full pl-9 pr-4 py-2 rounded-lg text-sm" placeholder="Search tournaments..." />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
            </div>
          </div>
          <Link href="/tournaments/create"
            className="btn-primary px-4 py-2 rounded-lg text-sm font-bold relative z-10 whitespace-nowrap">
            + Create Tournament
          </Link>
          <Link href="/notifications" className="relative">
            <span className="text-slate-400 hover:text-white text-xl">🔔</span>
            {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-mono">{unreadCount}</span>}
          </Link>
          <img src={user.avatar} alt={user.username} className="w-8 h-8 rounded-full ring-2 ring-blue-500/40" />
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
