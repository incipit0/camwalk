import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import {
  boards,
  brown,
  buff,
  door,
  downpipe,
  elevation,
  glazedDoors,
  gutter,
  light,
  onSide,
  plot,
  rake,
  range,
  ridgeTile,
  rooflight,
  tiles,
  timber,
  trellis,
  vehicle,
  type Opening,
  type Plot,
  type Side,
} from './bradrusheParts'
import { sheet, walls, type P3 } from './placeParts'

// Nos 14 to 20 Conduit Head Road, homes of the 1990s, and the store in the
// service yard of the Ray Dolby Centre. They were probably among the 15 homes
// approved here in 1990: https://ihbconline.co.uk/context/65/11/
// No. 18, 19 March 2018: https://www.geograph.org.uk/photo/5711372
//   Buff-orange brick, clay pantiles with a step between the garage and the
//   link, two solar arrays, two rooflights, a wide brown door and a trellis.
//   The taller block behind has plain dark brown tiles.
// Garage of No. 14 and the gravel court, 18 March 2018: https://www.geograph.org.uk/photo/5756059
// Ridges, eaves, the catslide and the unmapped garage of No. 20:
//   Environment Agency 1 m survey, about December 2019, about 0.2 m in height.
// Estimated: front doors, casements and every rear wall, the walls of Nos 16
// and 20, and the height, cladding and doors of the yard store.

type Saddle = {
  x: Vec2
  z: Vec2
  along: 'x' | 'z'
  /** Position of the ridge across the block. */
  at: number
  ridge: number
  slope: number
  /** Ends finished with a mortared verge. The rest run into another roof. */
  verge?: Side[]
  joined?: Side[]
  brick?: string
  /** Plain tiles in place of the clay pantiles. */
  plain?: string
} & Partial<Record<Side, Opening[]>>
const over = 0.2

/** A pitched block with its ridge off centre, so that one slope can run lower as a catslide. */
function saddle(p: Plot, s: Saddle) {
  const { x, z, along, at, ridge, slope, verge = [], joined = [], brick = buff, plain } = s,
    { k, base } = p
  const wide = along === 'x'
  for (const side of ['front', 'right', 'back', 'left'] as const) {
    const edge = { front: z[1], right: x[1], back: z[0], left: x[0] }[side]
    onSide(p, s, side, (w) => {
      if (wide === (side === 'left' || side === 'right')) {
        if (joined.includes(side)) return
        // The left end of a wall as seen from outdoors.
        const start = { front: x[0], right: z[1], back: x[1], left: z[0] }[side]
        const top = Math.abs(at - start),
          low: Vec2 = [ridge - slope * (top + over), ridge - slope * (w - top + over)]
        elevation(
          p,
          [
            [0, base],
            [w, base],
            [w, low[1] + slope * over],
            [top, ridge],
            [0, low[0] + slope * over],
          ],
          brick,
          s[side]
        )
        if (!verge.includes(side)) return
        rake(k, [-over, low[0] + 0.02], [top, ridge + 0.02])
        rake(k, [top, ridge + 0.02], [w + over, low[1] + 0.02])
        return
      }
      const run = Math.abs(at - edge),
        eaves = ridge - slope * run,
        low = eaves - slope * over
      if (!joined.includes(side))
        elevation(
          p,
          [
            [0, base],
            [w, base],
            [w, eaves],
            [0, eaves],
          ],
          brick,
          s[side]
        )
      const [l, r]: Side[] = {
        front: ['left', 'right'] as Side[],
        right: ['front', 'back'] as Side[],
        back: ['right', 'left'] as Side[],
        left: ['back', 'front'] as Side[],
      }[side]
      const a = verge.includes(l) ? -0.07 : 0,
        b = verge.includes(r) ? w + 0.07 : w
      if (plain)
        sheet(
          k,
          [
            [a, low + 0.02, over],
            [b, low + 0.02, over],
            [b, ridge + 0.02, -run],
            [a, ridge + 0.02, -run],
          ],
          plain
        )
      else k.at(a, 0, over, 0, () => tiles(k, b - a, run + over, low, ridge))
      sheet(
        k,
        [
          [a, eaves - 0.01, 0],
          [b, eaves - 0.01, 0],
          [b, low - 0.01, over],
          [a, low - 0.01, over],
        ],
        timber
      )
      k.box((a + b) / 2, low - 0.06, over - 0.03, b - a, 0.13, 0.03, timber)
      k.rod(a, low - 0.02, over + 0.05, b, low - 0.02, over + 0.05, 0.055, gutter, 6)
      if (side === (wide ? 'front' : 'right'))
        k.rod(a, ridge + 0.03, -run, b, ridge + 0.03, -run, 0.11, plain ? 'matte:#54392f' : ridgeTile, 8)
    })
  }
}

