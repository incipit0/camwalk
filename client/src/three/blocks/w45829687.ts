import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { lid, side } from '../regional/forumFrame'
import { sheet, walls } from '../regional/placeParts'
import { panel } from '../regional/westCambridgeLabs'
import type { BuildingDetail } from './types'

// Bateman House, 82 to 88 Hills Road, offices of the 1970s or 1980s that the
// council's plan would let go. Outline: OpenStreetMap. Roof and plant room:
// Environment Agency 1 m lidar of 2022. Bateman Street: Geograph 1787039 and
// 1787052, 11 April 2009. Corner and Hills Road: 4397280, 17 February 2015,
// and 8416112, 21 August 2026. The south front and the rear are estimates.
const brick = 'stock:#a5978e',
  string = 'stone:#d4c8b4',
  mauve = 'matte:#b5a4a8',
  cream = '#e6e2d3',
  glass = 'glass:#5d7485',
  louvre = '#2c2928'
const roof = 12.5,
  /** Glass and panels stand clear of the string courses, which run on behind them. */
  face = 0.022
// Foot and head of the windows on each upper floor. Mauve panels fill the rest.
const floors: [low: number, high: number, rows: number][] = [
  [3.75, 6.2, 4],
  [6.83, 9.28, 4],
  [9.9, 11.45, 3],
]
type Ground = 'glazed' | 'louvre' | 'open' | 'brick'

/** One vertical stripe of windows and panels, centred at x. */
function stripe(k: Kit, x: number, w: number, columns: number, ground: Ground) {
  let y = 3
  for (const [low, high, rows] of floors) {
    panel(k, x, (y + low) / 2, face, w, low - y, mauve)
    y = high
    const h = high - low,
      mid = (low + high) / 2
    panel(k, x, mid, face, w, h, glass)
    for (let i = 0; i <= columns; i++) {
      const edge = i % columns === 0,
        t = edge || i * 2 === columns ? 0.09 : 0.05
      k.box(x + (i / columns - 0.5) * (w - 0.09), mid, 0.03, t, h, 0.05, cream)
    }
    for (let i = 0; i <= rows; i++)
      k.box(x, low + 0.035 + (i / rows) * (h - 0.07), 0.034, w, i % rows ? 0.05 : 0.07, 0.05, cream)
  }
  if (ground === 'louvre') {
    k.box(x, 1.45, 0.01, w, 3.1, 0.03, louvre)
    for (let v = 0.15; v < 2.95; v += 0.2) k.box(x, v, 0.035, w - 0.1, 0.05, 0.05, '#3d3937')
  }
  if (ground === 'glazed') {
    panel(k, x, 1.85, face, w, 2.3, 'glass:#3d4a52')
    for (const s of [-1, 0, 1]) k.box(x + (s * (w - 0.09)) / 2, 1.85, 0.03, 0.09, 2.3, 0.05, cream)
    for (const v of [0.72, 1.9, 2.97]) k.box(x, v, 0.034, w, 0.07, 0.05, cream)
  }
}

/** Brickwork with pale string courses, cut away below for an opening. */
function wall(k: Kit, w: number, base: number, opening?: Vec2) {
  const l = -w / 2
  if (!opening) k.box(0, (roof + base) / 2, -0.12, w, roof - base, 0.24, brick)
  else {
    const [a, b] = opening
    k.box(0, (roof + 3) / 2, -0.12, w, roof - 3, 0.24, brick)
    k.box(l + a / 2, (3 + base) / 2, -0.12, a, 3 - base, 0.24, brick)
    k.box((b + w) / 2 + l, (3 + base) / 2, -0.12, w - b, 3 - base, 0.24, brick)
  }
  for (const y of [3.02, 5.6, 6.2, 8.7, 9.28, 11.5, 12.1]) k.box(0, y, 0.004, w, 0.07, 0.012, string)
  if (!opening) k.box(0, 2.3, 0.004, w, 0.07, 0.012, string)
  k.box(0, roof + 0.05, -0.08, w + 0.1, 0.12, 0.4, 'metal:#3a3735')
}

/** Car entrance under the first floor of the Bateman Street front. */
function undercroft(k: Kit, a: number, b: number, base: number) {
  const mid = (a + b) / 2,
    w = b - a,
    deep = 1.6,
    y = -0.05
  k.box(mid, (3 + base) / 2, -deep, w, 3 - base, 0.05, '#191a1a')
  // Daylight at the far side of the car park
  k.box(mid, 1.35, -deep + 0.03, w * 0.6, 1.5, 0.01, 'foliage:#5c7a42')
  for (const u of [-0.24, 0.08, 0.27]) k.box(mid + u * w, 1.4, -deep + 0.1, 0.35, 3.2, 0.2, '#2b2a29')
  sheet(
    k,
    [
      [a, 2.99, 0],
      [a, 2.99, -deep],
      [b, 2.99, -deep],
      [b, 2.99, 0],
    ],
    '#8b8782'
  )
  sheet(
    k,
    [
      [a, y, -deep],
      [a, y, 0],
      [b, y, 0],
      [b, y, -deep],
    ],
    'asphalt:#8a7c78'
  )
  k.box(mid, 3.35, 0.014, w, 0.72, 0.03, mauve)
  k.box(mid, 3.12, 0.04, 1.3, 0.14, 0.02, 'enamel:#d9b32c')
  for (const [x, s] of [
    [a, 1],
    [b, -1],
  ]) {
    k.box(x, (3 + base) / 2, -deep / 2, 0.06, 3 - base, deep, brick)
    for (let i = 0; i < 7; i++)
      k.box(x - s * 0.1, 0.2 + i * 0.24, 0.02, 0.22, 0.24, 0.05, i % 2 ? '#1d1d1c' : 'enamel:#d9b32c')
  }
  // Barrier at the back of the footway
  k.box(b - 0.2, 0.5, 1.4, 0.45, 1.1, 0.4, 'enamel:#e0642a')
  k.box(mid - 0.2, 0.92, 1.4, w - 0.5, 0.1, 0.05, '#efeee8')
  k.box(a + 0.1, 0.45, 1.4, 0.1, 1, 0.1, 'enamel:#d9b32c')
}

