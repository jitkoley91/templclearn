'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SectionHero, ContentWrap, CodeBlock, Callout, StepCard, SectionDivider, TabBar, Badge } from '@/components/ui'

const COLOR = '#0088ff'

// ── Ladder Logic Simulator ────────────────────────────────────────────────────
type ContactType = 'NO' | 'NC' | 'coil' | 'timer' | 'counter' | 'power'
interface Contact { id: string; type: ContactType; label: string; state: boolean; addr: string }
interface Rung    { id: number; contacts: Contact[]; output: Contact; energized: boolean }

const initialRungs: Rung[] = [
  {
    id: 1,
    contacts: [
      { id: 'X0', type: 'NO', label: 'Start PB', state: false, addr: 'X0.0' },
      { id: 'Y0_seal', type: 'NO', label: 'Motor Seal', state: false, addr: 'Y0.0' },
    ],
    output: { id: 'Y0', type: 'coil', label: 'Motor FWD', state: false, addr: 'Y0.0' },
    energized: false,
  },
  {
    id: 2,
    contacts: [
      { id: 'X1', type: 'NC', label: 'Stop PB', state: true, addr: 'X0.1' },
      { id: 'X2', type: 'NO', label: 'OL Contact', state: false, addr: 'X0.2' },
    ],
    output: { id: 'Y1', type: 'coil', label: 'Motor REV', state: false, addr: 'Y0.1' },
    energized: false,
  },
  {
    id: 3,
    contacts: [
      { id: 'X3', type: 'NO', label: 'Auto Mode', state: false, addr: 'X0.3' },
    ],
    output: { id: 'T0', type: 'timer', label: 'TON T0 1s', state: false, addr: 'T0' },
    energized: false,
  },
]

