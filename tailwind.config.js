/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        neon: { blue: '#3b82f6', purple: '#8b5cf6', cyan: '#06b6d4', pink: '#ec4899', green: '#10b981' },
        dark: { 900: '#040408', 800: '#080b14', 700: '#0d1117', 600: '#131922', 500: '#1a2235', 400: '#243047' },
      },
      fontFamily: {
        display: ['Rajdhani', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'scan': 'scan 4s linear infinite',
        'pulse-neon': 'pulseNeon 2s ease-in-out infinite',
        'grid-move': 'gridMove 20s linear infinite',
        'particle': 'particle 15s linear infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-20px)' } },
        glow: { from: { boxShadow: '0 0 10px #3b82f6, 0 0 20px #3b82f6' }, to: { boxShadow: '0 0 20px #8b5cf6, 0 0 40px #8b5cf6' } },
        pulseNeon: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.5 } },
        gridMove: { '0%': { transform: 'translateY(0)' }, '100%': { transform: 'translateY(100px)' } },
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100vh)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      backgroundImage: {
        'grid-neon': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cpath d='M 80 0 L 0 0 0 80' fill='none' stroke='%233b82f620' stroke-width='1'/%3E%3C/svg%3E\")",
      }
    },
  },
  plugins: [],
}