/** Work on the axes of a house, with X away from the road and Z towards the main road. */
function house(k: Kit, site: Feature, edge: number, [u, t]: Vec2, paint: (p: Plot) => void) {
  plot(k, site, edge, (p) => k.at(-u, 0, t, 0, () => paint(p)))
}

/** Rows of landscape solar panels on the slope above the current wall. */
function solar(k: Kit, x: number, up: number, cols: number, rows: number, eaves: number, slope: number) {
  const tilt = Math.atan(slope),
    step = 1.02 * Math.cos(tilt),
    w = 1.53
  const lay = (x: number, up: number, w: number, d: number, lift: number, finish: string) =>
    k.box(x, eaves + slope * up + lift / Math.cos(tilt), -up, w, 0.04, d, finish, tilt)
  lay(x + (cols * w) / 2, up + (rows * step) / 2, cols * w + 0.03, rows * 1.02 + 0.03, 0.1, 'metal:#c9ced3')
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      lay(x + (i + 0.5) * w, up + (j + 0.5) * step, w - 0.05, 0.96, 0.115, 'glass:#1c3568')
}
const attic = (x: number, y: number) => light(x, y, 1, 0.84)

function fourteen(k: Kit, site: Feature) {
  house(k, site, 11, [-9.03, -7.94], (p) => {
    const roof = { along: 'x', at: 3.5, ridge: 6, slope: 0.826 } as const
    saddle(p, {
      ...roof,
      x: [-9.06, -4.05],
      z: [-0.92, 7.92],
      verge: ['left'],
      back: [vehicle(0.34, 4.3)],
    })
    saddle(p, { ...roof, x: [-4.05, -1.9], z: [1.73, 7.92], verge: ['right'], joined: ['left'] })
    onSide(p, { x: [-9.06, -4.05], z: [-0.92, 7.92] }, 'right', (w) =>
      rake(k, [w - 2.65, 4.56], [w + over, 2.2])
    )
    range(p, {
      x: [-1.88, 5.88],
      z: [1.73, 6.45],
      eaves: 2.5,
      ridge: 4.62,
      hips: ['right'],
      joined: ['left'],
      front: [light(1.1, 1.18), light(4.6, 1.18, 3, 1.02)],
      right: [light(1.7, 1.18)],
      back: [light(5.7, 1.18, 1)],
    })
    saddle(p, {
      x: [1.17, 8.2],
      z: [-9.76, 2.06],
      along: 'z',
      at: 4.4,
      ridge: 8.2,
      slope: 0.9325,
      verge: ['front', 'back'],
      front: [attic(2.94, 6.45), light(5.3, 1.18)],
      right: [light(1.3, 1.15), glazedDoors(4.4, 3.2), light(9, 1.15, 1), light(2.4, 3.2), light(8.2, 3.2)],
      back: [light(1.4, 1.18, 1), light(4.4, 3.5)],
      left: [
        light(1, 1.15),
        light(4.4, 1.15, 3),
        door(8.7),
        light(1.3, 3.5, 1),
        light(4.7, 3.5),
        light(8.8, 3.5),
      ],
    })
    onSide(p, { x: [1.17, 8.2], z: [-9.76, 2.06] }, 'left', () => downpipe(p, 7.6, 5.1))
    onSide(p, { x: [-9.06, -4.05], z: [-0.92, 7.92] }, 'back', () => downpipe(p, 4.85, 2.35))
  })
}