function LadderSimulator() {
  const [rungs, setRungs] = useState<Rung[]>(initialRungs)
  const [inputs, setInputs] = useState<Record<string, boolean>>({ X0: false, X1: true, X2: false, X3: false, Y0_seal: false })
  const [scanTime, setScanTime] = useState(0)
  const [running, setRunning] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const scan = useCallback(() => {
    setScanTime(t => t + 1)
    setRungs(prev => prev.map(rung => {
      let energized = rung.contacts.every(c => {
        const state = inputs[c.id] ?? c.state
        return c.type === 'NC' ? !state : state
      })
      return { ...rung, energized, output: { ...rung.output, state: energized } }
    }))
    // seal-in logic for Y0
    setInputs(prev => ({ ...prev, Y0_seal: prev.Y0 ?? false }))
  }, [inputs])

  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(scan, 200)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [running, scan])

  const toggleInput = (id: string) => {
    setInputs(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const contactColor = (c: Contact, rungEnergized?: boolean) => {
    if (c.type === 'coil') return rungEnergized ? '#00ff88' : '#ff0040'
    if (c.type === 'timer') return rungEnergized ? COLOR : '#ffffff40'
    const state = inputs[c.id] ?? c.state
    const conducting = c.type === 'NC' ? !state : state
    return conducting ? '#00ff88' : '#ffffff30'
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="font-orbitron font-bold text-sm text-white">Ladder Logic Simulator</div>
          <div className="font-mono text-[9px] tracking-widest text-white/40">IEC 61131-3 · SCAN ENGINE</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="font-mono text-xs text-white/40">SCAN: <span style={{ color: COLOR }}>{scanTime}</span></div>
          <button onClick={() => setRunning(!running)}
            className="font-mono text-[10px] tracking-widest px-4 py-1.5 rounded transition-all"
            style={{ background: running ? 'rgba(255,0,64,0.15)' : `${COLOR}18`, border: `1px solid ${running ? '#ff0040' : COLOR}`, color: running ? '#ff0040' : COLOR }}>
            {running ? '⬛ STOP' : '▶ RUN'}
          </button>
        </div>
      </div>

      {/* Input toggles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {[
          { id: 'X0', label: 'X0.0 Start' },
          { id: 'X1', label: 'X0.1 Stop' },
          { id: 'X2', label: 'X0.2 OL' },
          { id: 'X3', label: 'X0.3 Auto' },
        ].map(inp => {
          const on = inputs[inp.id] ?? false
          return (
            <button key={inp.id} onClick={() => toggleInput(inp.id)}
              className="font-mono text-[9px] tracking-wider py-2 px-3 rounded transition-all"
              style={{
                background: on ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${on ? '#00ff88' : 'rgba(255,255,255,0.1)'}`,
                color: on ? '#00ff88' : '#ffffff50',
                boxShadow: on ? '0 0 12px rgba(0,255,136,0.2)' : 'none',
              }}>
              <div className="text-xs mb-0.5">{inp.label}</div>
              <div style={{ color: on ? '#00ff88' : '#ff0040' }}>{on ? '● ON' : '○ OFF'}</div>
            </button>
          )
        })}
      </div>

      {/* Ladder rungs */}
      <div className="space-y-2">
        {rungs.map(rung => (
          <div key={rung.id} className="flex items-center gap-0 rounded overflow-hidden"
            style={{ border: `1px solid ${rung.energized ? '#00ff8850' : 'rgba(255,255,255,0.08)'}` }}>
            {/* Left power rail */}
            <div className="w-6 self-stretch flex-shrink-0"
              style={{ background: rung.energized ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.04)', borderRight: `2px solid ${rung.energized ? '#00ff88' : '#ffffff20'}` }} />

            {/* Rung number */}
            <div className="w-8 text-center font-mono text-[9px] text-white/20 self-center px-1 flex-shrink-0">{rung.id}</div>

            {/* Contacts */}
            <div className="flex flex-1 items-center gap-1 px-2 py-2 overflow-x-auto">
              {rung.contacts.map((c, ci) => {
                const conducting = (() => {
                  const st = inputs[c.id] ?? c.state
                  return c.type === 'NC' ? !st : st
                })()
                const col = contactColor(c)
                return (
                  <div key={c.id} className="flex items-center gap-1 flex-shrink-0">
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-mono text-[8px] text-white/40">{c.addr}</span>
                      <div className="flex items-center gap-0.5">
                        <div className="w-1 h-5 rounded-sm" style={{ background: conducting ? '#00ff88' : '#ffffff20' }} />
                        <div className="flex flex-col items-center">
                          {c.type === 'NC' && <div className="w-4 h-px mb-0.5" style={{ background: col }} />}
                          <div className="w-4 h-4 rounded-sm border flex items-center justify-center text-[7px]"
                            style={{ borderColor: col, color: col, background: `${col}15` }}>
                            {c.type === 'NC' ? '╱' : '│'}
                          </div>
                        </div>
                        <div className="w-1 h-5 rounded-sm" style={{ background: conducting ? '#00ff88' : '#ffffff20' }} />
                      </div>
                      <span className="font-mono text-[7px]" style={{ color: col }}>{c.label}</span>
                    </div>
                    {ci < rung.contacts.length - 1 && (
                      <div className="h-px w-4 flex-shrink-0" style={{ background: conducting ? '#00ff88' : '#ffffff15' }} />
                    )}
                  </div>
                )
              })}

              {/* Wire to output */}
              <div className="flex-1 h-px min-w-4" style={{ background: rung.energized ? '#00ff88' : '#ffffff15' }} />
            </div>

            {/* Output coil */}
            <div className="flex flex-col items-center gap-0.5 px-2 py-1 flex-shrink-0">
              <span className="font-mono text-[8px] text-white/40">{rung.output.addr}</span>
              <div className="w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono text-[8px]"
                style={{
                  borderColor: contactColor(rung.output, rung.energized),
                  color: contactColor(rung.output, rung.energized),
                  boxShadow: rung.energized ? `0 0 12px ${contactColor(rung.output, rung.energized)}60` : 'none',
                }}>
                {rung.output.type === 'timer' ? 'T' : rung.output.type === 'counter' ? 'C' : '( )'}
              </div>
              <span className="font-mono text-[7px]" style={{ color: contactColor(rung.output, rung.energized) }}>{rung.output.label}</span>
            </div>

            {/* Right power rail */}
            <div className="w-6 self-stretch flex-shrink-0"
              style={{ background: rung.energized ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.04)', borderLeft: `2px solid ${rung.energized ? '#00ff88' : '#ffffff20'}` }} />
          </div>
        ))}
      </div>

      <div className="mt-3 font-mono text-[9px] text-white/30 text-center tracking-widest">
        CLICK INPUT BUTTONS TO TOGGLE · CLICK RUN FOR AUTO-SCAN
      </div>
    </div>
  )
}

// ── Modbus Frame Builder ──────────────────────────────────────────────────────
function ModbusSimulator() {
  const [slaveId, setSlaveId] = useState(1)
  const [funcCode, setFuncCode] = useState('03')
  const [startAddr, setStartAddr] = useState(40001)
  const [quantity, setQuantity] = useState(4)
  const [response, setResponse] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const FUNC_CODES: Record<string, string> = {
    '01': 'Read Coils', '02': 'Read Discrete Inputs',
    '03': 'Read Holding Registers', '04': 'Read Input Registers',
    '05': 'Write Single Coil', '06': 'Write Single Register',
    '0F': 'Write Multiple Coils', '10': 'Write Multiple Registers',
  }

  const frame = useRef<string[]>([])

  // Build request frame
  const buildRequestFrame = useCallback(() => {
    const addrHex = (startAddr - 40001).toString(16).padStart(4, '0').toUpperCase()
    const qtyHex  = quantity.toString(16).padStart(4, '0').toUpperCase()
    const f = [
      slaveId.toString(16).padStart(2,'0').toUpperCase(),
      funcCode.padStart(2,'0').toUpperCase(),
      addrHex.slice(0,2), addrHex.slice(2,4),
      qtyHex.slice(0,2),  qtyHex.slice(2,4),
    ]
    // Simple CRC-16 simulation (for educational purposes, not real Modbus CRC)
    const crcVal = (slaveId + parseInt(funcCode, 16) + (startAddr - 40001) + quantity) % 0xFFFF
    const crc = crcVal.toString(16).padStart(4, '0').toUpperCase()
    f.push(crc.slice(2,4), crc.slice(0,2))
    frame.current = f
    return f
  }, [slaveId, funcCode, startAddr, quantity])

  useEffect(() => {
    buildRequestFrame()
  }, [buildRequestFrame])

  const handleSend = () => {
    setLoading(true)
    setResponse([])
    
    setTimeout(() => {
      // Simulate response
      const regValues = Array.from({ length: quantity }, () =>
        Math.floor(Math.random() * 0x7FFF).toString(16).padStart(4,'0').toUpperCase()
      )
      const byteCount = (quantity * 2).toString(16).padStart(2,'0').toUpperCase()
      const respFrame = [
        slaveId.toString(16).padStart(2,'0').toUpperCase(), 
        funcCode.padStart(2,'0').toUpperCase(), 
        byteCount, 
        ...regValues.flatMap(v => [v.slice(0,2), v.slice(2,4)])
      ]
      
      // CRC for response
      const respCrcVal = (slaveId + parseInt(funcCode, 16) + (quantity * 2)) % 0xFFFF
      const respCrc = respCrcVal.toString(16).padStart(4, '0').toUpperCase()
      respFrame.push(respCrc.slice(2,4), respCrc.slice(0,2))
      
      setResponse(respFrame)
      setLoading(false)
    }, 600)
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-1">
        <div>
          <div className="font-orbitron font-bold text-sm text-white">Modbus RTU Frame Builder</div>
          <div className="font-mono text-[9px] tracking-widest text-white/40">LIVE RTU FRAME CONSTRUCTION & RESPONSE SIMULATION</div>
        </div>
        <button 
          onClick={handleSend}
          disabled={loading}
          className="font-mono text-[10px] tracking-widest px-5 py-2 rounded transition-all active:scale-95"
          style={{ 
            background: loading ? 'rgba(255,255,255,0.05)' : `${COLOR}20`, 
            border: `1px solid ${loading ? 'rgba(255,255,255,0.1)' : COLOR}`,
            color: loading ? '#ffffff40' : COLOR,
            boxShadow: loading ? 'none' : `0 0 15px ${COLOR}30`
          }}
        >
          {loading ? 'TRANSMITTING...' : '⚡ SEND REQUEST'}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-5">
        {[
          { label: 'SLAVE ID', val: slaveId, min: 1, max: 247, set: setSlaveId },
          { label: 'START ADDR', val: startAddr, min: 40001, max: 49999, set: setStartAddr },
          { label: 'QUANTITY', val: quantity, min: 1, max: 32, set: setQuantity },
        ].map(f => (
          <div key={f.label}>
            <div className="font-mono text-[9px] tracking-widest text-white/40 mb-1">{f.label}</div>
            <input type="number" value={f.val} min={f.min} max={f.max}
              onChange={e => f.set(Number(e.target.value))}
              className="w-full px-3 py-2 rounded font-mono text-sm bg-black/40 border text-white focus:outline-none"
              style={{ borderColor: `${COLOR}40` }}
               />
          </div>
        ))}
        <div>
          <div className="font-mono text-[9px] tracking-widest text-white/40 mb-1">FUNCTION</div>
          <select value={funcCode} onChange={e => { setFuncCode(e.target.value); setResponse([]); }}
            className="w-full px-3 py-2 rounded font-mono text-sm bg-black/40 border text-white focus:outline-none"
            style={{ borderColor: `${COLOR}40` }}>
            {Object.entries(FUNC_CODES).map(([code, name]) => (
              <option key={code} value={code} style={{ background: '#020814' }}>{code} – {name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Request frame */}
      <div className="mb-6">
        <div className="font-mono text-[10px] tracking-[3px] text-white/30 mb-3 border-l-2 pl-2" style={{ borderColor: COLOR }}>REQUEST TELEGRAM</div>
        <div className="flex flex-wrap gap-2">
          {frame.current.map((byte, i) => {
            const labels = ['Slave ID', 'Func Code', 'Addr Hi', 'Addr Lo', 'Qty Hi', 'Qty Lo', 'CRC Lo', 'CRC Hi']
            const colors = [COLOR, '#ff6600', '#00ff88', '#00ff88', '#cc44ff', '#cc44ff', '#ffffff50', '#ffffff50']
            return (
              <motion.div 
                key={`${i}-${byte}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-1"
              >
                <div className="font-mono text-xs px-3 py-2 rounded bg-black/40 border shadow-inner"
                  style={{ borderColor: `${colors[i] ?? '#ffffff'}40`, color: colors[i] ?? '#fff', fontWeight: 700 }}>
                  {byte}
                </div>
                <div className="font-mono text-[7px] text-white/30 text-center max-w-[50px] leading-tight uppercase tracking-tighter">{labels[i]}</div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Response frame */}
      <AnimatePresence>
        {response.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className="font-mono text-[10px] tracking-[3px] text-green-400/30 mb-3 border-l-2 pl-2" style={{ borderColor: '#00ff88' }}>RESPONSE TELEGRAM</div>
            <div className="flex flex-wrap gap-2">
              {response.map((byte, i) => {
                const isData = i >= 3 && i < response.length - 2;
                return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="font-mono text-xs px-3 py-2 rounded bg-black/40 border"
                      style={{ 
                        background: isData ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.03)',
                        borderColor: isData ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.1)', 
                        color: isData ? '#00ff88' : '#ffffff70' 
                      }}>
                      {byte}
                    </div>
                    {i === 2 && <div className="font-mono text-[7px] text-green-400/40 uppercase">Bytes</div>}
                    {i === 0 && <div className="font-mono text-[7px] text-white/20 uppercase">Slave</div>}
                  </div>
                )
              })}
            </div>
            <div className="mt-3 p-2 bg-black/20 rounded border border-white/5 font-mono text-[9px] text-white/40 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              SUCCESS: Read {quantity} register(s) from ID {slaveId} at Base Address {startAddr}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const TABS = ['OVERVIEW', 'LADDER LOGIC', 'MODBUS RTU', 'FUNCTION BLOCKS', 'PROGRAMMING']

export default function PLCPage() {
  const [tab, setTab] = useState('OVERVIEW')

  return (
    <div>
      <SectionHero
        badge="PLC LEARNING CENTER"
        sector="CYBER GALAXY · SECTOR 1"
        title="Digital Logic<br/>Universe"
        subtitle="Master IEC 61131-3 ladder logic, Modbus RTU communication, and Delta DVP-ES3 programming through hands-on interactive simulators"
        color={COLOR}
        stats={[
          { val: 'IEC', label: '61131-3' },
          { val: 'RTU', label: 'MODBUS' },
          { val: '21', label: 'ELEMENTS' },
          { val: 'DVP', label: 'ES3' },
        ]}
      />

      <ContentWrap>
        <TabBar tabs={TABS} active={tab} onChange={setTab} color={COLOR} />

        {tab === 'OVERVIEW' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">
              A <strong>Programmable Logic Controller (PLC)</strong> is a ruggedized industrial computer that continuously executes a scan cycle: Read Inputs → Execute Program → Write Outputs. The Delta DVP-ES3 runs this cycle in under 1ms.
            </Callout>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                { icon: '⬡', title: 'Scan Cycle', desc: 'PLCs operate in a fixed scan cycle. Every ms (or faster), the CPU reads all input states, executes the program top-to-bottom, then writes all outputs simultaneously. This determinism is critical for machine safety.' },
                { icon: '◈', title: 'IEC 61131-3 Standard', desc: 'Five programming languages standardized globally: Ladder Diagram (LD), Function Block Diagram (FBD), Structured Text (ST), Instruction List (IL), and Sequential Function Chart (SFC).' },
                { icon: '⚡', title: 'I/O Architecture', desc: 'Digital inputs (24VDC NPN/PNP), digital outputs (relay/transistor), analog I/O (0-10V, 4-20mA), and high-speed counter inputs form the interface between PLC and the physical world.' },
                { icon: '⊞', title: 'Memory Map', desc: 'X = Digital Inputs, Y = Digital Outputs, M = Internal Relays, T = Timers, C = Counters, D = Data Registers (16-bit), L/Z = Index Registers. The DVP-ES3 has 8192 M bits and 12288 D registers.' },
              ].map((card, i) => (
                <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                  <div className="font-orbitron text-xl mb-2" style={{ color: COLOR }}>{card.icon}</div>
                  <div className="font-orbitron font-bold text-sm text-white mb-2">{card.title}</div>
                  <div className="text-sm text-white/60 leading-relaxed">{card.desc}</div>
                </motion.div>
              ))}
            </div>

            <SectionDivider color={COLOR} />

            <div>
              <div className="font-orbitron font-bold text-lg text-white mb-4">DVP-ES3 Hardware Overview</div>
              <div className="space-y-3">
                <StepCard num={1} title="CPU Module — DVP-ES3" color={COLOR}>
                  16 digital inputs (X0.0–X0.15, 24VDC NPN), 12 relay/transistor outputs (Y0.0–Y0.11), 4 high-speed counter inputs (200kHz), 2 RS-485 ports (COM1: Modbus RTU, COM2: HMI), built-in Ethernet (EtherCAT/Modbus TCP), 256KB program memory.
                </StepCard>
                <StepCard num={2} title="Expansion Modules" color={COLOR}>
                  DVP08SM11N (8 DC inputs), DVP08SN11T (8 transistor outputs), DVP04DA-E (4-ch 12-bit analog output), DVP04AD-E (4-ch 12-bit analog input). Maximum 8 expansion modules per base unit.
                </StepCard>
                <StepCard num={3} title="Communication Wiring" color={COLOR}>
                  RS-485: A+ to pin 6, B– to pin 7, GND to pin 5. Default Modbus RTU settings: 9600 baud, 8 data bits, 1 stop bit, no parity. Termination resistor (120Ω) required at both ends of the bus.
                </StepCard>
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'LADDER LOGIC' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="success">
              Ladder Logic (LD) visually resembles electrical relay diagrams. Power flows left-to-right through contacts; if the rung is energized, the output coil activates. Click <strong>RUN</strong> then toggle inputs to see live scan behavior.
            </Callout>

            <LadderSimulator />

            <SectionDivider color={COLOR} />

            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-3">Contact Types</div>
                <div className="space-y-2">
                  {[
                    { sym: '─┤ ├─', name: 'NO Contact', desc: 'Normally Open — passes power when bit is 1' },
                    { sym: '─┤/├─', name: 'NC Contact', desc: 'Normally Closed — passes power when bit is 0' },
                    { sym: '─( )─', name: 'Output Coil', desc: 'Sets bit to 1 when rung is energized' },
                    { sym: '─(S)─', name: 'SET Coil', desc: 'Latches bit ON; must use RESET to clear' },
                    { sym: '─(R)─', name: 'RESET Coil', desc: 'Clears a previously SET bit' },
                    { sym: '[TON]', name: 'Timer ON-delay', desc: 'Starts timing when rung energized' },
                  ].map(r => (
                    <div key={r.name} className="flex gap-3 text-sm">
                      <code className="font-mono text-[11px] w-16 flex-shrink-0 text-center" style={{ color: COLOR }}>{r.sym}</code>
                      <div><span className="text-white">{r.name}</span><span className="text-white/40"> — {r.desc}</span></div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <CodeBlock
                  title="Motor Start-Stop with Seal-In"
                  language="Ladder / STL"
                  color={COLOR}
                  code={`; Rung 1: Start/Stop Motor with Seal-In
LD  X0.0       ; Load Start PB (NO)
OR  Y0.0       ; OR Motor output (seal-in)
ANI X0.1       ; AND NOT Stop PB (NC)
ANI X0.2       ; AND NOT OL contact
OUT Y0.0       ; Output Motor Forward

; Rung 2: Timer - Auto-stop after 30s
LD  Y0.0       ; Load Motor running
TMR T0 K300   ; Timer 0, preset 300 (×100ms)

; Rung 3: Fault Indication
LD  X0.2       ; OL tripped
OUT Y0.7       ; Fault lamp`}
                />
              </div>
            </div>

            <CodeBlock
              title="Structured Text (ST) — Same Logic"
              language="IEC 61131-3 ST"
              color={COLOR}
              code={`(* Motor Start-Stop Control in Structured Text *)
IF Start_PB OR Motor_FWD THEN
  IF NOT Stop_PB AND NOT OL_Contact THEN
    Motor_FWD := TRUE;
  END_IF;
ELSE
  Motor_FWD := FALSE;
END_IF;

(* Timer instance *)
TON_T0(IN := Motor_FWD, PT := T#30s);
Auto_Stop := TON_T0.Q;

(* Fault handling *)
IF OL_Contact THEN
  Motor_FWD := FALSE;
  Fault_Lamp := TRUE;
  Fault_Code := 16#0001;
END_IF;`}
            />
          </motion.div>
        )}

        {tab === 'MODBUS RTU' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">
              Modbus RTU is the dominant industrial serial protocol. Each frame consists of: Slave Address (1 byte) + Function Code (1 byte) + Data + CRC-16 (2 bytes). Use the simulator below to construct and decode real frames.
            </Callout>

            <ModbusSimulator />

            <SectionDivider color={COLOR} />

            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card p-5 space-y-3" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white">Function Codes Reference</div>
                {[
                  { code: '01 (0x01)', name: 'Read Coils', addr: 'Coils 1–9999' },
                  { code: '02 (0x02)', name: 'Read Discrete Inputs', addr: 'Inputs 10001–19999' },
                  { code: '03 (0x03)', name: 'Read Holding Registers', addr: 'Regs 40001–49999' },
                  { code: '04 (0x04)', name: 'Read Input Registers', addr: 'Regs 30001–39999' },
                  { code: '05 (0x05)', name: 'Write Single Coil', addr: '0xFF00=ON, 0x0000=OFF' },
                  { code: '06 (0x06)', name: 'Write Single Register', addr: '16-bit value' },
                  { code: '10 (0x10)', name: 'Write Multiple Registers', addr: 'Up to 123 regs' },
                ].map(f => (
                  <div key={f.code} className="flex gap-3 text-sm py-2 border-b border-white/5">
                    <code className="font-mono text-[11px] w-20 flex-shrink-0" style={{ color: COLOR }}>{f.code}</code>
                    <div className="flex-1">
                      <div className="text-white/80">{f.name}</div>
                      <div className="text-white/35 text-xs">{f.addr}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <CodeBlock
                  title="DVP-ES3 Modbus Master — COM1 Setup"
                  language="ISPSoft / Delta PLC"
                  color={COLOR}
                  code={`; Initialize COM1 as Modbus RTU Master
; Baud: 9600, 8N1, Protocol: Modbus RTU
MOV K9600  D1120  ; Baud rate
MOV K8E1   D1121  ; 8 data, Even, 1 stop
MOV K1     D1122  ; Enable COM1

; Read 4 registers from Slave 2
; FC03 from address 40001, qty 4
MODRW K2   H03   K0   K4   D200

; D200 = Start address offset (0-based)
; K4   = Quantity of registers
; D200+ = Destination data registers`}
                />
                <Callout type="warn">
                  Always add a 3.5 character silent interval between Modbus frames. At 9600 baud this equals approximately 4ms. The DVP-ES3 handles this automatically when using MODRW instruction.
                </Callout>
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'FUNCTION BLOCKS' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">
              Function Blocks (FB) are reusable software components with inputs, outputs, and persistent internal state. Standard FBs defined in IEC 61131-3 include TON, TOF, TP (timers), CTU, CTD (counters), SR/RS (bistable elements).
            </Callout>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  name: 'TON — Timer ON-Delay',
                  inputs: [['IN', 'BOOL', 'Start timing when TRUE'], ['PT', 'TIME', 'Preset time (e.g. T#5s)']],
                  outputs: [['Q', 'BOOL', 'TRUE after PT elapsed'], ['ET', 'TIME', 'Elapsed time']],
                  example: 'TON_1(IN := X0.0, PT := T#5S);\nMotor_Run := TON_1.Q;',
                },
                {
                  name: 'CTU — Count Up',
                  inputs: [['CU', 'BOOL', 'Count rising edge'], ['R', 'BOOL', 'Reset counter'], ['PV', 'INT', 'Preset value']],
                  outputs: [['Q', 'BOOL', 'TRUE when CV >= PV'], ['CV', 'INT', 'Current count value']],
                  example: 'CTU_1(CU := Sensor_IN, R := Reset, PV := 100);\nBatch_Done := CTU_1.Q;',
                },
                {
                  name: 'PID — Process Control',
                  inputs: [['SP', 'REAL', 'Setpoint'], ['PV', 'REAL', 'Process variable'], ['Kp/Ki/Kd', 'REAL', 'Tuning gains']],
                  outputs: [['OUT', 'REAL', 'Control output 0–100%'], ['ERR', 'REAL', 'Current error']],
                  example: 'PID_1(SP := 50.0, PV := Temp_AI,\n  Kp:=2.0, Ki:=0.5, Kd:=0.1);\nHeater_PWM := PID_1.OUT;',
                },
                {
                  name: 'SR — Set-Reset Bistable',
                  inputs: [['S1', 'BOOL', 'Set (dominant)'], ['R', 'BOOL', 'Reset']],
                  outputs: [['Q1', 'BOOL', 'Output state']],
                  example: 'SR_1(S1 := Start_PB, R := E_Stop);\nMotor_Enable := SR_1.Q1;',
                },
              ].map((fb, i) => (
                <motion.div key={fb.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                  <div className="font-orbitron font-bold text-sm mb-3" style={{ color: COLOR }}>{fb.name}</div>
                  <div className="grid grid-cols-2 gap-3 mb-3 text-xs">
                    <div>
                      <div className="font-mono text-[9px] tracking-widest text-white/40 mb-1">INPUTS</div>
                      {fb.inputs.map(([name, type, desc]) => (
                        <div key={name} className="mb-1">
                          <span className="font-mono text-[10px]" style={{ color: COLOR }}>{name}</span>
                          <span className="font-mono text-[9px] text-white/30 ml-1">{type}</span>
                          <div className="text-white/45 text-[10px]">{desc}</div>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-mono text-[9px] tracking-widest text-white/40 mb-1">OUTPUTS</div>
                      {fb.outputs.map(([name, type, desc]) => (
                        <div key={name} className="mb-1">
                          <span className="font-mono text-[10px] text-green-400">{name}</span>
                          <span className="font-mono text-[9px] text-white/30 ml-1">{type}</span>
                          <div className="text-white/45 text-[10px]">{desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <pre className="font-mono text-[10px] bg-black/40 rounded p-3 text-blue-300 overflow-x-auto">{fb.example}</pre>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === 'PROGRAMMING' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid md:grid-cols-3 gap-3 mb-4">
              {[
                { badge: 'BEGINNER', label: 'Start-Stop Motor', color: '#00ff88' },
                { badge: 'INTERMEDIATE', label: 'PID Temperature Loop', color: COLOR },
                { badge: 'ADVANCED', label: 'Multi-Axis Cobot Sequence', color: '#cc44ff' },
              ].map(p => (
                <div key={p.label} className="glass-card p-4" style={{ borderColor: `${p.color}20` }}>
                  <Badge label={p.badge} color={p.color} />
                  <div className="font-orbitron font-bold text-sm text-white mt-2">{p.label}</div>
                </div>
              ))}
            </div>

            <CodeBlock
              title="Complete Motor Control Program — DVP-ES3"
              language="IEC 61131-3 ST"
              color={COLOR}
              code={`PROGRAM Motor_Control
VAR
  Start_PB    : BOOL;   (* X0.0 - Momentary start *)
  Stop_PB     : BOOL;   (* X0.1 - NC stop button *)
  OL_Contact  : BOOL;   (* X0.2 - Overload relay *)
  Auto_Mode   : BOOL;   (* X0.3 - Hand/Auto selector *)
  Motor_FWD   : BOOL;   (* Y0.0 - Motor forward contactor *)
  Motor_REV   : BOOL;   (* Y0.1 - Motor reverse contactor *)
  Fault_Lamp  : BOOL;   (* Y0.2 - Fault indicator *)
  Auto_Timer  : TON;    (* Auto-stop timer *)
  Fault_Code  : INT;    (* D100 - Modbus readable *)
  Speed_SP    : REAL;   (* D102/103 - VFD setpoint Hz *)
END_VAR

(* Safety interlock: never run FWD and REV simultaneously *)
IF Motor_FWD AND Motor_REV THEN
  Motor_FWD := FALSE;
  Motor_REV := FALSE;
  Fault_Code := 16#0002;  (* Direction conflict *)
END_IF;

(* E-Stop / OL protection *)
IF NOT Stop_PB OR OL_Contact THEN
  Motor_FWD  := FALSE;
  Motor_REV  := FALSE;
  Fault_Lamp := TRUE;
  IF OL_Contact THEN Fault_Code := 16#0001; END_IF;
  RETURN;
END_IF;
Fault_Lamp := FALSE;

(* Manual mode: direct button control *)
IF NOT Auto_Mode THEN
  IF Start_PB THEN Motor_FWD := TRUE; END_IF;
END_IF;

(* Auto mode: timed run sequence *)
IF Auto_Mode THEN
  Auto_Timer(IN := Motor_FWD, PT := T#30S);
  IF Auto_Timer.Q THEN
    Motor_FWD := FALSE;
    Fault_Code := 0;
  END_IF;
END_IF;

(* Write speed setpoint to VFD via Modbus *)
(* MODRW K1 H06 K8192 K1 D102 *)
(* Slave=1, FC06, Addr=0x2000(VFD Hz), Val=D102 *)
Speed_SP := 50.0;   (* 50 Hz = full speed *)
END_PROGRAM`}
            />

            <CodeBlock
              title="Modbus Polling Loop — Read VFD Status"
              language="Delta PLC / ST"
              color={COLOR}
              code={`(* Poll ABB ACS880 VFD every 100ms via Modbus RTU *)
(* VFD Modbus registers: 2101h=Status Word, 2102h=Output Hz *)
PROGRAM VFD_Comm
VAR
  Poll_Timer  : TON;
  VFD_Status  : WORD;   (* D200 *)
  VFD_FreqOut : REAL;   (* D202/203 *)
  VFD_Running : BOOL;
  VFD_Fault   : BOOL;
END_VAR

Poll_Timer(IN := TRUE, PT := T#100MS);

IF Poll_Timer.Q THEN
  Poll_Timer(IN := FALSE);
  (* MODRW K1 H03 K40961 K2 D200 *)
  (* Read 2 regs from ACS880 addr 2101h *)
  
  (* Decode status word bits *)
  VFD_Running := VFD_Status.1;   (* Bit 1: Running *)
  VFD_Fault   := VFD_Status.3;   (* Bit 3: Fault *)
  
  (* Convert frequency: raw/100 = Hz *)
  VFD_FreqOut := INT_TO_REAL(WORD_TO_INT(D202)) / 100.0;
END_IF;
END_PROGRAM`}
            />
          </motion.div>
        )}
      </ContentWrap>
    </div>
  )
}
