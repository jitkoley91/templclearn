'use client'
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { hexVert, hexFrag, vortexFrag, vortexVert, radarVert, radarFrag, scanVert, scanFrag } from '@/lib/shaders'
import type { GalaxyConfig } from '@/lib/galaxyStore'

// ─── Shared: Energy Rings (Home) ──────────────────────────────────────────────
export function EnergyRings({ config }: { config: GalaxyConfig }) {
  const ringRefs = useRef<(THREE.Mesh | null)[]>([])
  const mats = useRef<THREE.ShaderMaterial[]>([])

  const rings = useMemo(() => [
    { radius: 22, tube: 0.25, speed: 0.12, tiltX: Math.PI / 2, tiltZ: 0 },
    { radius: 35, tube: 0.18, speed: -0.08, tiltX: Math.PI / 2 + 0.4, tiltZ: 0.3 },
    { radius: 50, tube: 0.12, speed: 0.05, tiltX: Math.PI / 2 + 0.7, tiltZ: -0.5 },
    { radius: 18, tube: 0.3, speed: 0.2, tiltX: 1.2, tiltZ: 0.8 },
  ], [])

  const pc = new THREE.Color(...config.primaryColor)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    ringRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      mesh.rotation.z = t * rings[i].speed
      const pulse = Math.sin(t * 2 + i) * 0.05 + 1
      mesh.scale.set(pulse, pulse, pulse)
    })
    mats.current.forEach((m, i) => {
      if (m.uniforms?.uTime) m.uniforms.uTime.value = t
    })
  })

  return (
    <group>
      {rings.map((r, i) => {
        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uColor: { value: pc },
          },
          vertexShader: /* glsl */`
            uniform float uTime;
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: /* glsl */`
            uniform float uTime;
            uniform vec3  uColor;
            varying vec2  vUv;
            void main() {
              float ang = atan(vUv.y - 0.5, vUv.x - 0.5);
              float t   = fract(ang / 6.28318 + uTime * 0.12);
              float alpha = sin(t * 3.14159) * 0.7;
              float pulse = sin(uTime * 3.0 + ang * 5.0) * 0.2 + 0.8;
              gl_FragColor = vec4(uColor * 1.3 * pulse, alpha * 0.85);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
        mats.current[i] = mat
        return (
          <mesh
            key={i}
            ref={el => { ringRefs.current[i] = el }}
            rotation={[r.tiltX, 0, r.tiltZ]}
          >
            <torusGeometry args={[r.radius, r.tube, 8, 120]} />
            <primitive object={mat} attach="material" />
          </mesh>
        )
      })}
    </group>
  )
}

// ─── PLC/Cyber: Hex Grid ──────────────────────────────────────────────────────
export function HexGrid({ config }: { config: GalaxyConfig }) {
  const groupRef = useRef<THREE.Group>(null)
  const matsRef = useRef<THREE.ShaderMaterial[]>([])
  const pc = new THREE.Color(...config.primaryColor)

  const hexes = useMemo(() => {
    const list = []
    for (let row = -4; row <= 4; row++) {
      for (let col = -8; col <= 8; col++) {
        list.push({
          x: col * 5.2 + (row % 2) * 2.6,
          y: row * 4.5,
          z: -25 + Math.random() * 12,
          phase: Math.random() * Math.PI * 2,
          baseZ: -25 + Math.random() * 12,
        })
      }
    }
    return list
  }, [])

  const meshRefs = useRef<(THREE.Mesh | null)[]>([])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    meshRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const h = hexes[i]
      mesh.position.z = h.baseZ + Math.sin(t * 0.7 + h.phase) * 3
      const mat = matsRef.current[i]
      if (mat?.uniforms.uTime) mat.uniforms.uTime.value = t
    })
    if (groupRef.current) {
      groupRef.current.rotation.z = Math.sin(t * 0.05) * 0.05
    }
  })

  return (
    <group ref={groupRef}>
      {hexes.map((h, i) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: hexVert,
          fragmentShader: hexFrag,
          uniforms: {
            uTime: { value: 0 },
            uColor: { value: pc },
          },
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
        matsRef.current[i] = mat
        return (
          <mesh key={i} ref={el => { meshRefs.current[i] = el }} position={[h.x, h.y, h.z]}>
            <planeGeometry args={[4.2, 4.2]} />
            <primitive object={mat} attach="material" />
          </mesh>
        )
      })}
    </group>
  )
}

