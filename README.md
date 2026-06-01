# TechEdge Universe — Industrial Automation Learning Platform
### Next.js 14 · React Three Fiber · GLSL Shaders · Zustand · Framer Motion

A fully immersive industrial automation learning platform where each module lives inside a unique animated 3D galaxy environment powered by React Three Fiber and custom GLSL shaders.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
http://localhost:3000
```

---

## 7 Galaxy Environments

| Route | Galaxy | Theme Color | 3D Effect |
|-------|--------|-------------|-----------|
| `/` | Central Hub | Cyan `#00c8ff` | Orbiting planets, energy rings |
| `/plc` | Cyber Galaxy | Blue `#0088ff` | Hex grid, signal pulses |
| `/sensors` | Signal Nebula | Green `#00ff88` | Radar waves, detection rings |
| `/vfd` | Energy Storm | Orange `#ff6600` | SVPWM vortex, magnetic torus |
| `/packaging` | Factory Planet | Steel `#8899bb` | Rotating gears, conveyor stream |
| `/troubleshooting` | Dark Diagnostic | Red `#ff0040` | Fault scan plane, error nodes |
| `/quiz` | Knowledge Cosmos | Purple `#cc44ff` | Constellation orbs, star field |

---

## Architecture

```
techedge/
├── app/
│   ├── layout.tsx           # Root layout — dynamic R3F canvas + NavBar
│   ├── page.tsx             # Home — universe hub
│   ├── plc/page.tsx         # PLC center — ladder sim + Modbus builder
│   ├── sensors/page.tsx     # Sensors — 4-20mA live loop simulator
│   ├── vfd/page.tsx         # VFD — ACS880 interactive drive panel
│   ├── packaging/page.tsx   # Packaging — IK cobot code + machine design
│   ├── troubleshooting/     # Fault lab — step-by-step diagnosis
│   └── quiz/page.tsx        # Adaptive quiz — XP, streaks, timer
│
├── components/
│   ├── galaxy/
│   │   ├── UniverseBackground.tsx  # Canvas + R3F setup + GPU detection
│   │   ├── GalaxyScene.tsx         # Orchestrates all 3D systems
│   │   ├── ParticleSystems.tsx     # StarField, NebulaClouds, FloatingDust, ShootingStars
│   │   ├── GalaxyObjects.tsx       # HexGrid, EnergyVortex, RadarWaves, GearField, etc.
│   │   └── PortalTransition.tsx    # GLSL portal warp on route change
│   └── ui/index.tsx                # SectionHero, CodeBlock, Callout, StepCard, TabBar…
│
└── lib/
    ├── galaxyStore.ts   # Zustand store — galaxy state, mouse, GPU tier
    └── shaders.ts       # All GLSL vertex + fragment shader strings
```

---

## Technical Highlights

### Three.js / R3F
- **7 custom GLSL shader pairs** — star twinkle, nebula drift, dust float, portal warp, hex grid, energy vortex, radar pulse, diagnostic scan
- **Instanced particle systems** — 9,000–14,000 stars per galaxy with per-vertex color, brightness, size attributes
- **Additive blending** throughout for correct space glow compositing
- **Post-processing** — Bloom (luminance threshold), Depth of Field, Vignette via `@react-three/postprocessing`
- **GPU tier detection** — auto-scales particle counts (35% / 65% / 100%) based on WebGL renderer string
- **Smooth camera** — 3% lerp parallax + sinusoidal cinematic drift + scroll influence
- **Portal transition** — GLSL swirl ring animation triggered on route change via Zustand

### Learning Content
- **Ladder Logic Simulator** — live scan engine, input toggles, energized rungs, seal-in logic
- **Modbus RTU Frame Builder** — real hex frame construction with CRC, response simulation
- **4-20mA Loop Analyzer** — live current scaling, wire-break detection, NAMUR alarm simulation
- **VFD Control Panel** — frequency setpoint, ramp time, DTC/VHz/Sensorless modes, animated gauges
- **Fault Diagnosis Lab** — 4 real-world fault scenarios with step-by-step guided investigation
- **Adaptive Quiz Engine** — 16+ questions, module/difficulty filters, 30s countdown timer, XP + streak system

---

## Performance

| Setting | Particle Count | Post-FX | Target |
|---------|---------------|---------|--------|
| High GPU | 9k–14k | Bloom + DoF + Vignette | 60fps |
| Medium GPU | ~6k–9k | Bloom + Vignette | 60fps |
| Low GPU | ~3k–5k | None | 30fps+ |

---

## Dependencies

```json
{
  "next": "14.2.3",
  "three": "^0.160.0",
  "@react-three/fiber": "^8.16.0",
  "@react-three/drei": "^9.105.0",
  "@react-three/postprocessing": "^2.16.0",
  "postprocessing": "^6.35.0",
  "framer-motion": "^11.0.0",
  "zustand": "^4.5.0"
}
```
