import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import {
  boards,
  brim,
  depth,
  grey,
  metalWindow,
  render,
  roofing,
  sheetRoof,
  under,
} from '../regional/coleridgeBlocks'
import { dim, sheet } from '../regional/homeFinish'
import {
  coat,
  facing,
  frameOn,
  heightAt,
  onPlan,
  piece,
  rake,
  seams,
  soffit,
  wall,
  type Bed,
  type Plane,
} from '../regional/planBlocks'
import type { BuildingDetail } from './types'

// Auditorium and Arts and Music Building of Coleridge Community College, built
// 2010 to 2011 by Mouchel. White render under thick grey metal eaves. The roofs
// follow the 2022 survey: two opposed slopes over the auditorium, a long low
// slope over the teaching rooms, a raised hall and a curved canopy in front.
// Cambridge 2000 shows the south and west sides of the auditorium on 15 April
// 2014. Hugh Venables shows the north side from across the field on 17 November
// 2012. The openings come from those two views. The east end, the wall under
// the canopy and the west end of the long range are estimates.
// https://cambridge2000.com/cambridge2000/html/2014/P41564278e.html
// https://www.geograph.org.uk/photo/3229217

// U runs along the long range from its north-west corner, V to the field.
const frame = frameOn([2360.9, 1207.1], [2409.6, 1216.9])
const long = 49.3,
  south = -15
const main: Plane = [0, 0.036, 7.4]
const raised: Plane = [0, -0.134, 7]
const box = { from: 23.7, to: 37.2, north: 0.35, south: -13.4 }
const stair = { from: 45.2, to: 49.25, north: 2.2, south: -3, top: 7.95 }
const canopy: [v: number, y: number][] = [
  [0, 4.62],
  [1.5, 4.55],
  [3, 4.38],
  [4.5, 4.12],
  [6, 3.77],
  [7.5, 3.3],
]
const canopyFoot = 2.72
const fieldEdge = (u: number) => 9.87 - (0.91 * (u - 2.4)) / 46.7

// The auditorium leans a few degrees against the long range.
const north = 23.45,
  end = -0.12
const west = (v: number) => -11.89 + 0.1008 * v
const stepA = (v: number) => west(v) + 4.3,
  stepB = (v: number) => west(v) + 8.1
const east = 2.41
const high: Plane = [0, -0.159, 8.55],
  low: Plane = [0, 0.048, 6.25]
const meet = (high[2] - low[2]) / (low[1] - high[1])
const lift = 0.33

