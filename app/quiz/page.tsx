'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SectionHero, ContentWrap, Badge } from '@/components/ui'

const COLOR = '#cc44ff'

const ALL_QUESTIONS = [
  // PLC
  { id: 1, module: 'PLC', difficulty: 'BEGINNER', question: 'In IEC 61131-3 Ladder Logic, what does a Normally Closed (NC) contact do?', options: ['Passes power when the associated bit is 1', 'Passes power when the associated bit is 0', 'Always passes power regardless of bit state', 'Sets the output coil to 1'], correct: 1, explanation: 'An NC contact passes power (conducts) when its associated variable is FALSE (0). This is opposite to NO contacts and mirrors how NC contacts work in physical relay logic.' },
  { id: 2, module: 'PLC', difficulty: 'INTERMEDIATE', question: 'What is the default DVP-ES3 Modbus RTU baud rate for COM1, and what register controls it?', options: ['19200 baud — D1120', '9600 baud — D1120', '9600 baud — D1121', '115200 baud — D1130'], correct: 1, explanation: 'The DVP-ES3 COM1 default baud rate is 9600, controlled by data register D1120. D1121 controls the communication format (parity, data bits, stop bits).' },
  { id: 3, module: 'PLC', difficulty: 'INTERMEDIATE', question: 'In a Modbus RTU request frame, what is the purpose of the CRC-16 checksum?', options: ['To identify the slave device address', 'To detect transmission errors caused by noise or interference', 'To specify the number of registers to read', 'To authenticate the master device'], correct: 1, explanation: 'CRC-16 (Cyclic Redundancy Check) detects errors in the transmitted frame caused by electrical noise, EMI, or line faults. If the calculated CRC does not match the received CRC, the slave discards the message and the master retries.' },
  { id: 4, module: 'PLC', difficulty: 'ADVANCED', question: 'A PLC scan is reading inputs, executing the program, and writing outputs cyclically. If a very fast input pulse (0.5ms) occurs during the output-write phase, what happens?', options: ['The PLC immediately interrupts to process the input', 'The input may be missed until the next scan reads inputs', 'The output-write is paused to process the new input', 'The WDT (watchdog timer) catches it'], correct: 1, explanation: 'Standard PLC scan cycle reads inputs only at the beginning of each scan. A pulse shorter than one scan time may be missed if it occurs during execute or output phases. Use HSI (high-speed interrupt) inputs or hardware latching for fast signals.' },
  // Sensors
  { id: 5, module: 'SENSORS', difficulty: 'BEGINNER', question: 'What does the "live zero" in a 4-20mA current loop mean, and what fault does it help detect?', options: ['4mA represents 0% of the measured range, enabling open-circuit (wire-break) detection since true zero current means a fault', 'The transmitter is powered from the loop at 4mA idle', '0mA represents 0% and 20mA is the maximum', '4mA is the calibration offset value'], correct: 0, explanation: 'The 4mA live zero means 4mA = 0% of process range. Since a real broken wire produces 0mA (not 4mA), the PLC can detect open-circuit faults by checking for current below ~3.8mA. A 0-20mA signal cannot detect this fault.' },
  { id: 6, module: 'SENSORS', difficulty: 'INTERMEDIATE', question: 'What minimum loop impedance does HART protocol require, and why?', options: ['100Ω — to limit loop current', '230Ω minimum — the HART modem requires sufficient voltage across the burden to modulate the signal', '500Ω maximum — higher impedance reduces signal quality', '1kΩ — for power dissipation'], correct: 1, explanation: 'HART modulates a 1200/2200Hz FSK signal on top of the 4-20mA DC. The HART modem needs sufficient voltage (minimum ~1V) to couple its signal into the loop. With 4mA × 230Ω = 0.92V minimum, providing the required coupling voltage.' },
  { id: 7, module: 'SENSORS', difficulty: 'INTERMEDIATE', question: 'Why should a thermocouple extension cable always use the same alloy as the thermocouple type, not standard copper wire?', options: ['Copper wire is too expensive', 'Using copper creates a second thermocouple junction at the connection point that adds a measurement error', 'Copper cannot carry millivolt signals', 'The resistance of copper is too high'], correct: 1, explanation: 'Every dissimilar metal junction creates a thermoelectric voltage. Using copper extension wire creates two new junctions (TC→Cu at the head, Cu→instrument at the panel) that add Seebeck voltages to the signal, causing temperature measurement errors of several degrees.' },
  { id: 8, module: 'SENSORS', difficulty: 'ADVANCED', question: 'A Pt100 RTD reads 115.54Ω. What is the approximate temperature, and what wiring configuration eliminates lead resistance error?', options: ['40°C — 3-wire configuration', '40°C — 4-wire configuration measures lead resistance separately and subtracts it', '50°C — 2-wire configuration', '38°C — 2-wire configuration'], correct: 1, explanation: 'Using the Callendar-Van Dusen equation: Pt100 at 100°C = 138.5Ω, at 0°C = 100Ω. Approximately 40°C ≈ 115.5Ω. The 4-wire (Kelvin) configuration sources current through two wires and measures voltage across the other two — eliminating lead resistance from the measurement entirely.' },
  // VFD
  { id: 9, module: 'VFD', difficulty: 'BEGINNER', question: 'What does a VFD control to vary AC motor speed, and what is the relationship between frequency and speed?', options: ['It varies the supply voltage only', 'It varies the output frequency (and proportionally the voltage) — motor speed ≈ 120×f÷P RPM where f=frequency, P=poles', 'It varies the number of motor poles electronically', 'It controls the motor field current directly'], correct: 1, explanation: 'VFDs generate variable frequency output using IGBT inverters. Synchronous speed = 120×f÷P. A 4-pole motor at 50Hz runs at 1500 RPM synchronous speed, at 25Hz it runs at 750 RPM. The VFD also varies voltage proportionally (V/Hz control) to maintain constant air-gap flux.' },
  { id: 10, module: 'VFD', difficulty: 'INTERMEDIATE', question: 'What is ABB ACS880 Direct Torque Control (DTC), and what advantage does it have over V/Hz control?', options: ['A digital display technology', 'DTC directly controls stator flux and torque in a 25μs cycle without encoder feedback, giving 10× faster torque response and ±0.5% speed accuracy versus ±3-5% for V/Hz', 'A method of controlling motor direction', 'A protection feature for DC overcurrent'], correct: 1, explanation: "ABB's patented DTC samples motor current and voltage 40,000 times/second and uses an accurate motor model to calculate actual flux and torque. It directly controls IGBT switching to achieve the required torque without the slower outer PID loops needed in vector control." },
  { id: 11, module: 'VFD', difficulty: 'ADVANCED', question: 'Why do long motor cables (>50m) from VFD outputs cause bearing current issues, and what are two mitigation methods?', options: ['Long cables increase resistance, causing overheating', 'VFD PWM switching causes high dV/dt pulses that generate common-mode voltage (≈1/3 DC bus), driving capacitive currents through motor bearings via parasitic capacitances. Mitigations: insulated bearings (NDE) and common-mode filters', 'Long cables cause ground faults due to insulation breakdown', 'VFDs cannot drive motors over 50m away'], correct: 1, explanation: 'PWM switching creates common-mode voltage that changes at 2-10kV/μs. This drives displacement currents through the parasitic capacitances between stator windings and rotor shaft, through the bearings to ground. Insulated bearings (ceramic rolling elements) break the electrical path. CMF/dV/dt output filters reduce the rate of voltage change.' },
  // Troubleshooting
  { id: 12, module: 'TROUBLESHOOTING', difficulty: 'BEGINNER', question: 'What is the FIRST thing you should do when a machine faults, before touching any components?', options: ['Reset the fault and restart immediately', 'Replace the most recently installed component', 'Record all fault codes, indicator states, and measurements without changing anything', 'Call the manufacturer technical support'], correct: 2, explanation: 'Preserving the evidence is critical. Fault codes are cleared on reset, indicator states change, temperatures normalize. Record everything first: fault codes, alarm history, all lamp states, recent changes. Resetting before recording destroys diagnostic information.' },
  { id: 13, module: 'TROUBLESHOOTING', difficulty: 'INTERMEDIATE', question: 'You measure RS-485 differential voltage of 0V during idle (no transmission). What does this indicate?', options: ['Normal operation — RS-485 only has signal during transmission', 'The bus is floating — missing pull-up/pull-down bias resistors or no device is driving the bus', 'The cable is broken', 'The baud rate is too high'], correct: 1, explanation: 'RS-485 idle state should show +1.5V to +5V (A+ relative to B-) due to bias resistors. 0V differential in idle means the bus is floating — no device has fail-safe bias resistors asserting the idle state. This causes receivers to sample random noise and generate false frames.' },
  { id: 14, module: 'TROUBLESHOOTING', difficulty: 'ADVANCED', question: 'A 5-Why analysis of a pump motor failure reveals: Failed→ Overload trip→ High current→ Worn impeller→ No maintenance schedule→ No PM system. What should the corrective action address?', options: ['Replace the pump motor only', 'Replace the pump motor and impeller only', 'The root cause: implement a preventive maintenance system that schedules impeller inspection at correct intervals', 'Increase the overload relay setpoint'], correct: 2, explanation: 'The 5-Why identifies the root cause as missing PM system — not the failed hardware. Replacing only the motor treats the symptom and the failure will recur. The corrective action must address the root cause: creating/implementing a PM schedule that catches impeller wear before failure.' },
  // Quiz
  { id: 15, module: 'QUIZ', difficulty: 'BEGINNER', question: 'Which IEC 61131-3 programming language visually resembles electrical relay diagrams with contacts and coils?', options: ['Structured Text (ST)', 'Ladder Diagram (LD)', 'Sequential Function Chart (SFC)', 'Instruction List (IL)'], correct: 1, explanation: 'Ladder Diagram (LD) was designed to look like traditional relay-based control panels to ease transition for electricians. Contacts represent conditions (NO/NC), coils represent outputs, and power flows left-to-right through rungs.' },
  { id: 16, module: 'QUIZ', difficulty: 'INTERMEDIATE', question: 'What is the Modbus function code for reading holding registers, and what address range do they occupy?', options: ['FC01, registers 1–9999', 'FC03, registers 40001–49999', 'FC04, registers 30001–39999', 'FC02, registers 10001–19999'], correct: 1, explanation: 'Function Code 03 reads Holding Registers — the most commonly used Modbus data type for read/write configuration and setpoint values. They occupy the 4xxxx address space (40001–49999). FC04 reads Input Registers (3xxxx — read-only process values).' },
]

