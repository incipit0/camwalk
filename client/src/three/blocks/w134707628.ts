import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { hallWing } from '../regional/mawsonPlan'
import {
  apron,
  between,
  black,
  cut,
  downpipe,
  face,
  frontage,
  leaves,
  pane,
  plane,
  rake,
  reveal,
  ring,
  slate,
  type Hole,
  type Point,
} from '../regional/tenisonMasonry'
import type { BuildingDetail } from './types'

// The hall at 2A Tenison Road, dated 1915 over its stone goods entrance. The
// gable is symmetrical, with a tall window on each side of the pediment. A
// lower red wall runs north along the pavement to the side of 86 Mill Road.
// Front and wing, 16 February 2015: https://www.geograph.org.uk/photo/4370257
// The same, with two windows in the wing, 19 October 2026:
// https://www.geograph.org.uk/photo/8438726
// Roof and wing from the north, 16 February 2019 and 18 April 2022:
// https://www.geograph.org.uk/photo/6544142
// https://www.geograph.org.uk/photo/7274961
// South side, 28 July 2023: https://www.geograph.org.uk/photo/7873656
// https://capturingcambridge.org/petersfield/tenison-road/2-tenison-road/
//
// The map stops 87 cm short of the gable's north corner and leaves out the
// wing. Their widths are scaled from the 2015 view between the alley and
// No. 86, which are both mapped. The 2012 planning report calls it No. 2 and
// records its use for prayer by the Islamic Centre.
// https://democracy.cambridge.gov.uk/documents/s18068/121139FUL%20-%20Report.pdf
const brick = 'stock:#d3846c',
  gault = 'stock:#e6dcc0',
  stone = 'stone:#a39a86',
  dressed = '#b0a083',
  timber = '#24262c',
  frame = '#efece4'
// Metres along the front from the corner by the alley, and up from the floor.
const { from: hall, to: front, mill, rear: millRear } = hallWing,
  axis = 3.22,
  shoulder = 4.29,
  apex = 5.82
const south = 3.38,
  north = 3.5,
  ridge = 5.32
const both = [-1, 1]
const outline: Vec2[] = [
  [hall, shoulder],
  [5.74, shoulder],
  [axis, apex],
  [0.86, shoulder],
  [0, shoulder],
]

