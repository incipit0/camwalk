import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { lid, side } from '../regional/forumFrame'
import { sheet, walls } from '../regional/placeParts'
import { panel } from '../regional/westCambridgeLabs'
import type { BuildingDetail } from './types'

// Three Crowns House, 72 to 80 Hills Road: a 1970s block refaced in 2010 and 2011,
// with a new wing on Bateman Street. Outline: OpenStreetMap. Roofs, stair and
// plant room: Environment Agency 1 m lidar of 2022.
// South corner and front: the Cambridge 2000 gallery, after the work of 2011.
// North corner: Geograph 2450433, June 2011. Wing: 5209590, 3 June 2016, and
// 5467781, 29 April 2017. Norwich Street: 6654677, 14 April 2019.
// Floor levels, the rear and the west end are estimates.
const render = 'matte:#efeeea',
  dark = 'metal:#2d3335',
  teal = 'glass:#4f7f7c',
  shade = 'glass:#35484a',
  curtain = 'glass:#8fb3ae',
  brick = 'stock:#cdc2b0',
  bronze = ['metal:#2b2725', 'metal:#474039'],
  felt = 'matte:#8a8c8a'
const top = 14.4,
  parapet = 14.75
// Sill and height of the ribbon window on each floor
const ribbons: Vec2[] = [
  [0.9, 1.9],
  [4.65, 1.65],
  [8.2, 1.65],
  [11.7, 1.65],
]

/** One ribbon between two distances along a wall, set back behind the render. */
function ribbon(k: Kit, from: number, to: number, y: number, h: number, ends: [boolean, boolean]) {
  const mid = (from + to) / 2,
    w = to - from,
    z = -0.14
  panel(k, mid, y + h / 2, z, w, h, teal)
  sheet(
    k,
    [
      [from, y, z],
      [from, y, 0],
      [to, y, 0],
      [to, y, z],
    ],
    render
  )
  sheet(
    k,
    [
      [to, y + h, z],
      [to, y + h, 0],
      [from, y + h, 0],
      [from, y + h, z],
    ],
    render
  )
  for (const v of [0.04, h - 0.04]) k.box(mid, y + v, z + 0.05, w, 0.08, 0.1, dark)
  const n = Math.max(1, Math.round(w / 1.35))
  for (let i = 0; i <= n; i++) {
    const x = Math.max(from + 0.03, Math.min(to - 0.03, from + (i / n) * w))
    k.box(x, y + h / 2, z + 0.05, 0.06, h, 0.1, dark)
    // Vertical blinds are drawn behind some of the panes.
    if (i < n && (i * 7 + Math.round(y)) % 5 < 2)
      panel(k, x + w / n / 2, y + h / 2, z + 0.008, w / n - 0.14, h - 0.16, curtain)
  }
  for (const [open, x, X] of [
    [ends[0], from, from],
    [ends[1], to, to],
  ] as const)
    if (open) k.box(x + (X === to ? 0.01 : -0.01), y + h / 2, z / 2, 0.02, h, -z, render)
}

/** Smooth render with a ribbon to each floor over part of its length. */
function rendered(
  k: Kit,
  w: number,
  base: number,
  [from, to]: Vec2,
  ends: [boolean, boolean] = [false, false],
  gap?: Vec2
) {
  const l = -w / 2,
    a = l + from,
    b = l + to
  const face = (x: number, X: number, y: number, Y: number) =>
    X - x > 0.01 && panel(k, (x + X) / 2, (y + Y) / 2, 0, X - x, Y - y, render)
  face(l, a, base, parapet)
  face(b, w / 2, base, parapet)
  let y = base
  for (const [sill, h] of ribbons) {
    face(a, b, y, sill)
    y = sill + h
  }
  face(a, b, y, parapet)
  ribbons.forEach(([sill, h], i) => {
    if (i || !gap) return ribbon(k, a, b, sill, h, ends)
    face(l + gap[0], l + gap[1], sill, sill + h)
    ribbon(k, a, l + gap[0], sill, h, [ends[0], true])
    ribbon(k, l + gap[1], b, sill, h, [true, ends[1]])
  })
  k.box(0, parapet, -0.12, w, 0.06, 0.34, 'metal:#d9d9d5')
}

