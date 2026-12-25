import { railwayCottages } from './railwayCottages'
import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  acrossStack,
  arc,
  archRing,
  archedDoor,
  black,
  buff,
  edge,
  felt,
  flank,
  fronted,
  mass,
  paint,
  pitch,
  prism,
  sash,
} from './devonshireParts'
import { glazed, sheet, type P3 } from './placeParts'
import { cantedBay } from './terraceDetails'

// Buildings beside the western foot of Mill Road bridge. ./places/devonshireCorner.ts
// holds the sources and what is estimated.
const dark = 'stock:#cac5b4',
  brown = 'stock:#dfd9b4',
  bare = 'stock:#fff3c4',
  navy = '#1c2438',
  white = 'paintedStock:#e8e6df',
  slate = 'slate:#ced4e4',
  mossy = 'slate:#dcdfd8'
// The five fronts on Mill Road share one floor, 1 to 3 cm above the footway.
const row = 10.62

/** Bottom of the walls, below the lowest ground at a corner. */
const footing = (site: Feature, floor: number) =>
  Math.min(...site.points.map(([x, z]) => terrainHeight(x, z))) - floor - 0.2

/** Glazed front with a tiled counter behind it, 0.4 m deep. */
function shopWindow(k: Kit, from: number, to: number) {
  const x = (from + to) / 2,
    w = to - from
  k.box(x, 1.7, -0.39, w, 1.9, 0.02, '#8f8b84')
  k.box(x, 0.4, -0.2, w, 0.86, 0.4, navy)
  k.box(x, 0.42, 0.005, w - 0.2, 0.52, 0.02, '#b3924d')
  k.box(x, 0.42, 0.012, w - 0.25, 0.47, 0.02, '#e9e7e0')
  k.box(x, 1.02, -0.27, w - 0.1, 0.36, 0.2, '#e7e4dc')
  for (let i = 0; i < Math.round(w / 0.42); i++)
    k.box(
      from + 0.32 + i * 0.42,
      1.27,
      -0.26,
      0.3,
      0.14,
      0.16,
      ['#5d7f45', '#a8493c', '#c9b48a', '#8c3a34'][i % 4]
    )
  k.box(x, 0.86, 0.01, w, 0.07, 0.1, navy)
  k.box(x, 2.18, -0.02, w, 0.06, 0.06, navy)
  for (const u of [from + 0.03, x, to - 0.03])
    k.box(u, u === x ? 2.42 : 1.75, -0.02, 0.06, u === x ? 0.5 : 1.8, 0.06, navy)
  k.box(x, 1.78, -0.05, w, 1.8, 0.01, 'plateGlass:#a1b7be')
}

