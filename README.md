# NEXUS — Esports Tournament Platform

Full-featured Next.js 14 esports tournament platform with local data persistence.

## Tech Stack
- **Next.js 14** App Router
- **Tailwind CSS** with custom cyberpunk theme
- **localStorage** for all data (no backend needed)
- **Lucide React** icons
- **Google Fonts** — Rajdhani + DM Sans

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

### 🎮 Authentication
- Register / Login with username + email
- Demo mode (one-click)
- JWT-less local auth

### 🏆 Tournaments
- Create tournaments (3-step wizard)
- Browse: All / Live / Upcoming / Completed tabs
- Join tournaments, track registration progress
- Generate brackets (Single Elimination)
- Submit match results → auto ELO update
- Organizer controls: Start, End, Invite code

### 📊 Leaderboard
- Global ELO rankings
- Per-game leaderboards (Valorant, CS:GO, LoL, Dota 2, TFT)
- Top 3 podium display
- Your rank highlighted

### 👥 Clans
- Create clans with custom tag
- Join/leave clans
- Open or invite-only recruiting
- Member limits

### 👤 Profile
- Edit bio, Discord, Twitch
- ELO per game (bar charts)
- Tournament history
- Win rate stats

### 🔔 Notifications
- Auto-generated on key actions
- Filter by type
- Mark read/unread
- Badge count in sidebar

### ⚙️ Settings
- Account details
- Password change
- Notification prefs
- Privacy toggles
- Danger zone (reset, logout)

## Routes
| Path | Page |
|------|------|
| `/` | Landing page |
| `/auth/login` | Login |
| `/auth/register` | Register (2-step) |
| `/dashboard` | Main dashboard |
| `/tournaments` | Browse all |
| `/tournaments/create` | Create wizard |
| `/tournaments/[id]` | Detail + Bracket |
| `/bracket` | My brackets |
| `/leaderboard` | ELO rankings |
| `/clans` | Clan browser |
| `/profile` | My profile |
| `/notifications` | Notification feed |
| `/settings` | Account settings |

## Data Flow
All data lives in `localStorage` via `lib/store.js`:
- `nexus_user` — current session
- `nexus_users` — all registered users
- `nexus_tournaments` — all tournaments
- `nexus_clans` — all clans

ELO updates automatically when match results are submitted.
Leaderboard reflects live ELO data.