/** Brick wall with pairs of windows on each floor. */
function plain(k: Kit, w: number, base: number, high: number) {
  k.box(0, (high + base) / 2, -0.12, w, high - base, 0.24, brick)
  const n = Math.max(1, Math.round(w / 3.4))
  for (let i = 0; i < n; i++)
    for (let y = 1.1; y + 2 < high; y += 3.55) {
      const x = ((i + 0.5) / n - 0.5) * w
      k.box(x, y + 0.8, 0.01, 1.9, 1.7, 0.05, dark)
      panel(k, x, y + 0.8, 0.046, 1.76, 1.56, shade)
    }
}

/** Bateman Street front: brick below, then two rows of bronze blades. */
function blades(k: Kit, w: number, base: number) {
  const l = -w / 2,
    drive = 8.5,
    low = 3.45,
    high = 10.5
  for (const [a, b] of [
    [0, drive - 2.1],
    [drive + 2.1, w],
  ])
    k.box(l + (a + b) / 2, (low + base) / 2, -0.12, b - a, low - base, 0.24, brick)
  k.box(l + drive, 3.1, -0.12, 4.2, 0.72, 0.24, brick)
  // Drive under the wing, with its barrier
  k.box(l + drive, (2.75 + base) / 2, -1.5, 4.2, 2.75 - base, 0.05, '#1f2324')
  for (const s of [-1, 1])
    k.box(l + drive + s * 2.1, (2.75 + base) / 2, -0.8, 0.05, 2.75 - base, 1.4, '#3b3f40')
  sheet(
    k,
    [
      [l + drive - 2.1, 2.74, 0],
      [l + drive - 2.1, 2.74, -1.5],
      [l + drive + 2.1, 2.74, -1.5],
      [l + drive + 2.1, 2.74, 0],
    ],
    '#4a4e4e'
  )
  sheet(
    k,
    [
      [l + drive - 2.1, -0.17, -1.5],
      [l + drive - 2.1, -0.17, 0.1],
      [l + drive + 2.1, -0.17, 0.1],
      [l + drive + 2.1, -0.17, -1.5],
    ],
    'asphalt:#8a8783'
  )
  k.box(l + drive + 1.8, 0.35, -0.5, 0.3, 1.1, 0.3, 'enamel:#d8b03a')
  k.box(l + drive, 0.8, -0.5, 3.4, 0.09, 0.05, '#ecebe4')
  for (const u of [2.2, 4.8, 13.4, 16.4, 19.4, 22.4, 25.4]) {
    k.box(l + u, 1.75, 0.004, 1.5, 1.5, 0.03, dark)
    panel(k, l + u, 1.75, 0.022, 1.36, 1.36, shade)
  }
  // Glass behind the blades, clear where the two rows meet
  panel(k, 0, (low + high) / 2, -0.1, w, high - low, shade)
  k.box(0, 7, -0.05, w, 0.62, 0.1, 'glass:#a9c2c4')
  k.box(0, 11, -0.12, w, 1, 0.24, brick)
  const n = Math.round(w / 0.64)
  for (let i = 0; i < n; i++) {
    const x = l + ((i + 0.5) / n) * w
    k.box(x, 5.05, 0.24, 0.5, 3.3, 0.05, bronze[i % 2], 0, 0.75)
    k.box(x - 0.12, 8.9, 0.16, 0.5, 3.2, 0.05, bronze[i % 2], 0, 0.75)
  }
  // Glass screen on the parapet
  k.box(0, 12.1, -0.2, w - 0.3, 1.15, 0.02, 'plateGlass:#a9c2c4')
  for (let x = l + 0.2; x < w / 2; x += 1.6) k.box(x, 12.05, -0.2, 0.04, 1.25, 0.06, 'metal:#9aa1a2')
}

/** Black granite portal round the doors on Hills Road. */
function portal(k: Kit, x: number, base: number) {
  const granite = 'stone:#2b2d2f'
  for (const s of [-1, 1]) k.box(x + s * 1.65, (3.7 + base) / 2, 0.05, 0.7, 3.7 - base, 0.5, granite)
  k.box(x, 3.25, 0.05, 2.6, 0.9, 0.5, granite)
  k.box(x, 3.76, 0.45, 4.3, 0.1, 1.5, dark)
  k.box(x, (2.8 + base) / 2, 0.02, 2.6, 2.8 - base, 0.05, shade)
  for (const u of [-1.27, -0.64, 0, 0.64, 1.27]) k.box(x + u, 1.35, 0.06, 0.06, 2.9, 0.06, 'metal:#8d9292')
  k.box(x, 2.15, 0.06, 2.6, 0.06, 0.06, 'metal:#8d9292')
}