/** No. 114, whose navy front turns the corner below square brick walls. */
function cornerShop(k: Kit, site: Feature) {
  const base = footing(site, row),
    lettering = { font: 'Arial,sans-serif', weight: 800, height: 0.72, border: false }
  fronted(k, site, 2, row, (w) => {
    const cut = 0.85,
      wall = 0.22,
      deep = 7.5,
      side = w - wall
    mass(k, [-0.05, w - 0.42], [0.42, deep], [base, 3], white)
    mass(k, [0, side], [wall, deep - 0.05], [3, 6], dark)
    // Half-hipped towards Devonshire Road.
    const eaves = 6,
      ridge = 8.8,
      mid = (wall + deep) / 2,
      half = mid - wall,
      hip = 7.75
    const at = half * (1 - (hip - eaves) / (ridge - eaves)),
      end = side + 0.16,
      crown = end - 1.1,
      over = 0.2,
      drop = eaves - ((ridge - eaves) / half) * over
    for (const s of [1, -1]) {
      const z = -mid + s * (half + over)
      const face: P3[] = [
        [0, drop, z],
        [end, drop, z],
        [end, hip, -mid + s * at],
        [crown, ridge, -mid],
        [0, ridge, -mid],
      ]
      sheet(k, s > 0 ? face : [face[1], face[0], face[4], face[3], face[2]], slate)
      k.box(end / 2, drop - 0.03, z - s * 0.05, end, 0.12, 0.26, black)
      // Black barge board up the brick gable.
      k.rod(end - 0.03, drop, z, end - 0.03, hip - 0.04, -mid + s * at, 0.06, black, 4)
    }
    sheet(
      k,
      [
        [end, hip, -mid + at],
        [end, hip, -mid - at],
        [crown, ridge, -mid],
      ],
      slate
    )
    k.rod(end - 0.03, hip - 0.05, -mid + at, end - 0.03, hip - 0.05, -mid - at, 0.05, black, 4)
    k.rod(0, ridge + 0.01, -mid, crown, ridge + 0.01, -mid, 0.08, slate, 5)
    flank(k, side, 1, mid, () => {
      sheet(
        k,
        [
          [-half, eaves, 0],
          [half, eaves, 0],
          [at, hip, 0],
          [-at, hip, 0],
        ],
        dark
      )
      // The painted panel has scooped corners.
      const x = -0.75
      k.box(x, 5.3, 0.012, 2.75, 1.16, 0.02, '#e8e6df')
      k.box(x, 5.3, 0.014, 2.35, 1.62, 0.02, '#e8e6df')
      k.sign(x, 5.2, 0.028, 2.1, 0.3, 'MILL ROAD BUTCHERS', '#e8e6df', '#b4493c', 0, lettering)
      archRing(
        k,
        [...arc(x, 5.72, 0.42, 0.21, 8), ...arc(x, 5.72, 0.42, -0.21, 8).reverse().slice(1)],
        '#8d8f8e',
        0.05,
        0.026,
        0.006
      )
      sash(k, 2.1, 4, 0.95, 1.6)
    })
    for (const x of [1.35, 4.05]) k.at(0, 0, -wall, 0, () => sash(k, x, 3.95, 1, 1.65))

    // Shopfront: Mill Road, the splayed doorway, then Devonshire Road.
    const front: [Vec2, Vec2] = [
        [0, 0],
        [w - cut, 0],
      ],
      splay: [Vec2, Vec2] = [front[1], [w, cut]],
      street: [Vec2, Vec2] = [
        [w, cut],
        [w - 0.01, 7.5],
      ]
    for (const [a, b] of [front, splay, street])
      edge(k, a, b, (n) => {
        k.box(n / 2, 3.03, -0.14, n + 0.12, 0.64, 0.56, navy)
        k.box(n / 2, 3.4, -0.02, n + 0.22, 0.1, 0.62, navy)
        k.box(n / 2, 2.72, 0.02, n + 0.14, 0.07, 0.32, navy)
      })
    const pier = (x: number, size = 0.26) => k.box(x, (2.7 + base) / 2, -0.2, size, 2.7 - base, 0.44, navy)
    const brickwork = (from: number, to: number) => mass(k, [from, to], [0.01, 0.42], [base, 2.7], white)
    edge(k, ...front, (n) => {
      brickwork(0, 0.95)
      for (const x of [1.08, 3.0, n - 0.13]) pier(x)
      shopWindow(k, 1.21, 2.87)
      shopWindow(k, 3.13, n - 0.26)
      k.rod(0.4, 3.4, 0.07, 0.4, base, 0.07, 0.045, black, 6)
      k.sign(3, 3.03, 0.146, 2.9, 0.42, 'MILL ROAD BUTCHERS', navy, '#c23a2e', 0, lettering)
    })
    edge(k, ...splay, (n) => {
      k.box(n / 2, (2.7 + base) / 2, -0.09, n, 2.7 - base, 0.1, white)
      for (const x of [0.09, n - 0.09]) k.box(x, (2.7 + base) / 2, -0.04, 0.16, 2.7 - base, 0.12, white)
      k.box(n / 2, 1.3, -0.02, 0.86, 2.6, 0.06, navy)
      k.box(n / 2, 2.37, 0.015, 0.7, 0.36, 0.02, 'glass:#46505a')
      for (const s of [-1, 1]) {
        k.box(n / 2 + s * 0.18, 1.35, 0.015, 0.24, 1.35, 0.02, 'glass:#5b666c')
        k.box(n / 2 + s * 0.18, 0.4, 0.015, 0.26, 0.4, 0.02, '#26304a')
      }
      k.box(n / 2, -0.02, 0.1, 1, 0.12, 0.36, 'stone:#d9d2c4')
      k.cyl(n / 2, 3.05, 0.15, 0.17, 0.17, 0.03, '#6b5a3c', 12, Math.PI / 2)
    })
    edge(k, ...street, (n) => {
      for (const x of [0.13, 2.62]) pier(x)
      shopWindow(k, 0.26, 2.49)
      brickwork(2.75, 5.55)
      k.rod(3.15, 2.7, 0.08, 3.15, base, 0.08, 0.05, black, 6)
      brickwork(6.45, n)
      k.box(6, (2.7 + base) / 2, -0.3, 0.92, 2.7 - base, 0.2, '#141a2a')
      k.box(6, 1.02, -0.17, 0.82, 2.04, 0.06, navy)
      k.box(6, 2.3, -0.18, 0.82, 0.36, 0.04, 'glass:#46505a')
      k.sign(2.3, 3.03, 0.146, 2.9, 0.42, 'MILL ROAD BUTCHERS', navy, '#c23a2e', 0, lettering)
      k.sign(1.05, 3.56, 0.2, 1.4, 0.2, 'DEVONSHIRE ROAD', '#e9e7df', '#2b2b2b', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.62,
        border: true,
      })
    })

    // Flat-roofed yellow brick range behind.
    const ring: Vec2[] = [
      [w - 0.01, deep],
      [4.34, 15.6],
      [-1.38, 14.18],
      [-0.19, deep],
    ]
    prism(k, ring, [base, 5.2], bare)
    edge(k, ring[0], ring[1], (n) => {
      k.box(n / 2, 5.16, 0.05, n + 0.1, 0.2, 0.16, black)
      glazed(k, 1.2, 4, 0.5, 0.7, { lights: 1 })
      glazed(k, 3.2, 3.3, 0.8, 1.25, { lights: 1, transom: 0.5 })
      k.box(5.4, 1.05, 0.02, 1.36, 2.24, 0.05, '#4a3527')
      for (let i = -3; i < 4; i++) k.box(5.4 + i * 0.18, 1.02, 0.05, 0.165, 2.1, 0.02, '#6d4a35')
    })
    edge(k, ring[1], ring[2], (n) => {
      k.box(n / 2, 5.16, 0.05, n + 0.1, 0.2, 0.16, black)
      for (const x of [1.6, 4.2]) glazed(k, x, 3.2, 1.1, 1.2)
      glazed(k, 1.6, 0.9, 1.1, 1.2)
    })
  })
}

