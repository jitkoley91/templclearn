'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { SectionHero, ContentWrap, CodeBlock, Callout, StepCard, SectionDivider, TabBar, Badge } from '@/components/ui'

const COLOR = '#ff0040'
const TABS = ['FAULT LAB', 'FAULT CODES', 'METHODOLOGY', 'MODBUS DEBUG', 'WAVEFORMS']

// ── Interactive Fault Simulator ───────────────────────────────────────────────
const FAULT_SCENARIOS = [
  {
    id: 'F001',
    title: "Motor Won't Start",
    severity: 'HIGH',
    symptoms: ['Start PB pressed — no output', 'Y0.0 coil not energizing', 'No VFD run command'],
    checks: [
      { step: 'Check X0.0 input state in PLC monitor', result: 'X0.0 = OFF even with button pressed', isRoot: false },
      { step: 'Check 24VDC supply to input module', result: '24VDC present on common terminal', isRoot: false },
      { step: 'Measure voltage at X0.0 terminal', result: '0VDC — should be 24VDC when pressed', isRoot: false },
      { step: 'Check wiring from PB to PLC input', result: 'Wire disconnected at terminal block', isRoot: true },
      { step: 'Inspect PB contact resistance', result: 'PB contact OK — problem is upstream', isRoot: false },
    ],
    rootCause: 'Loose wire at terminal block TB-12, pin 3. Wire pulled out from crimp ferrule.',
    fix: 'Re-terminate wire with correct ferrule (1.5mm²), torque to 0.5Nm. Verify X0.0 goes HIGH when PB pressed.',
    prevention: 'Annual torque checks on all control terminal blocks. Use crimped ferrules on all stranded conductors.',
  },
  {
    id: 'F002',
    title: 'VFD Trips F0001 Overcurrent',
    severity: 'HIGH',
    symptoms: ['Drive trips within 2-3s of start', 'Fault code F0001 on drive display', 'Trips at low speed setpoint'],
    checks: [
      { step: 'Read drive output current at trip via parameter 01.06', result: '28A at trip (rated: 15A)', isRoot: false },
      { step: 'Check motor insulation resistance (megger 1000VDC)', result: 'Phase U to earth: 0.8MΩ (should be >100MΩ)', isRoot: true },
      { step: 'Check motor cable for damage', result: 'Cable appears intact externally', isRoot: false },
      { step: 'Disconnect motor, run drive unloaded', result: 'Drive runs fine unloaded — motor is the issue', isRoot: false },
      { step: 'Inspect motor terminal box', result: 'Water ingress visible, corrosion on terminals', isRoot: true },
    ],
    rootCause: 'Motor winding insulation breakdown due to water ingress through damaged cable gland. Phase U winding shorted to earth.',
    fix: 'Replace motor. Fit IP66-rated cable glands. Retest insulation after repair. Set drive overcurrent trip to 120% of motor FLA.',
    prevention: 'Monthly insulation resistance checks during planned maintenance. Inspect cable glands quarterly.',
  },
  {
    id: 'F003',
    title: 'Modbus RTU No Response',
    severity: 'MEDIUM',
    symptoms: ['PLC Modbus master showing timeout errors', 'All slave devices not responding', 'Communication LED not flashing'],
    checks: [
      { step: 'Check RS-485 A+/B- wiring continuity', result: 'Continuity OK on both conductors', isRoot: false },
      { step: 'Measure RS-485 line voltage (A+ to B-)', result: '0V differential — should be ±1.5V during activity', isRoot: false },
      { step: 'Check PLC COM port baud rate setting D1120', result: 'D1120 = 19200 — mismatched with devices at 9600', isRoot: true },
      { step: 'Check termination resistors', result: 'No 120Ω at far end of bus', isRoot: false },
      { step: 'Scope RS-485 waveform', result: 'Signal ringing visible — termination missing', isRoot: false },
    ],
    rootCause: 'Baud rate mismatch (PLC 19200 vs devices 9600) AND missing bus termination resistor at far end.',
    fix: 'Set D1120 = 9600 on PLC. Add 120Ω resistor across A+/B- at last device on bus. Verify all devices same baud/parity.',
    prevention: 'Document all Modbus settings in commissioning sheet. Include termination resistor in panel BOM.',
  },
  {
    id: 'F004',
    title: '4-20mA Reading Stuck at 4mA',
    severity: 'MEDIUM',
    symptoms: ['PLC AI reading fixed at 4mA (0%)', 'Process value shows minimum regardless of actual', 'Transmitter HART shows correct value'],
    checks: [
      { step: 'Read HART primary variable at transmitter', result: 'HART shows 12.4mA — transmitter output is correct', isRoot: false },
      { step: 'Measure current at PLC AI terminals with clamp meter', result: '4.1mA at PLC terminals — current is not reaching PLC', isRoot: false },
      { step: 'Check loop isolation relay/barrier', result: 'Zener barrier Z-108 output shorted to 4mA', isRoot: true },
      { step: 'Verify loop power supply voltage', result: '24.1VDC — OK', isRoot: false },
      { step: 'Check AI channel configuration in PLC', result: 'AI channel set to 0-10V not 4-20mA', isRoot: true },
    ],
    rootCause: 'Failed zener safety barrier (shorted) AND incorrect AI channel configuration in PLC (voltage mode instead of current).',
    fix: 'Replace Zener barrier Z-108. Configure PLC AI channel to current input mode via DIP switch and software parameter.',
    prevention: 'Test safety barriers annually with loop calibrator. Include AI channel config in commissioning checklist.',
  },
]