function doorway(k: Kit, base: number, floor: number) {
  const step = floor + 0.17,
    head = 2.18
  // Two tiled steps, then jambs with block feet, a lintel and the pediment.
  k.box(axis, (base + step) / 2, 0.12, 1.72, step - base, 0.5, 'stock:#c4745c')
  k.box(axis, (base + step - 0.08) / 2, 0.26, 1.84, step - 0.08 - base, 0.5, 'stock:#b56a55')
  for (const s of both) {
    k.box(axis + s * 0.985, (base + head) / 2, 0.01, 0.42, head - base, 0.16, dressed)
    k.box(axis + s * 1.0, (base + 0.84) / 2, 0.04, 0.48, 0.84 - base, 0.24, dressed)
    k.box(axis + s * 1.0, 0.87, 0.03, 0.46, 0.07, 0.2, dressed)
  }
  k.box(axis, 2.37, 0.01, 2.39, 0.38, 0.16, dressed)
  k.box(axis, 2.6, 0.09, 2.62, 0.08, 0.32, dressed)
  k.tri([axis - 1.16, 2.63, 0.09], [axis + 1.16, 2.63, 0.09], [axis, 3.27, 0.09], dressed)
  for (const s of both) {
    rake(k, [axis, 3.33], [axis + s * 1.36, 2.63], 0.12, 0.11, 0.38, dressed)
    rake(k, [axis, 3.39], [axis + s * 1.38, 2.68], 0.15, 0.05, 0.44, '#908468', 0.02)
  }
  const cutLetters = {
    font: "'Gill Sans','Trebuchet MS',Arial,sans-serif",
    weight: 400,
    border: false,
    pixelsPerMetre: 280,
  }
  k.sign(axis, 2.38, 0.096, 2.24, 0.26, 'Goods Entrance.', 'transparent', '#6d5d42', 0, {
    ...cutLetters,
    smallCaps: true,
    height: 0.94,
  })
  k.sign(axis, 2.86, 0.096, 0.62, 0.28, '1915', 'transparent', '#6d5d42', 0, { ...cutLetters, height: 0.96 })
  const o: Hole = { x: axis, w: 1.55, sill: base + 0.02, head }
  reveal(k, ring(o), 0, -0.16, dressed)
  face(k, ring(o), -0.16, '#e9e4d8')
  leaves(k, axis, step, 1.44, head - step - 0.07, -0.1, 2, timber, [
    [0.1, 0.72, false],
    [0.8, 1.86, true],
  ])
  // Coloured glass runs round the edge of the right-hand pane.
  const x = axis + 0.36,
    y = step + 1.33
  for (const s of both) {
    k.box(x + s * 0.215, y, -0.078, 0.045, 1.0, 0.008, '#4a4a8c')
    k.box(x, y + s * 0.48, -0.077, 0.43, 0.045, 0.008, '#3f5f8c')
  }
  k.box(axis + 0.4, step + 0.76, -0.06, 0.26, 0.055, 0.02, 'metal:#c9b27a')
  k.sign(axis + 0.6, step + 0.76, -0.052, 0.1, 0.08, '2A', 'transparent', '#d8b969', 0, {
    border: false,
    height: 0.9,
    pixelsPerMetre: 700,
  })
  for (const s of both) k.ball(axis + s * 0.1, step + 0.78, -0.05, 0.03, 0.03, 0.03, 'metal:#cbb88a')
}

/** White window of square lights, one above another. */
function ladder(k: Kit, o: Hole, lights: number, z: number, bar = 0.055) {
  const h = o.head - o.sill,
    y = (o.sill + o.head) / 2
  k.box(o.x, y, z, o.w, h, 0.03, pane)
  for (const s of both) k.box(o.x + s * (o.w / 2 - bar / 2), y, z + 0.03, bar, h, 0.06, frame)
  for (let i = 0; i <= lights; i++)
    k.box(o.x, o.sill + bar / 2 + (i * (h - bar)) / lights, z + 0.032, o.w, bar, 0.06, frame)
}

function gableFront(k: Kit, base: number, floor: number) {
  const tall = both.map((s): Hole => ({ x: axis + s * 2.03, w: 0.54, sill: 1.26, head: 3.28 }))
  const lights = both.flatMap((s) =>
    [1.7, 2.16, 2.62].map((d): Hole => ({ x: axis + s * d, w: 0.35, sill: 0.2, head: 0.64 }))
  )
  const door: Hole = { x: axis, w: 1.55, sill: base + 0.02, head: 2.18 }
  cut(
    k,
    [[0, base], [hall, base], ...outline],
    [...tall, door, ...lights].map((o) => ring(o)),
    brick
  )
  for (const o of tall) {
    reveal(k, ring(o), 0.03, -0.1, dressed)
    ladder(k, o, 4, -0.1)
    // Broad stone frame with a sill of the same width.
    for (const s of both) {
      k.box(o.x + s * 0.345, 2.27, 0.01, 0.15, 2.34, 0.12, dressed)
      k.box(o.x, 2.27 + s * 1.09, 0.01, 0.84, 0.16, 0.13, dressed)
    }
    k.box(o.x, 1.12, 0.03, 0.88, 0.05, 0.17, dressed)
  }
  for (const o of lights) {
    reveal(k, ring(o), 0.06, -0.12, dressed)
    ladder(k, o, 1, -0.12, 0.035)
  }
  // Stone basement with a moulded top, cut for three lights on each side.
  for (const s of both) {
    const inner = axis + s * 1.24,
      outer = s < 0 ? 0 : hall
    const l = Math.min(inner, outer),
      r = Math.max(inner, outer)
    k.box((l + r) / 2, 0.79, 0.05, r - l, 0.11, 0.16, dressed)
    k.box((l + r) / 2, 0.69, 0.02, r - l, 0.1, 0.08, dressed)
    k.box((l + r) / 2, (base + 0.2) / 2, 0.02, r - l, 0.2 - base, 0.08, dressed)
    const edges = [
      l,
      ...lights.filter((o) => o.x > l && o.x < r).flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]),
    ]
      .concat(r)
      .sort((a, b) => a - b)
    for (let i = 0; i < edges.length; i += 2)
      k.box((edges[i] + edges[i + 1]) / 2, 0.42, 0.02, edges[i + 1] - edges[i], 0.44, 0.08, dressed)
  }
  for (const x of [0.22, hall - 0.22]) k.box(x, (0.85 + 4.12) / 2, 0.02, 0.44, 3.27, 0.09, brick)
  doorway(k, base, floor)
  for (let i = 1; i < outline.length; i++)
    rake(k, outline[i], outline[i - 1], -0.12, 0.13, 0.4, stone, 0.06, 0.05)
  // Cable looped over the right-hand window.
  const cable: Vec2[] = [
    [axis + 1.3, 1.95],
    [axis + 1.32, 2.9],
    [axis + 1.6, 3.42],
    [axis + 2.1, 3.5],
    [hall + 0.05, 3.42],
  ]
  for (let i = 1; i < cable.length; i++) k.rod(...cable[i - 1], 0.075, ...cable[i], 0.075, 0.012, black, 5)
}