const model: BuildingDetail = {
  id: 'w45829745',
  name: 'Three Crowns House',
  view: [896.4, 928.6, 879, 919.5, 7],
  wall: render,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 13) return false
    walls(k, site, top, ({ w }, base, i) => {
      const l = -w / 2
      if (i === 0) blades(k, w, base)
      else if (i === 1) {
        panel(k, 0, (parapet + base) / 2, 0, w, parapet - base, shade)
        for (const y of [0.25, 3.55, 7.1, 10.65, 14.5]) k.box(0, y, 0.05, w, 0.4, 0.1, render)
        for (let x = 0; x <= 6; x++) k.box(l + (x / 6) * w, 7.2, 0.04, 0.06, 14.6, 0.08, dark)
      } else if (i === 3) {
        rendered(k, w, base, [6.35, w], [true, false])
        // Stair tower, and a thin fin beside it
        k.box(l + 2.3, (17.2 + base) / 2, -2.9, 3.6, 17.2 - base, 6.6, render)
        k.box(l + 2.3, 17.23, -2.9, 3.7, 0.06, 6.7, 'metal:#d9d9d5')
        k.box(l + 1.1, (16.2 + base) / 2, 0.6, 1.4, 16.2 - base, 0.5, render)
        k.box(l + 4.75, (15.4 + base) / 2, 0.14, 0.36, 15.4 - base, 0.4, render)
      } else if (i === 4) {
        const door = 13.5
        rendered(k, w, base, [0, w], [false, false], [door - 2, door + 2])
        portal(k, l + door, base)
      } else if (i === 5) {
        rendered(k, w, base, [0, 2.3], [false, true])
        k.box(l + 2.75, (15.4 + base) / 2, 0.16, 0.34, 15.4 - base, 0.4, render)
        // Tall slot above the side door, against the north block
        k.box(l + 6.2, 8.9, 0.01, 0.95, 10.8, 0.03, dark)
        panel(k, l + 6.2, 8.9, 0.03, 0.8, 10.6, shade)
        for (const y of [6.9, 10.4]) k.box(l + 6.2, y, 0.04, 0.8, 0.5, 0.03, 'metal:#70787a')
        k.box(l + 4.1, 1.1, 0.01, 1.1, 2.3, 0.04, '#d9d9d4')
        k.box(l + 4.1, 1.08, 0.03, 0.96, 2.1, 0.02, '#c5c6c1')
      } else if (i === 8) rendered(k, w, base, [1.2, w - 1.2], [true, true])
      else if (i === 2 || i === 6 || i === 7) {
        panel(k, 0, (parapet + base) / 2, 0, w, parapet - base, render)
        k.box(0, parapet, -0.12, w, 0.06, 0.34, 'metal:#d9d9d5')
        k.box(0, 0.3, 0.012, w, 1.1, 0.03, 'matte:#c9c7c0')
      } else if (w > 2) plain(k, w, base, i === 9 ? top + 0.2 : 11.4)
      else k.box(0, (11.4 + base) / 2, -0.12, w, 11.4 - base, 0.24, brick)
    })

    // The top floor of the wing stands back from the street.
    const west: Vec2 = [847.5, 924.2],
      east: Vec2 = [862.5, 922.4],
      p = site.points
    lid(k, [west, east, p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10]], top, felt)
    lid(k, [p[0], p[1], east, west, p[10], p[11], p[12]], 11.3, felt)
    side(k, west, east, (w) => {
      panel(k, 0, 12.85, 0, w, 3.1, teal)
      for (let i = 0; i <= 9; i++) k.box((i / 9 - 0.5) * w, 12.85, 0.03, 0.07, 3.1, 0.08, dark)
      k.box(0, 14.45, 0.15, w + 0.3, 0.18, 0.5, 'metal:#5b6062')
    })
    side(k, p[10], west, (w) => k.box(0, 12.95, -0.12, w, 3.3, 0.24, brick))
    side(k, east, p[1], (w) => panel(k, 0, 12.85, 0, w, 3.1, render))

    // Glazed plant floor, 5.6 m behind the front
    const [a, b] = [p[4], p[5]]
    side(k, a, b, () => {
      k.box(1.2, 15.9, -8.9, 29, 2.9, 6.6, 'glass:#6f8a8b')
      k.box(1.2, 17.38, -8.9, 29.3, 0.12, 6.9, 'metal:#d3d5d2')
      for (let x = 0; x <= 12; x++)
        k.box(1.2 + (x / 12 - 0.5) * 29, 15.9, -5.57, 0.08, 2.9, 0.08, 'metal:#d3d5d2')
    })
    return true
  },
}
export default model
