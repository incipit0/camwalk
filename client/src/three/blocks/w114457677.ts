import type { Kit } from '../kit'
import { plate, tileSlope } from '../regional/bodleyMasonry'
import type { BuildingDetail } from './types'

// Chesterton's community hall opened in 2005, with the Annexe in 2015.
// https://www.standrews-chesterton.org/wp-content/uploads/2022/04/Parish-Profile.pdf#page=9
// https://5thgenerationarchitecture.co.uk/st-andrews-hall/
// East-facing entrance cut back beside the mapped w114457684 approach.
// The heights bracket the EA 2022 range. The roof divisions, colours,
// exact window modules and sign position are estimates.
const gault = 'stock:#eee0bc',
  render = 'plaster:#e7e3d7',
  roof = 'slate:#bc8067'
const glass = 'glass:#566871',
  wood = '#9c714f',
  trim = 'metal:#4a5257',
  metal = 'metal:#849196'

function windowWall(k: Kit, u: number, low: number, w: number, h: number, n: number, doors = false) {
  const mid = low + h / 2
  k.box(u, mid, 0.015, w, h, 0.064, glass)
  for (let i = 0; i <= n; i++) k.box(u + (i / n - 0.5) * (w - 0.067), mid, 0.076, 0.073, h, 0.137, trim)
  for (const y of [low + 0.045, low + h - 0.045, low + h - 0.546]) k.box(u, y, 0.074, w, 0.087, 0.145, trim)
  if (doors) {
    for (const s of [-1, 1]) {
      k.box(u + 0.148 * s, 1.099, 0.211, 0.041, 0.694, 0.075, metal)
      k.box(u + w * s * 0.246, 0.362, 0.087, w * 0.465, 0.489, 0.092, trim)
    }
  } else k.box(u, low - 0.059, 0.075, w + 0.144, 0.112, 0.239, 'stone:#d8cbb0')
}

function hallGable(k: Kit, w: number, y: number, top: number, main = false) {
  const h = w / 2
  plate(
    k,
    [
      [-h, -0.43],
      [h, -0.43],
      [h, y],
      [0, top],
      [-h, y],
    ],
    [],
    0,
    gault
  )
  const inset = main ? 1.03 : 0.97
  plate(
    k,
    [
      [-h + inset, y + 0.087],
      [h - inset, y + 0.087],
      [0, top - 0.58],
    ],
    [],
    0.017,
    main ? glass : render
  )
  for (const s of [-1, 1]) {
    k.box(
      (s * h) / 2,
      (y + top) / 2 + 0.025,
      0.053,
      Math.hypot(h, top - y) + 0.319,
      0.156,
      0.309,
      trim,
      0,
      0,
      -s * Math.atan2(top - y, h)
    )
    if (main) {
      windowWall(k, s * 2.867, 1.009, 1.824, 2.755, 2)
      k.box(s * 1.68, 2.463, 0.071, 0.178, 4.954, 0.25, wood)
    } else {
      windowWall(k, s * w * 0.246, 0.831, w * 0.271, 1.544, 2)
      if (y > 4.98) windowWall(k, s * w * 0.246, 3.522, w * 0.275, 1.575, 2)
    }
  }
  if (!main) return
  windowWall(k, 0, 0.059, 3.015, 3.712, 4, true)
  k.box(0, 4.313, 0.064, 3.106, 0.812, 0.119, wood)
  k.sign(0, 4.342, 0.135, 2.872, 0.381, 'St Andrew’s Hall', 'transparent', '#fff4dc', 0, {
    font: 'Arial',
    weight: 500,
  })
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.855,
      h = (top - y - 0.63) * (1 - Math.abs(x) / (w / 2 - inset))
    k.box(x, y + h / 2 + 0.062, 0.063, 0.071, h, 0.11, trim)
  }
  k.box(0, y + 0.061, 0.064, w - 0.349, 0.135, 0.204, wood)
}

