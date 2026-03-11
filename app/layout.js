'use client'
import './globals.css'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>NEXUS — Esports Tournament Platform</title>
        <meta name="description" content="Host, compete, and dominate esports tournaments" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚡</text></svg>" />
      </head>
      <body>
        <div className="scanline" />
        {children}
      </body>
    </html>
  )
}