function eighteen(k: Kit, site: Feature) {
  house(k, site, 11, [-13.16, -6.08], (p) => {
    const garage = { x: [-13.16, -2.6] as Vec2, z: [-1.39, 6.08] as Vec2 }
    const eaves = 2.6,
      slope = 0.932
    range(p, {
      ...garage,
      eaves,
      ridge: 6.08,
      front: [vehicle(0.5, 4.5)],
      back: [light(2, 1.18, 1), light(5.6, 1.18)],
    })
    saddle(p, {
      x: [-2.53, 2.34],
      z: [2.42, 6.08],
      along: 'x',
      at: 3.675,
      ridge: 4.84,
      slope,
      joined: ['left', 'right'],
      back: [light(1.7, 1.18)],
    })
    range(p, {
      x: [2.34, 6.67],
      z: [1.27, 6.08],
      eaves,
      ridge: 4.84,
      hips: ['right'],
      joined: ['left', 'back'],
      front: [light(1.5, 1.18)],
      right: [light(1.6, 1.18)],
    })
    onSide(p, garage, 'front', () => {
      solar(k, 5.95, 0.72, 3, 4, eaves, slope)
      solar(k, 10.72, 0.72, 2, 2, eaves, slope)
      for (const x of [14.6, 16.9]) rooflight(k, x, 1.1, { eaves, slope })
      downpipe(p, 10.9, eaves)
      k.cyl(11.4, 0.45, 0.32, 0.27, 0.23, 1, 'matte:#23282a', 12)
      for (const x of [6.2, 7.5, 8.8]) trellis(k, x, 1.22, 0.5, 2.1)
    })
    // The east slope of the main block runs lower beyond the garden corner.
    const main = { along: 'z', at: 5.88, ridge: 8.7, slope, plain: 'slate:#a5796a' } as const
    saddle(p, {
      ...main,
      x: [2.42, 9.34],
      z: [-1.22, 1.47],
      verge: ['front'],
      joined: ['back'],
      front: [attic(3.17, 6.86), light(5.1, 1.18)],
      right: [light(0.8, 1.18)],
      left: [door(0.7), light(0.85, 3.5)],
    })
    saddle(p, {
      ...main,
      x: [2.42, 11.35],
      z: [-10.11, -1.22],
      verge: ['back'],
      right: [glazedDoors(1.4, 3.2), light(6.2, 1.18)],
      back: [light(2, 1.18, 1), light(4.4, 3.5)],
      left: [light(1.1, 1.15, 3), light(5.8, 1.15), light(1.5, 3.5), light(6.1, 3.5, 1)],
    })
    onSide(p, { x: [2.42, 11.35], z: [-10.11, -1.22] }, 'front', (w) => {
      rake(k, [w - 2, 5.5], [w + over, 3.44])
      downpipe(p, w - 0.25, 3.6)
    })
    onSide(p, { x: [2.42, 11.35], z: [-10.11, -1.22] }, 'right', () => {
      for (const x of [2.6, 6.4]) rooflight(k, x, 2.6, { eaves: 3.6, slope })
    })
    onSide(p, { x: [2.42, 9.34], z: [-10.11, 1.47] }, 'left', () => downpipe(p, 8.6, 5.3))
  })
}

function sixteen(k: Kit, site: Feature) {
  house(k, site, 3, [-5.98, -4.25], (p) => {
    const shape = { x: [-5.93, 5.9] as Vec2, z: [-4.36, 4.3] as Vec2 }
    range(p, {
      ...shape,
      eaves: 5.1,
      ridge: 9.2,
      brick: brown,
      left: [light(1.1, 1.15), door(5.7), light(1.5, 3.55), light(5.9, 3.55, 1), attic(4.04, 6.95)],
      front: [
        light(1.2, 1.15),
        light(4.4, 1.15, 3),
        light(9.2, 1.15, 1),
        light(1.4, 3.6),
        light(5.4, 3.6, 1),
        light(8.9, 3.6),
      ],
      right: [glazedDoors(2.7, 3.2), light(1.3, 3.55), light(5.8, 3.55)],
      back: [light(2, 1.15, 1), light(6.6, 1.15), light(3, 3.6), light(8.4, 3.6, 1)],
    })
    onSide(p, shape, 'front', (w) => {
      solar(k, 2, 1.1, 5, 2, 5.1, 0.947)
      downpipe(p, w - 0.2, 5.1)
    })
    onSide(p, shape, 'left', () => {
      for (const x of [5.4, 7.3]) trellis(k, x)
    })
  })
}