function wing(k: Kit, l: number, r: number, n: number, s: number, y: number, top: number, main = false) {
  const w = s - n,
    c = (s + n) / 2
  k.at(r, 0, c, Math.PI / 2, () => hallGable(k, w, y, top, main))
  k.at(l, 0, c, -Math.PI / 2, () => hallGable(k, w, y, top))
  for (const d of [-1, 1]) {
    const z = d > 0 ? s : n,
      a = d > 0 ? l : r,
      b = d > 0 ? r : l
    tileSlope(k, [a, y, z], [b, y, z], [b, top, c], [a, top, c], roof)
    k.at((l + r) / 2, 0, z, d > 0 ? 0 : Math.PI, () => {
      const length = r - l
      const count = main ? 6 : Math.round(length / 3.53)
      const bay = length / count
      k.box(0, (y - 0.415) / 2, -0.119, length - 0.036, y + 0.415, 0.238, main ? gault : render)
      k.box(0, 0.097, 0.011, length - 0.062, 0.514, 0.052, 'stock:#c6b69d')
      for (let i = 0; i < count; i++) {
        const x = bay * (i + 0.5 - count / 2)
        if (main && d < 0 && i >= 2) continue
        if (!(l > 8 && d > 0 && i === 0))
          windowWall(k, x, 0.74, bay * 0.674, main ? 2.642 : 1.582, main ? 3 : 2)
        if (!main && y > 4.98) windowWall(k, x, 3.47, bay * 0.653, 1.543, 2)
        if (main) {
          k.box(x, 3.987, 0.03, bay * 0.71, 0.61, 0.092, wood)
          k.box(x, 3.991, 0.092, bay * 0.66, 0.34, 0.087, glass)
        }
      }
      k.box(0, y - 0.031, 0.049, length + 0.23, 0.172, 0.27, trim)
      for (const j of [-1, 1]) k.box(j * (length / 2 - 0.232), y / 2, 0.104, 0.097, y, 0.114, trim)
    })
  }
  k.box((l + r) / 2, top, c, r - l + 0.267, 0.136, 0.179, '#945b42')
}

function foyer(k: Kit) {
  // Covered walk. Keep the posts tight to the walls on both sides of the footway.
  k.at(11.26, 0, -9.31, Math.PI, () => {
    k.box(0, 1.586, 0.108, 3.434, 3.251, 0.231, wood)
    k.at(0, 0, 0.226, 0, () => windowWall(k, 0, 0.044, 2.218, 2.557, 2, true))
  })
  k.at(11.575, 0, -11.446, 0, () => windowWall(k, -0.63, 0.028, 1.962, 2.612, 2, true))
  k.box(8.88, 2.459, -14.342, 0.979, 5.54, 10.138, render)
  k.box(8.894, 5.311, -14.394, 1.045, 0.182, 10.344, metal)
  k.box(12.322, 3.264, -10.329, 6.083, 0.214, 2.644, metal, -0.065)
  k.box(12.32, 3.131, -11.549, 6.152, 0.217, 0.143, wood)
  for (const x of [9.59, 14.618]) k.box(x, 1.551, -11.168, 0.143, 3.278, 0.148, wood)
}

const model: BuildingDetail = {
  id: 'w114457677',
  name: 'St Andrew’s Hall',
  aliases: ['St Andrew’s Hall Chesterton'],
  view: [1580.18, -1228.27, 1563.14, -1228.86, 3.87],
  wall: gault,
  roof,
  eaves: 4.9,
  roofRise: 3.3,
  mass(k, { points }) {
    if (points.length !== 16) return false
    k.at(points[15][0], 0, points[15][1], -0.73, () => {
      wing(k, 0, 20.89, -9.32, 0, 4.9, 8.2, true)
      wing(k, -4.66, 8.48, -19.8, -9.31, 5.646, 8.185)
      wing(k, 8.452, 14.804, -18.61, -11.47, 5.497, 7.762)
      foyer(k)
    })
    return true
  },
}
export default model