// ─── PLC: Electric Signal Pulses ──────────────────────────────────────────────
export function SignalPulses({ config }: { config: GalaxyConfig }) {
  const matRef = useRef<THREE.Points>(null)
  const count = 600
  const pc = config.primaryColor

  const [geo, mat] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const phases = new Float32Array(count)
    const sizes = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 130
      pos[i * 3 + 1] = (Math.random() - 0.5) * 50
      pos[i * 3 + 2] = (Math.random() - 0.5) * 70
      speeds[i] = 0.3 + Math.random() * 1.2
      phases[i] = Math.random() * Math.PI * 2
      sizes[i] = 0.8 + Math.random() * 2.5
      const br = 0.8 + Math.random() * 0.2
      colors[i * 3] = pc[0] * br; colors[i * 3 + 1] = pc[1] * br; colors[i * 3 + 2] = pc[2] * br
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    const m = new THREE.ShaderMaterial({
      vertexShader: /* glsl */`
        attribute float aSize; attribute float aSpeed; attribute float aPhase; attribute vec3 aColor;
        uniform float uTime; varying vec3 vColor; varying float vOp;
        void main() {
          vColor = aColor;
          float t = uTime * aSpeed + aPhase;
          vec3 p = position;
          p.x += fract(t * 0.5) * 40.0 - 20.0;
          vOp = sin(t * 2.0) * 0.4 + 0.6;
          vec4 mvp = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp(aSize * (200.0 / -mvp.z), 0.5, 6.0);
          gl_Position  = projectionMatrix * mvp;
        }
      `,
      fragmentShader: /* glsl */`
        varying vec3 vColor; varying float vOp;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          gl_FragColor = vec4(vColor, (1.0 - d*2.0) * vOp * 0.8);
        }
      `,
      uniforms: { uTime: { value: 0 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    })
    return [g, m]
  }, [config])

  useFrame(({ clock }) => {
    if (matRef.current?.material) {
      const m = matRef.current.material as THREE.ShaderMaterial
      if (m.uniforms?.uTime) m.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  return <points geometry={geo} material={mat} ref={matRef} />
}

// ─── Sensors: Radar Waves ─────────────────────────────────────────────────────
export function RadarWaves({ config }: { config: GalaxyConfig }) {
  const matsRef = useRef<THREE.ShaderMaterial[]>([])
  const meshRefs = useRef<(THREE.Mesh | null)[]>([])
  const pc = new THREE.Color(...config.primaryColor)

  const waves = useMemo(() => [
    { pos: [0, 0, -10] as [number, number, number], size: 60, phase: 0 },
    { pos: [-25, 5, -20] as [number, number, number], size: 45, phase: 0.33 },
    { pos: [30, -8, -15] as [number, number, number], size: 50, phase: 0.66 },
  ], [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    matsRef.current.forEach(m => { if (m?.uniforms.uTime) m.uniforms.uTime.value = t })
    meshRefs.current.forEach((m, i) => {
      if (m) m.rotation.z = t * 0.15
    })
  })

  return (
    <group>
      {waves.map((w, i) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: radarVert,
          fragmentShader: radarFrag,
          uniforms: { uTime: { value: 0 }, uPhase: { value: w.phase }, uColor: { value: pc } },
          transparent: true, depthWrite: false, side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
        matsRef.current[i] = mat
        return (
          <mesh key={i} ref={el => { meshRefs.current[i] = el }} position={w.pos} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w.size, w.size]} />
            <primitive object={mat} attach="material" />
          </mesh>
        )
      })}
    </group>
  )
}