const model: BuildingDetail = {
  id: 'w45829687',
  name: 'Bateman House',
  view: [903.4, 928.2, 893, 939, 6],
  wall: brick,
  eaves: roof,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 13) return false
    walls(k, site, roof, ({ w }, base, i) => {
      const l = -w / 2
      if (i === 7) {
        wall(k, w, base)
        for (const x of [2.1, 6.1, 10.1, 14.1]) stripe(k, l + x, 2.7, 2, 'glazed')
        // Dark brick and glass along the foot
        k.box(0, 0.15, 0.006, w, 1, 0.012, 'stock:#7b726d')
      } else if (i === 8) {
        wall(k, w, base)
        stripe(k, 0, 1.2, 2, 'glazed')
      } else if (i === 10) {
        wall(k, w, base)
        for (const x of [2.2, 6, 9.8]) stripe(k, l + x, 2.5, 4, 'glazed')
        // Ivy between the windows
        for (const x of [4.1, 7.9]) k.box(l + x, 1.6, 0.05, 1.05, 3.4, 0.1, 'foliage:#5f7d44')
      } else if (i === 11) {
        const door: Vec2 = [8.7, 15.4]
        wall(k, w, base, door)
        for (const x of [2, 6]) stripe(k, l + x, 2.5, 4, 'louvre')
        for (const x of [10, 14.1]) stripe(k, l + x, 2.5, 4, 'open')
        stripe(k, l + 17.9, 1.15, 2, 'louvre')
        undercroft(k, l + door[0], l + door[1], base)
        k.box(l + 16.6, 0.6, 1.5, 0.9, 1.3, 0.55, 'enamel:#2d5140')
      } else if (i === 5) {
        wall(k, w, base)
        for (const x of [2.4, 6.9]) stripe(k, l + x, 2.7, 2, 'brick')
        // Glazed entrance under a deep canopy
        k.box(0, 1.5, 0.01, w - 0.6, 3, 0.04, 'glass:#35424a')
        for (let x = 0; x <= 6; x++) k.box((x / 6 - 0.5) * (w - 0.7), 1.5, 0.05, 0.08, 3, 0.06, '#3a3f42')
        k.box(0.2, 3.3, 0.9, w - 0.6, 0.6, 1.8, 'matte:#3d454c')
        for (const x of [-3.6, 0.3, 4.2]) k.box(x, 1.4, 1.6, 0.16, 3.2, 0.16, '#d8d6cd')
        for (const y of [4.1, 4.6]) k.box(0.2, y, 1.7, w - 0.8, 0.05, 0.05, '#3a3f42')
      } else if (i === 12) {
        wall(k, w, base)
        // Fire stair between this end and the next house
        for (let f = 0; f < 3; f++) {
          const y = 3 + f * 3.05
          k.box(1, y, 0.5, 4.6, 0.08, 0.95, 'metal:#3c3b39')
          k.box(1, y + 1, 0.95, 4.6, 0.05, 0.05, 'metal:#2f2e2d')
          for (let u = -1.2; u < 3.3; u += 0.44) k.box(u, y + 0.5, 0.95, 0.025, 1, 0.025, 'metal:#2f2e2d')
          k.box(1, y - 1.5, 0.5, 4.4, 0.1, 0.8, 'metal:#3c3b39', 0, 0, f % 2 ? 0.58 : -0.58)
          k.box(2.6, y + 1.05, 0.01, 0.95, 2.05, 0.05, '#c9c4b8')
        }
        for (const x of [-1.3, 3.3]) k.box(x, 5.1, 0.95, 0.09, 10.2, 0.09, 'metal:#2f2e2d')
      } else {
        wall(k, w, base)
        const n = w > 9 ? Math.round(w / 4.3) : 0
        for (let j = 0; j < n; j++)
          stripe(k, l + ((j + 0.5) / n) * w, i === 4 ? 1.1 : 2.4, 2, i === 4 ? 'brick' : 'glazed')
      }
    })
    lid(k, site.points, roof, 'matte:#77756f')
    const p = site.points
    side(k, p[7], p[8], () => {
      k.box(-2.4, 14, -10.6, 8.2, 3, 6.2, 'matte:#6e6863')
      k.box(-2.4, 15.52, -10.6, 8.4, 0.1, 6.4, 'metal:#b9bcb8')
      for (const [x, z] of [
        [0.6, -8.4],
        [2.4, -9.2],
      ])
        for (const u of [-0.25, 0.25]) k.box(x + u, 15, z, 0.09, 4.4, 0.09, 'metal:#c9ccca')
    })
    return true
  },
}
export default model