function twenty(k: Kit, site: Feature) {
  house(k, site, 9, [-6.83, -7.93], (p) => {
    const roof = { along: 'x', at: 0.5, ridge: 9, slope: 0.86 } as const
    const west = { x: [-6.86, -2.25] as Vec2, z: [-3.82, 7.93] as Vec2 },
      east = { x: [-2.25, 4.7] as Vec2, z: [-3.82, 4.42] as Vec2 }
    saddle(p, {
      ...roof,
      ...west,
      verge: ['left'],
      front: [light(1.5, 1.05, 3, 1.1)],
      back: [door(1.5), light(1.6, 3.6)],
      left: [light(1.4, 1.15), light(1.8, 3.6), light(5.4, 3.6, 1), attic(4.03, 6.85), light(8.4, 1.05)],
    })
    onSide(p, west, 'right', () => rake(k, [-over, 2.46], [3.5, 5.64]))
    saddle(p, {
      ...roof,
      ...east,
      verge: ['right'],
      joined: ['left'],
      front: [glazedDoors(2.5, 3.2), light(0.9, 3.6), light(4.6, 3.6)],
      right: [light(2.4, 3.6), attic(3.63, 6.85)],
      back: [light(1.1, 1.15), light(4.2, 1.15, 3), light(1.7, 3.6, 1), light(4.8, 3.6)],
    })
    onSide(p, east, 'front', () => solar(k, 1, 1.2, 3, 2, 5.63, 0.86))
    range(p, {
      x: [4.7, 9.8],
      z: [-1.42, 2.47],
      eaves: 2.2,
      ridge: 3.7,
      joined: ['left'],
      front: [light(1.7, 0.95, 3, 1.1)],
      right: [light(1.35, 0.95)],
      back: [light(1.6, 0.95)],
    })
    // The survey shows a garage towards the road and a low flat link behind it.
    range(p, {
      x: [-17, -12],
      z: [2.8, 8.2],
      along: 'z',
      eaves: 2.7,
      ridge: 5,
      back: [vehicle(0.45, 4.1)],
      left: [light(2.4, 1.2, 1, 0.9)],
    })
    const link = { x: [-11.98, -6.9] as Vec2, z: [3.5, 8] as Vec2 }
    for (const side of ['front', 'back'] as const)
      onSide(p, link, side, (w) => {
        const back = side === 'back'
        const wall: Vec2[] = [
          [0, p.base],
          [w, p.base],
          [w, 3.05],
          [0, 3.05],
        ]
        elevation(p, wall, timber, back ? [door(1.2, timber, 0.12)] : [])
        boards(k, 0.2, 3, 0.15, timber, () => [0, w], back ? { x: 1.2, w: 1.26, y: 0, h: 2.2 } : undefined)
      })
    k.box(-9.44, 3.08, 5.75, 5.2, 0.18, 4.7, 'metal:#4a4c4c')
    k.box(-9.44, 3.18, 5.75, 4.9, 0.03, 4.4, 'matte:#8f8c84')
  })
}

