'use client'
import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { portalVert, portalFrag } from '@/lib/shaders'
import { useGalaxyStore } from '@/lib/galaxyStore'

export function PortalTransition() {
  const { transitioning, transitionProgress, currentGalaxy, setTransitionProgress, setTransitioning } = useGalaxyStore()
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef  = useRef<THREE.ShaderMaterial>(null)
  const { viewport } = useThree()

  const cfg = useGalaxyStore(s => {
    const { GALAXY_CONFIGS } = require('@/lib/galaxyStore')
    return GALAXY_CONFIGS[s.currentGalaxy]
  })

  const mat = useRef(new THREE.ShaderMaterial({
    vertexShader:   portalVert,
    fragmentShader: portalFrag,
    uniforms: {
      uTime:     { value: 0 },
      uProgress: { value: 0 },
      uColor:    { value: new THREE.Color(0, 0.78, 1) },
    },
    transparent: true,
    depthWrite:  false,
    depthTest:   false,
    blending:    THREE.AdditiveBlending,
    side:        THREE.FrontSide,
  })).current

  useEffect(() => {
    if (cfg) {
      mat.uniforms.uColor.value = new THREE.Color(...cfg.primaryColor)
    }
  }, [cfg, mat])

  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.getElapsedTime()
    if (transitioning) {
      const p = transitionProgress + 0.022
      mat.uniforms.uProgress.value = p
      setTransitionProgress(p)
      if (p >= 1) {
        setTransitioning(false)
        setTransitionProgress(0)
      }
    } else {
      mat.uniforms.uProgress.value = 0
    }
  })

  if (!transitioning) return null

  return (
    <mesh ref={meshRef} renderOrder={999} position={[0, 0, -2]}>
      <planeGeometry args={[viewport.width * 2, viewport.height * 2]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}