/** No. 116, under the same roof, with a glazed box in front of it. */
function boxShop(k: Kit, site: Feature) {
  const base = footing(site, row),
    blue = '#2c4a7c'
  fronted(k, site, 1, row, (w) => {
    const wall = 0.22,
      deep = 7.45
    mass(k, [0, w], [wall, deep], [base, 6], dark)
    pitch(k, { u: [0, w], d: [wall, deep + 0.05], eaves: 6, ridge: 8.8, finish: slate, over: 0.2 })
    acrossStack(k, w, 3.85, [7.6, 10.9], dark, 6, buff, [0.8, 1.45])
    k.at(0, 0, -wall, 0, () => {
      for (const x of [1.35, 3.95]) sash(k, x, 3.95, 0.95, 1.55)
      k.box(2.6, 3.35, 0.3, 0.9, 0.62, 0.34, '#c9c8c2')
      k.cyl(2.5, 3.35, 0.48, 0.24, 0.24, 0.02, '#55585a', 12, Math.PI / 2)
      k.rod(w - 0.25, 6, 0.06, w - 0.25, 2.9, 0.06, 0.04, black, 6)
    })
    const out = 0.6
    mass(k, [0.05, w - 0.05], [-out - 0.14, wall], [2.72, 2.86], '#d9d7cf')
    mass(k, [0.05, w - 0.05], [-out - 0.04, wall], [2.25, 2.72], '#e8e6df')
    k.box(w / 2, 2.68, out + 0.06, w - 0.1, 0.07, 0.04, blue)
    mass(k, [0.08, w - 0.08], [-out, wall], [base, 0.5], '#e4e2da')
    // Goods on two shelves behind clear glass.
    k.box(w / 2, 1.4, -wall + 0.02, w - 0.2, 1.75, 0.03, '#75706a')
    for (const y of [0.62, 1.32]) {
      k.box(w / 2 + 0.6, y, 0.12, w - 1.5, 0.05, 0.3, '#c9b48a')
      for (let i = 0; i < 8; i++)
        k.box(
          1.6 + i * 0.44,
          y + 0.16 + (i % 3) * 0.03,
          0.12,
          0.3,
          0.27 + (i % 3) * 0.06,
          0.2,
          ['#a98a5c', '#7f8a68', '#97695a', '#cfc8b2', '#56707f'][(i * 3 + Math.round(y)) % 5]
        )
    }
    for (const x of [0.12, 1.14, 2.45, 3.8, w - 0.12]) k.box(x, 1.36, out - 0.03, 0.09, 1.78, 0.09, blue)
    k.box(w / 2, 0.52, out - 0.03, w - 0.16, 0.06, 0.1, blue)
    k.box(w / 2 + 0.52, 1.4, out - 0.04, w - 1.3, 1.7, 0.01, 'plateGlass:#a1b7be')
    k.box(0.63, 1.12, out - 0.03, 0.88, 2.2, 0.05, blue)
    k.box(0.63, 1.35, out, 0.66, 1.4, 0.02, 'glass:#5b666c')
    for (const [u, s] of [
      [0.08, -1],
      [w - 0.08, 1],
    ])
      flank(k, u, s, -out / 2 + 0.1, () => k.box(0, 1.4, 0, 0.7, 1.7, 0.03, 'glass:#5b666c'))
    // Rear openings, seen from the yard.
    k.at(w, 0, -deep, Math.PI, () => {
      glazed(k, 1.4, 3.7, 1, 1.2)
      glazed(k, 3.8, 3.7, 1, 1.2)
      k.box(2.4, 1.02, 0.03, 0.9, 2.1, 0.05, '#5a4a3a')
    })
  })
}