/** Street wall of the wing, a course behind the gable, with its own parapet. */
function wingFront(k: Kit, base: number) {
  const z = -0.05,
    { top } = hallWing
  const holes = [7.23, 9.27].map((x): Hole => ({ x, w: 0.5, sill: 1.34, head: 2.8 }))
  cut(
    k,
    [
      [hall, base],
      [front, base],
      [front, top],
      [hall, top],
    ],
    holes.map((o) => ring(o)),
    brick,
    z
  )
  for (const o of holes) {
    reveal(k, ring(o), z, z - 0.05, brick)
    ladder(k, o, 3, z - 0.05, 0.085)
    k.box(o.x, o.sill - 0.03, z + 0.03, 0.58, 0.06, 0.12, frame)
  }
  const mid = (hall + front) / 2,
    w = front - hall
  k.box(mid, 3.33, z + 0.05, w, 0.08, 0.16, stone)
  k.box(mid, 3.27, z + 0.03, w, 0.05, 0.1, 'stock:#b56a55')
  k.box(mid, top + 0.04, z - 0.1, w, 0.11, 0.36, stone)
  k.rod(hall + 0.05, 3.42, z + 0.03, front, 3.4, z + 0.03, 0.014, black, 5)
  downpipe(k, front - 0.12, 3.3, 0.06, black, z + 0.09)
  // Two telephone cabinets stand against the wall in every view since 2015.
  if (k.scope === 'building') return
  terrain(k, () => {
    for (const [i, x] of hallWing.cabinets.entries()) {
      const tint = ['#3f4a41', '#4b3b36'][i]
      k.box(x, 0.06, 0.24, 1.34, 0.2, 0.5, '#8d8a84')
      k.box(x, 0.72, 0.24, 1.28, 1.16, 0.44, tint)
      k.box(x, 1.32, 0.24, 1.36, 0.07, 0.52, tint)
      k.box(x, 0.72, 0.465, 0.02, 1.1, 0.01, '#22201f')
      for (const s of both) k.box(x + s * 0.12, 0.8, 0.468, 0.03, 0.1, 0.015, '#22201f')
    }
  })
}

