import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { threshold, walls } from '../regional/placeParts'
import { level, slopes } from '../regional/tennisCourtWall'
import { yawOf } from '../streetPlan'
import { masonry, opening, panel } from './botolphMasonry'
import { sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'

// Kellet Lodge, about 1825, grade II, gault brick and slate:
//   https://britishlistedbuildings.co.uk/101343654
// Front, light blue shutters, door and pipes: N Chadwick, 27 October 2013,
//   https://www.geograph.org.uk/photo/3860557
// Both sides of the corner with the stacks and the front wall: undated view on Wikimedia
// Commons. Heights: Environment Agency 1 m survey. The north side, the rear and the
// second stack's place are estimates.
const brick = 'stock:#b6b2a4',
  arch = 'stock:#c4beac',
  blue = 'matte:#7fa9cc',
  edge = 'matte:#6f9abf',
  white = '#ece8dc',
  slate = 'slate:#a0a2a6'
const sooty = 'stock:#857b69'
const eaves = 6.1,
  ground = -0.2 // Front path below the middle of the plot

type Window = { x: number; sill: number; w: number; h: number }

/** Wall with six over six sashes in shallow reveals. */
function wall(k: Kit, w: number, base: number, windows: Window[], holes: ReturnType<typeof opening>[] = []) {
  masonry(
    k,
    w,
    base,
    eaves,
    brick,
    [...windows.map((o) => opening(o.x, o.w, o.sill, o.sill + o.h, 0.11)), ...holes],
    '#c9c0ab'
  )
  for (const { x, sill, w, h } of windows) {
    sashWindow(k, x, sill + h / 2, -0.11, w, h, w > 0.9 ? 3 : 2, white)
    flatArch(k, x, sill + h, w)
    k.box(x, sill - 0.05, 0.045, w + 0.24, 0.1, 0.17, white)
  }
  // Oversailing courses under the gutter
  k.box(0, eaves - 0.13, 0.03, w + 0.08, 0.12, 0.09, arch)
  k.box(0, eaves - 0.02, 0.06, w + 0.14, 0.12, 0.15, arch)
}
function flatArch(k: Kit, x: number, y: number, w: number) {
  const [a, b] = [w / 2 + 0.02, w / 2 + 0.13]
  k.tri([x - a, y, 0.01], [x + a, y, 0.01], [x + b, y + 0.27, 0.01], arch)
  k.tri([x - a, y, 0.01], [x + b, y + 0.27, 0.01], [x - b, y + 0.27, 0.01], arch)
}

/** Tall shutters with two panels in each leaf. */
function shutters(k: Kit, x: number, y: number) {
  const [w, h] = [1.12, 1.9]
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.035), y + h / 2, 0.02, 0.07, h + 0.04, 0.06, white)
  k.box(x, y + h / 2, 0.03, w, h, 0.05, blue)
  for (const s of [-1, 1]) {
    for (const [v, tall] of [
      [0.52, 0.72],
      [1.38, 0.72],
    ])
      k.box(x + s * 0.27, y + v, 0.058, 0.34, tall, 0.012, edge)
    k.box(x + s * 0.5, y + 1.62, 0.066, 0.1, 0.06, 0.02, '#5c86aa')
  }
  k.box(x, y + h / 2, 0.06, 0.02, h, 0.016, '#5c86aa')
  flatArch(k, x, y + h + 0.02, w)
  k.box(x, y - 0.05, 0.06, w + 0.24, 0.1, 0.2, white)
}

/** Rainwater pipe with collars from the gutter to the ground. */
function pipe(k: Kit, x: number, top = eaves + 0.05) {
  k.rod(x, ground, 0.1, x, top, 0.1, 0.05, blue, 8)
  for (const y of [0.9, 2.7, 4.4]) k.cyl(x, y, 0.1, 0.07, 0.07, 0.12, edge, 8)
}

/** Round-headed door with an iron fan above it. */
function doorway(k: Kit, x: number, y: number) {
  const r = 0.47,
    head = y + 2.1,
    z = -0.09
  k.box(x, y + 1.02, z, 0.94, 2.04, 0.05, blue)
  for (const s of [-1, 1])
    for (const [v, h] of [
      [0.5, 0.62],
      [1.42, 0.86],
    ])
      k.box(x + s * 0.21, y + v, z + 0.03, 0.3, h, 0.012, edge)
  k.box(x, y + 0.98, z + 0.035, 0.24, 0.05, 0.016, 'metal:#c9b574')
  k.box(x, head - 0.03, z + 0.05, 0.98, 0.09, 0.09, white)
  const p = (a: number, R: number): [number, number, number] => [x + R * Math.cos(a), head + R * Math.sin(a), 0]
  const n = 10
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * Math.PI) / n, ((i + 1) * Math.PI) / n]
    // Glass, white rim and a ring of rubbed bricks, one in front of the other
    const at = (q: [number, number, number], z: number): [number, number, number] => [q[0], q[1], z]
    k.tri([x, head, 0.012], at(p(a, r), 0.012), at(p(b, r), 0.012), 'glass:#39434d')
    for (const [R, S, z, tint] of [
      [r - 0.06, r + 0.02, 0.03, white],
      [r + 0.02, r + 0.26, 0.016, arch],
    ] as const) {
      k.tri(at(p(a, R), z), at(p(a, S), z), at(p(b, S), z), tint)
      k.tri(at(p(a, R), z), at(p(b, S), z), at(p(b, R), z), tint)
    }
  }
  for (let i = 1; i < 6; i++) {
    const [u, v] = p((i * Math.PI) / 6, r - 0.05),
      [s, t] = p((i * Math.PI) / 6, 0.14)
    k.rod(s, t, 0.03, u, v, 0.03, 0.011, white, 4)
  }
  k.cyl(x, head + 0.05, 0.024, 0.13, 0.13, 0.02, white, 12, Math.PI / 2)
  k.box(x, y - 0.09, 0.2, 1.3, 0.18, 0.5, 'stone:#b9b09c')
}

