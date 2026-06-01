'use client'
import './globals.css'
import dynamic from 'next/dynamic'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useGalaxyStore, GALAXY_CONFIGS, ROUTE_TO_GALAXY } from '@/lib/galaxyStore'

// Dynamically import Three.js canvas — no SSR
const UniverseBackground = dynamic(
  () => import('@/components/galaxy/UniverseBackground'),
  { ssr: false }
)

const NAV_ITEMS = [
  { href: '/',               label: 'HOME',      color: '#00c8ff' },
  { href: '/plc',            label: 'PLC',       color: '#0088ff' },
  { href: '/sensors',        label: 'SENSORS',   color: '#00ff88' },
  { href: '/vfd',            label: 'VFD',       color: '#ff6600' },
  { href: '/packaging',      label: 'PACKAGING', color: '#8899bb' },
  { href: '/troubleshooting',label: 'DIAGNOSE',  color: '#ff0040' },
  { href: '/quiz',           label: 'QUIZ',      color: '#cc44ff' },
]

function FpsCounter() {
  const [fps, setFps] = useState(60)
  useEffect(() => {
    let count = 0, last = performance.now(), id: number
    const loop = () => {
      id = requestAnimationFrame(loop)
      count++
      const now = performance.now()
      if (now - last >= 1000) { setFps(count); count = 0; last = now }
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [])
  return <span style={{ color: fps >= 55 ? '#00ff88' : fps >= 40 ? '#ffaa00' : '#ff0040' }}>{fps}</span>
}

function NavBar() {
  const pathname    = usePathname()
  const [open, setOpen] = useState(false)
  const galaxyId    = ROUTE_TO_GALAXY[pathname] ?? 'home'
  const cfg         = GALAXY_CONFIGS[galaxyId]
  const activeColor = cfg.primaryColor
  const accentHex   = `rgb(${activeColor.map(v => Math.round(v * 255)).join(',')})`

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-6 py-3"
        style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, transparent 100%)', backdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group" onClick={() => setOpen(false)}>
          <div className="relative w-9 h-9 flex-shrink-0">
            <div className="absolute inset-0 border rounded-full animate-spin-slow opacity-60"
              style={{ borderColor: accentHex }} />
            <div className="absolute inset-1.5 border rounded-full opacity-30 animate-spin-slow"
              style={{ borderColor: accentHex, animationDirection: 'reverse', animationDuration: '5s' }} />
            <div className="absolute inset-0 flex items-center justify-center font-orbitron font-black text-xs"
              style={{ color: accentHex, textShadow: `0 0 12px ${accentHex}` }}>TE</div>
          </div>
          <div>
            <motion.div 
              animate={{ 
                textShadow: [
                  `0 0 20px ${accentHex}60`,
                  `0 0 35px ${accentHex}A0`,
                  `0 0 20px ${accentHex}60`
                ]
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="font-orbitron font-black text-sm tracking-widest text-white"
            >
              TECHEDGE REMAKET
            </motion.div>
            <div className="font-mono text-[8px] tracking-[3px] opacity-50" style={{ color: accentHex }}>INDUSTRIAL UNIVERSE</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(item => {
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href}
                className="relative px-3 py-1.5 font-mono text-[10px] tracking-widest rounded transition-all duration-200"
                style={{
                  color: isActive ? item.color : 'rgba(255,255,255,0.4)',
                  background: isActive ? `${item.color}18` : 'transparent',
                  border: `1px solid ${isActive ? item.color : 'rgba(255,255,255,0.08)'}`,
                  boxShadow: isActive ? `0 0 16px ${item.color}30` : 'none',
                }}>
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* HUD right */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex flex-col items-end font-mono text-[9px] leading-tight">
            <div className="text-white/30">FPS: <FpsCounter /></div>
            <div style={{ color: accentHex, opacity: 0.7 }}>● {cfg.name.toUpperCase()}</div>
          </div>
          <button onClick={() => setOpen(!open)}
            className="md:hidden w-8 h-8 flex flex-col justify-center gap-1.5 px-1"
            style={{ color: accentHex }}>
            <span className="block h-px bg-current transition-all" style={{ width: open ? '100%' : '75%' }} />
            <span className="block h-px bg-current w-full" />
            <span className="block h-px bg-current" style={{ width: open ? '100%' : '50%' }} />
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.22 }}
            className="fixed top-0 right-0 bottom-0 w-64 z-50 flex flex-col pt-20 px-4 pb-6 gap-2"
            style={{ background: 'rgba(2,6,18,0.97)', backdropFilter: 'blur(20px)', borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
            {NAV_ITEMS.map(item => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded font-mono text-sm tracking-widest transition-all"
                style={{
                  color: pathname === item.href ? item.color : 'rgba(255,255,255,0.5)',
                  background: pathname === item.href ? `${item.color}12` : 'transparent',
                  border: `1px solid ${pathname === item.href ? item.color : 'rgba(255,255,255,0.07)'}`,
                }}>
                <span className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                {item.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>TechEdge Universe — Industrial Automation Learning</title>
        <meta name="description" content="Master industrial automation through immersive galaxy-themed learning" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;500;600;700&family=Share+Tech+Mono&display=swap" rel="stylesheet" />
      </head>
      <body style={{ overflow: 'hidden auto' }}>
        {/* Three.js Universe — no SSR */}
        <UniverseBackground />

        {/* CSS overlays */}
        <div className="scanlines" />
        <div className="vignette" />

        {/* Navigation */}
        <NavBar />

        {/* Page content */}
        <main className="relative z-10 pt-16 min-h-screen">
          <AnimatePresence mode="wait">
            <motion.div
              key={typeof window !== 'undefined' ? window.location.pathname : '/'}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom HUD */}
        <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-2 pointer-events-none"
          style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.55) 0%, transparent 100%)' }}>
          <div className="flex items-center gap-4 font-mono text-[9px] tracking-widest text-white/25">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              GPU ENGINE LIVE
            </span>
            <span>R3F · THREE.JS r160 · GLSL SHADERS</span>
          </div>
          <div className="font-mono text-[9px] tracking-widest text-white/20">
            TECHEDGE INDUSTRIAL AUTOMATION UNIVERSE v2.0
          </div>
        </div>
      </body>
    </html>
  )
}
