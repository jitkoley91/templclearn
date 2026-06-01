/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        rajdhani: ['Rajdhani', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'monospace'],
      },
      colors: {
        universe: {
          bg: '#020814',
          card: 'rgba(8,20,40,0.7)',
          border: 'rgba(0,200,255,0.15)',
          glow: '#00c8ff',
        },
        plc:    { primary: '#0088ff', glow: '#00c8ff' },
        sensor: { primary: '#00ff88', glow: '#00ffaa' },
        vfd:    { primary: '#ff6600', glow: '#ff8800' },
        pkg:    { primary: '#8899bb', glow: '#aabbdd' },
        diag:   { primary: '#ff0040', glow: '#ff2255' },
        quiz:   { primary: '#cc44ff', glow: '#dd66ff' },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow':  'spin 8s linear infinite',
        'float':      'float 6s ease-in-out infinite',
        'scanline':   'scanline 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-10px)' },
        },
        scanline: {
          '0%':   { top: '-2px' },
          '100%': { top: '100%' },
        },
      },
      backgroundImage: {
        'grid-cyber': "linear-gradient(rgba(0,200,255,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,255,0.05) 1px,transparent 1px)",
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
}