/** Square stack with a corbelled head and four buff pots. */
function chimney(k: Kit, x: number, z: number, top: number) {
  k.box(x, (6 + top) / 2, z, 0.95, top - 6, 0.95, sooty)
  k.box(x, 7.05, z, 1.03, 0.1, 1.03, 'stock:#96897a')
  k.box(x, top - 0.33, z, 1.02, 0.12, 1.02, sooty)
  k.box(x, top - 0.07, z, 1.06, 0.16, 1.06, 'stock:#96897a')
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      k.cyl(x + s * 0.23, top + 0.22, z + t * 0.23, 0.11, 0.14, 0.5, '#cdb27c', 8)
      k.cyl(x + s * 0.23, top + 0.4, z + t * 0.23, 0.135, 0.135, 0.07, '#d8bf8c', 8)
    }
}

const model: BuildingDetail = {
  id: 'w134022601',
  name: 'Kellet Lodge',
  view: [381.6, 531.6, 373.9, 531.2, 3],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    walls(k, site, eaves, (face, base, i) => {
      const { w } = face
      if (i === 3) {
        // Front, by distance from its south end
        const u = (n: number) => n - w / 2,
          x = u(4.8),
          y = threshold(k, site, face, x) + 0.14
        wall(
          k,
          w,
          base,
          [1.6, 4.6, 7.4].map((n) => ({ x: u(n), sill: 3.7 + ground, w: 1.02, h: 1.72 })),
          [opening(x, 0.95, base, y + 2.1, 0.12)]
        )
        for (const n of [1.6, 7.4]) shutters(k, u(n), 0.7 + ground)
        doorway(k, x, y)
        pipe(k, u(3.4), eaves + 0.62)
        k.cyl(u(3.4), 5.75, 0.12, 0.13, 0.07, 0.24, edge, 8)
        k.rod(u(3.4), 5.72, 0.1, u(3.05), eaves, 0.16, 0.045, blue, 8)
        pipe(k, w / 2 - 0.16)
        // Waste pipe beside the door
        k.rod(u(5.75), 0.72, 0.09, u(5.75), 2.55, 0.09, 0.04, blue, 7)
        k.rod(u(5.75), 0.72, 0.09, u(6.5), 0.35 + ground, 0.09, 0.04, blue, 7)
        k.box(x - 0.15, 2.98, 0.09, 0.26, 0.12, 0.16, '#e9e8e2')
      } else if (i === 2) {
        // South side, with the lane at its right end
        wall(k, w, base, [
          { x: 3.6, sill: 3.55, w: 0.98, h: 1.65 },
          { x: -2, sill: 3.55, w: 0.98, h: 1.65 },
          { x: 3.6, sill: 0.95, w: 0.8, h: 1.35 },
          { x: -2, sill: 0.95, w: 0.8, h: 1.35 },
        ])
        k.box(1.2, 0.95, 0.13, 0.62, 1.05, 0.26, 'matte:#26292b')
        k.cyl(1.2, 1.47, 0.13, 0.31, 0.31, 0.26, 'matte:#26292b', 14, Math.PI / 2)
        k.box(2.1, 2.75, 0.08, 0.2, 0.12, 0.12, '#e9e8e2')
      } else if (i === 4) {
        // North side, over the ramp
        wall(k, w, base, [
          { x: -4.2, sill: 3.5, w: 0.98, h: 1.65 },
          { x: 1.4, sill: 3.5, w: 0.98, h: 1.65 },
          { x: -1.4, sill: 0.95, w: 0.8, h: 1.35 },
        ])
        pipe(k, 4.4)
      } else if (i === 5) {
        const x = -w / 2 + 1.3,
          y = threshold(k, site, face, x) + 0.05
        wall(k, w, base, [
          { x: 1.6, sill: 3.55, w: 0.98, h: 1.5 },
          { x: 1.6, sill: 1.05, w: 0.98, h: 1.3 },
        ])
        k.box(x, y + 1.05, 0.02, 1.06, 2.14, 0.06, white)
        k.box(x, y + 1.02, 0.05, 0.88, 2.02, 0.05, blue)
        panel(k, x, y + 1.5, 0.08, 0.56, 0.7, 'glass:#46525b')
        k.box(x, y - 0.1, 0.22, 1.3, 0.2, 0.5, 'stone:#b9b09c')
      } else wall(k, w, base, [])
      // Pale blue gutter in front of the low slates
      k.box(0, eaves + 0.09, 0.2, w + 0.44, 0.11, 0.15, blue)
      k.box(0, eaves + 0.035, 0.14, w + 0.3, 0.03, 0.2, edge)
    })
    const [a, b]: Vec2[] = [site.points[3], site.points[4]]
    // X follows the front from its south end. The house lies behind it.
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      slopes(k, [-0.4, 9.35, -11.35, 0.2], eaves + 0.12, [4.2, 4.6, -7, -4.4], 7.3, slate)
      slopes(k, [0.85, 9.5, -14.8, -8.5], eaves + 0.11, [4.6, 5.6, -11.4, -8.6], 7, slate)
      level(k, [0.9, 9.3, -14.6, -0.1], eaves + 0.02, slate)
      chimney(k, 1.2, -4, 9)
      chimney(k, 5, -6, 9)
    })
    return true
  },
}
export default model
