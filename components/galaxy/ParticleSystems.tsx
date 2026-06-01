'use client'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { starVert, starFrag, nebulaVert, nebulaFrag, dustVert, dustFrag } from '@/lib/shaders'
import type { GalaxyConfig } from '@/lib/galaxyStore'

// ─── Helpers ──────────────────────────────────────────────────────────────────
function r3() { return (Math.random() - 0.5) * 2 }
function lerp3(a: [number,number,number], b: [number,number,number], t: number): [number,number,number] {
  return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]
}

// ─── Star Field ───────────────────────────────────────────────────────────────
export function StarField({ config, count = 12000 }: { config: GalaxyConfig; count?: number }) {
  const matRef = useRef<THREE.Points>(null)

  const [geo, mat] = useMemo(() => {
    const n = count
    const pos    = new Float32Array(n * 3)
    const sizes  = new Float32Array(n)
    const bright = new Float32Array(n)
    const colors = new Float32Array(n * 3)

    const pc = config.primaryColor
    const ac = config.accentColor

    for (let i = 0; i < n; i++) {
      // Sphere distribution — heavier toward equator for galaxy feel
      const r     = 60 + Math.random() * 700
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(r3()) * (0.3 + Math.random() * 0.7)
      pos[i*3]   = r * Math.sin(phi) * Math.cos(theta)
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta) * 0.35
      pos[i*3+2] = r * Math.cos(phi)
      sizes[i]   = 0.25 + Math.random() * 2.2
      bright[i]  = 0.3 + Math.random() * 0.7

      // 25% white stars, rest tinted
      if (Math.random() > 0.75) {
        colors[i*3] = 1; colors[i*3+1] = 1; colors[i*3+2] = 1
      } else {
        const mix = Math.random()
        colors[i*3]   = pc[0] + (ac[0]-pc[0]) * mix
        colors[i*3+1] = pc[1] + (ac[1]-pc[1]) * mix
        colors[i*3+2] = pc[2] + (ac[2]-pc[2]) * mix
      }
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aBright',  new THREE.BufferAttribute(bright, 1))
    g.setAttribute('aColor',   new THREE.BufferAttribute(colors, 3))

    const m = new THREE.ShaderMaterial({
      vertexShader:   starVert,
      fragmentShader: starFrag,
      uniforms: {
        uTime: { value: 0 },
        uPR:   { value: Math.min(window?.devicePixelRatio ?? 1, 2) },
      },
      transparent: true,
      depthWrite:  false,
      blending:    THREE.AdditiveBlending,
    })
    return [g, m]
  }, [config, count])

  useFrame(({ clock }) => {
    if (matRef.current?.material) {
      const m = matRef.current.material as THREE.ShaderMaterial
      if (m.uniforms?.uTime) m.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  return <points geometry={geo} material={mat} ref={matRef as any} rotation={[0,0,0]} />
}

// ─── Nebula Clouds ────────────────────────────────────────────────────────────
export function NebulaClouds({ config, count = 900 }: { config: GalaxyConfig; count?: number }) {
  const matRef = useRef<THREE.Points>(null)

  const [geo, mat] = useMemo(() => {
    const pos    = new Float32Array(count * 3)
    const sizes  = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    const alphas = new Float32Array(count)
    const phases = new Float32Array(count)

    const pc = config.primaryColor
    const sc = config.secondaryColor

    for (let i = 0; i < count; i++) {
      // Disk-shaped nebula
      const angle = Math.random() * Math.PI * 2
      const radius = 10 + Math.random() * 180
      pos[i*3]   = Math.cos(angle) * radius + r3() * 30
      pos[i*3+1] = r3() * 25
      pos[i*3+2] = Math.sin(angle) * radius + r3() * 30
      sizes[i]   = 6 + Math.random() * 40
      alphas[i]  = 0.018 + Math.random() * 0.07
      phases[i]  = Math.random() * Math.PI * 2

      const mix = Math.random()
      colors[i*3]   = pc[0] + (sc[0]-pc[0]) * mix
      colors[i*3+1] = pc[1] + (sc[1]-pc[1]) * mix
      colors[i*3+2] = pc[2] + (sc[2]-pc[2]) * mix
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aColor',   new THREE.BufferAttribute(colors, 3))
    g.setAttribute('aAlpha',   new THREE.BufferAttribute(alphas, 1))
    g.setAttribute('aPhase',   new THREE.BufferAttribute(phases, 1))

    const m = new THREE.ShaderMaterial({
      vertexShader:   nebulaVert,
      fragmentShader: nebulaFrag,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite:  false,
      blending:    THREE.AdditiveBlending,
    })
    return [g, m]
  }, [config, count])

  useFrame(({ clock }) => {
    if (matRef.current?.material) {
      const m = matRef.current.material as THREE.ShaderMaterial
      if (m.uniforms?.uTime) m.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  return <points geometry={geo} material={mat} ref={matRef as any} />
}

// ─── Floating Dust ────────────────────────────────────────────────────────────
export function FloatingDust({ config, count = 3500 }: { config: GalaxyConfig; count?: number }) {
  const matRef = useRef<THREE.Points>(null)

  const [geo, mat] = useMemo(() => {
    const pos    = new Float32Array(count * 3)
    const sizes  = new Float32Array(count)
    const speeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    const pc = config.primaryColor

    for (let i = 0; i < count; i++) {
      pos[i*3]   = r3() * 220
      pos[i*3+1] = r3() * 65
      pos[i*3+2] = r3() * 220
      sizes[i]   = 0.4 + Math.random() * 2.8
      speeds[i]  = 0.15 + Math.random() * 0.85
      phases[i]  = Math.random() * Math.PI * 2
      // Slight brightness variation on the primary color
      const br = 0.6 + Math.random() * 0.4
      colors[i*3]   = pc[0] * br
      colors[i*3+1] = pc[1] * br
      colors[i*3+2] = pc[2] * br
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aSpeed',   new THREE.BufferAttribute(speeds, 1))
    g.setAttribute('aColor',   new THREE.BufferAttribute(colors, 3))
    g.setAttribute('aPhase',   new THREE.BufferAttribute(phases, 1))

    const m = new THREE.ShaderMaterial({
      vertexShader:   dustVert,
      fragmentShader: dustFrag,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite:  false,
      blending:    THREE.AdditiveBlending,
    })
    return [g, m]
  }, [config, count])

  useFrame(({ clock }) => {
    if (matRef.current?.material) {
      const m = matRef.current.material as THREE.ShaderMaterial
      if (m.uniforms?.uTime) m.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  return <points geometry={geo} material={mat} ref={matRef as any} />
}

// ─── Shooting Star ────────────────────────────────────────────────────────────
export function ShootingStars({ count = 3 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const stars = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      start: new THREE.Vector3(
        (Math.random() - 0.5) * 400,
        20 + Math.random() * 80,
        (Math.random() - 0.5) * 200,
      ),
      dir: new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        -0.3 - Math.random() * 0.4,
        (Math.random() - 0.5),
      ).normalize(),
      speed:  80 + Math.random() * 120,
      length: 8 + Math.random() * 16,
      phase:  Math.random() * 30,
      period: 12 + Math.random() * 20,
    }))
  , [count])

  const refs = useMemo(() => stars.map(() => ({
    line: new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0,0,1)]),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
    ),
  })), [stars])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    stars.forEach((s, i) => {
      const ref = refs[i]
      if (!ref.line.parent && groupRef.current) groupRef.current.add(ref.line)
      const tp = (t + s.phase) % s.period
      const progress = tp / s.period
      const active = progress < 0.12
      const mat = ref.line.material as THREE.LineBasicMaterial
      if (active) {
        const p = progress / 0.12
        const tail = Math.sin(p * Math.PI)
        const pos  = s.start.clone().addScaledVector(s.dir, p * s.speed)
        const tail3 = pos.clone().addScaledVector(s.dir, -s.length)
        const arr = ref.line.geometry.attributes.position as THREE.BufferAttribute
        arr.setXYZ(0, pos.x, pos.y, pos.z)
        arr.setXYZ(1, tail3.x, tail3.y, tail3.z)
        arr.needsUpdate = true
        mat.opacity = tail
      } else {
        mat.opacity = 0
      }
    })
  })

  return <group ref={groupRef} />
}