/** House with a mansard floor between plain party walls. */
function mansard(k: Kit, site: Feature) {
  const base = footing(site, row)
  fronted(k, site, 1, row, (w) => {
    const deep = 8,
      eaves = 5.9
    mass(k, [0, w], [0.03, deep], [base, eaves], bare)
    mass(k, [0.01, w - 0.01], [-0.03, 0.05], [base, eaves], 'paintedStock:#e6e1d3')
    k.box(w / 2, eaves - 0.12, 0.05, w - 0.02, 0.12, 0.12, paint)
    k.box(w / 2, eaves - 0.01, 0.1, w - 0.02, 0.1, 0.2, black)
    const profile: Vec2[] = [
      [0.06, eaves],
      [0.8, 8.2],
      [4, 8.75],
      [7.2, 8.2],
      [7.94, eaves],
    ]
    profile.slice(1).forEach(([d, y], i) => {
      const [e, v] = profile[i],
        slope: P3[] =
          i < 2
            ? [
                [0.04, v, -e],
                [w - 0.04, v, -e],
                [w - 0.04, y, -d],
                [0.04, y, -d],
              ]
            : [
                [w - 0.04, y, -d],
                [0.04, y, -d],
                [0.04, v, -e],
                [w - 0.04, v, -e],
              ]
      sheet(k, slope, i % 3 ? 'metal:#74787a' : 'slate:#aca8ad')
    })
    for (const [u, s] of [
      [0, -1],
      [w, 1],
    ]) {
      flank(k, u, s, 0, () => {
        const side = profile.map(([d, y]): P3 => [s * d, y + 0.08, 0])
        sheet(k, s > 0 ? [side[0], ...side.slice(1).reverse()] : [side[4], ...side.slice(0, 4)], bare)
      })
      // Lead over the top of each party wall.
      profile.slice(1).forEach(([d, y], i) => {
        const [e, v] = profile[i]
        k.box(
          u - s * 0.07,
          (y + v) / 2 + 0.07,
          -(d + e) / 2,
          0.18,
          0.05,
          Math.hypot(d - e, y - v) + 0.04,
          'metal:#5c6063',
          Math.atan2(y - v, d - e)
        )
      })
    }
    acrossStack(k, w - 0.1, 4, [7.6, 10.6], bare, 4)
    // Two lights lie in the steep slope.
    const lean = -Math.atan2(0.74, 2.3)
    for (const x of [1.55, 3.95]) {
      k.box(x, 7.12, -0.42, 0.74, 1.3, 0.07, paint, lean)
      k.box(x, 7.13, -0.39, 0.6, 1.14, 0.06, 'glass:#7f8f98', lean)
    }
    for (const x of [1.3, 4]) sash(k, x, 3.85, 0.95, 1.5)
    archedDoor(k, 0.95, 0.04, '#2f3b46', { w: 0.86, h: 2, rise: 0.4, light: 'glass:#46505a' })
    cantedBay(k, 3.75, 0, 'paintedStock:#e6e1d3', 1)
    k.rod(0.1, 5.8, 0.07, 0.1, base, 0.07, 0.04, black, 6)
    const ring: Vec2[] = [
      [0.14, 13.6],
      [0.06, deep],
      [w - 0.05, deep],
      [4.61, 13.89],
    ]
    prism(k, ring, [base, 5.1], bare)
    edge(k, ring[3], ring[0], (n) => {
      k.box(n / 2, 5.06, 0.04, n + 0.06, 0.16, 0.12, black)
      glazed(k, 1.1, 3.4, 1, 1.15)
      glazed(k, 3.2, 3.4, 1, 1.15)
      glazed(k, 1.1, 0.95, 1.2, 1.15)
      k.box(3.3, 1.03, 0.03, 0.9, 2.1, 0.05, '#40566b')
    })
  })
}

/** One of the pair with bays. The doors stand together at the shared wall. */
function bayHouse(end: 'west' | 'east', leaf: string) {
  return (k: Kit, site: Feature) => {
    const east = end === 'east',
      base = footing(site, row),
      deep = 7.45
    fronted(k, site, east ? 1 : 2, row, (w) => {
      mass(k, [0, w], [0, deep], [base, 5.6], brown)
      pitch(k, {
        u: [0, w],
        d: [0, deep],
        eaves: 5.6,
        ridge: 8,
        finish: mossy,
        verge: [east ? 0.1 : 0, 0],
        gables: [east ? brown : '', ''],
      })
      const bay = east ? 2.3 : w - 1.75,
        door = east ? w - 0.85 : 0.85
      for (const s of [-1, 1]) sash(k, w / 2 + s * w * 0.245, 3.75, 0.85, 1.45)
      cantedBay(k, bay, 0, 'paintedStock:#e6e3da', 1)
      archedDoor(k, door, 0.04, leaf, { w: 0.86, h: 2, rise: 0.4, light: 'glass:#46505a' })
      if (!east) {
        k.rod(0.02, 5.5, 0.06, 0.02, base, 0.06, 0.04, black, 6)
        acrossStack(k, 0, deep / 2, [7.2, 9.55], brown, 6, buff, [0.75, 1.3])
        const ring: Vec2[] = [
          [-0.45, 14.5],
          [-0.07, deep],
          [4.35, deep],
          [4.11, 14.4],
        ]
        prism(k, ring, [base, 3.9], brown)
        edge(k, ring[3], ring[0], (n) => {
          k.box(n / 2, 3.88, 0.04, n + 0.06, 0.14, 0.12, black)
          glazed(k, 1.2, 0.95, 1.2, 1.15)
          k.box(3.2, 1.03, 0.03, 0.9, 2.1, 0.05, '#4d5b4a')
        })
      } else {
        acrossStack(k, 0.36, deep / 2, [7, 9.55], brown, 4, buff, [0.7, 1.05])
        k.at(w, 0, -deep, Math.PI, () => {
          glazed(k, 1.3, 0.95, 1.2, 1.15)
          k.box(3.6, 1.03, 0.03, 0.9, 2.1, 0.05, '#4d5b4a')
        })
      }
      k.at(w, 0, -deep, Math.PI, () => {
        for (const x of [1.3, 3.7]) glazed(k, x, 3.6, 0.9, 1.2, { transom: 0.5, lights: 1 })
      })
    })
  }
}