function auditorium(bed: Bed) {
  const { k } = bed
  const upper = 1.25,
    lower = 1.6,
    over = 0.95,
    lip = 0.65
  const s0 = upper - over
  // The step between the slopes leans with the west wall.
  sheetRoof(
    bed,
    [
      [west(s0) - lip, s0],
      [stepB(s0) + 0.3, s0],
      [stepB(meet) + 0.3, meet],
      [stepA(meet), meet],
    ],
    high
  )
  sheetRoof(
    bed,
    [
      [west(s0) - lip, s0],
      [stepA(meet), meet],
      [stepA(north + 0.4), north + 0.4],
      [west(north + 0.4) - lip, north + 0.4],
    ],
    high
  )
  const e0 = lower - 0.6
  sheetRoof(
    bed,
    [
      [stepB(e0), e0],
      [east + 0.25, e0],
      [east + 0.25, meet],
      [stepB(meet), meet],
    ],
    low
  )
  sheetRoof(
    bed,
    [
      [stepA(meet) - 0.2, meet],
      [east + 0.25, meet],
      [east + 0.25, north + 0.4],
      [stepA(north + 0.4) - 0.2, north + 0.4],
    ],
    low
  )
  // Eaves round the outside and along both steps.
  brim(bed, [west(s0) - lip, s0], [stepB(s0) + 0.3, s0], high, over)
  brim(bed, [west(north + 0.4) - lip, north + 0.4], [west(s0) - lip, s0], high, lip)
  brim(bed, [stepA(north + 0.4) - 0.2, north + 0.4], [west(north + 0.4) - lip, north + 0.4], high, 0.4)
  brim(bed, [stepB(s0) + 0.3, s0], [stepB(meet) + 0.3, meet], high, 0.3)
  brim(bed, [east + 0.25, north + 0.4], [stepA(north + 0.4) - 0.2, north + 0.4], low, 0.4)
  brim(bed, [stepA(north + 0.4) - 0.2, north + 0.4], [stepA(meet) - 0.2, meet], low, 0.2)
  brim(bed, [stepB(e0), e0], [0, e0], low, 0.6)
  // Carry the lower roof up to the wall of the long range.
  sheetRoof(
    bed,
    [
      [0, 0],
      [east + 0.25, 0],
      [east + 0.25, e0],
      [0, e0],
    ],
    low
  )
  brim(bed, [east + 0.25, 9.6], [east + 0.25, north + 0.4], low, 0.25)

  // West side. X runs from the field to the porch.
  const y = lift
  const from = (d: number) => north - end - d
  const openings = [
    { x: from(0.75), low: 0.8 + y, w: 1.3, top: 1.25 + y },
    { x: from(4.2), low: 0.8 + y, w: 2.5, top: 1.3 + y },
    { x: from(3.8), low: 4.15 + y, w: 0.9, top: 5.05 + y },
    { x: from(6.8), low: 4.2 + y, w: 0.85, top: 5.05 + y },
    { x: from(14.3), low: 2.85 + y, w: 2.5, top: 3.55 + y },
    { x: from(14.3), low: 0.5 + y, w: 2.5, top: 1.3 + y },
  ]
  // The porch stands lower than the wall behind it.
  const corner: Vec2 = [west(upper), upper]
  wall(bed, [west(north), north], corner, {
    brick: render,
    under: [under(high)],
    openings: openings.slice(1).map((o) => ({ ...o, x: o.x })),
    detail() {
      openings.slice(1).forEach(({ x, low, w, top }, i) => {
        if (i === 4) k.box(x, (low + top) / 2, -0.03, w, top - low, 0.06, '#4f5a63')
        else metalWindow(k, x, low, w, top - low, w > 2 ? 3 : 1)
      })
    },
  })
  const { x, low: sill, w: wide, top } = openings[0]
  const shift = north - upper
  wall(bed, corner, [west(end), end], {
    brick: render,
    under: 3.05 + y,
    openings: [{ x: x - shift, low: sill, w: wide, top }],
    detail: () => metalWindow(k, x - shift, sill, wide, top - sill, 2),
  })

  // South side over the porch, with the great window.
  wall(bed, [west(upper), upper], [stepB(upper), upper], {
    brick: render,
    under: [under(high)],
    foot: 2.9 + y,
    openings: [{ x: 4.05, w: 5.8, low: 3.7 + y, top: 6.95 + y }],
    detail: () => metalWindow(k, 4.05, 3.7 + y, 5.8, 3.25, 3, 5, 'glass:#34414c'),
  })
  wall(bed, [stepB(upper), upper], [stepB(meet), meet], {
    brick: render,
    under: [under(high)],
    foot: 6,
  })
  wall(bed, [stepB(lower), lower], [0, lower], { brick: render, under: [under(low)] })
  const l = west(end),
    timber = -6.1,
    close = -2.35
  const flat = 3.02 + y
  const roof = (u: number) => flat + 0.02 + Math.min(1.1, Math.max(0, (u + 4.75) * 0.68))
  // Rainwater pipes swing from the lower roof on to the porch.
  for (const u of [-3.3, -0.9]) {
    const top = heightAt(low, [0, e0]) - depth
    k.rod(u, top, -e0 - 0.1, u, top - 0.25, -e0 - 0.1, 0.045, grey, 8)
    k.rod(u, top - 0.25, -e0 - 0.1, u - 0.4, top - 0.7, -lower + 0.12, 0.045, grey, 8)
    k.rod(u - 0.4, top - 0.7, -lower + 0.12, u - 0.4, u < -2.4 ? roof(u) : 0, -lower + 0.12, 0.045, grey, 8)
  }
  // Low part with the doors, then the boarded stair with its rising roof.
  wall(bed, [l, end], [timber, end], {
    brick: render,
    under: flat,
    openings: [{ x: 3.95, w: 3.3, low: 0.05 + y - 0.2, top: 2.1 + y }],
    detail() {
      const [bottom, h] = [0.05 + y - 0.2, 2.25]
      metalWindow(k, 3.95, bottom, 3.3, h - 0.03, 1, 1, 'glass:#26313a')
      for (const at of [2.95, 3.95, 4.95]) k.box(at, bottom + h / 2, -0.04, 0.09, h, 0.08, '#8c979f')
      for (const at of [3.87, 4.03]) k.box(at, bottom + 1.05, 0.02, 0.03, 0.4, 0.05, 'metal:#c3c6c8')
      k.ball(3.95, 2.52 + y, 0.1, 0.16, 0.12, 0.16, '#5d6872')
      k.rod(0.12, flat, 0.07, 0.12, 0, 0.07, 0.05, grey, 8)
    },
  })
  facing(bed, [timber, end], [close, end], (w) => {
    piece(
      k,
      [
        [0, 0],
        [w, 0],
        [w, roof(close)],
        [1.35 + 1.1 / 0.68, roof(close)],
        [1.35, flat],
        [0, flat],
      ],
      0.01,
      coat('board:#4d3a2a')
    )
    boards(k, 0, w, 0.1, (x) => roof(timber + x), 0.02)
    for (const [x, h] of [
      [1.08, 1.13],
      [1.83, 1.96],
      [2.55, 2.67],
    ]) {
      sheet(k, x - 0.46, x + 0.46, h + y - 0.02, h + y + 0.3, 0.028, 'glass:#6c757b')
      k.box(x, h + y - 0.03, 0.05, 1, 0.05, 0.1, grey)
      k.box(x, h + y + 0.31, 0.04, 1, 0.04, 0.06, grey)
    }
    k.box(w / 2, 0.05, 0, w, 0.5, 0.06, '#9b9a95')
  })
  wall(bed, [close, end], [close, lower], { brick: render, under: roof(close) })
  // Roof of the porch in three strips.
  const stops = [l - 0.15, -4.75, -4.75 + 1.1 / 0.68, close + 0.12]
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]]
    const slopeOf = (roof(b) - roof(a)) / (b - a)
    const plane: Plane = [slopeOf, 0, roof(a) + 0.12 - slopeOf * a]
    const ring: Vec2[] = [
      [a, end - 0.15],
      [b, end - 0.15],
      [b, lower],
      [a, lower],
    ]
    sheetRoof(bed, ring, plane, '#7d8587')
    soffit(bed, ring, plane, 0.17, grey)
    facing(bed, [a, end - 0.15], [b, end - 0.15], (w) =>
      rake(k, [0, roof(a) + 0.14], [w, roof(b) + 0.14], 0.2, -0.05, 0.03, grey)
    )
  }
  facing(bed, [l - 0.15, lower - 0.1], [l - 0.15, end - 0.15], (w) =>
    k.box(w / 2, flat + 0.06, 0, w, 0.2, 0.06, grey)
  )

  // North side, seen from the field, with the tall grey doors.
  wall(bed, [east, north], [stepA(north), north], {
    brick: render,
    under: [under(low)],
    detail() {
      k.box(2.5, 3.05, 0.01, 1.8, 6.1, 0.05, grey)
      for (const s of [-1, 0, 1]) k.box(2.5 + s * 0.86, 3.05, 0.03, 0.05, 6.1, 0.05, dim(grey, 0.8))
    },
  })
  wall(bed, [stepA(north), north], [west(north), north], { brick: render, under: [under(high)] })
  // Louvres in the step between the slopes.
  facing(bed, [stepA(north) - 0.02, north], [stepA(meet) - 0.02, meet], (w) => {
    const at = (x: number): Vec2 => [0, north - (x * (north - meet)) / w]
    const [a, b] = [0, w].map((x): [number, number] => [
      heightAt(high, at(x)) - 0.05,
      heightAt(low, at(x)) - depth,
    ])
    k.tri([0, a[0], 0], [w, b[0], 0], [w, b[1], 0], grey)
    k.tri([0, a[0], 0], [w, b[1], 0], [0, a[1], 0], grey)
    for (let i = 1; i < 6; i++) k.box(1.2, a[0] + 0.15 + i * 0.25, 0.02, 1.9, 0.05, 0.05, dim(grey, 0.75))
  })
  wall(bed, [east, 9.8], [east, north], { brick: render, under: [under(low)] })
  // Over the end of the canopy.
  wall(bed, [east, 0], [east, 9.8], { brick: render, under: [under(low)], foot: 2.5 })
}

