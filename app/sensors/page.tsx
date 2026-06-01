'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { SectionHero, ContentWrap, CodeBlock, Callout, StepCard, SectionDivider, TabBar } from '@/components/ui'

const COLOR = '#00ff88'
const TABS = ['OVERVIEW', '4-20mA LOOP', 'HART PROTOCOL', 'SENSOR TYPES', 'WIRING']

function LoopSimulator() {
  const [current, setCurrent] = useState(12)
  const [loopVoltage, setLoopVoltage] = useState(24)
  const [resistor, setResistor] = useState(250)

  const pct     = ((current - 4) / 16) * 100
  const voltage = current * resistor / 1000
  const engVal  = pct   // % of span

  const statusColor = current < 3.8 ? '#ff0040' : current > 20.5 ? '#ff0040' : current < 4.1 ? '#ffaa00' : '#00ff88'
  const status      = current < 3.8 ? 'OPEN CIRCUIT / BROKEN WIRE'
                    : current > 20.5 ? 'SATURATED / OVERCURRENT'
                    : current < 4.1  ? 'LIVE ZERO (4mA)'
                    : 'NORMAL OPERATION'

  return (
    <div className="glass-card p-5">
      <div className="font-orbitron font-bold text-sm text-white mb-1">4–20mA Loop Simulator</div>
      <div className="font-mono text-[9px] tracking-widest text-white/40 mb-5">LIVE CURRENT LOOP ANALYSIS</div>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'LOOP CURRENT (mA)', val: current, min: 0, max: 25, step: 0.1, set: setCurrent },
          { label: 'LOOP VOLTAGE (V)', val: loopVoltage, min: 12, max: 36, step: 1, set: setLoopVoltage },
          { label: 'BURDEN RESISTOR (Ω)', val: resistor, min: 50, max: 1000, step: 10, set: setResistor },
        ].map(f => (
          <div key={f.label}>
            <div className="font-mono text-[9px] tracking-widest text-white/40 mb-1">{f.label}</div>
            <input type="range" min={f.min} max={f.max} step={f.step} value={f.val}
              onChange={e => f.set(Number(e.target.value))}
              className="w-full mb-1" style={{ accentColor: COLOR }} />
            <div className="font-orbitron font-bold text-lg" style={{ color: COLOR }}>{Number(f.val).toFixed(1)}</div>
          </div>
        ))}
      </div>

      {/* Live readouts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'PROCESS VALUE', val: `${engVal.toFixed(1)}%` },
          { label: 'BURDEN VOLTAGE', val: `${voltage.toFixed(2)}V` },
          { label: 'HEADROOM', val: `${(loopVoltage - voltage - 1).toFixed(1)}V` },
          { label: 'STATUS', val: status.split(' ')[0], full: status },
        ].map(r => (
          <div key={r.label} className="glass-card p-3 flex flex-col gap-1" style={{ borderColor: `${COLOR}20` }}>
            <div className="font-mono text-[8px] tracking-widest text-white/35">{r.label}</div>
            <div className="font-orbitron font-bold text-base" style={{ color: r.full ? statusColor : COLOR }}>{r.val}</div>
            {r.full && <div className="font-mono text-[8px] text-white/40">{r.full}</div>}
          </div>
        ))}
      </div>

      {/* Current bar */}
      <div>
        <div className="flex justify-between font-mono text-[9px] text-white/40 mb-1">
          <span>0mA</span><span>4mA LIVE ZERO</span><span>12mA MID</span><span>20mA FULL</span><span>25mA</span>
        </div>
        <div className="h-5 rounded bg-white/5 relative overflow-hidden">
          <div className="h-full rounded transition-all duration-200"
            style={{ width: `${(current / 25) * 100}%`, background: `linear-gradient(to right, ${COLOR}60, ${COLOR})` }} />
          {/* 4mA marker */}
          <div className="absolute top-0 bottom-0 w-px bg-yellow-400/60" style={{ left: `${(4/25)*100}%` }} />
          {/* 20mA marker */}
          <div className="absolute top-0 bottom-0 w-px bg-yellow-400/60" style={{ left: `${(20/25)*100}%` }} />
        </div>
        <div className="mt-1 font-mono text-[9px] text-center" style={{ color: statusColor }}>● {status}</div>
      </div>
    </div>
  )
}