/** No. 124, eight flats with outside flights to the upper doors. */
function flats(k: Kit, site: Feature) {
  const floor = 10.62,
    base = footing(site, floor),
    brick = 'stock:#e0d7cd',
    deck = 2.6
  fronted(k, site, 1, floor, (w) => {
    const deep = 12.66,
      eaves = 5.5
    mass(k, [0, w], [0, deep], [base, eaves], brick)
    pitch(k, {
      u: [0, w],
      d: [0, deep],
      eaves,
      ridge: 8.3,
      finish: 'slate:#f2d4c8',
      over: 0.35,
      verge: [0.12, 0.12],
      gables: [brick, brick],
    })
    for (const [u, s] of [
      [-0.11, -1],
      [w + 0.11, 1],
    ])
      flank(k, u, s, deep / 2, () => {
        const run = Math.hypot(deep / 2 + 0.35, 2.95)
        for (const t of [-1, 1])
          k.box(
            (t * (deep / 2 + 0.3)) / 2,
            6.83,
            0.02,
            run,
            0.2,
            0.04,
            paint,
            0,
            0,
            -t * Math.atan(2.8 / (deep / 2))
          )
      })
    k.box(w / 2, eaves - 0.17, 0.35, w + 0.24, 0.18, 0.04, paint)
    const white = { frame: '#eceae3', sill: 'stone:#d5cbb9' }
    for (const x of [1.75, 7.15, 9.4, 14.35]) for (const y of [0.95, 3.55]) glazed(k, x, y, 1.2, 1.1, white)
    for (const u of [4.95, 11.57]) {
      const wide = 0.98,
        foot = 4.3,
        flat = 1,
        n = 14
      for (let i = 0; i < n; i++) {
        const z = foot - ((i + 0.5) * (foot - flat)) / n,
          y = ((i + 1) * deck) / (n + 1)
        k.box(u, y - 0.1, z, 2 * wide - 0.3, 0.2, (foot - flat) / n + 0.02, 'stone:#a8a297')
      }
      k.box(u, deck - 0.1, flat / 2, 2 * wide - 0.3, 0.2, flat, 'stone:#bdb6a8')
      for (const s of [-1, 1]) {
        // Both faces of each parapet, then its coping and rail.
        for (const t of [s, -s])
          flank(k, u + s * (wide - 0.11) + t * 0.11, t, 0, () => {
            const line: Vec2[] = [
              [foot, base],
              [0, base],
              [0, deck + 0.85],
              [flat, deck + 0.85],
              [foot, 0.85],
            ]
            const face = line.map(([z, y]): P3 => [-t * z, y, 0])
            sheet(k, t > 0 ? face : [face[1], face[0], ...face.slice(2).reverse()], brick)
          })
        const x = u + s * (wide - 0.11),
          run = Math.hypot(foot - flat, deck)
        const cap = (y: number, w: number, h: number, finish: string) => {
          k.box(x, deck + 0.85 + y, flat / 2, w, h, flat + 0.04, finish)
          k.box(x, deck / 2 + 0.85 + y, (foot + flat) / 2, w, h, run, finish, Math.atan2(deck, foot - flat))
        }
        cap(0.03, 0.27, 0.07, 'brick:#c9a58f')
        cap(0.22, 0.05, 0.05, '#e8e6df')
        for (const [z, y] of [
          [0.1, deck],
          [flat, deck],
          [(foot + flat) / 2, deck / 2],
          [foot - 0.1, 0.08],
        ])
          k.box(x, y + 0.96, z, 0.04, 0.24, 0.04, '#e8e6df')
        k.box(x, (0.85 + base) / 2, foot, 0.3, 0.95 - base, 0.3, brick)
        k.box(x, 0.96, foot, 0.36, 0.07, 0.36, 'stone:#bdb6a8')
        // Paired doors at the landing.
        k.box(u + s * 0.46, deck + 1.02, 0.025, 0.86, 2.08, 0.05, '#eceae3')
        k.box(u + s * 0.46, deck + 1.5, 0.055, 0.5, 0.6, 0.012, 'glass:#5b666c')
        k.box(u + s * 0.46, deck + 0.5, 0.055, 0.56, 0.6, 0.012, '#dedcd5')
      }
      k.box(u, deck + 2.2, 0.4, 2, 0.1, 0.8, '#eceae3')
    }
    // Box windows over French doors look onto the yard.
    k.at(w, 0, -deep, Math.PI, () => {
      for (const x of [2.2, 6, 10, 13.8]) {
        k.box(x, 4.15, 0.24, 1.9, 1.75, 0.5, '#eceae3')
        k.box(x, 4.2, 0.495, 1.7, 1.2, 0.02, 'glass:#46505a')
        for (const u of [-0.29, 0.29]) k.box(x + u, 4.2, 0.5, 0.07, 1.2, 0.05, '#eceae3')
        for (const s of [-1, 1]) k.box(x + s * 0.75, 3.1, 0.18, 0.09, 0.4, 0.34, '#eceae3', 0.6)
        k.box(x, 1.05, 0.012, 1.6, 2.12, 0.03, 'glass:#46505a')
        for (const u of [-0.8, 0, 0.8]) k.box(x + u, 1.05, 0.03, u ? 0.08 : 0.15, 2.14, 0.06, '#eceae3')
        for (const y of [0.1, 2.1]) k.box(x, y, 0.031, 1.66, 0.12, 0.062, '#eceae3')
      }
      for (const x of [4.1, 8, 11.9]) k.rod(x, 5.3, 0.06, x, base, 0.06, 0.04, black, 6)
    })
  })
}

