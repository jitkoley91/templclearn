'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useGalaxyStore, GALAXY_CONFIGS, ROUTE_TO_GALAXY, type GalaxyId } from '@/lib/galaxyStore'
import { usePathname } from 'next/navigation'

// ─── GPU Tier Detection ───────────────────────────────────────────────────────
function detectGPU(): 'high' | 'medium' | 'low' {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null
    if (!gl) return 'low'
    const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info')
    if (ext) {
      const renderer = (gl as WebGLRenderingContext).getParameter(ext.UNMASKED_RENDERER_WEBGL) as string
      if (/Mali-400|Adreno [23]\d\d|PowerVR|Intel.*HD [234]\d\d\d/.test(renderer)) return 'low'
      if (/Adreno [4-6]\d\d|Mali-[GT][67]\d\d|Apple A[789]/.test(renderer))         return 'medium'
    }
  } catch (_) {}
  return 'high'
}

// ─── Main Export (vanilla Three.js — no @react-three/fiber) ──────────────────
export default function UniverseBackground() {
  const pathname   = usePathname()
  const canvasRef  = useRef<HTMLCanvasElement>(null)

  const setGalaxy  = useGalaxyStore(s => s.setGalaxy)
  const setMouse   = useGalaxyStore(s => s.setMouse)
  const setScroll  = useGalaxyStore(s => s.setScroll)
  const setGpuTier = useGalaxyStore(s => s.setGpuTier)
  const setTransitioning      = useGalaxyStore(s => s.setTransitioning)
  const setTransitionProgress = useGalaxyStore(s => s.setTransitionProgress)
  const galaxyId   = useGalaxyStore(s => s.currentGalaxy)
  const gpuTier    = useGalaxyStore(s => s.gpuTier)
  const cfg        = GALAXY_CONFIGS[galaxyId]

  // ── Mouse / scroll / touch events ──────────────────────────────────────────
  useEffect(() => {
    setGpuTier(detectGPU())
  }, [setGpuTier])

  useEffect(() => {
    const newGalaxy = ROUTE_TO_GALAXY[pathname] ?? 'home'
    if (newGalaxy !== galaxyId) {
      setTransitionProgress(0)
      setTransitioning(true)
      setTimeout(() => setGalaxy(newGalaxy as GalaxyId), 400)
    }
  }, [pathname]) // eslint-disable-line

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setMouse((e.clientX / window.innerWidth - 0.5) * 2, -(e.clientY / window.innerHeight - 0.5) * 2)
    }
    const onScroll = () => setScroll(window.scrollY)
    const onTouch  = (e: TouchEvent) => {
      const t = e.touches[0]
      setMouse((t.clientX / window.innerWidth - 0.5) * 2, -(t.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('mousemove', onMove,   { passive: true })
    window.addEventListener('scroll',    onScroll, { passive: true })
    window.addEventListener('touchmove', onTouch,  { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('scroll',    onScroll)
      window.removeEventListener('touchmove', onTouch)
    }
  }, [setMouse, setScroll])

  // ── Vanilla Three.js scene ──────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const tier = detectGPU()
    const COUNT = tier === 'low' ? 3000 : tier === 'medium' ? 6000 : 10000

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: tier !== 'low',
      alpha: false,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(tier === 'low' ? 1 : Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)

    // Scene / Camera
    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000)
    camera.position.set(0, 0, 80)

    // ── Star field ────────────────────────────────────────────────────────────
    const starGeo = new THREE.BufferGeometry()
    const starPos = new Float32Array(COUNT * 3)
    const starSizes = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)
      const r     = 80 + Math.random() * 800
      starPos[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      starPos[i * 3 + 2] = r * Math.cos(phi)
      starSizes[i] = 0.3 + Math.random() * 2.2
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    starGeo.setAttribute('size',     new THREE.BufferAttribute(starSizes, 1))

    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.2,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
    })
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    // ── Nebula cloud ──────────────────────────────────────────────────────────
    const nebulaCount = tier === 'low' ? 500 : 1500
    const nebGeo  = new THREE.BufferGeometry()
    const nebPos  = new Float32Array(nebulaCount * 3)
    const nebCol  = new Float32Array(nebulaCount * 3)
    const pColor  = cfg.primaryColor   // [r,g,b] 0..1
    for (let i = 0; i < nebulaCount; i++) {
      nebPos[i * 3]     = (Math.random() - 0.5) * 300
      nebPos[i * 3 + 1] = (Math.random() - 0.5) * 300
      nebPos[i * 3 + 2] = (Math.random() - 0.5) * 200 - 80
      // slight color variation around galaxy primary
      nebCol[i * 3]     = pColor[0] * (0.5 + Math.random() * 0.5)
      nebCol[i * 3 + 1] = pColor[1] * (0.5 + Math.random() * 0.5)
      nebCol[i * 3 + 2] = pColor[2] * (0.5 + Math.random() * 0.5)
    }
    nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3))
    nebGeo.setAttribute('color',    new THREE.BufferAttribute(nebCol, 3))
    const nebMat = new THREE.PointsMaterial({
      size: tier === 'low' ? 2 : 3.5,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const nebula = new THREE.Points(nebGeo, nebMat)
    scene.add(nebula)

    // ── Resize handler ────────────────────────────────────────────────────────
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    // ── Animation loop ────────────────────────────────────────────────────────
    let raf: number
    let t = 0
    const { mouse, scrollY } = (() => {
      // live refs via store snapshot (read each frame below)
      return { mouse: { x: 0, y: 0 }, scrollY: 0 }
    })()

    const animate = () => {
      raf = requestAnimationFrame(animate)
      t += 0.0003

      // Read latest store values each frame
      const state = useGalaxyStore.getState()
      const mx = state.mouse[0] ?? 0
      const my = state.mouse[1] ?? 0
      const sy = state.scrollY ?? 0

      // Galaxy transition — fade nebula color toward new config
      const liveGalaxy = state.currentGalaxy
      const liveCfg    = GALAXY_CONFIGS[liveGalaxy]
      const [tr, tg, tb] = liveCfg.primaryColor
      const arr = nebGeo.attributes.color.array as Float32Array
      for (let i = 0; i < nebulaCount; i++) {
        arr[i * 3]     += (tr * (0.5 + ((i % 7) * 0.07)) - arr[i * 3])     * 0.01
        arr[i * 3 + 1] += (tg * (0.5 + ((i % 5) * 0.10)) - arr[i * 3 + 1]) * 0.01
        arr[i * 3 + 2] += (tb * (0.5 + ((i % 3) * 0.13)) - arr[i * 3 + 2]) * 0.01
      }
      nebGeo.attributes.color.needsUpdate = true

      // Camera parallax + orbit
      camera.position.x += (mx * 8  - camera.position.x) * 0.02
      camera.position.y += (my * 6  - camera.position.y) * 0.02
      camera.position.z  = 80 - sy * 0.04
      camera.lookAt(0, 0, 0)

      // Slow star rotation
      stars.rotation.y = t * 0.4
      stars.rotation.x = t * 0.15
      nebula.rotation.y = t * 0.25

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      starGeo.dispose()
      starMat.dispose()
      nebGeo.dispose()
      nebMat.dispose()
    }
  // Re-init scene when GPU tier or galaxy changes significantly
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gpuTier])

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        background: cfg.bgColor,
        transition: 'background 1s ease',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  )
}