const model: BuildingDetail = {
  id: 'w134707628',
  name: '1915 hall, 2A Tenison Road',
  aliases: ['2A Tenison Road', '2 Tenison Road', 'Goods Entrance, Tenison Road'],
  view: [1316.4, 445.4, 1310.2, 440.4, 2.6],
  wall: brick,
  roof: slate,
  eaves: south,
  roofRise: ridge - south,
  mass(k, site) {
    const p = site.points
    between(k, site, p[0], mill, (w, base, ground) => {
      const outdoors = k.scope === 'district'
      k.at(-w / 2, 0, 0, 0, () => {
        const floor = ground(axis - w / 2)
        gableFront(k, base, floor)
        wingFront(k, base)
        if (outdoors) {
          const { w: mapped, reach } = frontage(site, 0)
          apron(k, -0.9, front + 0.05, 0, (x) => reach(x - mapped / 2), 'flags:#c3b9aa')
        }
        // Back of the gable where it stands above the slates.
        k.at(0, 0, -0.26, Math.PI, () =>
          cut(k, [[-hall, 3.3], [0, 3.3], ...outline.map(([x, y]): Vec2 => [-x, y]).reverse()], [], brick)
        )
        // Both sides lean north with the plot, so take the slates to its corners.
        const l: Point = [-0.12, south - 0.05, -0.26],
          a: Point = [0.76, south - 0.05, -9.24],
          r: Point = [hall + 0.12, north - 0.05, -0.26],
          b: Point = [7.98, north - 0.05, -8.32]
        const top: Point = [axis, ridge, -0.26],
          end: Point = [4.42, ridge, -8.8]
        plane(k, [r, b, end, top], slate)
        plane(k, [a, l, top, end], slate)
        k.rod(...top, ...end, 0.07, 'slate:#7f7a78', 8)
        // A long strip of patent glazing covers the top of the north slope.
        const at = (t: number, f: number): Point =>
          [0, 1, 2].map((i) => {
            const high = top[i] + (end[i] - top[i]) * t,
              low = r[i] + (b[i] - r[i]) * t
            return high + (low - high) * f + (i === 1 ? 0.06 : 0)
          }) as Point
        const lay = (t: number, u: number, f: number, g: number, lift: number, tint: string) => {
          const q = ([x, y, z]: Point): Point => [x, y + lift, z]
          const [A, B, C, D] = [q(at(t, g)), q(at(u, g)), q(at(u, f)), q(at(t, f))]
          plane(k, [A, B, C, D], tint)
          return [A, B, C, D]
        }
        lay(0.03, 0.97, 0.03, 0.43, 0, 'glass:#a9b6bb')
        for (let i = 0; i <= 11; i++) {
          const t = 0.03 + (0.94 * i) / 11
          k.rod(...at(t, 0.03), ...at(t, 0.43), 0.03, '#d3d6d5', 5)
        }
        for (const f of [0.03, 0.43]) k.rod(...at(0.03, f), ...at(0.97, f), 0.04, '#c5c8c8', 5)
        lay(0.1, 0.24, 0.52, 0.82, 0, 'glass:#a9b6bb')
        for (const f of [0.52, 0.82]) k.rod(...at(0.1, f), ...at(0.24, f), 0.035, '#d3d6d5', 5)
        for (const t of [0.1, 0.17, 0.24]) k.rod(...at(t, 0.52), ...at(t, 0.82), 0.035, '#d3d6d5', 5)
      })
    })
    // The wing has a flat felt roof behind the parapet. It is not on the map.
    const point = (u: number, d: number): Vec2 => {
      const l = Math.hypot(mill[0] - p[0][0], mill[1] - p[0][1])
      const x = (mill[0] - p[0][0]) / l,
        z = (mill[1] - p[0][1]) / l
      return [p[0][0] + u * x + d * z, p[0][1] + u * z - d * x]
    }
    const inner = point(hall + 0.05, 0.05),
      back = point(...hallWing.back),
      far: Vec2 = [millRear[0] + 0.3, millRear[1] + 0.2]
    k.tri([inner[0], 3.32, inner[1]], [mill[0], 3.32, mill[1]], [far[0], 3.32, far[1]], 'metal:#77797b')
    k.tri([inner[0], 3.32, inner[1]], [far[0], 3.32, far[1]], [back[0], 3.32, back[1]], 'metal:#77797b')
    const rear: [Vec2, Vec2][] = [
      [far, back],
      [back, p[3]],
    ]
    for (const [i, [a, b]] of rear.entries())
      between(k, site, a, b, (w, base) => {
        // Over the hall the back wall rises into the two unequal slopes.
        const u = w / 2 - 3.62
        cut(
          k,
          i
            ? [
                [-w / 2, base],
                [w / 2, base],
                [w / 2, south],
                [u, ridge],
                [-w / 2, north],
              ]
            : [
                [-w / 2, base],
                [w / 2, base],
                [w / 2, 3.42],
                [-w / 2, 3.42],
              ],
          [],
          gault
        )
        if (!i) k.box(0, 3.45, -0.08, w, 0.08, 0.26, '#8a877f')
        else
          for (const [x, y] of [
            [-w / 2 - 0.05, north - 0.04],
            [w / 2 + 0.05, south - 0.04],
          ])
            rake(k, [u, ridge], [x, y], 0.04, 0.1, 0.1, '#4a4848', -0.03)
      })
    // South side to the alley: gault brick under a low eave. The red brick
    // of the front turns the corner for half a metre. The openings nearest
    // the street follow the 2023 view. The small ones beyond are estimates.
    between(k, site, p[3], p[0], (w, base, ground) => {
      const r = w / 2
      const window: Hole = { x: r - 0.98, w: 0.84, sill: 1.08, head: 2.84 },
        door: Hole = { x: r - 2.55, w: 0.95, sill: base + 0.02, head: 2.1 },
        small = [-3.6, -1.9, -0.2].map((x): Hole => ({ x, w: 0.62, sill: 1.95, head: 2.5 }))
      cut(
        k,
        [
          [-r, base],
          [r - 0.5, base],
          [r - 0.5, south],
          [-r, south],
        ],
        [window, door, ...small].map((o) => ring(o)),
        gault
      )
      k.box(r - 0.25, (base + shoulder) / 2, -0.13, 0.5, shoulder - base, 0.28, brick)
      k.box(r - 0.23, (base + 0.72) / 2, 0.02, 0.48, 0.72 - base, 0.08, dressed)
      k.box(r - 0.23, 0.79, 0.05, 0.5, 0.11, 0.16, dressed)
      k.box(r - 0.25, shoulder + 0.06, -0.12, 0.56, 0.13, 0.4, stone)
      for (const o of [window, ...small]) {
        reveal(k, ring(o), 0, -0.1, gault)
        ladder(k, o, o === window ? 3 : 1, -0.1)
        k.box(o.x, o.sill - 0.04, 0.02, o.w + 0.1, 0.08, 0.14, o === window ? frame : '#8a877f')
      }
      reveal(k, ring(door), 0, -0.14, gault)
      const floor = ground(door.x) + 0.03
      leaves(k, door.x, floor, 0.9, 2.08 - floor, -0.1, 2, '#1f2226', [[0.12, 1.86, false]])
      // White board and black gutter under the slates.
      k.box(-0.25, south - 0.12, 0.05, w - 0.5, 0.2, 0.1, '#e6e3da')
      k.box(-0.25, south - 0.05, 0.16, w - 0.5, 0.1, 0.12, black)
      downpipe(k, r - 3.4, south - 0.1, ground(r - 3.4) + 0.03, black, 0.1)
      // Satellite dish on a short arm.
      k.rod(r - 1.75, 2.95, 0.02, r - 1.75, 3.05, 0.4, 0.02, '#6f7274', 6)
      k.cyl(r - 1.75, 3.08, 0.46, 0.36, 0.3, 0.05, '#7b7e80', 16, Math.PI / 2 - 0.35)
      k.rod(r - 1.75, 2.86, 0.48, r - 1.75, 3.0, 0.82, 0.012, '#6f7274', 5)
    })
    return true
  },
}
export default model