/** Homes of 2018 on Devonshire Road, with shingled wedges between brick fins. */
function wedges(k: Kit, site: Feature) {
  const floor = 10.28,
    base = footing(site, floor),
    brick = 'paintedStock:#bfae98',
    zinc = '#6e7d85',
    pit = '#202326'
  fronted(k, site, 2, floor, (w) => {
    const deep = 5.95,
      corner = 10.6,
      set = 2.7
    mass(k, [0, corner], [2.4, deep], [base, 5.1], brick)
    mass(k, [0, corner], [0.55, 2.4], [base, 2.7], brick)
    const wedge = (l: number, r: number) => {
      const low = 2.5,
        high = 6.05,
        side = 4.4,
        z = 0.12
      sheet(
        k,
        [
          [l, low, z],
          [r, low, z],
          [r, side, z],
          [l + 0.35, high, z],
          [l, high, z],
        ],
        'matte:' + zinc
      )
      const top = -2.5
      const roof = 'metal:#77868e'
      sheet(
        k,
        [
          [r, side, z],
          [r, high, top],
          [l + 0.35, high, z],
        ],
        roof
      )
      sheet(
        k,
        [
          [l, high, z],
          [l + 0.35, high, z],
          [r, high, top],
          [l, high, top],
        ],
        roof
      )
      flank(k, r, 1, 0, () =>
        sheet(
          k,
          [
            [-z, low, 0],
            [-top, low, 0],
            [-top, high, 0],
            [-z, side, 0],
          ],
          'matte:' + zinc
        )
      )
      k.box((l + r) / 2, low - 0.03, z / 2 - 0.05, r - l, 0.06, z + 0.3, pit)
      // Seams of the diamond shingles, cut off by the edges of the face.
      const inside = (x: number) =>
        x < l + 0.35 ? high : high - ((x - l - 0.35) * (high - side)) / (r - l - 0.35)
      for (const s of [-1, 1])
        for (let c = -8; c < 18; c++) {
          let from: Vec2 | undefined, to: Vec2 | undefined
          for (let i = 0; i <= 24; i++) {
            const x = l + ((r - l) * i) / 24,
              y = low + c * 0.42 + s * (x - l) * 1.7
            if (y < low || y > inside(x)) continue
            from ??= [x, y]
            to = [x, y]
          }
          if (from && to && to[0] - from[0] > 0.12)
            k.rod(from[0], from[1], z, to[0], to[1], z, 0.011, '#56646c', 3)
        }
      k.box((l + r) / 2 + 0.2, 1.35, 0.02, 0.5, 1.1, 0.05, pit)
      k.box((l + r) / 2 + 0.2, 1.35, 0.045, 0.4, 1, 0.02, 'glass:#46505a')
    }
    const pier = (l: number, r: number, top: number, back = 2.4) => {
      mass(k, [l, r], [0, back], [base, top], brick)
      mass(k, [l - 0.03, r + 0.03], [-0.03, back], [top, top + 0.07], 'metal:#3b3f42')
    }
    for (const u of [0, 5.3]) {
      pier(u, u + 0.4, 6.15, 3)
      wedge(u + 0.4, u + 3)
      mass(k, [u + 0.4, u + 3], [0, 0.55], [base, 2.5], brick)
    }
    pier(3, 4, 3.9)
    pier(8.3, corner, 3.9)
    // Deep doorway behind a slatted gate.
    k.box(4.65, 1.35, -0.52, 1.3, 2.7, 0.06, pit)
    k.box(4.65, 1.05, -0.47, 0.9, 2.1, 0.05, '#3a4046')
    mass(k, [4, 5.3], [0.3, 2.4], [2.6, 3.7], pit)
    for (let i = 0; i < 9; i++) k.box(4.07 + i * 0.145, 0.62, -0.06, 0.035, 1.2, 0.035, black)
    for (const y of [0.1, 1.2]) k.box(4.65, y, -0.06, 1.28, 0.05, 0.05, black)

    k.box((corner + w) / 2, -0.09, -set / 2, w - corner, 0.2, set, 'pavement:#cbc5b9')
    // South end: an open corner under a balcony, blank brick, then the tower.
    mass(k, [corner, w], [set, deep], [base, 4.65], brick)
    const tower = deep - 1.5
    mass(k, [w - 1.5, w + 0.02], [tower, deep + 0.02], [4.65, 6.4], brick)
    mass(k, [w - 1.54, w + 0.06], [tower - 0.04, deep + 0.06], [6.4, 6.48], 'metal:#3b3f42')
    const glassy = (x: number, wide: number, y: number, tall: number) => {
      k.box(x, y + tall / 2, 0.02, wide, tall, 0.05, '#c9ccc9')
      const n = Math.round(wide / 0.95)
      for (let i = 0; i < n; i++)
        k.box(
          x + ((i + 0.5) / n - 0.5) * (wide - 0.06),
          y + tall / 2,
          0.045,
          wide / n - 0.1,
          tall - 0.14,
          0.02,
          'glass:#6d8086'
        )
    }
    for (const [y, tall] of [
      [0.05, 2.3],
      [2.7, 2],
    ]) {
      flank(k, corner, 1, set / 2, () => glassy(0, set - 0.1, y, tall))
      k.at((corner + w) / 2, 0, -set, 0, () => glassy(0, w - corner - 0.1, y, tall))
    }
    mass(k, [corner - 0.05, w + 0.02], [-0.06, set], [2.42, 2.66], '#3a3d3f')
    k.box(w - 0.09, 1.2, -0.09, 0.1, 2.44 - base, 0.1, '#3a3d3f')
    const balustrade = (a: Vec2, b: Vec2, y: number, high: number) =>
      edge(k, a, b, (n) => {
        for (const v of [y + 0.06, y + high]) k.box(n / 2, v, 0, n, 0.045, 0.045, black)
        const bars = Math.round(n / 0.13)
        for (let i = 0; i <= bars; i++) k.box((i * n) / bars, y + high / 2, 0, 0.022, high, 0.022, black)
      })
    const lip = 0.03
    balustrade([corner, -lip], [w, -lip], 2.66, 1.05)
    balustrade([w, -lip], [w, set], 2.66, 1.05)
    balustrade([w - 1.3, 0.06], [w - 0.06, 0.06], 0, 0.95)
    balustrade([w - 0.06, 0.06], [w - 0.06, 1.5], 0, 0.95)
    // One dark standing-seam slope rises from the street to the tower.
    const l = corner - 1.6,
      r = w + 0.08,
      seam = 'metal:#45494c'
    const at = (d: number) => 4.75 + d * 0.22
    sheet(
      k,
      [
        [l, at(-0.1), 0.1],
        [r, at(-0.1), 0.1],
        [r, at(tower), -tower],
        [l, at(tower), -tower],
      ],
      seam
    )
    for (let i = 0; i <= 10; i++) {
      const u = l + ((r - l) * i) / 10
      k.rod(u, at(-0.1) + 0.02, 0.1, u, at(tower) + 0.02, -tower, 0.018, '#383b3e', 3)
    }
    sheet(
      k,
      [
        [r, at(tower) - 0.3, -tower + 0.05],
        [r, at(-0.1) - 0.14, 0.1],
        [l, at(-0.1) - 0.14, 0.1],
        [l, at(tower) - 0.3, -tower + 0.05],
      ],
      '#4a4d4f'
    )
    k.box((l + r) / 2, at(-0.1) - 0.08, 0.1, r - l, 0.17, 0.05, '#3a3d3f')
    for (const [u, s] of [
      [l, -1],
      [w + 0.01, 1],
    ])
      flank(k, u, s, 0, () => {
        const face: P3[] = [
          [-s * 0.1, 4.6, 0.02],
          [s * tower, 4.6, 0.02],
          [s * tower, at(tower), 0.02],
          [-s * 0.1, at(-0.1), 0.02],
        ]
        sheet(k, s > 0 ? face : [face[1], face[0], face[3], face[2]], seam)
        if (s > 0) k.box(tower / 2, 4.68, 0.04, tower + 0.2, 0.16, 0.05, '#3a3d3f')
      })
    k.at((l + r) / 2, 0, -tower, Math.PI, () =>
      k.box(0, (at(tower) + 4.6) / 2, 0, r - l, at(tower) - 4.6, 0.06, '#4a4d4f')
    )
    mass(k, [l, corner], [2.4, deep], [5.1, 5.12], felt)
    flank(k, w, 1, 4.55, () =>
      k.sign(-0.2, 2.05, 0.03, 0.62, 0.42, 'NO PARKING', '#eceae3', '#33373a', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.3,
        border: true,
      })
    )
    // The yard side.
    k.at(w, 0, -deep, Math.PI, () => {
      for (const x of [3.4, 7.2, 10.8]) {
        glazed(k, x, 3, 1.3, 1.2, { frame: '#3a4046' })
        glazed(k, x, 0.9, 1.3, 1.2, { frame: '#3a4046' })
      }
    })
  })
}