/** Flat metal store of two rooms, open to the yard on the south, with a cycle bay beside it. */
function store(k: Kit, site: Feature) {
  const h = 3.6,
    clad = 'metal:#5a6063',
    dark = 'metal:#3b4043',
    seam = 'metal:#686f72'
  walls(k, site, h, ({ w }, base, i) => {
    k.box(0, (h + base) / 2, -0.1, w - 0.005, h - base, 0.2, clad)
    k.box(0, h + 0.04, -0.06, w + 0.16, 0.16, 0.34, dark)
    k.box(0, 0.08, 0.02, w, 0.36, 0.05, 'stone:#a7a59e')
    // Edge 3 faces the yard. Rooms of 16.5 m and 10.3 m, from the west.
    const doors = i === 3 ? [-11.4, -7.4, -1, 5.4, 9.6].map((x) => [x, x === -1 ? 1.1 : 3] as const) : []
    for (let x = -w / 2 + 0.5; x < w / 2 - 0.2; x += 0.5)
      if (!doors.some(([d, size]) => Math.abs(x - d) < size / 2 + 0.12))
        k.box(x, h / 2 + 0.1, 0.02, 0.05, h - 0.35, 0.05, seam)
    for (const [x, size] of doors) {
      k.box(x, 1.32, 0.02, size + 0.14, 2.6, 0.08, dark)
      const leaves = size > 2 ? 2 : 1
      for (let j = 0; j < leaves; j++) {
        const u = x + (j - (leaves - 1) / 2) * (size / leaves)
        k.box(u, 1.27, 0.06, size / leaves - 0.03, 2.42, 0.05, 'metal:#747b7e')
        for (let y = 0.5; y < 2.3; y += 0.3) k.box(u, y, 0.09, size / leaves - 0.3, 0.05, 0.03, dark)
        k.box(u + (j ? -1 : 1) * (size / leaves / 2 - 0.14), 1.12, 0.1, 0.04, 0.2, 0.05, 'metal:#c4c7c6')
      }
      k.box(x, 2.95, 0.12, 0.34, 0.12, 0.2, '#e8e4d2')
    }
  })
  sheet(
    k,
    site.points.map(([x, z]): P3 => [x, h + 0.02, z]),
    'matte:#7d7f7d'
  )
  const [a, , , d] = site.points
  k.at(a[0], 0, a[1], yawOf(d, a), () => {
    // Local X runs east from the store, and -Z towards the trees.
    const post = (x: number, z: number, top: number) => k.box(x, top / 2 - 0.2, z, 0.09, top + 0.4, 0.09, dark)
    for (let i = 0; i <= 6; i++) post(0.2 + (i * 15.8) / 6, -7.08, 3)
    for (let y = -0.28; y < 2.95; y += 0.24)
      k.box(8.1, y, -7, 15.8, 0.22, 0.04, Math.round(y / 0.24) % 2 ? 'matte:#6f675b' : 'matte:#776e61')
    // Mesh cage for gas bottles.
    for (const [x, z] of [
      [3.7, -2.9],
      [5.7, -2.9],
      [7.7, -2.9],
      [3.7, -6.8],
      [7.7, -6.8],
    ])
      post(x, z, 2.4)
    for (const [x, z, w, turn] of [
      [5.7, -2.9, 4, 0],
      [3.7, -4.85, 3.9, Math.PI / 2],
      [7.7, -4.85, 3.9, Math.PI / 2],
    ])
      k.at(x, 0, z, turn, () => {
        for (const y of [0.15, 1.2, 2.35]) k.box(0, y, 0, w, 0.05, 0.05, dark)
        for (let u = -w / 2 + 0.13; u < w / 2; u += 0.13) k.box(u, 1.25, 0, 0.012, 2.2, 0.012, 'metal:#8b9293')
      })
    for (let i = 0; i < 5; i++)
      k.cyl(4.4 + i * 0.5, 0.66, -6.3, 0.11, 0.115, 1.5, ['#8d3a34', '#4b5558', '#d8d8d2'][i % 3], 10)
    // Open canopy over the cycle stands.
    for (let i = 0; i < 4; i++) {
      const x = 8.8 + i * 2.23
      post(x, -4.2, 2.45)
      k.box(x, 2.5, -5.55, 0.08, 0.12, 3, dark, 0.05)
    }
    k.box(12.15, 2.6, -5.55, 7.3, 0.06, 3.1, 'metal:#8c9293', 0.05)
    for (let i = 0; i < 9; i++) {
      const x = 9.2 + i * 0.75
      for (const z of [-5.3, -6.1]) k.rod(x, -0.45, z, x, 0.6, z, 0.024, 'metal:#a5abab', 6)
      k.rod(x, 0.6, -5.29, x, 0.6, -6.11, 0.024, 'metal:#a5abab', 6)
    }
  })
}

export const conduitSouthHomes = {
  w176206724: fourteen,
  w176206723: eighteen,
  w176206716: sixteen,
  w176206692: twenty,
  w1307754970: store,
}
