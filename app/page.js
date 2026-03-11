'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

// ─── Particle Canvas ─────────────────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let W = canvas.width = window.innerWidth
    let H = canvas.height = window.innerHeight
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      color: ['#3b82f6', '#8b5cf6', '#06b6d4'][Math.floor(Math.random() * 3)],
      alpha: Math.random() * 0.6 + 0.2
    }))
    let raf
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color + Math.round(p.alpha * 255).toString(16).padStart(2, '0')
        ctx.fill()
      })
      // draw connections
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(q => {
          const d = Math.hypot(p.x - q.x, p.y - q.y)
          if (d < 100) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `#3b82f6${Math.round((1 - d / 100) * 30).toString(16).padStart(2, '0')}`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        })
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight }
    window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />
}

// ─── Animated Counter ────────────────────────────────────────────────────────
function Counter({ end, suffix = '' }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      let start = 0
      const step = end / 60
      const id = setInterval(() => {
        start += step
        if (start >= end) { setVal(end); clearInterval(id) } else setVal(Math.floor(start))
      }, 16)
      obs.disconnect()
    }, { threshold: 0.5 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [end])
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>
}

// ─── Feature Card ─────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, delay = 0 }) {
  const [vis, setVis] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect() } }, { threshold: 0.2 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <div ref={ref} className="card-dark card-hover rounded-xl p-6 cursor-default"
      style={{ transform: vis ? 'translateY(0)' : 'translateY(40px)', opacity: vis ? 1 : 0, transition: `all 0.6s ease ${delay}ms` }}>
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="font-display text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  )
}