const MODULES = ['ALL', 'PLC', 'SENSORS', 'VFD', 'TROUBLESHOOTING']
const DIFFICULTIES = ['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED']

export default function QuizPage() {
  const [screen, setScreen] = useState<'menu' | 'quiz' | 'results'>('menu')
  const [moduleFilter, setModuleFilter] = useState('ALL')
  const [diffFilter, setDiffFilter] = useState('ALL')
  const [questions, setQuestions] = useState<typeof ALL_QUESTIONS>([])
  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [xp, setXp] = useState(0)
  const [streak, setStreak] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  function startQuiz() {
    let pool = ALL_QUESTIONS
    if (moduleFilter !== 'ALL') pool = pool.filter(q => q.module === moduleFilter)
    if (diffFilter !== 'ALL') pool = pool.filter(q => q.difficulty === diffFilter)
    // Shuffle
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(10, pool.length))
    setQuestions(shuffled)
    setQIndex(0)
    setSelected(null)
    setConfirmed(false)
    setScore(0)
    setAnswers([])
    setXp(0)
    setStreak(0)
    setTimeLeft(30)
    setScreen('quiz')
  }

  useEffect(() => {
    if (screen !== 'quiz' || confirmed) return
    if (timerRef.current) clearInterval(timerRef.current)
    setTimeLeft(30)
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!)
          handleConfirm(null, true)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [qIndex, screen])

  function handleConfirm(sel: number | null, timeout = false) {
    if (timerRef.current) clearInterval(timerRef.current)
    const answer = timeout ? null : (sel ?? selected)
    setConfirmed(true)
    const q = questions[qIndex]
    const correct = answer === q.correct
    if (correct) {
      const bonus = streak >= 3 ? 2 : 1
      const xpGain = (diffFilter === 'ADVANCED' ? 30 : diffFilter === 'INTERMEDIATE' ? 20 : 10) * bonus
      setScore(s => s + 1)
      setXp(x => x + xpGain)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
    }
    setAnswers(prev => [...prev, answer])
  }

  function nextQuestion() {
    if (qIndex >= questions.length - 1) {
      setScreen('results')
      return
    }
    setQIndex(i => i + 1)
    setSelected(null)
    setConfirmed(false)
  }

  const q = questions[qIndex]
  const diffColor = (d: string) => d === 'ADVANCED' ? '#ff0040' : d === 'INTERMEDIATE' ? '#ffaa00' : '#00ff88'
  const modColor = (m: string) => ({ PLC: '#0088ff', SENSORS: '#00ff88', VFD: '#ff6600', TROUBLESHOOTING: '#ff0040', QUIZ: COLOR })[m] ?? COLOR

  return (
    <div>
      <SectionHero badge="KNOWLEDGE GALAXY QUIZ" sector="BRAIN & LEARNING COSMOS · SECTOR 6"
        title="Brain &amp; Learning<br/>Cosmos"
        subtitle="Test your mastery across all modules — adaptive difficulty, streak bonuses, XP rewards, and constellation achievements"
        color={COLOR}
        stats={[{ val: `${ALL_QUESTIONS.length}+`, label: 'QUESTIONS' }, { val: 'XP', label: 'REWARDS' }, { val: '★★★', label: 'STARS' }, { val: '7', label: 'MODULES' }]}
      />
      <ContentWrap>
        <AnimatePresence mode="wait">

          {/* ── MENU ── */}
          {screen === 'menu' && (
            <motion.div key="menu" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div className="glass-card p-6" style={{ borderColor: `${COLOR}25` }}>
                <div className="font-orbitron font-bold text-lg text-white mb-6">Configure Your Mission</div>
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <div className="font-mono text-[9px] tracking-widest text-white/40 mb-3">SELECT MODULE</div>
                    <div className="flex flex-wrap gap-2">
                      {MODULES.map(m => (
                        <button key={m} onClick={() => setModuleFilter(m)}
                          className="font-mono text-[9px] tracking-widest px-3 py-1.5 rounded transition-all"
                          style={{
                            background: moduleFilter === m ? `${COLOR}20` : 'transparent',
                            border: `1px solid ${moduleFilter === m ? COLOR : 'rgba(255,255,255,0.1)'}`,
                            color: moduleFilter === m ? COLOR : 'rgba(255,255,255,0.4)',
                          }}>{m}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] tracking-widest text-white/40 mb-3">SELECT DIFFICULTY</div>
                    <div className="flex flex-wrap gap-2">
                      {DIFFICULTIES.map(d => (
                        <button key={d} onClick={() => setDiffFilter(d)}
                          className="font-mono text-[9px] tracking-widest px-3 py-1.5 rounded transition-all"
                          style={{
                            background: diffFilter === d ? `${d === 'ALL' ? COLOR : diffColor(d)}20` : 'transparent',
                            border: `1px solid ${diffFilter === d ? (d === 'ALL' ? COLOR : diffColor(d)) : 'rgba(255,255,255,0.1)'}`,
                            color: diffFilter === d ? (d === 'ALL' ? COLOR : diffColor(d)) : 'rgba(255,255,255,0.4)',
                          }}>{d}</button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="font-mono text-sm text-white/40">
                    {(() => {
                      let pool = ALL_QUESTIONS
                      if (moduleFilter !== 'ALL') pool = pool.filter(q => q.module === moduleFilter)
                      if (diffFilter !== 'ALL') pool = pool.filter(q => q.difficulty === diffFilter)
                      return <span><span style={{ color: COLOR }}>{Math.min(10, pool.length)}</span> questions from {pool.length} in pool</span>
                    })()}
                  </div>
                  <button onClick={startQuiz}
                    className="font-orbitron font-bold text-sm px-8 py-3 rounded transition-all hover:scale-105"
                    style={{ background: `${COLOR}20`, border: `1px solid ${COLOR}`, color: COLOR, boxShadow: `0 0 24px ${COLOR}25` }}>
                    LAUNCH MISSION →
                  </button>
                </div>
              </div>

              {/* All questions preview */}
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}15` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-4">Question Bank Overview</div>
                <div className="space-y-2">
                  {ALL_QUESTIONS.map(q => (
                    <div key={q.id} className="flex items-center gap-3 py-2 border-b border-white/5 text-sm">
                      <span className="font-mono text-[9px] px-1.5 py-0.5 rounded flex-shrink-0" style={{ background: `${modColor(q.module)}15`, border: `1px solid ${modColor(q.module)}30`, color: modColor(q.module) }}>{q.module}</span>
                      <span className="font-mono text-[8px] px-1.5 py-0.5 rounded flex-shrink-0" style={{ color: diffColor(q.difficulty), borderColor: `${diffColor(q.difficulty)}30` }}>{q.difficulty}</span>
                      <span className="text-white/60 truncate">{q.question}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── QUIZ ── */}
          {screen === 'quiz' && q && (
            <motion.div key={`quiz-${qIndex}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              className="space-y-4 max-w-2xl mx-auto">
              {/* HUD */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="font-mono text-[9px] tracking-widest text-white/40">Q{qIndex + 1}/{questions.length}</div>
                  <div className="flex gap-1">
                    {questions.map((_, i) => (
                      <div key={i} className="w-2 h-2 rounded-full"
                        style={{ background: i < qIndex ? '#00ff88' : i === qIndex ? COLOR : 'rgba(255,255,255,0.1)' }} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {streak >= 2 && (
                    <div className="font-mono text-[10px] px-2 py-0.5 rounded animate-pulse" style={{ background: '#ff660020', border: '1px solid #ff6600', color: '#ff6600' }}>
                      🔥 ×{streak} STREAK
                    </div>
                  )}
                  <div className="font-orbitron font-bold text-base" style={{ color: xp > 0 ? '#ffaa00' : 'rgba(255,255,255,0.3)' }}>{xp} XP</div>
                  {/* Timer ring */}
                  <div className="relative w-10 h-10">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                      <circle cx="18" cy="18" r="14" fill="none"
                        stroke={timeLeft <= 10 ? '#ff0040' : COLOR}
                        strokeWidth="3" strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 14}`}
                        strokeDashoffset={`${2 * Math.PI * 14 * (1 - timeLeft / 30)}`}
                        style={{ transition: 'stroke-dashoffset 0.9s linear' }} />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center font-orbitron font-bold text-[10px]"
                      style={{ color: timeLeft <= 10 ? '#ff0040' : COLOR }}>{timeLeft}</div>
                  </div>
                </div>
              </div>

              {/* Question card */}
              <div className="glass-card p-6" style={{ borderColor: `${COLOR}25` }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded" style={{ background: `${modColor(q.module)}15`, border: `1px solid ${modColor(q.module)}30`, color: modColor(q.module) }}>{q.module}</span>
                  <span className="font-mono text-[9px]" style={{ color: diffColor(q.difficulty) }}>{q.difficulty}</span>
                </div>
                <div className="font-rajdhani text-lg text-white leading-relaxed mb-6">{q.question}</div>

                <div className="space-y-3">
                  {q.options.map((opt, i) => {
                    const isSelected = selected === i
                    const isCorrect  = confirmed && i === q.correct
                    const isWrong    = confirmed && isSelected && i !== q.correct
                    return (
                      <motion.button key={i} onClick={() => !confirmed && setSelected(i)} whileTap={{ scale: 0.98 }}
                        className="w-full text-left px-4 py-3 rounded transition-all duration-200 font-rajdhani text-base leading-snug"
                        style={{
                          background: isCorrect ? 'rgba(0,255,136,0.12)' : isWrong ? 'rgba(255,0,64,0.12)' : isSelected ? `${COLOR}15` : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${isCorrect ? '#00ff88' : isWrong ? '#ff0040' : isSelected ? COLOR : 'rgba(255,255,255,0.08)'}`,
                          color: isCorrect ? '#00ff88' : isWrong ? '#ff6688' : isSelected ? COLOR : 'rgba(255,255,255,0.7)',
                          cursor: confirmed ? 'default' : 'pointer',
                          boxShadow: isCorrect ? '0 0 16px rgba(0,255,136,0.15)' : isWrong ? '0 0 16px rgba(255,0,64,0.15)' : 'none',
                        }}>
                        <span className="font-mono text-[10px] mr-3 opacity-60">{String.fromCharCode(65 + i)}.</span>
                        {opt}
                        {isCorrect && <span className="ml-2">✓</span>}
                        {isWrong && <span className="ml-2">✕</span>}
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* Explanation */}
              {confirmed && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded" style={{ background: 'rgba(0,0,0,0.4)', border: `1px solid ${answers[qIndex] === q.correct ? 'rgba(0,255,136,0.3)' : 'rgba(255,0,64,0.3)'}` }}>
                  <div className="font-mono text-[9px] tracking-widest mb-2" style={{ color: answers[qIndex] === q.correct ? '#00ff88' : '#ff0040' }}>
                    {answers[qIndex] === q.correct ? '✓ CORRECT' : '✕ INCORRECT'} — EXPLANATION
                  </div>
                  <div className="text-sm text-white/70 leading-relaxed">{q.explanation}</div>
                </motion.div>
              )}

              <div className="flex justify-between items-center">
                {!confirmed ? (
                  <button onClick={() => handleConfirm(selected)}
                    disabled={selected === null}
                    className="font-orbitron font-bold text-sm px-8 py-3 rounded transition-all"
                    style={{
                      background: selected !== null ? `${COLOR}20` : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${selected !== null ? COLOR : 'rgba(255,255,255,0.1)'}`,
                      color: selected !== null ? COLOR : 'rgba(255,255,255,0.2)',
                      cursor: selected !== null ? 'pointer' : 'not-allowed',
                    }}>
                    CONFIRM ANSWER
                  </button>
                ) : (
                  <button onClick={nextQuestion}
                    className="font-orbitron font-bold text-sm px-8 py-3 rounded transition-all hover:scale-105"
                    style={{ background: `${COLOR}20`, border: `1px solid ${COLOR}`, color: COLOR, boxShadow: `0 0 20px ${COLOR}20` }}>
                    {qIndex >= questions.length - 1 ? 'VIEW RESULTS →' : 'NEXT QUESTION →'}
                  </button>
                )}
                <div className="font-orbitron text-base" style={{ color: '#00ff88' }}>
                  {score}/{qIndex + (confirmed ? 1 : 0)}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── RESULTS ── */}
          {screen === 'results' && (
            <motion.div key="results" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto space-y-6">
              <div className="glass-card p-8 text-center" style={{ borderColor: `${COLOR}30` }}>
                <div className="font-mono text-[10px] tracking-[5px] text-white/30 mb-3">MISSION COMPLETE</div>
                <div className="font-orbitron font-black text-6xl mb-2" style={{ color: COLOR, textShadow: `0 0 40px ${COLOR}60` }}>
                  {score}/{questions.length}
                </div>
                <div className="font-rajdhani text-xl text-white/60 mb-4">
                  {score === questions.length ? 'PERFECT — Galaxy Master!' : score >= questions.length * 0.8 ? 'Excellent — Expert Engineer' : score >= questions.length * 0.6 ? 'Good — Competent Technician' : 'Keep Practicing — Apprentice'}
                </div>
                <div className="flex justify-center gap-6 mb-6">
                  <div className="flex flex-col items-center">
                    <div className="font-orbitron font-bold text-2xl" style={{ color: '#ffaa00' }}>{xp}</div>
                    <div className="font-mono text-[9px] text-white/30">XP EARNED</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="font-orbitron font-bold text-2xl" style={{ color: COLOR }}>{Math.round((score / questions.length) * 100)}%</div>
                    <div className="font-mono text-[9px] text-white/30">ACCURACY</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="font-orbitron font-bold text-2xl" style={{ color: '#00ff88' }}>
                      {'★'.repeat(Math.ceil((score / questions.length) * 3))}{'☆'.repeat(3 - Math.ceil((score / questions.length) * 3))}
                    </div>
                    <div className="font-mono text-[9px] text-white/30">RATING</div>
                  </div>
                </div>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => setScreen('menu')}
                    className="font-orbitron font-bold text-sm px-6 py-3 rounded transition-all hover:scale-105"
                    style={{ background: `${COLOR}20`, border: `1px solid ${COLOR}`, color: COLOR }}>
                    NEW MISSION
                  </button>
                  <button onClick={startQuiz}
                    className="font-orbitron font-bold text-sm px-6 py-3 rounded transition-all"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
                    RETRY SAME
                  </button>
                </div>
              </div>

              {/* Per-question review */}
              <div className="glass-card p-5" style={{ borderColor: `${COLOR}15` }}>
                <div className="font-orbitron font-bold text-sm text-white mb-4">Question Review</div>
                <div className="space-y-3">
                  {questions.map((q, i) => {
                    const correct = answers[i] === q.correct
                    return (
                      <div key={q.id} className="p-3 rounded" style={{ background: correct ? 'rgba(0,255,136,0.05)' : 'rgba(255,0,64,0.05)', border: `1px solid ${correct ? 'rgba(0,255,136,0.2)' : 'rgba(255,0,64,0.2)'}` }}>
                        <div className="flex items-start gap-2">
                          <span style={{ color: correct ? '#00ff88' : '#ff0040' }}>{correct ? '✓' : '✕'}</span>
                          <div className="flex-1">
                            <div className="text-sm text-white/80 mb-1">{q.question}</div>
                            <div className="font-mono text-[10px]" style={{ color: '#00ff88' }}>Correct: {q.options[q.correct]}</div>
                            {!correct && answers[i] !== null && (
                              <div className="font-mono text-[10px] text-red-400">Your answer: {q.options[answers[i]!]}</div>
                            )}
                            {answers[i] === null && (
                              <div className="font-mono text-[10px] text-yellow-400">Timed out — no answer</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </ContentWrap>
    </div>
  )
}