/** Single-storey yard building with a flat lid. */
function shed(front: number, high: number, finish: string, openings: (k: Kit, w: number) => void) {
  return (k: Kit, site: Feature) => {
    const n = site.points.length,
      at = site.points[front],
      floor = terrainHeight(...at)
    fronted(k, site, front, floor, (w) => {
      const [, , c] = [0, 1, 2].map((i) => site.points[(front + i) % n]),
        b = site.points[(front + 1) % n],
        deep = Math.hypot(c[0] - b[0], c[1] - b[1])
      mass(k, [0, w], [0, deep], [footing(site, floor), high - 0.12], finish)
      mass(k, [-0.05, w + 0.05], [-0.05, deep + 0.05], [high - 0.14, high], felt)
      openings(k, w)
    })
  }
}

/** Board shed under one slope. */
function boardShed(k: Kit, site: Feature) {
  const floor = terrainHeight(...site.points[0]),
    base = footing(site, floor)
  fronted(k, site, 0, floor, (w) => {
    mass(k, [0, w], [0, 2.15], [base, 2], '#54483c')
    for (let i = 1; i < 12; i++) k.box((i * w) / 12, 1, 0.006, 0.02, 2.2, 0.012, '#3c332b')
    for (const [u, s] of [
      [0, -1],
      [w, 1],
    ])
      flank(k, u, s, 0, () => {
        const face: P3[] = [
          [0, 2, 0],
          [s * 2.15, 2, 0],
          [0, 2.38, 0],
        ]
        sheet(k, s > 0 ? face : [face[1], face[0], face[2]], '#54483c')
      })
    k.box(w / 2, 2.22, -0.02, w, 0.34, 0.05, '#54483c')
    k.box(w / 2, 2.24, -1.07, w + 0.2, 0.05, 2.45, felt, -Math.atan(0.4 / 2.15))
    k.box(w * 0.55, 0.95, 0.02, 0.8, 1.86, 0.04, '#6a5b4b')
  })
}