// ─── Tournament Preview ───────────────────────────────────────────────────────
function TournamentPreview({ name, game, prize, status, img, delay }) {
  const [vis, setVis] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect() } }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  const badgeClass = status === 'live' ? 'badge-live' : status === 'upcoming' ? 'badge-upcoming' : 'badge-completed'
  return (
    <div ref={ref} className="card-dark card-hover rounded-2xl overflow-hidden"
      style={{ transform: vis ? 'translateX(0)' : 'translateX(-40px)', opacity: vis ? 1 : 0, transition: `all 0.6s ease ${delay}ms` }}>
      <div className="tournament-card-img h-40 bg-dark-600 relative">
        <img src={img} alt={name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-dark-900/90" />
        <span className={`absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full font-mono uppercase ${badgeClass}`}>{status}</span>
        <span className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full font-mono font-bold text-amber-400 bg-amber-400/10 border border-amber-400/30">🏆 {prize}</span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-bold text-white mb-1">{name}</h3>
        <p className="text-slate-400 text-sm">{game}</p>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0)
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navBg = scrollY > 50 ? 'bg-dark-900/90 backdrop-blur-xl border-b border-blue-500/20' : 'bg-transparent'

  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">
      <ParticleCanvas />
      {/* Grid overlay */}
      <div className="fixed inset-0 bg-grid opacity-30 pointer-events-none z-0" />

      {/* NAV */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">N</div>
            <span className="font-display text-xl font-bold text-white tracking-wider">NEXUS</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Tournaments', 'Leaderboard', 'Pricing'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`}
                className="text-slate-400 hover:text-white text-sm transition-colors duration-200 cursor-pointer">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="hidden md:block text-slate-300 hover:text-white text-sm transition-colors px-4 py-2">Login</Link>
            <Link href="/auth/register" className="btn-primary px-5 py-2 rounded-lg text-sm font-semibold relative z-10">
              Get Started →
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center justify-center z-10 pt-16">
        <div className="text-center max-w-5xl mx-auto px-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm font-mono mb-8"
            style={{ animation: 'fadeInDown 0.8s ease' }}>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Platform Now Live — Season 4 Open
          </div>
          {/* Title */}
          <h1 className="font-display text-7xl md:text-9xl font-bold leading-none mb-6"
            style={{ animation: 'fadeInUp 0.8s ease 0.2s both' }}>
            <span className="text-white">NEXUS</span>
            <br />
            <span className="gradient-text">ESPORTS</span>
          </h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ animation: 'fadeInUp 0.8s ease 0.4s both' }}>
            The ultimate tournament management platform. Host events, track performance,
            build your legacy. From local showdowns to global championships.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap"
            style={{ animation: 'fadeInUp 0.8s ease 0.6s both' }}>
            <Link href="/auth/register"
              className="btn-primary px-8 py-4 rounded-xl font-bold text-lg relative z-10 inline-flex items-center gap-2">
              🎮 Start Hosting Free
            </Link>
            <a href="#features"
              className="btn-outline px-8 py-4 rounded-xl font-semibold text-lg inline-flex items-center gap-2">
              Learn More ↓
            </a>
          </div>
          {/* Hero stats */}
          <div className="grid grid-cols-3 gap-8 mt-20 max-w-lg mx-auto"
            style={{ animation: 'fadeInUp 0.8s ease 0.8s both' }}>
            {[
              { label: 'Tournaments', val: 12400, suffix: '+' },
              { label: 'Players', val: 850000, suffix: '+' },
              { label: 'Prize Pool', val: 2.4, suffix: 'M' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className="font-display text-3xl font-bold gradient-text">
                  {s.label === 'Prize Pool' ? '$' : ''}<Counter end={s.val} suffix={s.suffix} />
                </div>
                <div className="text-slate-500 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500">
          <span className="text-xs font-mono">SCROLL</span>
          <div className="w-px h-12 bg-gradient-to-b from-blue-500 to-transparent animate-pulse" />
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative z-10 py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-blue-400 font-mono text-sm mb-3">// PLATFORM FEATURES</p>
            <h2 className="font-display text-5xl font-bold text-white">Everything You Need</h2>
            <p className="text-slate-400 mt-4 max-w-xl mx-auto">From casual weekend tournaments to professional circuits — NEXUS scales with your vision.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '⚡', title: 'Instant Tournament Setup', desc: 'Create single/double elimination, round robin, or Swiss format tournaments in under 2 minutes.', delay: 0 },
              { icon: '🏆', title: 'Live Bracket Management', desc: 'Real-time bracket updates, automatic seeding, and match scheduling with smart notifications.', delay: 100 },
              { icon: '📊', title: 'ELO & Performance Tracking', desc: 'Sophisticated ELO rating system with per-game tracking, historical graphs, and seasonal resets.', delay: 200 },
              { icon: '👥', title: 'Clan / Club System', desc: 'Create or join clans, manage rosters, run internal league tables and clan vs clan battles.', delay: 300 },
              { icon: '🔴', title: 'Live Tournament Hub', desc: 'Spectator mode, stream embeds, live score feed, and public leaderboard visible to anyone.', delay: 400 },
              { icon: '🛡️', title: 'Anti-Cheat & Dispute System', desc: 'Screenshot proof submissions, admin review queue, and automated DQ enforcement.', delay: 500 },
            ].map(f => <FeatureCard key={f.title} {...f} />)}
          </div>
        </div>
      </section>

      {/* TOURNAMENTS PREVIEW */}
      <section id="tournaments" className="relative z-10 py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-purple-400 font-mono text-sm mb-3">// ACTIVE EVENTS</p>
            <h2 className="font-display text-5xl font-bold text-white">Live & Upcoming</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Spring Championship 2026', game: 'League of Legends', prize: '$10,000', status: 'upcoming', img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80', delay: 0 },
              { name: 'Counter-Strike Pro League', game: 'CS:GO', prize: '$25,000', status: 'live', img: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80', delay: 150 },
              { name: 'Valorant Masters', game: 'Valorant', prize: '$15,000', status: 'upcoming', img: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=600&q=80', delay: 300 },
            ].map(t => <TournamentPreview key={t.name} {...t} />)}
          </div>
          <div className="text-center mt-10">
            <Link href="/auth/register" className="btn-outline px-8 py-3 rounded-xl font-semibold inline-block">
              View All Tournaments →
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative z-10 py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-cyan-400 font-mono text-sm mb-3">// HOW IT WORKS</p>
            <h2 className="font-display text-5xl font-bold text-white">Three Steps to Glory</h2>
          </div>
          <div className="space-y-6">
            {[
              { n: '01', title: 'Create or Join', desc: 'Sign up, set up your player profile with game accounts. Create a tournament in minutes or browse and register for existing ones.', color: 'blue' },
              { n: '02', title: 'Compete & Report', desc: 'Play your matches. Submit results with screenshot proof. Brackets update automatically. Track everything live.', color: 'purple' },
              { n: '03', title: 'Climb the Ranks', desc: 'Win ELO, climb the global and game-specific leaderboards. Build your clan. Earn achievements. Get noticed.', color: 'cyan' },
            ].map((step, i) => (
              <div key={i} className="card-dark rounded-2xl p-8 flex gap-8 items-center card-hover">
                <div className={`font-display text-6xl font-bold text-${step.color === 'blue' ? 'blue' : step.color === 'purple' ? 'purple' : 'cyan'}-500/30 min-w-[80px]`}>{step.n}</div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-slate-400">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-32 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="card-dark rounded-3xl p-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10" />
            <div className="relative z-10">
              <h2 className="font-display text-6xl font-bold text-white mb-4">Ready to Dominate?</h2>
              <p className="text-slate-400 text-lg mb-8">Join 850,000+ players competing on NEXUS. Free to start.</p>
              <Link href="/auth/register"
                className="btn-primary px-10 py-4 rounded-xl font-bold text-xl relative z-10 inline-flex items-center gap-3">
                ⚡ Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-blue-500/10 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">N</div>
            <span className="font-display font-bold text-white">NEXUS</span>
          </div>
          <p className="text-slate-500 text-sm font-mono">© 2026 NEXUS Esports. All rights reserved.</p>
          <div className="flex gap-6 text-slate-500 text-sm">
            {['Terms', 'Privacy', 'Support'].map(l => <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>)}
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes fadeInDown { from { opacity:0; transform:translateY(-20px) } to { opacity:1; transform:translateY(0) } }
        @keyframes fadeInUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
      `}</style>
    </div>
  )
}
