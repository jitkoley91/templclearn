'use client'
import { motion } from 'framer-motion'
import { ReactNode } from 'react'

// ── Section Hero ──────────────────────────────────────────────────────────────
interface SectionHeroProps {
  badge: string
  sector: string
  title: string
  subtitle: string
  color: string
  stats?: { val: string; label: string }[]
}
export function SectionHero({ badge, sector, title, subtitle, color, stats }: SectionHeroProps) {
  return (
    <section className="relative flex flex-col items-center justify-center text-center px-4 pt-12 pb-16 overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 50% 60%, ${color}12 0%, transparent 65%)` }} />
      {/* Grid lines */}
      <div className="absolute inset-0 pointer-events-none opacity-20"
        style={{ backgroundImage: `linear-gradient(${color}20 1px, transparent 1px), linear-gradient(90deg, ${color}20 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="relative z-10 flex flex-col items-center gap-4 max-w-3xl">
        <div className="flex items-center gap-3">
          <div className="font-mono text-[10px] tracking-[5px] px-3 py-1.5 rounded border"
            style={{ color, borderColor: `${color}60`, background: `${color}10` }}>
            {badge}
          </div>
          <div className="font-mono text-[9px] tracking-[4px] text-white/30">{sector}</div>
        </div>

        <h1 className="font-orbitron font-black text-4xl md:text-6xl leading-tight text-white"
          style={{ textShadow: `0 0 30px ${color}80, 0 0 80px ${color}30` }}
          dangerouslySetInnerHTML={{ __html: title }} />

        <p className="font-rajdhani text-lg md:text-xl text-white/60 font-light tracking-wider max-w-2xl">{subtitle}</p>

        {stats && (
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {stats.map(s => (
              <div key={s.label} className="flex flex-col items-center gap-1 px-5 py-3 rounded glass-card">
                <div className="font-orbitron font-bold text-xl" style={{ color }}>{s.val}</div>
                <div className="font-mono text-[9px] tracking-[2px] text-white/40">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  )
}

// ── Module Card ───────────────────────────────────────────────────────────────
interface ModuleCardProps {
  icon: ReactNode
  title: string
  description: string
  color: string
  delay?: number
  onClick?: () => void
  active?: boolean
  children?: ReactNode
}
export function ModuleCard({ icon, title, description, color, delay = 0, onClick, active, children }: ModuleCardProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}
      onClick={onClick}
      className="glass-card p-5 cursor-pointer group transition-all duration-300 hover:scale-[1.01]"
      style={{
        borderColor: active ? color : `${color}30`,
        boxShadow: active ? `0 0 24px ${color}30, inset 0 0 24px ${color}08` : '0 4px 24px rgba(0,0,0,0.3)',
      }}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded flex items-center justify-center"
          style={{ background: `${color}18`, border: `1px solid ${color}40` }}>
          <div style={{ color }}>{icon}</div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-orbitron font-bold text-sm tracking-wider text-white mb-1">{title}</div>
          <div className="font-rajdhani text-sm text-white/50 leading-relaxed">{description}</div>
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </motion.div>
  )
}

// ── Code Block ────────────────────────────────────────────────────────────────
interface CodeBlockProps { code: string; language?: string; title?: string; color?: string }
export function CodeBlock({ code, language = 'plaintext', title, color = '#00c8ff' }: CodeBlockProps) {
  const copy = () => navigator.clipboard?.writeText(code)
  return (
    <div className="rounded-lg overflow-hidden border" style={{ borderColor: `${color}30` }}>
      {title && (
        <div className="flex items-center justify-between px-4 py-2 border-b"
          style={{ background: `${color}10`, borderColor: `${color}20` }}>
          <span className="font-mono text-xs tracking-widest" style={{ color }}>{title}</span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-white/30 tracking-widest uppercase">{language}</span>
            <button onClick={copy} className="font-mono text-[9px] px-2 py-0.5 rounded border transition-colors"
              style={{ borderColor: `${color}40`, color: `${color}aa` }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = color)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = `${color}40`)}>
              COPY
            </button>
          </div>
        </div>
      )}
      <pre className="code-block m-0 rounded-none border-0 border-l-2 text-sm overflow-x-auto"
        style={{ borderLeftColor: color, background: 'rgba(0,0,0,0.7)' }}>
        <code>{code}</code>
      </pre>
    </div>
  )
}

// ── Callout ───────────────────────────────────────────────────────────────────
type CalloutType = 'info' | 'warn' | 'success' | 'error'
const calloutColors: Record<CalloutType, string> = {
  info: '#0088ff', warn: '#ffaa00', success: '#00ff88', error: '#ff0040'
}
const calloutBg: Record<CalloutType, string> = {
  info: 'rgba(0,136,255,0.08)', warn: 'rgba(255,170,0,0.08)', success: 'rgba(0,255,136,0.08)', error: 'rgba(255,0,64,0.08)'
}
const calloutIcon: Record<CalloutType, string> = {
  info: 'ℹ', warn: '⚠', success: '✓', error: '✕'
}
export function Callout({ type, children }: { type: CalloutType; children: ReactNode }) {
  const c = calloutColors[type]
  return (
    <div className="flex gap-3 p-4 rounded-lg text-sm leading-relaxed"
      style={{ background: calloutBg[type], border: `1px solid ${c}40`, color: `${c}ee` }}>
      <span className="flex-shrink-0 font-bold">{calloutIcon[type]}</span>
      <div>{children}</div>
    </div>
  )
}

// ── Step Card ─────────────────────────────────────────────────────────────────
export function StepCard({ num, title, children, color }: { num: number; title: string; children: ReactNode; color: string }) {
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
      transition={{ delay: num * 0.1 }}
      className="flex gap-4">
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="w-8 h-8 rounded-full flex items-center justify-center font-orbitron font-bold text-xs"
          style={{ background: `${color}20`, border: `1px solid ${color}60`, color }}>
          {num}
        </div>
        <div className="flex-1 w-px mt-2" style={{ background: `linear-gradient(${color}40, transparent)` }} />
      </div>
      <div className="flex-1 pb-8 glass-card p-4" style={{ borderColor: `${color}20` }}>
        <div className="font-orbitron text-sm font-bold mb-2" style={{ color }}>{title}</div>
        <div className="text-white/70 text-sm leading-relaxed">{children}</div>
      </div>
    </motion.div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span className="font-mono text-[9px] tracking-widest px-2 py-0.5 rounded"
      style={{ background: `${color}15`, border: `1px solid ${color}40`, color }}>
      {label}
    </span>
  )
}

// ── Section Divider ───────────────────────────────────────────────────────────
export function SectionDivider({ color }: { color: string }) {
  return (
    <div className="flex items-center gap-4 my-8">
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${color}40)` }} />
      <div className="w-2 h-2 rotate-45" style={{ background: color }} />
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${color}40)` }} />
    </div>
  )
}

// ── Content Container ─────────────────────────────────────────────────────────
export function ContentWrap({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`max-w-5xl mx-auto px-4 md:px-6 pb-20 ${className}`}>{children}</div>
  )
}

// ── Tab Bar ───────────────────────────────────────────────────────────────────
export function TabBar({ tabs, active, onChange, color }: { tabs: string[]; active: string; onChange: (t: string) => void; color: string }) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {tabs.map(tab => (
        <button key={tab} onClick={() => onChange(tab)}
          className="tab-btn"
          style={active === tab ? { color, borderColor: color, background: `${color}15`, boxShadow: `0 0 12px ${color}20` } : {}}>
          {tab}
        </button>
      ))}
    </div>
  )
}