// ─── VFD: Energy Vortex ───────────────────────────────────────────────────────
export function EnergyVortex({ config }: { config: GalaxyConfig }) {
  const matsRef = useRef<THREE.ShaderMaterial[]>([])
  const meshRefs = useRef<(THREE.Mesh | null)[]>([])
  const pc = new THREE.Color(...config.primaryColor)
  const sc = new THREE.Color(...config.secondaryColor)

  const vortices = useMemo(() => [
    { pos: [0, 0, -5] as [number, number, number], size: 55, rot: 0.4 },
    { pos: [-20, 10, -20] as [number, number, number], size: 35, rot: -0.6 },
    { pos: [25, -5, -12] as [number, number, number], size: 28, rot: 0.8 },
  ], [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    matsRef.current.forEach(m => { if (m?.uniforms.uTime) m.uniforms.uTime.value = t })
    meshRefs.current.forEach((m, i) => {
      if (m) m.rotation.z = t * vortices[i].rot
    })
  })

  return (
    <group>
      {vortices.map((v, i) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: vortexVert,
          fragmentShader: vortexFrag,
          uniforms: { uTime: { value: 0 }, uColor: { value: pc }, uColor2: { value: sc } },
          transparent: true, depthWrite: false, side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
        matsRef.current[i] = mat
        return (
          <mesh key={i} ref={el => { meshRefs.current[i] = el }} position={v.pos}>
            <planeGeometry args={[v.size, v.size]} />
            <primitive object={mat} attach="material" />
          </mesh>
        )
      })}
      {/* Wireframe torus rings */}
      {[14, 22, 32].map((r, i) => (
        <mesh key={`torus-${i}`} rotation={[Math.PI / 2 + i * 0.3, 0, i * 0.5]}>
          <torusGeometry args={[r, 0.3, 6, 64]} />
          <meshBasicMaterial color={pc} transparent opacity={0.25} wireframe />
        </mesh>
      ))}
    </group>
  )
}