function teaching(bed: Bed) {
  const { k } = bed
  const strip = (u0: number, u1: number, v0 = south - 0.15, v1 = 0.3): Vec2[] => [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ]
  for (const [a, b] of [
    [-0.35, box.from],
    [box.to, long + 0.3],
  ])
    sheetRoof(bed, strip(a, b), main)
  sheetRoof(bed, strip(box.from, box.to, south - 0.15, box.south), main)
  brim(bed, [box.from, 0.3], [-0.35, 0.3], main, 0.3)
  brim(bed, [stair.from, 0.3], [box.to, 0.3], main, 0.3)
  brim(bed, [-0.35, 0.3], [-0.35, south - 0.15], main, 0.35)
  brim(bed, [long + 0.3, south - 0.15], [long + 0.3, stair.south], main, 0.3)
  brim(bed, [-0.35, south - 0.15], [long + 0.3, south - 0.15], main, 0.15)

  // Windows high in the north wall, above the canopy. X runs from the east.
  const wide = [40.85, 25.6, 19.9, 16.1, 12.4, 4.7],
    small = [38.2, 36.9, 35.6, 33.9]
  const openings = [
    ...wide.map((u) => ({ x: long - u, w: 2.6, low: 5.25, top: 5.95 })),
    ...small.map((u) => ({ x: long - u, w: 0.68, low: 5.25, top: 5.95 })),
  ]
  wall(bed, [long, 0], [0, 0], {
    brick: render,
    under: 6.6,
    openings,
    detail: () => openings.forEach(({ x, w, low, top }) => metalWindow(k, x, low, w, top - low, w > 1 ? 2 : 1)),
  })
  // Close the wall up to each roof.
  for (const [a, b, top] of [
    [box.to, long, 7],
    [0, box.from, 7],
  ])
    facing(bed, [b, 0], [a, 0], (w) =>
      piece(
        k,
        [
          [0, 6.6],
          [w, 6.6],
          [w, top],
          [0, top],
        ],
        0,
        render
      )
    )

  // The raised hall, with a silver roof towards the field and a roof light.
  const { from, to } = box
  const ring = strip(from - 0.2, to + 0.2, box.south, box.north)
  sheetRoof(bed, ring, raised, '#cfd4d5')
  seams(bed, [to + 0.2, box.north], [from - 0.2, box.north], raised, box.north - box.south, 0.9, '#a9b1b5')
  brim(bed, [to + 0.2, box.north], [from - 0.2, box.north], raised, 0.35)
  const light = strip(28.6, 32.7, -9.3, -8.4)
  sheetRoof(bed, light, [raised[0], raised[1], raised[2] + 0.1], 'glass:#2c3742')
  for (const [p, q] of [
    [light[2], light[3]],
    [light[0], light[1]],
  ])
    facing(bed, p, q, (w) => k.box(w / 2, heightAt(raised, p) + 0.05, 0, w + 0.1, 0.16, 0.08, grey))
  for (const [p, q] of [
    [
      [from - 0.2, box.north],
      [from - 0.2, box.south],
    ],
    [
      [to + 0.2, box.south],
      [to + 0.2, box.north],
    ],
    [
      [from - 0.2, box.south],
      [to + 0.2, box.south],
    ],
  ] as [Vec2, Vec2][])
    facing(bed, p, q, (w) => {
      const [a, b] = [heightAt(raised, p) + 0.02, heightAt(raised, q) + 0.02]
      k.tri([0, 6.55, 0], [w, 6.55, 0], [w, b, 0], grey)
      k.tri([0, 6.55, 0], [w, b, 0], [0, a, 0], grey)
    })

  // Stair at the east end, a little higher than the rest.
  const flat: Plane = [0, 0, stair.top]
  sheetRoof(bed, strip(stair.from - 0.2, stair.to + 0.25, stair.south - 0.2, stair.north + 0.3), flat)
  const [w0, w1, s, n] = [stair.from, stair.to, stair.south, stair.north]
  wall(bed, [w1, n], [w0, n], { brick: render, under: [under(flat)], foot: 2.5 })
  wall(bed, [w0, n], [w0, s], { brick: render, under: [under(flat)], foot: 2.5 })
  wall(bed, [w0, s], [w1, s], { brick: render, under: [under(flat)], foot: 6.5 })
  brim(bed, [w1 + 0.25, n + 0.3], [w0 - 0.2, n + 0.3], flat, 0.3)
  brim(bed, [w0 - 0.2, n + 0.3], [w0 - 0.2, s - 0.2], flat, 0.2)
  brim(bed, [w0 - 0.2, s - 0.2], [w1 + 0.25, s - 0.2], flat, 0.2)
  brim(bed, [w1 + 0.25, s - 0.2], [w1 + 0.25, n + 0.3], flat, 0.25)

  // Curved canopy in front of the rooms.
  const [near, far] = [2.6, long + 0.1]
  const rib = (u: number) => [...canopy, [fieldEdge(u), canopyFoot] as [number, number]]
  const [a, b] = [rib(near), rib(far)]
  const at = (u: number, [v, y]: [number, number]): [number, number, number] => [u, y, -v]
  const skin = '#c6cbcb'
  for (let i = 1; i < a.length; i++) {
    k.tri(at(near, a[i - 1]), at(far, b[i - 1]), at(far, b[i]), skin)
    k.tri(at(near, a[i - 1]), at(far, b[i]), at(near, a[i]), skin)
    for (let j = 0; j <= 24; j++) {
      const u = near + ((far - near) * j) / 24
      const r = rib(u)
      const [p, q] = [at(u, r[i - 1]), at(u, r[i])]
      k.rod(p[0], p[1] + 0.02, p[2], q[0], q[1] + 0.02, q[2], 0.03, '#98a1a5', 4)
    }
  }
  const closed = (p: Vec2, q: Vec2, line: [number, number][]) => {
    wall(bed, p, q, { brick: render, under: canopyFoot })
    facing(bed, p, q, (w) => {
      const flip = p[1] > q[1]
      const points = line.map(([v, y]): Vec2 => [flip ? p[1] - v : v - p[1], y])
      const ends: Vec2[] = [
        [0, canopyFoot],
        [w, canopyFoot],
      ]
      piece(k, [...ends, ...points.sort((a, b) => b[0] - a[0]).filter(([, y]) => y > canopyFoot)], 0, render)
    })
  }
  closed([long, 0], [long, fieldEdge(long)], b)
  // Rooms under the canopy have a row of plain windows.
  const bays = Array.from({ length: 11 }, (_, i) => 2.6 + i * 4.18)
  wall(bed, [long, fieldEdge(long)], [2.4, fieldEdge(2.4)], {
    brick: render,
    under: canopyFoot - 0.06,
    openings: bays.map((x) => ({ x, w: 2.4, low: 0.95, top: 2.15 })),
    detail: () => bays.forEach((x) => metalWindow(k, x, 0.95, 2.4, 1.2, 3)),
  })
  facing(bed, [far, fieldEdge(far)], [near, fieldEdge(near)], (w) =>
    k.box(w / 2, canopyFoot - 0.04, 0.04, w, 0.16, 0.12, grey)
  )

  // Ends and the back, which stands against the older school.
  wall(bed, [0, 1.6], [0, 0], { brick: render, under: 6.1 })
  wall(bed, [0, 0], [0, south], {
    brick: render,
    under: [under(main)],
    detail(w) {
      boards(k, 0.6, w - 0.4, 4.2, (x) => heightAt(under(main), [0, -x]), 0.03)
      k.box(w / 2, 4.14, 0.05, w, 0.14, 0.1, grey)
    },
  })
  wall(bed, [long, south], [long, 0], { brick: render, under: [under(main)] })
  wall(bed, [0, south], [long, south], { brick: render, under: [under(main)] })
}

