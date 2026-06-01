'use client'
import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { SectionHero, ContentWrap, CodeBlock, Callout, StepCard, SectionDivider, TabBar } from '@/components/ui'

const COLOR = '#ff6600'
const TABS = ['OVERVIEW', 'ACS880 DRIVE', 'VFD SIMULATOR', 'PARAMETERS', 'WIRING']

// ── Interactive VFD Control Simulator ────────────────────────────────────────
function VFDSimulator() {
  const [setpoint, setSetpoint] = useState(30)
  const [actualFreq, setActualFreq] = useState(0)
  const [running, setRunning] = useState(false)
  const [fault, setFault] = useState<string | null>(null)
  const [torque, setTorque] = useState(0)
  const [current, setCurrent] = useState(0)
  const [controlMode, setControlMode] = useState<'VHz' | 'DTC' | 'Sensorless'>('DTC')
  const [rampTime, setRampTime] = useState(5)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (!running) {
      timerRef.current = setInterval(() => {
        setActualFreq(f => {
          const target = 0
          const diff = target - f
          const step = Math.min(Math.abs(diff), 50 / rampTime / 5)
          return Math.abs(diff) < 0.5 ? 0 : f + Math.sign(diff) * step
        })
        setTorque(0)
        setCurrent(0)
      }, 200)
    } else {
      timerRef.current = setInterval(() => {
        setActualFreq(f => {
          const diff = setpoint - f
          const step = Math.min(Math.abs(diff), 50 / rampTime / 5)
          const newF = Math.abs(diff) < 0.1 ? setpoint : f + Math.sign(diff) * step
          const pct = newF / 50
          setTorque(80 + pct * 20 + (Math.random() - 0.5) * 5)
          setCurrent(3 + pct * 12 + (Math.random() - 0.5) * 0.5)
          // Fault simulation
          if (pct * 15 > 14.5 && Math.random() < 0.002) setFault('F0001 OVERCURRENT')
          return newF
        })
      }, 200)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [running, setpoint, rampTime])

  const speedPct = (actualFreq / 50) * 100
  const rpm = Math.round(actualFreq * 30)  // simplified 2-pole

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="font-orbitron font-bold text-sm text-white">ABB ACS880 Control Panel</div>
          <div className="font-mono text-[9px] tracking-widest text-white/40">INTERACTIVE VFD SIMULATOR · {controlMode} MODE</div>
        </div>
        <div className="flex gap-2">
          {fault && (
            <div className="font-mono text-[9px] px-3 py-1.5 rounded animate-pulse"
              style={{ background: 'rgba(255,0,64,0.2)', border: '1px solid #ff0040', color: '#ff0040' }}>
              ⚠ {fault}
            </div>
          )}
          <button onClick={() => { setFault(null); setRunning(!running) }}
            className="font-mono text-[10px] tracking-widest px-4 py-1.5 rounded transition-all"
            style={{ background: running ? 'rgba(255,0,64,0.15)' : `${COLOR}18`, border: `1px solid ${running ? '#ff0040' : COLOR}`, color: running ? '#ff0040' : COLOR }}>
            {running ? '■ STOP' : '▶ START'}
          </button>
        </div>
      </div>

      {/* Control mode selector */}
      <div className="flex gap-2 mb-5">
        {(['VHz', 'DTC', 'Sensorless'] as const).map(mode => (
          <button key={mode} onClick={() => setControlMode(mode)}
            className="font-mono text-[9px] tracking-widest px-3 py-1.5 rounded transition-all"
            style={{
              background: controlMode === mode ? `${COLOR}20` : 'transparent',
              border: `1px solid ${controlMode === mode ? COLOR : 'rgba(255,255,255,0.1)'}`,
              color: controlMode === mode ? COLOR : 'rgba(255,255,255,0.4)',
            }}>{mode}</button>
        ))}
      </div>

      {/* Main gauges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'OUTPUT FREQ', val: `${actualFreq.toFixed(1)} Hz`, pct: speedPct },
          { label: 'MOTOR SPEED', val: `${rpm} RPM`, pct: speedPct },
          { label: 'OUTPUT CURRENT', val: `${current.toFixed(1)} A`, pct: (current / 15) * 100 },
          { label: 'MOTOR TORQUE', val: `${torque.toFixed(0)} %`, pct: torque },
        ].map(g => (
          <div key={g.label} className="glass-card p-3 flex flex-col gap-2" style={{ borderColor: `${COLOR}25` }}>
            <div className="font-mono text-[8px] tracking-widest text-white/35">{g.label}</div>
            <div className="font-orbitron font-bold text-lg" style={{ color: COLOR }}>{g.val}</div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(g.pct, 100)}%`, background: `linear-gradient(to right, ${COLOR}80, ${COLOR})` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Frequency setpoint + ramp */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <div className="font-mono text-[9px] tracking-widest text-white/40 mb-1">FREQUENCY SETPOINT (Hz) — PAR 01.01</div>
          <input type="range" min={0} max={100} step={0.5} value={setpoint}
            onChange={e => setSetpoint(Number(e.target.value))}
            className="w-full" style={{ accentColor: COLOR }} />
          <div className="font-orbitron font-bold text-xl mt-1" style={{ color: COLOR }}>{setpoint.toFixed(1)} Hz</div>
          <div className="font-mono text-[9px] text-white/30 mt-0.5">= {Math.round(setpoint * 30)} RPM (2-pole motor)</div>
        </div>
        <div>
          <div className="font-mono text-[9px] tracking-widest text-white/40 mb-1">ACCELERATION RAMP (s) — PAR 23.11</div>
          <input type="range" min={1} max={30} step={0.5} value={rampTime}
            onChange={e => setRampTime(Number(e.target.value))}
            className="w-full" style={{ accentColor: COLOR }} />
          <div className="font-orbitron font-bold text-xl mt-1" style={{ color: COLOR }}>{rampTime.toFixed(1)} s</div>
          <div className="font-mono text-[9px] text-white/30 mt-0.5">0 → 50Hz ramp time</div>
        </div>
      </div>

      {/* Speed indicator circle */}
      <div className="flex justify-center mt-5">
        <div className="relative w-32 h-32">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle cx="50" cy="50" r="44" fill="none"
              stroke={running ? COLOR : 'rgba(255,255,255,0.1)'}
              strokeWidth="8" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 44}`}
              strokeDashoffset={`${2 * Math.PI * 44 * (1 - speedPct / 100)}`}
              style={{ transition: 'stroke-dashoffset 0.3s ease', filter: running ? `drop-shadow(0 0 6px ${COLOR})` : 'none' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="font-orbitron font-black text-xl" style={{ color: COLOR }}>{speedPct.toFixed(0)}%</div>
            <div className="font-mono text-[8px] text-white/40">SPEED</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function VFDPage() {
  const [tab, setTab] = useState('VFD SIMULATOR')
  return (
    <div>
      <SectionHero badge="VFD & MOTOR CONTROL" sector="ENERGY GALAXY · SECTOR 3"
        title="Motion &amp; Power<br/>Universe"
        subtitle="Master ABB ACS880 drives, SVPWM modulation, DTC control, and industrial motor control theory"
        color={COLOR}
        stats={[{ val: 'ABB', label: 'ACS880' }, { val: 'DTC', label: 'CONTROL' }, { val: 'SVPWM', label: 'MOD' }, { val: 'CAN', label: 'FIELDBUS' }]}
      />
      <ContentWrap>
        <TabBar tabs={TABS} active={tab} onChange={setTab} color={COLOR} />

        {tab === 'VFD SIMULATOR' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">Interact with the ACS880 simulation below — switch control modes, adjust frequency setpoint and ramp times, start/stop the drive, and observe real-time output parameters.</Callout>
            <VFDSimulator />
          </motion.div>
        )}

        {tab === 'OVERVIEW' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">A Variable Frequency Drive (VFD) controls AC motor speed by varying output frequency and voltage. Modern drives use IGBT inverters switching at 2–16kHz to generate PWM waveforms that the motor integrates into near-sinusoidal current.</Callout>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: 'V/Hz (Scalar) Control', desc: 'Simplest control mode. Maintains constant V/Hz ratio to keep air-gap flux constant. Good for centrifugal pumps/fans. Poor transient torque response. Maximum speed error ±3-5%.' },
                { title: 'Direct Torque Control (DTC)', desc: "ABB's DTC directly controls stator flux and torque in real-time (40μs cycle). No encoder needed. ±0.5% speed accuracy. 10x faster torque response than vector control." },
                { title: 'SVPWM Modulation', desc: 'Space Vector PWM generates 3-phase voltages by rotating a vector in the complex plane. More efficient than sinusoidal PWM — 15% higher DC bus utilization, lower harmonic distortion.' },
                { title: 'Flux Optimization', desc: 'Energy optimizer function reduces motor flux at partial load, minimizing copper and iron losses. Saves 10-40% energy on lightly loaded motors (fans, pumps at partial speed).' },
              ].map((c, i) => (
                <motion.div key={c.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                  <div className="font-orbitron font-bold text-sm mb-2" style={{ color: COLOR }}>{c.title}</div>
                  <div className="text-sm text-white/60 leading-relaxed">{c.desc}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === 'ACS880' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="success">The ACS880 uses ABB's Direct Torque Control (DTC) — patented technology that controls torque directly without a shaft encoder. It samples motor current and voltage 40,000 times per second and recalculates motor flux and torque in every 25μs control cycle.</Callout>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-3">Hardware Specs</div>
                {[['Power range','0.37kW – 5600kW'],['Voltage range','380–690VAC ±10%'],['Control voltage','24VDC external'],['Analog inputs','2× 0-10V/4-20mA'],['Digital inputs','6× 24VDC (configurable)'],['Relay outputs','3× programmable'],['Comm options','EtherCAT, Profibus, Modbus RTU'],['Switching freq','1–12kHz (default 4kHz)'],['Efficiency','up to 98%']].map(([k,v]) => (
                  <div key={k} className="flex justify-between py-1.5 border-b border-white/5 text-sm">
                    <span className="text-white/50">{k}</span>
                    <span className="font-mono text-[11px]" style={{ color: COLOR }}>{v}</span>
                  </div>
                ))}
              </div>
              <CodeBlock title="ACS880 Modbus RTU — Read Drive Status" language="Delta PLC / ST" color={COLOR}
                code={`(* ACS880 Modbus RTU register map *)
(* Default: Slave ID=1, 9600 8N1 *)

(* Control Word register: 0x0400 (1024 dec) *)
(* Status Word register:  0x0401 *)
(* Speed Ref (rpm*100):   0x0402 *)
(* Output Freq (Hz*100):  0x0403 *)
(* Output Current (A*10): 0x0404 *)
(* Motor Torque (%*10):   0x0405 *)

PROGRAM ACS880_Control
VAR
  StatusWord : WORD;   (* D200 - FC03 read *)
  OutputHz   : INT;    (* D202 *)
  OutCurrent : INT;    (* D204 *)
  Torque_Pct : INT;    (* D206 *)
  
  Drive_Run  : BOOL;   (* Status bit 2 *)
  Drive_Fault: BOOL;   (* Status bit 3 *)
  AtSetpoint : BOOL;   (* Status bit 8 *)
END_VAR

(* Read 4 status registers from ACS880 *)
(* MODRW K1 H03 K1024 K4 D200 *)

(* Decode status word *)
Drive_Run   := StatusWord.2;
Drive_Fault := StatusWord.3;
AtSetpoint  := StatusWord.8;

(* Send RUN command: Control Word = 0x047F *)
(* MODRW K1 H06 K1024 H047F D0 *)

(* Set speed reference to 1500 RPM = 15000 *)
(* MODRW K1 H06 K1025 K15000 D0 *)`}
              />
            </div>
          </motion.div>
        )}

        {tab === 'PARAMETERS' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
              <div className="font-orbitron font-bold text-sm text-white mb-3">Essential ACS880 Parameter Groups</div>
              {[
                { group: '01', name: 'Actual Values', key: ['01.01 Motor speed (rpm)', '01.03 Output frequency (Hz)', '01.06 Output current (A)', '01.10 Motor torque (%)'] },
                { group: '19', name: 'Operation Mode', key: ['19.01 Control mode (DTC/Scalar)', '19.11 Start function', '19.12 Stop function'] },
                { group: '22', name: 'Speed Ref', key: ['22.01 Speed ref 1 source', '22.11 Speed ref 1 min (rpm)', '22.12 Speed ref 1 max (rpm)'] },
                { group: '23', name: 'Ramp', key: ['23.11 Acceleration ramp 1 (s)', '23.12 Deceleration ramp 1 (s)', '23.13 Shape time (S-curve)'] },
                { group: '31', name: 'Fault Functions', key: ['31.01 Overcurrent limit (A)', '31.13 Stall current limit (%)', '31.23 Thermal protection'] },
                { group: '46', name: 'Fieldbus', key: ['46.01 FB communication (enable)', '46.02 Protocol (Modbus RTU)', '46.03 Node address (1-247)'] },
              ].map(pg => (
                <div key={pg.group} className="mb-4 pb-4 border-b border-white/5">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: `${COLOR}15`, border: `1px solid ${COLOR}40`, color: COLOR }}>Group {pg.group}</span>
                    <span className="font-orbitron font-bold text-sm text-white">{pg.name}</span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-1">
                    {pg.key.map(k => (
                      <div key={k} className="font-mono text-[10px] text-white/50 py-0.5">→ {k}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === 'WIRING' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <Callout type="warn">Never connect motor cables to drive output before powering up. Always perform insulation resistance test on motor (1000VDC megger) before first commissioning. Motor cable capacitance causes bearing currents on long runs — use insulated bearings or dV/dt filter for cables over 50m.</Callout>
            <div className="space-y-3">
              {[
                { num: 1, title: 'Power Connections', desc: 'L1/L2/L3: 3-phase supply input (check phase rotation). U/V/W: motor output. PE: dedicated earth to both drive and motor. Use separate earth cores — never rely on conduit for earth return. Motor cable screening connected at both ends.' },
                { num: 2, title: 'Control Wiring', desc: 'X1 (24VDC in): external 24V for control logic. AI1/AI2: analog 4-20mA from PLC or potentiometer. DI1-DI6: digital inputs (Run, Dir, Reset, Speed-sel). DO1/RO1-RO3: relay outputs (Running, Fault, AtSpeed). All analog signal cables must be screened and grounded at panel end only.' },
                { num: 3, title: 'Modbus RTU Wiring', desc: 'FDNA-01 Modbus adapter or built-in COM port. RS-485 A+ and B− terminals. Terminate with 120Ω at both ends of bus. Maximum 32 nodes per segment without repeater. Maximum cable length: 1200m at 9600 baud.' },
              ].map(s => <StepCard key={s.num} num={s.num} title={s.title} color={COLOR}>{s.desc}</StepCard>)}
            </div>
          </motion.div>
        )}
      </ContentWrap>
    </div>
  )
}