// ─── Packaging: Floating Gears ────────────────────────────────────────────────
export function GearField({ config }: { config: GalaxyConfig }) {
  const pc = new THREE.Color(...config.primaryColor)
  const gears = useMemo(() => Array.from({ length: 10 }, (_, i) => ({
    pos: [(Math.random() - 0.5) * 90, (Math.random() - 0.5) * 35, -15 - (Math.random() * 30)] as [number, number, number],
    radius: 3 + Math.random() * 9,
    teeth: 8 + i * 2,
    speed: (Math.random() - 0.5) * 0.015,
    axisSpeed: Math.random() * 0.005,
  })), [])

  const meshRefs = useRef<(THREE.Mesh | null)[]>([])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    meshRefs.current.forEach((m, i) => {
      if (!m) return
      m.rotation.z += gears[i].speed * (i % 2 === 0 ? 1 : -1)
      m.rotation.x += gears[i].axisSpeed
      m.position.y += Math.sin(t * 0.5 + i) * 0.008
    })
  })

  return (
    <group>
      {gears.map((g, i) => (
        <mesh key={i} ref={el => { meshRefs.current[i] = el }} position={g.pos}>
          <torusGeometry args={[g.radius, 0.35, 4, g.teeth]} />
          <meshBasicMaterial color={pc} transparent opacity={0.2} wireframe />
        </mesh>
      ))}
      {/* Conveyor line */}
      {Array.from({ length: 20 }, (_, i) => (
        <mesh key={`conv-${i}`}
          position={[-100 + i * 11, -18, -8]}
          rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 2, 8]} />
          <meshBasicMaterial color={pc} transparent opacity={0.3} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Diagnostic: Scan Plane + Error Nodes ─────────────────────────────────────
export function DiagnosticScan({ config }: { config: GalaxyConfig }) {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([])
  const pc = new THREE.Color(...config.primaryColor)

  const nodes = useMemo(() => Array.from({ length: 16 }, (_, i) => ({
    pos: [
      Math.floor(i % 4) * 18 - 27,
      Math.floor(i / 4) * 12 - 18,
      -15,
    ] as [number, number, number],
    phase: Math.random() * Math.PI * 2,
  })), [])

  const scanMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: scanVert,
    fragmentShader: scanFrag,
    uniforms: { uTime: { value: 0 }, uColor: { value: pc } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  }), [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    scanMat.uniforms.uTime.value = t
    nodeRefs.current.forEach((m, i) => {
      if (!m) return
      const blink = Math.sin(t * 3 + nodes[i].phase)
        ; (m.material as THREE.MeshBasicMaterial).opacity = blink > 0.3 ? blink * 0.6 : 0.02
    })
  })

  return (
    <group>
      <mesh position={[0, 0, -20]}>
        <planeGeometry args={[120, 80]} />
        <primitive object={scanMat} attach="material" />
      </mesh>
      {nodes.map((n, i) => (
        <mesh key={i} ref={el => { nodeRefs.current[i] = el }} position={n.pos}>
          <planeGeometry args={[6, 4]} />
          <meshBasicMaterial color={pc} transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Quiz: Knowledge Orbs + Constellation Lines ───────────────────────────────
export function KnowledgeOrbs({ config }: { config: GalaxyConfig }) {
  const pc = new THREE.Color(...config.primaryColor)
  const ac = new THREE.Color(...config.accentColor)
  const orbRefs = useRef<(THREE.Mesh | null)[]>([])

  const orbs = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    pos: [(Math.random() - 0.5) * 80, (Math.random() - 0.5) * 35, (Math.random() - 0.5) * 40] as [number, number, number],
    radius: 1.2 + Math.random() * 3.5,
    speed: 0.003 + Math.random() * 0.006,
    phase: Math.random() * Math.PI * 2,
    col: Math.random() > 0.5 ? pc : ac,
  })), [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    orbRefs.current.forEach((m, i) => {
      if (!m) return
      m.rotation.y += orbs[i].speed
      m.rotation.x += orbs[i].speed * 0.6
      m.position.y += Math.sin(t * orbs[i].speed * 120 + orbs[i].phase) * 0.012
    })
  })

  return (
    <group>
      {orbs.map((o, i) => (
        <mesh key={i} ref={el => { orbRefs.current[i] = el }} position={o.pos}>
          <sphereGeometry args={[o.radius, 12, 12]} />
          <meshBasicMaterial color={o.col} wireframe transparent opacity={0.3} />
        </mesh>
      ))}
      {/* Star points */}
      {Array.from({ length: 30 }, (_, i) => (
        <mesh key={`star-${i}`}
          position={[(Math.random() - 0.5) * 100, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 60]}>
          <sphereGeometry args={[0.4, 6, 6]} />
          <meshBasicMaterial color={ac} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Home: Floating Planets ───────────────────────────────────────────────────
export function FloatingPlanets({ config }: { config: GalaxyConfig }) {
  const planetRefs = useRef<(THREE.Group | null)[]>([])
  const pc = new THREE.Color(...config.primaryColor)
  const sc = new THREE.Color(...config.secondaryColor)

  const planets = useMemo(() => [
    { orbitR: 42, orbitSpeed: 0.004, radius: 3.5, color: pc, ringR: 6, tilt: 0.4 },
    { orbitR: 70, orbitSpeed: 0.003, radius: 5, color: sc, ringR: 0, tilt: 0 },
    { orbitR: 95, orbitSpeed: 0.002, radius: 2.5, color: pc, ringR: 4.5, tilt: 0.6 },
  ], [])

  const angleRefs = useRef(planets.map((_, i) => i * (Math.PI * 2 / 3)))

  useFrame(() => {
    planetRefs.current.forEach((g, i) => {
      if (!g) return
      angleRefs.current[i] += planets[i].orbitSpeed
      const a = angleRefs.current[i]
      g.position.x = Math.cos(a) * planets[i].orbitR
      g.position.z = Math.sin(a) * planets[i].orbitR
      g.rotation.y += 0.006
    })
  })

  return (
    <group>
      {planets.map((p, i) => (
        <group key={i} ref={el => { planetRefs.current[i] = el }}>
          <mesh>
            <sphereGeometry args={[p.radius, 20, 20]} />
            <meshBasicMaterial color={p.color} wireframe transparent opacity={0.25} />
          </mesh>
          {p.ringR > 0 && (
            <mesh rotation={[Math.PI / 2 + p.tilt, 0, 0]}>
              <torusGeometry args={[p.ringR, 0.2, 4, 48]} />
              <meshBasicMaterial color={p.color} transparent opacity={0.2} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}
