'use client'
import { useRef, useEffect, Suspense } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGalaxyStore, GALAXY_CONFIGS, type GalaxyId } from '@/lib/galaxyStore'
import { StarField, NebulaClouds, FloatingDust, ShootingStars } from './ParticleSystems'
import {
  EnergyRings, HexGrid, SignalPulses, RadarWaves,
  EnergyVortex, GearField, DiagnosticScan, KnowledgeOrbs, FloatingPlanets,
} from './GalaxyObjects'

// ─── Camera Controller ────────────────────────────────────────────────────────
function CameraController() {
  const { camera } = useThree()
  const store = useGalaxyStore()
  const targetPos = useRef(new THREE.Vector3(0, 0, 80))
  const currentPos = useRef(new THREE.Vector3(0, 0, 80))
  const targetLook = useRef(new THREE.Vector3(0, 0, 0))

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const [mx, my] = store.mouse

    // Cinematic drift
    const driftX = Math.sin(t * 0.13) * 4
    const driftY = Math.cos(t * 0.09) * 2.5

    // Mouse parallax
    targetPos.current.x = mx * 10 + driftX
    targetPos.current.y = my * 6  + driftY
    targetPos.current.z = 80 + Math.sin(t * 0.07) * 6

    // Scroll influence
    targetPos.current.y -= store.scrollY * 0.015

    // Smooth lerp
    currentPos.current.lerp(targetPos.current, 0.028)
    camera.position.copy(currentPos.current)

    // Subtle look-at wander
    targetLook.current.x = Math.sin(t * 0.08) * 3
    targetLook.current.y = Math.cos(t * 0.06) * 2
    camera.lookAt(targetLook.current)
  })

  return null
}

// ─── Scene Fog ────────────────────────────────────────────────────────────────
function SceneFog({ galaxyId }: { galaxyId: GalaxyId }) {
  const { scene } = useThree()
  const cfg = GALAXY_CONFIGS[galaxyId]

  useEffect(() => {
    scene.fog = new THREE.FogExp2(cfg.fogColor, 0.0015)
    return () => { scene.fog = null }
  }, [scene, cfg])

  return null
}

// ─── Type-specific layer ──────────────────────────────────────────────────────
function GalaxyTypeLayer({ galaxyId }: { galaxyId: GalaxyId }) {
  const cfg = GALAXY_CONFIGS[galaxyId]
  switch (cfg.type) {
    case 'home':       return <><EnergyRings config={cfg} /><FloatingPlanets config={cfg} /></>
    case 'cyber':      return <><HexGrid config={cfg} /><SignalPulses config={cfg} /></>
    case 'nebula':     return <RadarWaves config={cfg} />
    case 'energy':     return <EnergyVortex config={cfg} />
    case 'mechanical': return <GearField config={cfg} />
    case 'diagnostic': return <DiagnosticScan config={cfg} />
    case 'knowledge':  return <KnowledgeOrbs config={cfg} />
    default:           return null
  }
}

// ─── Main Scene ───────────────────────────────────────────────────────────────
export function GalaxyScene() {
  const galaxyId = useGalaxyStore(s => s.currentGalaxy)
  const gpuTier  = useGalaxyStore(s => s.gpuTier)
  const cfg      = GALAXY_CONFIGS[galaxyId]

  const scale = gpuTier === 'low' ? 0.35 : gpuTier === 'medium' ? 0.65 : 1.0

  return (
    <>
      <CameraController />
      <SceneFog galaxyId={galaxyId} />

      {/* Shared particle systems — always visible */}
      <StarField   config={cfg} count={Math.floor(cfg.particleCount * scale)} />
      <NebulaClouds config={cfg} count={Math.floor(900  * scale)} />
      <FloatingDust config={cfg} count={Math.floor(3000 * scale)} />

      {/* Shooting stars */}
      {gpuTier !== 'low' && <ShootingStars count={3} />}

      {/* Galaxy-type-specific decorations */}
      <Suspense fallback={null}>
        <GalaxyTypeLayer galaxyId={galaxyId} />
      </Suspense>
    </>
  )
}
