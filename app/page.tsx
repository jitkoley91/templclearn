'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'

const MODULES = [
  {
    href: '/plc',
    color: '#0088ff',
    sector: 'SECTOR 1',
    icon: '⬡',
    title: 'PLC Learning Center',
    theme: 'Digital Logic Universe',
    desc: 'Master IEC 61131-3 ladder logic, function blocks, Modbus RTU, and Delta DVP-ES3 programming with live interactive simulators.',
    tags: ['Ladder Logic', 'Modbus RTU', 'Function Blocks', 'DVP-ES3'],
    modules: 8,
  },
  {
    href: '/sensors',
    color: '#00ff88',
    sector: 'SECTOR 2',
    icon: '◎',
    title: 'Sensors & Instrumentation',
    theme: 'Signal Detection Galaxy',
    desc: 'Explore 4-20mA signal loops, HART protocol, proximity sensors, transmitters, and industrial signal conditioning.',
    tags: ['4–20mA Loop', 'HART Protocol', 'NPN/PNP', 'Transmitters'],
    modules: 6,
  },
  {
    href: '/vfd',
    color: '#ff6600',
    sector: 'SECTOR 3',
    icon: '⟳',
    title: 'VFD & Motor Control',
    theme: 'Motion & Power Universe',
    desc: 'Command ABB ACS880 drives, learn SVPWM, V/Hz and vector control, parameter setup, and electromagnetic theory.',
    tags: ['ABB ACS880', 'SVPWM', 'Vector Control', 'PID'],
    modules: 7,
  },
  {
    href: '/packaging',
    color: '#8899bb',
    sector: 'SECTOR 4',
    icon: '⚙',
    title: 'Packaging Machinery',
    theme: 'Industrial Factory Planet',
    desc: 'Stretch wrappers, conveyors, cobot pick-and-place with inverse kinematics, HMI integration, and state-machine design.',
    tags: ['Cobot IK', 'Conveyor', 'HMI', 'State Machine'],
    modules: 5,
  },
  {
    href: '/troubleshooting',
    color: '#ff0040',
    sector: 'SECTOR 5',
    icon: '⚡',
    title: 'Troubleshooting Lab',
    theme: 'Fault Detection Space',
    desc: 'Diagnose real-world fault codes, analyze current waveforms, trace Modbus errors, and apply systematic fault-finding methods.',
    tags: ['Fault Codes', 'Waveform', 'Modbus Debug', 'RCA'],
    modules: 6,
  },
  {
    href: '/quiz',
    color: '#cc44ff',
    sector: 'SECTOR 6',
    icon: '★',
    title: 'Knowledge Galaxy Quiz',
    theme: 'Brain & Learning Cosmos',
    desc: 'Test your mastery across all modules with adaptive quizzes, earn constellation achievements, and track your XP progress.',
    tags: ['Adaptive Quiz', 'Achievements', 'XP Points', 'All Modules'],
    modules: 50,
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 pt-16 pb-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 60%, rgba(0,200,255,0.1) 0%, transparent 65%)' }} />
        <div className="absolute inset-0 pointer-events-none opacity-15"
          style={{ backgroundImage: 'linear-gradient(rgba(0,200,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,0.15) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
          className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-6">

          {/* Animated rings logo */}
          <div className="relative w-24 h-24 mb-2">
            <div className="absolute inset-0 border border-cyan-400/40 rounded-full animate-spin-slow" />
            <div className="absolute inset-3 border border-cyan-400/30 rounded-full" style={{ animation: 'spin 5s linear infinite reverse' }} />
            <div className="absolute inset-6 border border-cyan-400/50 rounded-full animate-pulse-slow" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-orbitron font-black text-xl text-cyan-400" style={{ textShadow: '0 0 20px #00c8ff' }}>TE</span>
            </div>
          </div>

          <div className="font-mono text-[10px] tracking-[6px] text-cyan-400/70 px-4 py-1.5 rounded border border-cyan-400/20 bg-cyan-400/5">
            CENTRAL UNIVERSE HUB · SECTOR 0
          </div>

          <h1 className="font-orbitron font-black text-5xl md:text-7xl leading-none text-white uppercase"
            style={{ textShadow: '0 0 40px rgba(0,200,255,0.6), 0 0 100px rgba(0,200,255,0.2)' }}>
            TechEdge<br />
            REMAKET
          </h1>

          <p className="font-rajdhani text-lg md:text-xl text-white/55 max-w-2xl leading-relaxed tracking-wide">
            The complete industrial automation learning universe — navigate 6 galaxies, master PLC programming, sensor integration, VFD control, and more through hands-on interactive simulators.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {[
              { val: '7', label: 'GALAXIES' },
              { val: '200+', label: 'CONCEPTS' },
              { val: '∞', label: 'SIMULATORS' },
              { val: '60fps', label: 'UNIVERSE' },
            ].map(s => (
              <div key={s.label} className="glass-card px-5 py-3 flex flex-col items-center gap-1">
                <div className="font-orbitron font-bold text-xl text-cyan-400">{s.val}</div>
                <div className="font-mono text-[9px] tracking-[2px] text-white/40">{s.label}</div>
              </div>
            ))}
          </div>

          <Link href="/plc"
            className="mt-2 px-8 py-3 font-orbitron font-bold text-sm tracking-widest rounded transition-all duration-300 hover:scale-105"
            style={{ background: 'rgba(0,200,255,0.15)', border: '1px solid #00c8ff', color: '#00c8ff', boxShadow: '0 0 30px rgba(0,200,255,0.2)' }}>
            BEGIN MISSION →
          </Link>
        </motion.div>
      </section>

      {/* Module Grid */}
      <section className="max-w-6xl mx-auto px-4 md:px-6 pb-24">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="text-center mb-10">
          <div className="font-mono text-[10px] tracking-[5px] text-white/30 mb-2">NAVIGATION CHART</div>
          <div className="font-orbitron font-bold text-2xl text-white">Choose Your Galaxy</div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((mod, i) => (
            <motion.div key={mod.href}
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i + 0.4, duration: 0.5 }}>
              <Link href={mod.href} className="block h-full">
                <div className="glass-card p-5 h-full group hover:scale-[1.02] transition-all duration-300 cursor-pointer"
                  style={{
                    borderColor: `${mod.color}25`,
                    boxShadow: `0 4px 30px rgba(0,0,0,0.4)`,
                  }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 0 30px ${mod.color}25, 0 4px 30px rgba(0,0,0,0.4)`)}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 4px 30px rgba(0,0,0,0.4)')}>

                  {/* Top bar */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="font-mono text-[9px] tracking-[3px] mb-1" style={{ color: `${mod.color}80` }}>{mod.sector}</div>
                      <div className="font-orbitron font-black text-3xl" style={{ color: mod.color }}>{mod.icon}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-[9px] tracking-[2px] text-white/30">MODULES</div>
                      <div className="font-orbitron font-bold text-lg" style={{ color: mod.color }}>{mod.modules}+</div>
                    </div>
                  </div>

                  <div className="font-orbitron font-bold text-base text-white mb-1 tracking-wide">{mod.title}</div>
                  <div className="font-mono text-[9px] tracking-[2px] mb-3" style={{ color: `${mod.color}80` }}>{mod.theme}</div>
                  <div className="font-rajdhani text-sm text-white/55 leading-relaxed mb-4">{mod.desc}</div>

                  <div className="flex flex-wrap gap-1.5">
                    {mod.tags.map(tag => (
                      <span key={tag} className="font-mono text-[8px] tracking-wider px-2 py-0.5 rounded"
                        style={{ background: `${mod.color}12`, border: `1px solid ${mod.color}30`, color: `${mod.color}cc` }}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t flex items-center justify-between"
                    style={{ borderColor: `${mod.color}20` }}>
                    <span className="font-mono text-[9px] tracking-widest" style={{ color: `${mod.color}70` }}>ENTER GALAXY</span>
                    <span style={{ color: mod.color }} className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