export default function SensorsPage() {
  const [tab, setTab] = useState('OVERVIEW')
  return (
    <div>
      <SectionHero
        badge="SENSORS & INSTRUMENTATION"
        sector="SIGNAL DETECTION GALAXY · SECTOR 2"
        title="Signal Detection<br/>Galaxy"
        subtitle="Master 4-20mA loops, HART protocol, proximity sensors, and industrial signal conditioning for real-world automation"
        color={COLOR}
        stats={[{ val: '4-20', label: 'mA LOOP' }, { val: 'HART', label: 'PROTOCOL' }, { val: 'NPN', label: 'PNP' }, { val: 'RTD', label: 'TC' }]}
      />
      <ContentWrap>
        <TabBar tabs={TABS} active={tab} onChange={setTab} color={COLOR} />

        {tab === 'OVERVIEW' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">
              Industrial sensors convert physical quantities (temperature, pressure, flow, level) into standardized electrical signals. The 4–20mA current loop is the dominant standard — immune to cable resistance, self-diagnosing (0mA = wire break), and able to power transmitters over two wires.
            </Callout>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { icon: '⟿', title: '4–20mA Current Loop', desc: 'Two-wire self-powered standard. 4mA = 0% (live zero allows wire-break detection), 20mA = 100%. Works over 1000m cable runs. Immune to voltage drops across cable resistance.' },
                { icon: '⬡', title: 'HART Protocol', desc: 'Highway Addressable Remote Transducer overlays digital signal at 1200/2200Hz on 4-20mA. Enables diagnostics, configuration, and secondary variables without extra wiring.' },
                { icon: '◯', title: 'Proximity Sensors', desc: 'Inductive (metal targets, NPN/PNP output), capacitive (non-metallic, level), photoelectric (through-beam, retroreflective, diffuse), ultrasonic (distance measurement).' },
                { icon: '◈', title: 'RTD vs Thermocouple', desc: 'RTD (Pt100/Pt1000): stable, precise ±0.1°C, 3-wire compensation for lead resistance. Thermocouple: wide range -200 to +2300°C, self-powered, requires cold-junction compensation.' },
              ].map((c, i) => (
                <motion.div key={c.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                  <div className="font-orbitron text-xl mb-2" style={{ color: COLOR }}>{c.icon}</div>
                  <div className="font-orbitron font-bold text-sm text-white mb-2">{c.title}</div>
                  <div className="text-sm text-white/60 leading-relaxed">{c.desc}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === '4-20mA LOOP' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="success">The 4mA live zero is the most important diagnostic feature — if current drops below 3.8mA, you have an open circuit. No analog signal can do this with a simple 0–10V signal.</Callout>
            <LoopSimulator />
            <SectionDivider color={COLOR} />
            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-3">Fault Diagnosis Table</div>
                {[
                  { current: '< 3.8mA', meaning: 'Open circuit / broken wire / transmitter failed', fix: 'Check cable continuity, replace transmitter' },
                  { current: '= 4mA exactly', meaning: 'Live zero — loop OK, process at 0%', fix: 'Normal — verify process is at minimum' },
                  { current: '3.8–4mA', meaning: 'Transmitter NAMUR alarm (under-range)', fix: 'Check process, verify sensor range' },
                  { current: '> 20.5mA', meaning: 'Transmitter NAMUR alarm (over-range)', fix: 'Process exceeded span, check calibration' },
                  { current: '21.5mA', meaning: 'Transmitter hardware fault', fix: 'Replace transmitter' },
                ].map(f => (
                  <div key={f.current} className="py-2 border-b border-white/5 text-sm grid grid-cols-3 gap-2">
                    <span className="font-mono text-[11px]" style={{ color: COLOR }}>{f.current}</span>
                    <span className="text-white/60">{f.meaning}</span>
                    <span className="text-white/40 text-xs">{f.fix}</span>
                  </div>
                ))}
              </div>
              <CodeBlock title="PLC AI Reading — 4-20mA → Engineering Units" language="ST" color={COLOR}
                code={`(* Scale 4–20mA AI reading to engineering units *)
(* DVP-ES3: AI raw count 0–4095 = 0–20mA *)

FUNCTION_BLOCK ScaleAI
VAR_INPUT
  RawCount : INT;    (* PLC raw AI value 0-4095 *)
  EULow    : REAL;   (* Engineering unit at 4mA *)
  EUHigh   : REAL;   (* Engineering unit at 20mA *)
END_VAR
VAR_OUTPUT
  EngValue : REAL;   (* Scaled output *)
  Pct      : REAL;   (* 0.0 to 100.0 % *)
  AlarmLow : BOOL;   (* Wire break / open circuit *)
  AlarmHigh: BOOL;   (* Over-range *)
END_VAR
VAR
  mA_Value : REAL;
  mA_Low   : REAL := 819.2;  (* 4mA  = 4/20 * 4096 *)
  mA_High  : REAL := 4096.0; (* 20mA = 4096 *)
END_VAR

mA_Value := INT_TO_REAL(RawCount);
AlarmLow  := RawCount < 700;   (* < ~3.4mA *)
AlarmHigh := RawCount > 4200;

Pct := (mA_Value - mA_Low) / (mA_High - mA_Low) * 100.0;
Pct := LIMIT(0.0, Pct, 100.0);
EngValue := EULow + (EUHigh - EULow) * Pct / 100.0;`}
              />
            </div>
          </motion.div>
        )}

        {tab === 'HART PROTOCOL' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Callout type="info">HART (Highway Addressable Remote Transducer) Rev 7 supports up to 63 devices per segment in multidrop mode (all fixed at 4mA), or 1 device per loop in the standard 4-20mA analog mode with digital overlay.</Callout>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-3">HART Frame Structure</div>
                {[
                  { field: 'Preamble', bytes: '≥5 bytes', val: '0xFF', desc: 'Synchronization — master sends min 5 bytes of 0xFF' },
                  { field: 'Start Byte', bytes: '1 byte', val: '0x02/0x82', desc: '0x02 = Primary master, 0x82 = Secondary master' },
                  { field: 'Address', bytes: '1 or 5 bytes', val: 'Polling/Unique', desc: 'Short (0-15) or 38-bit unique ID' },
                  { field: 'Command', bytes: '1 byte', val: '0-255', desc: 'Universal (0-30), Common Practice (32-127), Device-specific' },
                  { field: 'Byte Count', bytes: '1 byte', val: '0-255', desc: 'Number of data bytes following' },
                  { field: 'Status', bytes: '2 bytes', val: 'Response only', desc: 'Communication status + Device status bytes' },
                  { field: 'Data', bytes: '0-253 bytes', val: 'Variable', desc: 'Command-specific payload' },
                  { field: 'Checksum', bytes: '1 byte', val: 'XOR', desc: 'XOR of all bytes from start byte to last data byte' },
                ].map(f => (
                  <div key={f.field} className="py-2 border-b border-white/5 text-sm">
                    <div className="flex gap-2 items-center">
                      <span className="font-mono text-[10px] w-24 flex-shrink-0" style={{ color: COLOR }}>{f.field}</span>
                      <span className="font-mono text-[9px] text-white/30 w-16 flex-shrink-0">{f.bytes}</span>
                      <span className="font-mono text-[9px] text-yellow-400/70">{f.val}</span>
                    </div>
                    <div className="text-white/40 text-xs mt-0.5 pl-24">{f.desc}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <CodeBlock title="HART Command 0 — Read Identifier" language="Hex Frame" color={COLOR}
                  code={`Request:
FF FF FF FF FF    ← Preamble (5 bytes)
02                ← Start delimiter (master→field)
00                ← Short address polling (device 0)
00                ← Command 0: Read Unique Identifier
00                ← Byte count (0 data bytes)
02                ← Checksum (XOR)

Response:
FF FF FF FF FF    ← Preamble
06                ← Start delimiter (field→master)
00                ← Address
00                ← Command 0
0E                ← Byte count (14 bytes)
00 00             ← Status OK
FE 07 00          ← Manufacturer ID
12                ← Device type
01                ← # request preambles
07                ← HART revision
01                ← Device revision
01                ← Software revision
02 00 00 01 23    ← Device ID (unique)
XX                ← Checksum`}
                />
                <Callout type="warn">
                  HART requires a 230–500Ω minimum loop impedance for the modem to modulate the carrier. If your PLC AI module has less than 230Ω input impedance, add a series resistor in the loop.
                </Callout>
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'SENSOR TYPES' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: 'Inductive Proximity Sensor',
                  subtitle: 'Metal targets only — NPN/PNP output',
                  specs: [['Detection range', '1–20mm typ'], ['Response time', '< 0.5ms'], ['Operating voltage', '10–30VDC'], ['Output type', 'NPN (sink) or PNP (source)'], ['IP rating', 'IP67 standard']],
                  note: 'NPN (sinking): Output connects to GND when target present — common in Asian PLCs. PNP (sourcing): Output connects to +24V — common in European PLCs. Never mix NPN and PNP without a relay or converter.',
                },
                {
                  title: 'Pressure Transmitter',
                  subtitle: '4-20mA · Gauge / Absolute / Differential',
                  specs: [['Output', '4-20mA / HART'], ['Accuracy', '±0.1% of span'], ['Overpressure', '3× rated range'], ['Damping', '0-30s adjustable'], ['Wetted material', 'SS316L / Hastelloy']],
                  note: 'Gauge pressure (PSIG) referenced to atmosphere. Absolute (PSIA) referenced to vacuum. Differential (PSID) measures pressure drop across orifice plate / filter for flow calculation.',
                },
                {
                  title: 'Thermocouple (TC)',
                  subtitle: 'Self-powered · Wide temperature range',
                  specs: [['Type J', '−40 to +750°C, Iron-Constantan'], ['Type K', '−200 to +1260°C, Chromel-Alumel'], ['Type T', '−200 to +370°C, Copper-Constantan'], ['Type S', '0 to +1480°C, Pt/Pt-Rh'], ['Accuracy', '±1–3°C, class 1']],
                  note: 'Always use thermocouple extension wire of the same type (never copper) and mount transmitter head locally to minimize cold-junction error. TC fails open-circuit — AI module should detect open TC.',
                },
                {
                  title: 'RTD (Pt100 / Pt1000)',
                  subtitle: 'Resistance Temperature Detector · 3-wire preferred',
                  specs: [['Pt100 @ 0°C', '100Ω'], ['Pt100 @ 100°C', '138.5Ω'], ['Pt1000 @ 0°C', '1000Ω'], ['Accuracy class', 'AA = ±0.1°C, A = ±0.15°C'], ['Typical range', '−200 to +850°C']],
                  note: '3-wire: PLC measures lead resistance and compensates. 4-wire: sends constant current, measures voltage drop — eliminates lead resistance entirely. Never use 2-wire RTD for precision measurement over 5m cable.',
                },
              ].map((s, i) => (
                <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-5" style={{ borderColor: `${COLOR}20` }}>
                  <div className="font-orbitron font-bold text-sm text-white mb-0.5">{s.title}</div>
                  <div className="font-mono text-[9px] tracking-wider mb-3" style={{ color: `${COLOR}80` }}>{s.subtitle}</div>
                  <table className="w-full text-xs mb-3">
                    {s.specs.map(([k, v]) => (
                      <tr key={k} className="border-b border-white/5">
                        <td className="py-1 text-white/40 w-1/2">{k}</td>
                        <td className="py-1 font-mono" style={{ color: COLOR }}>{v}</td>
                      </tr>
                    ))}
                  </table>
                  <div className="text-xs text-white/50 leading-relaxed bg-black/20 rounded p-3">{s.note}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === 'WIRING' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="space-y-4">
              <StepCard num={1} title="Two-Wire 4-20mA Transmitter Wiring" color={COLOR}>
                <p>Power supply (+24VDC) → Fuse (100mA) → (+) terminal of transmitter → (−) terminal → burden resistor (250Ω) → PLC AI(+) → PLC AI(GND) → power supply GND. The transmitter and loop supply share the same two conductors — the transmitter draws 4-20mA from the loop to power itself and signal simultaneously.</p>
              </StepCard>
              <StepCard num={2} title="Shielding and Grounding Rules" color={COLOR}>
                <p>Shield the cable for any run over 3m. Ground the shield at ONE end only (typically the panel/PLC end) to prevent ground loops. Use twisted-pair cable. Keep analog signal cables in separate conduit from power cables. Minimum 150mm separation from 400V+ power cables.</p>
              </StepCard>
              <StepCard num={3} title="HART Wiring Requirements" color={COLOR}>
                <p>HART requires minimum 230Ω and maximum 500Ω total loop impedance (including PLC input, cable, and any added series resistor). If PLC AI input is below 230Ω, add a 250Ω resistor in series. Maximum cable capacitance: 0.26μF for HART-compliant operation.</p>
              </StepCard>
            </div>
            <CodeBlock title="Sensor Diagnostics — DVP-ES3 Structured Text" language="ST" color={COLOR}
              code={`(* Comprehensive sensor diagnostics *)
PROGRAM Sensor_Diagnostics
VAR
  AI_Raw     : ARRAY[0..7] OF INT;   (* Raw AI values *)
  mA_Values  : ARRAY[0..7] OF REAL;  (* Calculated mA *)
  WireBreak  : ARRAY[0..7] OF BOOL;  (* Open circuit flag *)
  OverRange  : ARRAY[0..7] OF BOOL;  (* Saturation flag *)
  Fault_Count: INT;
END_VAR

FOR i := 0 TO 7 DO
  (* Convert raw count to mA *)
  mA_Values[i] := INT_TO_REAL(AI_Raw[i]) / 4096.0 * 20.0;
  
  (* Wire break detection: < 3.8mA *)
  WireBreak[i] := mA_Values[i] < 3.8;
  
  (* Over-range: > 20.5mA = NAMUR high alarm *)  
  OverRange[i] := mA_Values[i] > 20.5;
  
  (* Accumulate fault count for HMI *)
  IF WireBreak[i] OR OverRange[i] THEN
    Fault_Count := Fault_Count + 1;
  END_IF;
END_FOR;`}
            />
          </motion.div>
        )}
      </ContentWrap>
    </div>
  )
}
