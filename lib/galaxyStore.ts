import { create } from 'zustand'

export type GalaxyId = 'home' | 'plc' | 'sensors' | 'vfd' | 'packaging' | 'troubleshooting' | 'quiz'

export interface GalaxyConfig {
  id: GalaxyId
  name: string
  sector: string
  bgColor: string
  primaryColor: [number, number, number]
  secondaryColor: [number, number, number]
  accentColor: [number, number, number]
  fogColor: string
  fogNear: number
  fogFar: number
  particleCount: number
  bloomIntensity: number
  type: 'home' | 'cyber' | 'nebula' | 'energy' | 'mechanical' | 'diagnostic' | 'knowledge'
}

export const GALAXY_CONFIGS: Record<GalaxyId, GalaxyConfig> = {
  home: {
    id: 'home', name: 'TECHEDGE REMAKET Command Center', sector: 'SECTOR 0',
    bgColor: '#020814',
    primaryColor:   [0.0, 0.78, 1.0],
    secondaryColor: [0.0, 0.27, 0.67],
    accentColor:    [1.0, 1.0,  1.0],
    fogColor: '#020e28', fogNear: 80, fogFar: 600,
    particleCount: 14000, bloomIntensity: 1.4,
    type: 'home',
  },
  plc: {
    id: 'plc', name: 'Digital Logic Universe', sector: 'SECTOR 1',
    bgColor: '#020a16',
    primaryColor:   [0.0, 0.53, 1.0],
    secondaryColor: [0.0, 1.0,  1.0],
    accentColor:    [0.27, 0.27, 1.0],
    fogColor: '#020a18', fogNear: 60, fogFar: 500,
    particleCount: 12000, bloomIntensity: 1.6,
    type: 'cyber',
  },
  sensors: {
    id: 'sensors', name: 'Signal Detection Galaxy', sector: 'SECTOR 2',
    bgColor: '#010f08',
    primaryColor:   [0.0, 1.0,  0.53],
    secondaryColor: [0.0, 0.67, 0.33],
    accentColor:    [0.53, 1.0, 0.8],
    fogColor: '#011208', fogNear: 70, fogFar: 500,
    particleCount: 13000, bloomIntensity: 1.5,
    type: 'nebula',
  },
  vfd: {
    id: 'vfd', name: 'Motion & Power Universe', sector: 'SECTOR 3',
    bgColor: '#100400',
    primaryColor:   [1.0, 0.4, 0.0],
    secondaryColor: [1.0, 0.13, 0.0],
    accentColor:    [1.0, 0.67, 0.0],
    fogColor: '#160500', fogNear: 60, fogFar: 450,
    particleCount: 12000, bloomIntensity: 1.8,
    type: 'energy',
  },
  packaging: {
    id: 'packaging', name: 'Industrial Factory Planet', sector: 'SECTOR 4',
    bgColor: '#080c12',
    primaryColor:   [0.53, 0.6, 0.73],
    secondaryColor: [0.27, 0.33, 0.4],
    accentColor:    [0.67, 0.73, 0.87],
    fogColor: '#080c14', fogNear: 80, fogFar: 500,
    particleCount: 10000, bloomIntensity: 1.2,
    type: 'mechanical',
  },
  troubleshooting: {
    id: 'troubleshooting', name: 'Fault Detection Space', sector: 'SECTOR 5',
    bgColor: '#0c0002',
    primaryColor:   [1.0, 0.0, 0.25],
    secondaryColor: [0.53, 0.0, 0.07],
    accentColor:    [1.0, 0.27, 0.4],
    fogColor: '#0e0003', fogNear: 50, fogFar: 400,
    particleCount: 9000, bloomIntensity: 1.7,
    type: 'diagnostic',
  },
  quiz: {
    id: 'quiz', name: 'Brain & Learning Cosmos', sector: 'SECTOR 6',
    bgColor: '#090318',
    primaryColor:   [0.8, 0.27, 1.0],
    secondaryColor: [0.4, 0.0,  0.8],
    accentColor:    [1.0, 0.53, 1.0],
    fogColor: '#0a0320', fogNear: 70, fogFar: 500,
    particleCount: 13000, bloomIntensity: 1.6,
    type: 'knowledge',
  },
}

export const ROUTE_TO_GALAXY: Record<string, GalaxyId> = {
  '/':                 'home',
  '/plc':              'plc',
  '/sensors':          'sensors',
  '/vfd':              'vfd',
  '/packaging':        'packaging',
  '/troubleshooting':  'troubleshooting',
  '/quiz':             'quiz',
}

interface GalaxyStore {
  currentGalaxy:  GalaxyId
  previousGalaxy: GalaxyId | null
  transitioning:  boolean
  transitionProgress: number
  mouse: [number, number]
  scrollY: number
  gpuTier: 'high' | 'medium' | 'low'
  setGalaxy: (id: GalaxyId) => void
  setMouse:  (x: number, y: number) => void
  setScroll: (y: number) => void
  setGpuTier: (tier: 'high' | 'medium' | 'low') => void
  setTransitioning: (v: boolean) => void
  setTransitionProgress: (p: number) => void
}

export const useGalaxyStore = create<GalaxyStore>((set) => ({
  currentGalaxy:  'home',
  previousGalaxy: null,
  transitioning:  false,
  transitionProgress: 0,
  mouse:   [0, 0],
  scrollY: 0,
  gpuTier: 'high',
  setGalaxy: (id) => set(s => ({ currentGalaxy: id, previousGalaxy: s.currentGalaxy })),
  setMouse:  (x, y) => set({ mouse: [x, y] }),
  setScroll: (y)    => set({ scrollY: y }),
  setGpuTier: (tier) => set({ gpuTier: tier }),
  setTransitioning:  (v) => set({ transitioning: v }),
  setTransitionProgress: (p) => set({ transitionProgress: p }),
}))