function FaultLab() {
  const [selected, setSelected] = useState<typeof FAULT_SCENARIOS[0] | null>(null)
  const [revealedSteps, setRevealedSteps] = useState<number[]>([])
  const [solved, setSolved] = useState(false)

  function selectFault(f: typeof FAULT_SCENARIOS[0]) {
    setSelected(f)
    setRevealedSteps([])
    setSolved(false)
  }

  function revealNext() {
    if (!selected) return
    const next = revealedSteps.length
    if (next < selected.checks.length) {
      setRevealedSteps([...revealedSteps, next])
      if (next === selected.checks.length - 1) setSolved(true)
    }
  }

  return (
    <div className="space-y-4">
      {/* Scenario selector */}
      <div className="grid md:grid-cols-2 gap-3">
        {FAULT_SCENARIOS.map(f => (
          <button key={f.id} onClick={() => selectFault(f)}
            className="text-left glass-card p-4 transition-all hover:scale-[1.01]"
            style={{
              borderColor: selected?.id === f.id ? COLOR : `${COLOR}25`,
              boxShadow: selected?.id === f.id ? `0 0 20px ${COLOR}25` : 'none',
            }}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] tracking-widest" style={{ color: COLOR }}>{f.id}</span>
              <span className="font-mono text-[8px] px-2 py-0.5 rounded"
                style={{ background: f.severity === 'HIGH' ? 'rgba(255,0,64,0.15)' : 'rgba(255,170,0,0.15)', border: `1px solid ${f.severity === 'HIGH' ? '#ff0040' : '#ffaa00'}40`, color: f.severity === 'HIGH' ? '#ff0040' : '#ffaa00' }}>
                {f.severity}
              </span>
            </div>
            <div className="font-orbitron font-bold text-sm text-white mb-2">{f.title}</div>
            <div className="space-y-0.5">
              {f.symptoms.map(s => (
                <div key={s} className="font-mono text-[9px] text-white/40">⚠ {s}</div>
              ))}
            </div>
          </button>
        ))}
      </div>

      {/* Investigation panel */}
      {selected && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5" style={{ borderColor: `${COLOR}30` }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="font-orbitron font-bold text-base text-white">{selected.title}</div>
              <div className="font-mono text-[9px] tracking-widest mt-0.5" style={{ color: COLOR }}>FAULT {selected.id} · SYSTEMATIC INVESTIGATION</div>
            </div>
            <div className="font-mono text-[10px] text-white/30">
              Step {revealedSteps.length} / {selected.checks.length}
            </div>
          </div>

          {/* Symptom list */}
          <div className="mb-4 p-3 rounded" style={{ background: 'rgba(255,0,64,0.06)', border: '1px solid rgba(255,0,64,0.2)' }}>
            <div className="font-mono text-[9px] tracking-widest text-white/40 mb-2">OBSERVED SYMPTOMS</div>
            {selected.symptoms.map(s => (
              <div key={s} className="font-mono text-xs text-red-300 mb-1">● {s}</div>
            ))}
          </div>

          {/* Step-by-step reveals */}
          <div className="space-y-2 mb-4">
            {selected.checks.map((check, i) => {
              const revealed = revealedSteps.includes(i)
              return (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={revealed ? { opacity: 1, x: 0 } : { opacity: 0.3, x: 0 }}
                  className="flex gap-3 p-3 rounded"
                  style={{
                    background: revealed ? (check.isRoot ? 'rgba(255,0,64,0.1)' : 'rgba(255,255,255,0.03)') : 'transparent',
                    border: `1px solid ${revealed ? (check.isRoot ? 'rgba(255,0,64,0.4)' : 'rgba(255,255,255,0.08)') : 'rgba(255,255,255,0.04)'}`,
                  }}>
                  <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-mono text-[9px] font-bold"
                    style={{ background: revealed ? (check.isRoot ? '#ff0040' : '#00ff88') + '25' : 'rgba(255,255,255,0.05)', border: `1px solid ${revealed ? (check.isRoot ? '#ff0040' : '#00ff88') : 'rgba(255,255,255,0.1)'}`, color: revealed ? (check.isRoot ? '#ff0040' : '#00ff88') : 'rgba(255,255,255,0.3)' }}>
                    {revealed ? (check.isRoot ? '✕' : '✓') : i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-white/70">{check.step}</div>
                    {revealed && (
                      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                        className="mt-1 font-mono text-[10px]"
                        style={{ color: check.isRoot ? '#ff4466' : '#00ff88' }}>
                        → {check.result}
                        {check.isRoot && <span className="ml-2 font-bold">⬅ ROOT CAUSE FACTOR</span>}
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>

          <div className="flex gap-3 mb-4">
            {!solved && (
              <button onClick={revealNext}
                className="font-mono text-[10px] tracking-widest px-5 py-2 rounded transition-all"
                style={{ background: `${COLOR}18`, border: `1px solid ${COLOR}`, color: COLOR, boxShadow: `0 0 16px ${COLOR}20` }}>
                NEXT CHECK STEP →
              </button>
            )}
            <button onClick={() => { setRevealedSteps(selected.checks.map((_, i) => i)); setSolved(true) }}
              className="font-mono text-[10px] tracking-widest px-5 py-2 rounded transition-all"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)' }}>
              REVEAL ALL
            </button>
          </div>

          {/* Resolution */}
          {solved && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div className="p-4 rounded" style={{ background: 'rgba(255,0,64,0.08)', border: '1px solid rgba(255,0,64,0.3)' }}>
                <div className="font-mono text-[9px] tracking-widest text-red-400 mb-1">ROOT CAUSE IDENTIFIED</div>
                <div className="text-sm text-white/80 leading-relaxed">{selected.rootCause}</div>
              </div>
              <div className="p-4 rounded" style={{ background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.25)' }}>
                <div className="font-mono text-[9px] tracking-widest text-green-400 mb-1">CORRECTIVE ACTION</div>
                <div className="text-sm text-white/80 leading-relaxed">{selected.fix}</div>
              </div>
              <div className="p-4 rounded" style={{ background: 'rgba(0,136,255,0.06)', border: '1px solid rgba(0,136,255,0.25)' }}>
                <div className="font-mono text-[9px] tracking-widest text-blue-400 mb-1">PREVENTIVE ACTION</div>
                <div className="text-sm text-white/80 leading-relaxed">{selected.prevention}</div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  )
}

export default function TroubleshootingPage() {
  const [tab, setTab] = useState('FAULT LAB')

  return (
    <div>
      <SectionHero badge="TROUBLESHOOTING LAB" sector="DARK DIAGNOSTIC GALAXY · SECTOR 5"
        title="Fault Detection<br/>Space"
        subtitle="Systematic fault diagnosis for PLCs, VFDs, sensors and Modbus networks using proven industrial troubleshooting methodology"
        color={COLOR}
        stats={[{ val: 'RCA', label: 'ROOT CAUSE' }, { val: '5-WHY', label: 'METHOD' }, { val: 'FMEA', label: 'ANALYSIS' }, { val: 'MTTR', label: 'KPI' }]}
      />
      <ContentWrap>
        <TabBar tabs={TABS} active={tab} onChange={setTab} color={COLOR} />

        {tab === 'FAULT LAB' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <Callout type="error">Select a fault scenario below, then reveal investigation steps one by one — just like systematic troubleshooting on a real machine. Identify the root cause before revealing the solution.</Callout>
            <FaultLab />
          </motion.div>
        )}

        {tab === 'FAULT CODES' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              {/* VFD Fault Codes */}
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-3">ABB ACS880 Fault Codes</div>
                {[
                  { code: 'F0001', name: 'Overcurrent', causes: 'Motor stall, winding fault, too short ramp time' },
                  { code: 'F0002', name: 'DC Overvoltage', causes: 'Too short decel ramp, supply voltage too high, brake resistor fault' },
                  { code: 'F0003', name: 'DC Undervoltage', causes: 'Supply dip, blown fuse, supply phase loss' },
                  { code: 'F0004', name: 'Drive temperature', causes: 'Cooling fan failed, ambient >50°C, blocked airflow' },
                  { code: 'F0005', name: 'Motor temperature', causes: 'Thermal model trip, PTC sensor tripped, motor overloaded' },
                  { code: 'F0006', name: 'Emergency stop', causes: 'STO input de-energized, safety relay tripped' },
                  { code: 'F0009', name: 'Motor stall', causes: 'Excessive load, mechanical jam, wrong stall settings' },
                  { code: 'F0010', name: 'Motor phase loss', causes: 'Open circuit in motor cable, blown motor fuse' },
                  { code: 'F0016', name: 'Output earth fault', causes: 'Motor cable insulation to earth, motor winding to frame' },
                ].map(f => (
                  <div key={f.code} className="py-2 border-b border-white/5">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: `${COLOR}15`, color: COLOR }}>{f.code}</span>
                      <span className="text-sm text-white/80">{f.name}</span>
                    </div>
                    <div className="text-xs text-white/40 pl-14">{f.causes}</div>
                  </div>
                ))}
              </div>

              {/* Delta PLC Error Codes */}
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-3">Delta DVP-ES3 Error Codes</div>
                {[
                  { code: 'E0', name: 'No error', desc: 'Normal operation' },
                  { code: 'E1', name: 'Instruction syntax error', desc: 'Check program for illegal instruction usage' },
                  { code: 'E2', name: 'Circuit error', desc: 'Incomplete ladder rung, missing END instruction' },
                  { code: 'E3', name: 'Memory error', desc: 'Flash memory fault — reflash firmware or replace CPU' },
                  { code: 'E4', name: 'Watchdog timeout', desc: 'Scan time exceeded 200ms — simplify program or increase WDT' },
                  { code: 'E5', name: 'I/O error', desc: 'Expansion module not detected — check BUS connector and power' },
                  { code: 'E6', name: 'Operand out of range', desc: 'Device address exceeds maximum — check operand limits' },
                  { code: 'E7', name: 'Divide by zero', desc: 'DIV instruction with D register = 0 — add zero-check in program' },
                  { code: 'E8', name: 'Modbus comm error', desc: 'Response timeout, CRC error — check baud rate, wiring, termination' },
                  { code: 'E9', name: 'Stack overflow', desc: 'Too many nested master contacts — restructure logic' },
                ].map(f => (
                  <div key={f.code} className="py-2 border-b border-white/5">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: `${COLOR}15`, color: COLOR }}>{f.code}</span>
                      <span className="text-sm text-white/80">{f.name}</span>
                    </div>
                    <div className="text-xs text-white/40 pl-10">{f.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'METHODOLOGY' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">The most effective troubleshooters don't guess — they follow a systematic process. Every minute spent defining the problem correctly saves 10 minutes of random part-swapping.</Callout>
            <div className="space-y-3">
              {[
                { num: 1, title: 'Define the Problem Precisely', desc: 'What exactly is wrong? What is NOT wrong? When did it start? What changed immediately before? Is it intermittent or constant? Which specific machines, shifts, products are affected? Write it down — vague problem statements lead to wrong root causes.' },
                { num: 2, title: 'Gather Evidence Without Changing Anything', desc: 'Read all fault codes and log them. Check all indicator lamps. Measure voltages, currents, pressures at the point of failure. Look for physical damage: burns, moisture, loose wires, worn contacts. Take photos. Do not reset faults yet — the information is valuable.' },
                { num: 3, title: 'Identify What Changed', desc: 'Most failures have a trigger: a maintenance task, a new product, a parameter change, weather, operator change. Interview operators and maintainers. Check maintenance logs, alarm history, recent recipe changes. Changes made 1-48h before failure are prime suspects.' },
                { num: 4, title: 'Develop Hypotheses and Test Each One', desc: 'List possible causes. For each hypothesis, design a test that would confirm or deny it — without causing additional damage. Test the most likely causes first. Do not replace parts until you have confirmed the hypothesis — you may have multiple concurrent faults.' },
                { num: 5, title: '5-Why Root Cause Analysis', desc: 'Once you find the immediate cause, ask WHY it happened. Then WHY for that answer. Repeat 5 times. Example: Motor failed → WHY: winding burnt → WHY: thermal protection not set correctly → WHY: commissioning checklist not followed → WHY: no commissioning checklist existed → ROOT: missing procedure.' },
                { num: 6, title: 'Implement and Verify Corrective Action', desc: 'Fix only what your investigation confirmed. Run the machine through the exact conditions that caused the failure. Monitor for 30 minutes minimum. Update documentation: drawings, parameter lists, maintenance schedules. Train operators on recognition signs.' },
              ].map(s => <StepCard key={s.num} num={s.num} title={s.title} color={COLOR}>{s.desc}</StepCard>)}
            </div>
          </motion.div>
        )}

        {tab === 'MODBUS DEBUG' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="warn">Modbus RTU faults are almost always caused by one of four things: baud rate mismatch, missing termination, incorrect slave address, or wiring polarity reversal (A+/B- swapped).</Callout>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-3">Systematic Modbus Debug Checklist</div>
                {[
                  { item: 'Baud rate matches on ALL devices', check: '9600/19200/38400/115200 baud' },
                  { item: 'Data format matches (8N1, 8E1, 8O1)', check: 'Most common: 8N1 (8 data, no parity, 1 stop)' },
                  { item: 'Slave addresses unique 1–247', check: 'Default factory address often 1 — check for conflicts' },
                  { item: '120Ω termination at BOTH ends', check: 'Between A+ and B- terminals only' },
                  { item: 'A+/B- polarity consistent', check: 'A+ = positive when idle, B- = negative when idle' },
                  { item: 'No ground loops on RS-485 GND', check: 'Single GND reference point only' },
                  { item: 'Cable capacitance < 100pF/m', check: 'Use dedicated RS-485 cable (Belden 9841 or equiv)' },
                  { item: 'Max 32 devices per segment', check: 'Use repeater beyond 32 nodes or 1200m' },
                  { item: 'Inter-frame gap ≥ 3.5 character times', check: 'Automatic in DVP-ES3 MODRW instruction' },
                  { item: 'Register address offset correct', check: 'Protocol address 0-based vs register number 40001-based' },
                ].map((c, i) => (
                  <div key={i} className="flex gap-3 py-2 border-b border-white/5 text-sm">
                    <span className="flex-shrink-0 w-4 h-4 rounded-full border flex items-center justify-center mt-0.5" style={{ borderColor: `${COLOR}50` }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: COLOR }} />
                    </span>
                    <div>
                      <div className="text-white/80">{c.item}</div>
                      <div className="text-white/35 text-xs">{c.check}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <CodeBlock title="Modbus Error Code Decoder — Delta PLC" language="ST" color={COLOR}
                  code={`(* Read Modbus error register after MODRW *)
(* D1130 = COM1 communication status *)
(* D1131 = COM1 error code *)

PROGRAM Modbus_Debug
VAR
  CommStatus : INT;  (* D1130: 0=OK, 1=busy, 2=error *)
  ErrorCode  : INT;  (* D1131: error type *)
  ErrorCount : INT;  (* Running error counter *)
  LastError  : INT;
END_VAR

CommStatus := D1130;
ErrorCode  := D1131;

IF CommStatus = 2 THEN  (* Error occurred *)
  ErrorCount := ErrorCount + 1;
  LastError  := ErrorCode;
  
  CASE ErrorCode OF
    1: (* CRC error — electrical noise or baud mismatch *)
       Fault_Msg := 'CRC ERROR - Check wiring/baud rate';
    2: (* Timeout — slave not responding *)
       Fault_Msg := 'TIMEOUT - Check slave address/power';
    3: (* Illegal function — slave rejected command *)
       Fault_Msg := 'ILLEGAL FUNCTION - Check FC code';
    4: (* Illegal address — register doesnt exist *)
       Fault_Msg := 'ILLEGAL ADDRESS - Check register map';
    5: (* Slave busy — processing previous request *)
       Fault_Msg := 'SLAVE BUSY - Increase polling interval';
  END_CASE;
END_IF;`}
                />
                <Callout type="info">
                  RS-485 bus voltage A+ relative to B- should be +1.5V to +5V when idle (no transmission). If you measure 0V, the bus is floating — missing pull-up/pull-down resistors or the master is not driving. Many RS-485 transceivers have built-in fail-safe bias — check datasheet.
                </Callout>
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'WAVEFORMS' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">Oscilloscope waveform analysis is the definitive diagnostic tool for electrical faults. A 4-channel scope with serial decoding (Modbus/RS-485) can decode live Modbus frames while simultaneously showing current, voltage, and temperature waveforms.</Callout>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: 'Motor Current Waveform Analysis', items: ['Healthy: pure sine, symmetrical 3-phase, THD < 5%', 'Broken rotor bar: sidebands at ±2sf on spectrum', 'Bearing fault: impulses at ball-pass frequency', 'Voltage unbalance: negative sequence current component', 'Capacitor bank: leading current, power factor improvement'] },
                { title: 'RS-485 Signal Quality Checks', items: ['Idle state: A+ = +2V to +5V relative to B-', 'Active drive: differential swing ±1.5V minimum', 'Rise time: < 30% of bit time (< 31μs at 9600)', 'Ringing: > 0.4V overshoot indicates missing termination', 'Common mode: -7V to +12V relative to GND'] },
                { title: '4-20mA Loop Waveform', items: ['DC steady-state: any ripple > 100mVp-p indicates VFD noise', 'HART signal: 1200/2200Hz bell-shaped bursts on DC baseline', 'Loop test: step response should settle in < 500ms', 'Transformer coupling: 50/60Hz ripple = missing filter cap', 'Ground loop: 50/60Hz interference from multiple ground refs'] },
                { title: 'PWM Output (VFD) Analysis', items: ['Switching frequency: 4kHz default on ACS880 (250μs period)', 'DC link ripple: < 5% of DC bus (typically < 30Vpp)', 'dV/dt: 2-10kV/μs — cause of bearing currents on long cables', 'Common mode voltage: 1/3 of DC bus — requires CMF filter', 'Harmonic spectrum: dominant at 6th (300Hz), 12th (600Hz) orders'] },
              ].map((s, i) => (
                <div key={s.title} className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                  <div className="font-orbitron font-bold text-sm mb-3" style={{ color: COLOR }}>{s.title}</div>
                  <div className="space-y-1.5">
                    {s.items.map(item => (
                      <div key={item} className="flex gap-2 text-sm text-white/60">
                        <span className="flex-shrink-0 mt-1" style={{ color: COLOR }}>›</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </ContentWrap>
    </div>
  )
}
