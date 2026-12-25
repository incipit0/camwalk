import type { Vec2 } from '../../../geo'
import { absolute, terrain, type Kit } from '../../kit'
import { foliage, leafCard } from '../../plants'
import { slope, type Plan, type Side } from '../conduitShell'
import { framed, on, shell, step } from '../huntingdonShell'
import type { Place } from '../placePainters'
import { along, boardFence, pave, sheet, shrub, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import plan, { at56, at58, bollards, plums, shrubs, street, yews } from './plans/churchillHomes'

// Nos. 56 and 58 Storey's Way, Cambridge. No. 56 is by M. H. Baillie Scott, about
// 1923, and is Grade II listed: https://historicengland.org.uk/listing/the-list/list-entry/1068856
// Street fronts, colours, hedge, yews and plums: Storey's Way Photographic Survey,
//   6 April 2016. Openings are scaled from it, to about 0.3 m.
// Roofs, chimneys, flat-roofed parts and trees: Environment Agency 1 m lidar,
//   December 2019. Walls: OpenStreetMap.
// Estimated: garden fronts, sides, upper windows behind the plums, shrubs, fence
//   between the gardens and paving.
type Ring = [u: number, v: number, y: number][]
const soffit = 'matte:#5a4c40',
  lead = 'metal:#6d7376',
  mown = 'grass:#7d9c52',
  flags = 'flags:#8f8a80'
/** Local +X runs from left to right as seen from the street, against u. */
const rect = (u0: number, u1: number, v0: number, v1: number): Plan => [-u1, -u0, v0, v1]
const turn = (ring: Ring) => ring.map(([u, v, y]): P3 => [-u, y, v])

/** Roof planes, each with a level eave first, and the tiles along their hips and ridges. */
function roof(k: Kit, tile: string, planes: Ring[], ridges: [Ring[0], Ring[0]][]) {
  for (const ring of planes) slope(k, turn(ring), tile, soffit)
  for (const [[u, v, y], [U, V, Y]] of ridges) k.rod(-u, y + 0.02, v, -U, Y + 0.02, V, 0.08, tile, 6)
}
/** Gutters along level eaves: from and to, as u and v, then the height and the way out. */
function gutters(k: Kit, paint: string, list: [u: number, v: number, U: number, V: number, y: number][]) {
  for (const [u, v, U, V, y] of list)
    k.at(-(u + U) / 2, y, (v + V) / 2, Math.atan2(V - v, U - u), () => {
      const w = Math.hypot(U - u, V - v)
      k.box(0, -0.02, 0, w, 0.09, 0.12, paint)
      k.box(0, -0.12, 0, w, 0.12, 0.04, soffit)
    })
}
/** Brick stack with caps that step out, and clay pots. */
function chimney(k: Kit, u: number, v: number, [w, d]: Vec2, from: number, top: number, brick: string) {
  const mid = (from + top) / 2
  k.box(-u, mid, v, w, top - from, d, brick)
  for (const [i, out] of [0.06, 0.14, 0.2, 0.1].entries())
    k.box(-u, top - 0.42 + i * 0.12, v, w + out, 0.12, d + out, brick)
  for (const s of [-1, 0, 1]) k.cyl(-u + s * 0.36, top + 0.16, v, 0.11, 0.13, 0.32, '#9c664c', 8)
}
/** Dark casements with leads across the glass and an upright in each light. */
function casement(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  lights: number,
  rows: number,
  frame: string
) {
  const pane = (x: number, y: number, z: number, w: number, h: number, finish: string) =>
    sheet(
      k,
      [
        [x - w / 2, y - h / 2, z],
        [x + w / 2, y - h / 2, z],
        [x + w / 2, y + h / 2, z],
        [x - w / 2, y + h / 2, z],
      ],
      finish
    )
  const mid = y + h / 2,
    size = w / lights
  k.box(x, mid, 0.012, w, h, 0.07, frame)
  k.box(x, y - 0.03, 0.05, w + 0.12, 0.07, 0.14, frame)
  for (let i = 0; i < lights; i++) {
    const at = x - w / 2 + (i + 0.5) * size
    pane(at, mid, 0.052, size - 0.11, h - 0.12, 'glass:#46505a')
    pane(at, mid, 0.058, 0.022, h - 0.12, frame)
  }
  for (let i = 1; i < rows; i++) pane(x, y + (i * h) / rows, 0.058, w - 0.1, 0.022, frame)
}
type Light = [u: number, sill: number, w: number, h: number, lights: number]
/** Leaded casements. Those at the front and back lie along u, the others along v. */
function lights(k: Kit, part: Plan, which: Side, frame: string, arch: string, ...list: Light[]) {
  const across = which === 'front' || which === 'back'
  for (const [u, y, w, h, n] of list)
    on(k, part, which, across ? -u : u, () => {
      casement(k, 0, y, w, h, n, Math.max(3, Math.round(h / 0.28)), frame)
      if (arch) k.box(0, y + h + 0.11, 0.012, w + 0.24, 0.23, 0.04, arch)
    })
}
/** Upright outline with a round head. */
const arched = (w: number, h: number, z: number): P3[] => [
  [-w / 2, -0.1, z],
  [w / 2, -0.1, z],
  ...Array.from({ length: 9 }, (_, i): P3 => {
    const a = (i / 8) * Math.PI
    return [(w / 2) * Math.cos(a), h - w / 2 + (w / 2) * Math.sin(a), z]
  }),
]

const stock = 'stock:#d3bf96',
  rubbed = 'stock:#cda678',
  mottled = 'slate:#b9a58c',
  oak = '#4b4038',
  cream = '#e9e7df'
const no56: NonNullable<Place['homes']>[string] = (k, site) =>
  framed(k, [at56(0, 0), [-0.893, -0.45]], () => {
    const west = rect(0.05, 9.2, 7.1, 10.25),
      main = rect(0.05, 16.75, 0, 7.1),
      east = rect(11.45, 16.75, 7.1, 9.45),
      garden = rect(12.45, 16.8, -2.8, 0),
      lean = rect(16.75, 19, 4.7, 9.2)
    shell(k, west, 5.1, stock, ['front', 'left', 'right'])
    shell(k, main, 4.95, stock, ['back', 'left', 'right'])
    shell(k, rect(9.2, 11.45, 6, 7.1), 4.95, stock, ['front'])
    shell(k, east, 4.95, stock, ['front', 'left', 'right'])
    shell(k, garden, 3.05, stock, ['back', 'left', 'right'])
    shell(k, lean, 2.6, stock, ['front', 'back', 'left'])
    const A: Ring[0] = [4.3, 6.5, 8.6],
      C: Ring[0] = [3.53, 4, 8],
      D: Ring[0] = [4.65, 4, 8],
      E: Ring[0] = [13.75, 4, 8],
      F: Ring[0] = [14.1, 4.35, 7.65],
      G: Ring[0] = [14.1, 6.9, 7.65],
      H: Ring[0] = [7.95, 8.95, 6.3],
      I: Ring[0] = [7.95, 5.7, 6.3]
    roof(
      k,
      mottled,
      [
        [[-0.3, 10.6, 5], [-0.3, -0.3, 5], C, A],
        [[-0.3, 10.6, 5], [6.4, 10.6, 5], A],
        [[6.4, 10.6, 5], [6.4, 7, 5], D, A],
        [C, D, A],
        [[6.4, 7.25, 4.75], [11.2, 7.25, 4.75], F, E, D],
        [[11.2, 7.25, 4.75], [11.2, 9.8, 4.75], G, F],
        [[11.2, 9.8, 4.75], [17, 9.8, 4.75], G],
        [[17, 9.8, 4.75], [17, -0.3, 4.75], E, F, G],
        [[17, -0.3, 4.75], [-0.3, -0.3, 5], C, E],
        [[6.4, 10.5, 4.75], [9.5, 10.5, 4.75], H],
        [[9.5, 10.5, 4.75], [9.5, 7.25, 4.75], I, H],
        [[6.4, 10.5, 4.75], [6.4, 7.25, 4.75], I, H],
        [
          [19.25, 4.45, 2.6],
          [19.25, 9.45, 2.6],
          [16.75, 9.45, 3.55],
          [16.75, 4.45, 3.55],
        ],
      ],
      [
        [[-0.3, 10.6, 5], A],
        [[6.4, 10.6, 5], A],
        [[-0.3, -0.3, 5], C],
        [C, A],
        [D, A],
        [C, E],
        [E, [17, -0.3, 4.75]],
        [E, F],
        [F, G],
        [G, [17, 9.8, 4.75]],
        [G, [11.2, 9.8, 4.75]],
        [H, [9.5, 10.5, 4.75]],
        [H, [6.4, 10.5, 4.75]],
        [H, I],
      ]
    )
    // Lead between the two roofs over the front
    k.box(-6.4, 4.86, 8.8, 0.1, 0.28, 3.5, lead)
    gutters(k, cream, [
      [-0.3, 10.65, 6.4, 10.65, 4.96],
      [6.4, 10.55, 9.5, 10.55, 4.71],
      [9.5, 7.3, 11.2, 7.3, 4.71],
      [11.2, 9.85, 17, 9.85, 4.71],
      [17.05, -0.3, 17.05, 9.8, 4.71],
      [-0.35, -0.3, -0.35, 10.6, 4.96],
      [-0.3, -0.35, 17, -0.35, 4.83],
      [19.3, 4.45, 19.3, 9.45, 2.56],
    ])
    for (const [u, v, top] of [
      [3.8, 10.32, 4.9],
      [11.3, 9.52, 4.65],
      [9.35, 7.17, 4.65],
      [12.2, -0.08, 4.75],
      [0.4, -0.08, 4.85],
    ])
      k.cyl(-u, (top - 0.3) / 2, v, 0.04, 0.04, top + 0.3, cream, 6)
    k.box(-14.6, 3.14, -1.45, 4.6, 0.2, 2.95, lead)
    chimney(k, 12.9, 3.5, [1.45, 0.95], 6.9, 9.7, stock)
    chimney(k, 4.5, 6.5, [1.4, 1], 7.6, 10.2, stock)
    // Box dormer beside the entrance
    k.box(-9, 6.25, 5.75, 1, 1.15, 1.15, lead)
    k.box(-9, 6.87, 5.8, 1.2, 0.1, 1.35, lead)
    k.at(-9, 0, 6.325, 0, () => casement(k, 0, 5.95, 0.86, 0.78, 2, 3, oak))

    lights(
      k,
      west,
      'front',
      oak,
      '',
      [7.6, 3.75, 1.05, 0.92, 2],
      [1.6, 3.95, 1.15, 0.98, 2],
      [5.3, 3.95, 1.15, 0.98, 2]
    )
    lights(k, east, 'front', oak, '', [14, 3.3, 1.5, 1.28, 2])
    lights(k, east, 'front', oak, rubbed, [13.4, 1.1, 1.15, 1.35, 2], [15.4, 1.1, 1.15, 1.35, 2])
    lights(
      k,
      main,
      'back',
      oak,
      '',
      [2.3, 3.5, 1.6, 1.15, 3],
      [6.2, 3.5, 1.6, 1.15, 3],
      [10.2, 3.5, 1.6, 1.15, 3]
    )
    lights(k, main, 'back', oak, '', [14.6, 3.6, 1.9, 1.05, 4])
    lights(
      k,
      main,
      'back',
      oak,
      rubbed,
      [2.3, 0.95, 1.7, 1.35, 3],
      [6.2, 0.95, 2.1, 1.35, 4],
      [10.2, 0.95, 1.6, 1.35, 3]
    )
    lights(k, main, 'right', oak, '', [3.4, 3.7, 1.1, 1, 2], [3.4, 1.1, 1.1, 1.3, 2])
    lights(k, main, 'left', oak, '', [2.6, 3.4, 1.1, 1.1, 2], [2.6, 1.1, 1.1, 1.3, 2])
    lights(k, lean, 'front', oak, rubbed, [17.9, 1.2, 0.9, 1, 2])
    on(k, garden, 'back', -14.6, () => {
      for (const s of [-1, 1]) {
        casement(k, s * 0.62, 0.06, 1.14, 2.25, 2, 6, oak)
        casement(k, s * 1.55, 0.5, 0.5, 1.8, 1, 5, oak)
      }
      k.box(0, 2.45, 0.012, 3.8, 0.23, 0.04, rubbed)
      k.box(0, -0.12, 0.3, 3, 0.2, 0.6, flags)
    })
    on(k, west, 'front', -7.6, () => {
      const y = step(k, site)
      sheet(k, arched(1.62, 2.86, 0.02), rubbed)
      sheet(k, arched(1.18, 2.64, 0.035), '#2f261f')
      sheet(k, arched(1.06, 2.56, 0.05), '#4a3326')
      for (let i = -2; i <= 2; i++) k.box(i * 0.17, 1.2, 0.077, 0.014, 2.36 - i * i * 0.07, 0.006, '#2c1f18')
      for (const h of [0.6, 1.75]) k.box(-0.2, h, 0.082, 0.62, 0.05, 0.012, '#2a2826')
      k.box(0.38, 1.1, 0.1, 0.05, 0.16, 0.05, '#2a2826')
      // Lantern
      k.box(0, 3.12, 0.1, 0.05, 0.05, 0.2, '#2a2826')
      k.box(0, 2.98, 0.2, 0.17, 0.26, 0.17, 'glass:#d9cfae')
      k.box(0, 3.13, 0.2, 0.23, 0.05, 0.23, '#2a2826')
      k.box(0, y / 2 - 0.12, 0.35, 1.7, 0.24, 0.7, flags)
    })
    // Canted bay under a lead roof
    on(k, west, 'front', -2.35, () => {
      const [w, deep, wide] = [0.66, 0.5, 1.15]
      const faces: [Vec2, Vec2][] = [
        [
          [-wide, 0],
          [-w, deep],
        ],
        [
          [-w, deep],
          [w, deep],
        ],
        [
          [w, deep],
          [wide, 0],
        ],
      ]
      for (const [[a, b], [c, d]] of faces)
        k.at((a + c) / 2, 0, (b + d) / 2, Math.atan2(b - d, c - a), () => {
          const s = Math.hypot(c - a, d - b)
          k.box(0, 0.12, -0.08, s, 1.5, 0.16, stock)
          casement(k, 0, 0.9, s, 1.62, s > 1 ? 3 : 2, 6, oak)
        })
      const over = (y: number, out: number): P3[] => [
        [-wide - out, y, 0],
        [-w - out * 0.6, y, deep + out],
        [w + out * 0.6, y, deep + out],
        [wide + out, y, 0],
      ]
      const [low, high] = [over(2.56, 0.1), over(2.85, -0.12)]
      for (let i = 0; i < 3; i++) sheet(k, [low[i], low[i + 1], high[i + 1], high[i]], lead)
      sheet(k, high, lead)
      sheet(k, [...low].reverse(), soffit)
    })
  })

const red = 'brick:#cfa08c',
  boarded = '#ecebe6',
  brown = 'slate:#87725f',
  dark = '#3b332d',
  door58 = '#7c5440'
/** White boards over the brick, flared at their foot, with the shadow under each board. */
function boards(k: Kit, w: number, top: number) {
  const [foot, flare, out] = [2.72, 3.3, 0.24]
  k.box(0, (flare + top) / 2, -0.06, w + 0.08, top - flare, 0.2, boarded)
  const ring = (y0: number, z0: number, y1: number, z1: number): P3[] => [
    [-w / 2 - z0, y0, z0],
    [w / 2 + z0, y0, z0],
    [w / 2 + z1, y1, z1],
    [-w / 2 - z1, y1, z1],
  ]
  sheet(k, ring(foot, out, flare, 0.04), boarded)
  sheet(k, ring(foot, 0, foot, out), soffit)
  for (let y = foot + 0.19; y < top - 0.06; y += 0.19) {
    const z = y < flare ? out - ((out - 0.04) * (y - foot)) / (flare - foot) : 0.04
    sheet(k, ring(y, z + 0.004, y + 0.018, z + 0.004), '#b9b7b0')
  }
}
const no58: NonNullable<Place['homes']>[string] = (k, site) =>
  framed(k, [at58(0, 0), [-0.896, -0.444]], () => {
    const body = rect(0, 13.5, 0, 8.7),
      end = rect(13.5, 17.65, 2.1, 8.7),
      all = rect(0, 17.65, 0, 8.7)
    const [front, back] = [4.75, 4.55]
    shell(k, all, 2.8, red, ['front'])
    shell(k, body, 2.8, red, ['back', 'right'])
    shell(k, end, 2.8, red, ['back', 'left'])
    for (const [part, which, top] of [
      [all, 'front', front],
      [body, 'back', back],
      [body, 'right', 4.7],
      [end, 'back', back],
      [end, 'left', 4.6],
    ] as [Plan, Side, number][]) {
      const [x0, x1, z0, z1] = part,
        across = which === 'front' || which === 'back'
      on(k, part, which, across ? (x0 + x1) / 2 : (z0 + z1) / 2, () =>
        boards(k, across ? x1 - x0 : z1 - z0, top)
      )
    }
    // The ridge, the hip at the west end and the steeper slope over the notch
    const R: Ring[0] = [3.6, 4.6, 7.5],
      S: Ring[0] = [13.5, 4.6, 7.5],
      T: Ring[0] = [17.95, 4.6, 7.5],
      f = 9.05,
      low = 4.5,
      rise = (7.5 - low) / (f - 4.6)
    const at = (y: number) => f - (y - low) / rise,
      behind = (y: number) => -0.35 + ((y - 4.3) / (7.5 - 4.3)) * 4.95
    const [u0, u1, um, eave] = [7.9, 12.5, 10.2, 4.85]
    roof(
      k,
      brown,
      [
        [[-0.35, f, low], [17.95, f, low], T, R],
        [[-0.35, -0.35, 4.3], [13.5, -0.35, 4.3], S, R],
        [[-0.35, f, low], [-0.35, -0.35, 4.3], R],
        [[13.5, 1.75, 4.3], [17.95, 1.75, 4.3], T, S],
        // Cross gable, front then back
        [
          [u0 - 0.3, f + 0.05, eave - 0.33],
          [u0 - 0.3, at(eave - 0.33), eave - 0.33],
          [um, at(7.45), 7.45],
          [um, f + 0.05, 7.45],
        ],
        [
          [u1 + 0.3, f + 0.05, eave - 0.33],
          [u1 + 0.3, at(eave - 0.33), eave - 0.33],
          [um, at(7.45), 7.45],
          [um, f + 0.05, 7.45],
        ],
        [
          [u0 - 0.3, -0.4, eave - 0.33],
          [u0 - 0.3, behind(eave - 0.33), eave - 0.33],
          [um, behind(7.45), 7.45],
          [um, -0.4, 7.45],
        ],
        [
          [u1 + 0.3, -0.4, eave - 0.33],
          [u1 + 0.3, behind(eave - 0.33), eave - 0.33],
          [um, behind(7.45), 7.45],
          [um, -0.4, 7.45],
        ],
      ],
      [
        [R, T],
        [R, [-0.35, f, low]],
        [R, [-0.35, -0.35, 4.3]],
        [
          [um, f + 0.05, 7.45],
          [um, -0.4, 7.45],
        ],
      ]
    )
    for (const [z, y0, s] of [
      [8.74, front, 1],
      [-0.04, back, -1],
    ]) {
      const ring: P3[] = [
        [-u1, y0 - 0.1, z],
        [-u0, y0 - 0.1, z],
        [-u0, eave, z],
        [-um, 7.4, z],
        [-u1, eave, z],
      ]
      sheet(k, s > 0 ? ring : ring.reverse(), boarded)
      k.at(-um, 0, z + s * 0.006, s > 0 ? 0 : Math.PI, () => {
        for (let y = eave + 0.19; y < 7.2; y += 0.19) {
          const w = ((7.4 - y) / (7.4 - eave)) * 2.3
          sheet(
            k,
            [
              [-w, y, 0],
              [w, y, 0],
              [w, y + 0.018, 0],
              [-w, y + 0.018, 0],
            ],
            '#b9b7b0'
          )
        }
      })
      for (const t of [-1, 1]) {
        const [a, b]: P3[] = [
          [-um + t * 2.6, eave - 0.42, z + s * 0.3],
          [-um, 7.36, z + s * 0.3],
        ]
        const pair: P3[] =
          t * s < 0
            ? [a, [a[0], a[1] - 0.22, a[2]], [b[0], b[1] - 0.24, b[2]], b]
            : [b, [b[0], b[1] - 0.24, b[2]], [a[0], a[1] - 0.22, a[2]], a]
        sheet(k, pair, dark)
      }
    }
    // Gable at the east end, and the step in the roof above the notch
    sheet(
      k,
      turn([
        [17.69, 2.1, 4.4],
        [17.69, 8.7, 4.5],
        [17.69, 8.7, 4.7],
        [17.69, 4.6, 7.4],
        [17.69, 2.1, 4.6],
      ]),
      boarded
    )
    sheet(
      k,
      turn([
        [13.52, -0.3, 4.25],
        [13.52, 1.75, 4.25],
        [13.52, 4.6, 7.45],
      ]),
      boarded
    )
    gutters(k, dark, [
      [-0.35, f + 0.05, u0 - 0.3, f + 0.05, low - 0.04],
      [u1 + 0.3, f + 0.05, 17.9, f + 0.05, low - 0.04],
      [-0.4, -0.35, -0.4, f, 4.36],
      [-0.35, -0.4, u0 - 0.3, -0.4, 4.26],
      [u1 + 0.3, -0.4, 13.5, -0.4, 4.26],
      [13.5, 1.7, 17.9, 1.7, 4.26],
    ])
    chimney(k, 10.7, 5, [0.95, 0.7], 6.9, 8.5, red)
    lights(
      k,
      all,
      'front',
      dark,
      '',
      [3, 3.4, 1.2, 0.95, 2],
      [7, 3.4, 1.2, 0.95, 2],
      [10.2, 3.5, 1.7, 1.15, 3],
      [16, 3.4, 1.7, 0.95, 3]
    )
    lights(
      k,
      all,
      'front',
      dark,
      '',
      [16.4, 1, 1.7, 1.3, 3],
      [11.85, 1.45, 1.6, 0.8, 3],
      [7.05, 1, 1.6, 1.3, 3],
      [5, 1.05, 1.1, 1.2, 2],
      [3.5, 1.05, 0.45, 1.2, 1]
    )
    lights(
      k,
      body,
      'back',
      dark,
      '',
      [2.5, 3.4, 1.7, 1, 3],
      [6, 3.4, 1.2, 1, 2],
      [10.2, 3.5, 1.7, 1.1, 3],
      [2.5, 0.95, 1.8, 1.35, 3],
      [10.4, 0.95, 1.8, 1.35, 3]
    )
    lights(k, end, 'back', dark, '', [15.4, 3.35, 1.7, 0.8, 3])
    lights(k, body, 'right', dark, '', [4.4, 3.4, 1.2, 1, 2])
    lights(k, end, 'left', dark, '', [6.4, 3.4, 1.2, 1, 2])
    on(k, body, 'back', -6.2, () => {
      for (const s of [-1, 1]) casement(k, s * 0.55, 0.06, 1, 2.2, 2, 5, dark)
      k.box(0, -0.12, 0.3, 2.4, 0.2, 0.6, flags)
    })
    // Garage
    on(k, all, 'front', -1.55, () => {
      k.box(0, 0.98, 0.01, 2.62, 2.12, 0.05, '#4c2a1d')
      for (const s of [-1, 1]) {
        k.box(s * 0.625, 0.96, 0.045, 1.21, 1.98, 0.04, door58)
        for (const y of [0.3, 0.95, 1.6]) k.box(s * 0.625, y, 0.07, 1.15, 0.09, 0.02, door58)
        for (const x of [0.2, 0.62, 1.04]) k.box(s * x, 0.95, 0.067, 0.012, 1.9, 0.01, '#3f2116')
      }
    })
    // Porch: dwarf walls, posts and a lean-to of tiles under the boards
    on(k, all, 'front', -9.4, () => {
      const y = step(k, site)
      for (const s of [-1, 1]) {
        k.box(s * 1.1, 0.3, 0.6, 0.215, 1.3, 1.2, red)
        k.box(s * 1.1, 0.98, 0.6, 0.27, 0.07, 1.26, red)
        k.box(s * 1.1, 1.62, 1.12, 0.11, 1.24, 0.11, dark)
        k.box(s * 1.1, 2.24, 0.66, 0.1, 0.12, 1.1, dark)
      }
      k.box(0, 2.24, 1.14, 2.35, 0.14, 0.1, dark)
      const tiles: P3[] = [
        [-1.4, 2.28, 1.42],
        [1.4, 2.28, 1.42],
        [1.4, 2.98, 0.14],
        [-1.4, 2.98, 0.14],
      ]
      slope(k, tiles, brown, soffit)
      for (const s of [-1, 1]) k.box(s * 1.38, 2.55, 0.78, 0.03, 0.12, 1.45, dark, 0.5)
      k.box(0, y - 0.03, 0.62, 2, 0.2, 1.24, 'pavers:#9a6a54')
      k.box(-0.1, 1.05, 0.03, 1.02, 2.14, 0.06, dark)
      k.box(-0.1, 1.02, 0.065, 0.88, 2.02, 0.03, '#22302c')
      k.box(-0.1, 1.55, 0.085, 0.4, 0.5, 0.012, 'glass:#5b666c')
      k.box(0.22, 1, 0.1, 0.05, 0.1, 0.05, 'metal:#b9b4a6')
      casement(k, 0.72, 0.75, 0.5, 1.35, 1, 5, dark)
    })
    // Downpipe across the brick to the water butt
    on(k, all, 'front', -13.7, () => {
      const run: P3[] = [
        [-0.8, 4.5, 0.12],
        [-0.8, 3.3, 0.12],
        [-0.8, 2.66, 0.31],
        [0.62, 1.5, 0.12],
        [0.62, 1.05, 0.12],
      ]
      run.slice(1).forEach((q, i) => k.rod(...run[i], ...q, 0.035, '#26282a', 6))
      k.cyl(0.72, 0.5, 0.36, 0.29, 0.25, 1.1, '#3f5a48', 12)
      k.cyl(0.72, 1.07, 0.36, 0.3, 0.3, 0.05, '#35493c', 12)
    })
    // Flat-roofed garage and garden room
    const shed = rect(17.75, 20.5, 0.4, 5),
      room = rect(12.5, 17.5, -2, 2.1)
    shell(k, shed, 2.35, 'matte:#7a6653', ['front', 'left', 'back'])
    on(k, shed, 'front', -19.1, () => {
      for (const s of [-1, 1]) {
        k.box(s * 0.6, 0.95, 0.02, 1.16, 2, 0.05, door58)
        for (const y of [0.3, 1.6]) k.box(s * 0.6, y, 0.05, 1.1, 0.1, 0.02, door58)
      }
    })
    shell(k, room, 2.35, red, ['back', 'left', 'right'])
    lights(k, room, 'back', dark, '', [13.9, 0.9, 1.7, 1.25, 3], [16.1, 0.9, 1.7, 1.25, 3])
    lights(k, room, 'left', dark, '', [0, 0.9, 1.5, 1.25, 2])
    for (const [[x0, x1, z0, z1], out] of [
      [shed, 0.12],
      [room, 0.1],
    ] as [Plan, number][])
      k.box((x0 + x1) / 2, 2.43, (z0 + z1) / 2, x1 - x0 + 2 * out, 0.18, z1 - z0 + 2 * out, lead)
  })

/** A spreading tree in purple leaf. The trees of a plan come in green only. */
function plum(k: Kit, [x, z]: Vec2, seed: number) {
  const bark = '#6a5a54',
    ground = k.ground(x, z),
    { tints, light = 1 } = foliage('#96554b')
  absolute(k, () => {
    k.cyl(x, ground + 0.9, z, 0.13, 0.19, 2.2, bark, 10)
    k.ball(x, ground + 1.98, z, 0.135, 0.12, 0.135, bark)
    const tips: P3[] = []
    for (let i = 0; i < 6; i++) {
      const a = seed + i * 1.05,
        out = i % 2 ? 1.5 : 1.05,
        [c, s] = [Math.cos(a), Math.sin(a)]
      const fork: P3 = [x + c * out * 0.8, ground + 3.2 + (i % 3) * 0.2, z + s * out * 0.8]
      k.rod(x, ground + 1.85, z, ...fork, 0.07, bark, 6)
      for (const turn of [-0.45, 0.4]) {
        const tip: P3 = [
          x + Math.cos(a + turn) * out * 1.7,
          ground + 4.5 + ((i * 3) % 4) * 0.25,
          z + Math.sin(a + turn) * out * 1.7,
        ]
        k.rod(...fork, ...tip, 0.035, bark, 5)
        tips.push(tip)
      }
    }
    // Sprays round the ends of the branches, then over the whole crown
    const count = 620
    for (let i = 0; i < count; i++) {
      const v = ((i + 0.5) / count) * 2 - 1,
        a = seed + i * 2.39996,
        flat = Math.sqrt(1 - v * v),
        deep = 0.62 + 0.38 * ((i * 0.618) % 1)
      let p: P3 = [
        Math.cos(a) * flat * 3.2 * deep,
        4.55 + (v > 0 ? 1.75 : 1.35) * v * deep,
        Math.sin(a) * flat * 3.2 * deep,
      ]
      if (i % 3 === 0) {
        const tip = tips[(i / 3) % tips.length]
        p = [
          tip[0] - x + Math.cos(a) * flat * 0.8,
          tip[1] - ground + v * 0.6,
          tip[2] - z + Math.sin(a) * flat * 0.8,
        ]
      }
      const reach = 0.72 + 0.4 * ((i * 0.7549) % 1),
        lift = 0.25 + 0.55 * ((i * 0.5698) % 1),
        aim = a + (((i * 0.3247) % 1) - 0.5) * 1.8,
        [c, s] = [Math.cos(aim), Math.sin(aim)],
        w = 0.2 * reach
      const bright = light * (0.66 + 0.2 * (v + 1))
      leafCard(
        k,
        (across, along) => [
          x + p[0] + c * reach * (along - 0.3) - s * w * across,
          ground + p[1] + lift * reach * (along - 0.3) + (i % 2 ? 0.35 : -0.35) * w * across,
          z + p[2] + s * reach * (along - 0.3) + c * w * across,
        ],
        tints[i % tints.length],
        [0.8 * bright, 1.12 * bright]
      )
    }
  })
}

const clipped = {
  rough: 0.05,
  core: ['#82a052', '#7a984c'],
  tints: ['#c6d894', '#d3e0a2', '#b4c983'],
  sprays: 9,
  size: 0.44,
}
const yew = {
  rough: 0.04,
  core: ['#5b7f4c', '#527645'],
  tints: ['#9cb98a', '#8aab7a', '#a9c295'],
  sprays: 8,
  size: 0.42,
}
const place: Place = {
  *paint(k) {
    // Lawns and paths
    const line = -4.92
    pave(k, [at56(-0.2, 10.3), at56(16.8, 9.5), street(156, line), street(175.4, line)], -0.03, mown)
    pave(
      k,
      [at58(-1.4, 8.6), at58(17.7, 8.8), at58(23, 8.8), street(132.3, line), street(155, line)],
      -0.03,
      mown
    )
    pave(k, [at56(0, 0), at56(0, -61), at56(18.7, -61), at56(18.7, 0)], -0.03, mown)
    pave(k, [at58(0, 0), at58(-1.2, -61), at58(19.5, -61), at58(20.5, 0)], -0.03, mown)
    yield
    pave(k, [at56(1, -2.8), at56(12.3, -2.8), at56(12.3, 0), at56(1, 0)], -0.018, flags)
    pave(k, [at58(1.5, -2.6), at58(12.3, -2.6), at58(12.3, 0), at58(1.5, 0)], -0.018, flags)
    // Broken flags to the door of No. 56
    for (let i = 0; i < 9; i++) {
      const [v, V] = [10.9 + i * 1.02, 11.9 + i * 1.02],
        slip = 0.06 * ((i * 5) % 3) - 0.06
      pave(
        k,
        [at56(7 + slip, v), at56(8.2 + slip, v + 0.06), at56(8.2 - slip, V), at56(7 - slip, V - 0.05)],
        -0.014,
        i % 2 ? flags : 'flags:#9b958a'
      )
    }
    pave(k, [at58(8.95, 9.9), at58(10.05, 9.9), at58(10.05, 18.2), at58(8.95, 18.2)], -0.016, 'pavers:#a56a52')
    pave(k, [at58(-0.9, 8.75), at58(3.1, 8.75), at58(3.1, 18.2), at58(-0.9, 18.2)], -0.016, 'asphalt:#c6c1b5')
    yield
    // Clipped to upright blocks as high as the eaves
    for (const u of yews) {
      thicket(k, [at56(u + 1.1, 12.3), at56(u - 1.1, 12.3)], 3, 4.6, yew)
      yield
    }
    for (const [name, line, depth, height] of plan.walls) {
      if (name === 'fence') {
        boardFence(k, line, height, '#7b7060')
      } else if (name === 'gate')
        along(k, line, Infinity, (size) => {
          k.box(-size / 2 + 0.55, 0.9, 0, 1.04, 1.8, 0.05, door58)
          for (const y of [0.3, 1.5]) k.box(-size / 2 + 0.55, y, 0.035, 0.98, 0.1, 0.02, door58)
          k.box(size / 2 - 0.46, 0.85, 0, 0.92, 1.75, 0.04, 'matte:#a5967e')
          for (const x of [-size / 2, -size / 2 + 1.1, size / 2])
            k.box(x, 0.9, 0, 0.1, 1.95, 0.1, 'matte:#5b4a3c')
        })
      else thicket(k, line, depth, height, name.startsWith('clipped') ? clipped : { sprays: 5 })
      yield
    }
    for (const [[x, z], size, tint] of shrubs) shrub(k, x, z, size, tint)
    terrain(k, () => {
      for (const [x, z] of bollards) {
        k.cyl(x, 0.33, z, 0.05, 0.055, 0.74, '#1f2122', 8)
        k.ball(x, 0.72, z, 0.055, 0.04, 0.055, '#1f2122')
      }
    })
    yield
    for (const [p, seed] of plums) {
      plum(k, p, seed)
      yield
    }
  },
  homes: { w148247855: no56, w148247859: no58 },
}
export default place