/** Low railway range beside the ramp, seen from above, with a deeper end to the south. */
function railwayRange(k: Kit, site: Feature) {
  const floor = 10.58,
    base = footing(site, floor),
    brick = 'stock:#d3cfc0',
    tiles = 'slate:#d0c7c8'
  fronted(k, site, 4, floor, (w) => {
    const step = 14.07
    mass(k, [0, step], [0, 5.27], [base, 3.6], brick)
    mass(k, [step, w], [0, 8.5], [base, 3.7], brick)
    // Ridges run with the building. The lower range dies into the taller one.
    pitch(k, {
      u: [0, step],
      d: [0, 5.27],
      eaves: 3.6,
      ridge: 4.3,
      finish: tiles,
      verge: [0.08, 0],
      gables: [brick, ''],
      over: 0.12,
    })
    pitch(k, {
      u: [step, w],
      d: [0, 8.5],
      eaves: 3.7,
      ridge: 5.2,
      finish: 'slate:#c3b4b4',
      verge: [0.08, 0.08],
      gables: [brick, brick],
      over: 0.12,
    })
    // Replacement tiles in plum and red.
    const rise = 0.7 / 2.635
    for (let i = 0; i < 64; i++) {
      const u = 0.6 + ((i * 5.27) % 12.8),
        d = 0.35 + ((i * 1.31) % 2),
        back = i % 2
      k.box(
        u,
        3.606 + d * rise,
        back ? d - 5.27 : -d,
        i % 5 ? 0.2 : 0.4,
        0.012,
        0.17,
        ['slate:#a98c88', 'slate:#c9a294', 'slate:#b7a6a6'][i % 3],
        Math.atan(rise) * (back ? -1 : 1)
      )
    }
    flank(k, 0, -1, 2.63, () => {
      k.box(0.4, 1.1, 0.03, 1.5, 2.2, 0.05, '#4b5358')
      for (let i = 0; i < 9; i++) k.box(0.4, 0.3 + i * 0.2, 0.06, 1.3, 0.05, 0.03, '#5f686d')
    })
    for (const u of [4, 9]) glazed(k, u, 1.6, 1, 0.8, { frame: '#5c6468' })
    k.at(w, 0, -8.5, Math.PI, () => {
      k.box(3, (2.4 + base) / 2, 0.03, 2.4, 2.4 - base, 0.05, '#4b5358')
      for (let i = 1; i < 6; i++) k.box(3, i * 0.4, 0.06, 2.3, 0.03, 0.02, '#3d4448')
    })
  })
}

export const devonshireHomes: Record<string, (k: Kit, site: Feature) => void> = {
  w134949672: railwayCottages,
  w135009407: cornerShop,
  w135009399: boxShop,
  w135009384: mansard,
  w135009385: bayHouse('west', '#2f4a3a'),
  w135009390: bayHouse('east', '#22305c'),
  w134949673: flats,
  w1044437816: wedges,
  w1306123011: shed(3, 3.1, 'stock:#f3efe0', (k) => {
    glazed(k, 1.3, 1, 1.1, 1.1, { frame: '#d9d7cf' })
    k.box(3.3, 1.03, 0.03, 0.95, 2.1, 0.05, '#46565c')
  }),
  w1306123012: boardShed,
  w225279123: railwayRange,
  w1337816014: shed(2, 3.5, 'matte:#a3a6a4', (k, w) => {
    k.box(w / 2, 1.5, 0.03, 3, 3, 0.05, '#6c7579')
    for (let i = 1; i < 10; i++) k.box(w / 2, i * 0.3, 0.06, 2.94, 0.03, 0.02, '#586165')
  }),
  w1183464760: shed(0, 2.4, 'matte:#6c7a72', (k) => {
    for (const x of [1, 2.7]) {
      k.box(x, 1.05, 0.02, 1.3, 2, 0.04, '#5c6a62')
      for (let i = 0; i < 5; i++) k.box(x, 1.5 + i * 0.1, 0.045, 0.8, 0.04, 0.02, '#4b5750')
    }
  }),
}