// Tarmac between the auditorium and the hall. The 2014 view shows its edge by
// the doors. Its far ends are estimates.
function yard(k: Kit) {
  const parts: Vec2[][] = [
    [
      [2345.3, 1184.9],
      [2342.2, 1197.9],
      [2349.1, 1204.9],
      [2355.5, 1184.4],
    ],
    [
      [2331, 1195.3],
      [2329.5, 1207],
      [2351.6, 1211.6],
      [2349.1, 1204.9],
      [2342.2, 1197.9],
    ],
    [
      [2349.1, 1204.9],
      [2351.6, 1211.6],
      [2356.5, 1206.4],
    ],
  ]
  for (const ring of parts) k.convexGround(ring, -0.014, 'asphalt:#96928c')
}

const model: BuildingDetail = {
  id: 'w242463243',
  name: 'Coleridge Community College Auditorium',
  aliases: ['Coleridge College Arts and Music Building'],
  view: [2312.8, 1168.3, 2355.4, 1184.2, 3.2],
  eaves: 7.4,
  mass(k: Kit, site) {
    onPlan(k, site, frame, 7, (bed) => {
      auditorium(bed)
      teaching(bed)
    })
    if (k.scope !== 'building') terrain(k, () => yard(k))
    return true
  },
}
export default model
