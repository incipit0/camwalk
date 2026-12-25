import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  bar,
  box4,
  chimney,
  drawn,
  facade,
  grade,
  iron,
  lights,
  pane,
  slate,
  wall,
  type Opening,
} from '../regional/kingstonTerraces'
import { sheet, type P3 } from '../regional/placeParts'
import { at } from '../regional/places/plans/kingstonStreet'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// White Swan, 107 to 109 Mill Road, a corner public house.
// Kingston Street side: photograph of September 2021,
// https://capturingcambridge.org/projects/sturton-town/kingston-street/
// The spacing of its openings is measured along that view from the south corner.
// Teal ground floor and cream letters: photographs by Indie Cambridge of
// October 2023, taken from the shop across the street.
// Roofs, eaves and the stack on the ridge: Environment Agency 1 m lidar.
// Estimated: the Mill Road front, the rear, and the size of every opening.
const eaves = 6.5,
  ridge = 8.6,
  low = 5.9,
  lowRidge = 8.1,
  band = 3.3
const cream = 'paintedStock:#f0e4c9',
  teal = 'paintedStock:#34525e',
  board = '#2d4a55',
  trim = '#26404a',
  frame = '#dcd9cc'

const sash = (x: number, y: number, w: number, h: number, rest: Partial<Opening> = {}): Opening => ({
  x,
  y,
  w,
  h,
  frame,
  sill: trim,
  glass: ['glass:#35404a', drawn],
  ...rest,
})
const up = ([x, z]: Vec2, y: number): P3 => [x, y, z]
const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Teal below and cream above, with a moulding between. */
function twoTone(k: Kit, w: number, foot: number, top: number, below: Opening[], above: Opening[]) {
  facade(k, box4([0, w], [foot, band]), teal, below)
  facade(k, box4([0, w], [band, top]), cream, above)
  bar(k, [0, w], [band - 0.03, band + 0.05], [0, 0.04], board, 'tb')
}
function sign(k: Kit, x: number, w: number, y: number) {
  bar(k, [x - w / 2, x + w / 2], [y - 0.29, y + 0.29], [0, 0.09], board, 'lrtb')
  k.sign(x, y, 0.105, w - 0.3, 0.46, 'WHITE SWAN', board, '#efe6cf', 0, {
    font: 'Arial,sans-serif',
    weight: 500,
    height: 0.68,
    tracking: 0.04,
    border: false,
  })
}
/** A pair of glazed doors under a light. */
function doors(k: Kit, x: number, y: number, w: number) {
  k.at(x, y, -0.18, 0, () => {
    lights(k, w, 2.7, '#4d6b75', 2, 'glass:#3b444a', 2.1)
    for (const s of [-1, 1]) {
      bar(k, [(s * w) / 4 - w / 4 + 0.07, (s * w) / 4 + w / 4 - 0.07], [0.06, 0.85], [0, 0.045], '#4d6b75', 't')
      bar(k, [s * 0.09 - 0.015, s * 0.09 + 0.015], [0.95, 1.3], [0, 0.1], 'metal:#b9a467', 'lr')
    }
  })
  bar(k, [x - w / 2 - 0.12, x + w / 2 + 0.12], [y - 0.3, y], [-0.18, 0.2], 'stone:#b9b2a4', 'lrt')
}

/** Hipped slate roof over four corners, with deep boarded eaves. */
function hipped(k: Kit, p: Vec2[], run: number) {
  const out = 0.45,
    drop = (out * (ridge - eaves)) / (length(p[0], p[1]) / 2)
  // Corners pushed out along both of their walls.
  const q = p.map((c, i): Vec2 => {
    const [a, b] = [p[(i + 3) % 4], p[(i + 1) % 4]]
    const [m, n] = [length(a, c), length(b, c)]
    return [
      c[0] + (out * (c[0] - a[0])) / m + (out * (c[0] - b[0])) / n,
      c[1] + (out * (c[1] - a[1])) / m + (out * (c[1] - b[1])) / n,
    ]
  })
  const y = eaves - drop
  // p0 to p1 and p2 to p3 are the short ends.
  const [s, n] = [mix(p[0], p[1], 0.5), mix(p[2], p[3], 0.5)],
    long = length(s, n)
  const [S, N] = [up(mix(s, n, run / long), ridge), up(mix(s, n, 1 - run / long), ridge)]
  sheet(k, [up(q[0], y), up(q[1], y), S], slate)
  sheet(k, [up(q[1], y), up(q[2], y), N, S], slate)
  sheet(k, [up(q[2], y), up(q[3], y), N], slate)
  sheet(k, [up(q[3], y), up(q[0], y), S, N], slate)
  k.rod(...S, ...N, 0.08, 'matte:#4f5357', 6)
  for (const [a, b] of [
    [q[0], S],
    [q[1], S],
    [q[2], N],
    [q[3], N],
  ] as [Vec2, P3][])
    k.rod(...up(a, y), ...b, 0.06, 'matte:#4f5357', 6)
  q.forEach((a, i) => {
    const b = q[(i + 1) % 4]
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const w = length(a, b)
      bar(k, [0, w], [y - 0.17, y + 0.01], [-0.02, 0], '#24282a')
      bar(k, [0, w], [y - 0.05, y + 0.05], [0, 0.11], iron, 'tb')
    })
    sheet(k, [up(p[i], y - 0.16), up(p[(i + 1) % 4], y - 0.16), up(b, y - 0.16), up(a, y - 0.16)], '#3a3f40')
  })
}

export default {
  id: 'w134949669',
  name: 'White Swan',
  view: [1499.1, 520.1, 1492.3, 518.2, 3.2],
  wall: cream,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site: Feature) {
    const [p0, p1, p2, p3, p4, p5, p6, p7] = site.points
    // Mill Road front.
    wall(k, site, p1, p2, (w, foot) => {
      const lift = grade(k, site, w / 2) + 0.06,
        mid = w / 2
      const wide = (x: number): Opening => ({
        x,
        y: lift + 0.75,
        w: 2.1,
        h: 1.9,
        kind: 'lights',
        cols: 3,
        transom: 1.35,
        frame,
        sill: trim,
        depth: 0.12,
      })
      twoTone(
        k,
        w,
        foot,
        eaves,
        [wide(1.75), { x: mid, y: lift, w: 1.3, h: 2.7, kind: 'open', depth: 0.18 }, wide(w - 1.75)],
        [1.75, mid, w - 1.75].map((x) => sash(x, 4.25, 1.05, 1.7))
      )
      doors(k, mid, lift, 1.3)
      sign(k, mid, 3.9, 3.42)
      for (const x of [0.12, w - 0.12])
        bar(k, [x - 0.12, x + 0.12], [foot, band - 0.03], [0, 0.05], board, 'lr')
    })
    // Kingston Street side, from the south corner.
    wall(k, site, p2, p3, (w, foot) => {
      const lift = grade(k, site, 5.45) + 0.05
      twoTone(
        k,
        w,
        foot,
        eaves,
        [
          sash(3.25, 1.35, 1.25, 1.65),
          { x: 5.45, y: lift, w: 1.1, h: 2.7, kind: 'open', depth: 0.18 },
          { x: 8.15, y: 1.3, w: 1.1, h: 1.75, kind: 'blind', paint: teal, depth: 0.05, sill: trim },
          sash(10.85, 1.3, 1.35, 1.8, { cols: 2 }),
        ],
        [sash(3.5, 4.2, 1.1, 1.75), sash(8.15, 4.35, 1, 1.6), sash(10.75, 4.3, 1.15, 1.7)]
      )
      doors(k, 5.45, lift, 1.1)
      sign(k, 2.75, 3.6, 3.42)
      k.sign(2.3, 3.92, 0.02, 1.35, 0.17, 'KINGSTON STREET', '#e9e6dc', '#26282a', 0, {
        weight: 600,
        height: 0.6,
        border: false,
      })
      // Notice boards, the vents over the bar and the pipe between the halves.
      bar(k, [1.1, 1.95], [1.25, 2.75], [0, 0.05], '#1d5a45', 'lrtb')
      bar(k, [1.2, 1.85], [2.35, 2.6], [0, 0.06], '#d9d3bd', 'b')
      bar(k, [4.2, 4.6], [1.6, 2.2], [0, 0.04], '#e4e1d6', 'lrtb')
      k.rod(9.2, foot, 0.08, 9.2, eaves - 0.25, 0.08, 0.05, trim, 6)
      bar(k, [0.7, 0.95], [5.05, 5.35], [0, 0.12], '#e8e6df', 'lrtb')
    })
    const plain = (
      a: Vec2,
      b: Vec2,
      top: number,
      panes: [number, number, number, number][] = [],
      door?: number
    ) =>
      wall(k, site, a, b, (w, foot) => {
        facade(
          k,
          box4([0, w], [foot, top]),
          cream,
          door === undefined
            ? []
            : [
                {
                  x: door,
                  y: grade(k, site, door) + 0.08,
                  w: 0.95,
                  h: 2.1,
                  leaf: 2.1,
                  kind: 'door',
                  look: 'boards',
                  paint: board,
                },
              ]
        )
        for (const [x, y, wide, high] of panes) pane(k, x, y, wide, high, frame)
      })
    // North end to the yard, then the rear range round to Mill Road.
    plain(
      p3,
      p4,
      eaves,
      [
        [4.6, 4.1, 0.95, 1.5],
        [7.2, 4.1, 0.95, 1.5],
        [6.9, 1, 1.1, 1.4],
      ],
      4.3
    )
    plain(p4, p5, eaves)
    plain(p5, p6, low, [
      [1.4, 3.7, 0.9, 1.4],
      [3.8, 3.7, 0.9, 1.4],
      [2.6, 1, 1, 1.3],
    ])
    wall(k, site, p6, p7, (w, foot) => {
      facade(
        k,
        [
          [0, foot],
          [w, foot],
          [w, low],
          [w / 2, lowRidge],
          [0, low],
        ],
        cream
      )
      pane(k, w * 0.3, 3.7, 0.95, 1.45, frame)
      pane(k, w * 0.7, 3.7, 0.95, 1.45, frame)
      pane(k, w * 0.5, 1, 1.3, 1.3, frame)
    })
    plain(p7, p0, low, [
      [1.5, 3.7, 0.95, 1.45],
      [3.7, 3.7, 0.95, 1.45],
      [2.6, 1, 1.4, 1.3],
    ])
    plain(p0, p1, eaves)

    hipped(k, [p1, p2, p3, p4], 3.9)
    // Rear roof, running into the west slope of the main one.
    const west = 14.4,
      reach = 11
    const slope = (s: number, t: number, a: Vec2, b: Vec2) => {
      const m = s + ((196.4 - s) * (eaves - low)) / (lowRidge - low)
      const p: P3[] = [
        up(a, low),
        up(b, low),
        up(at(m, west), eaves),
        up(at(t, reach), lowRidge),
        up(mix(p6, p7, 0.5), lowRidge),
      ]
      return p
    }
    const north = slope(192.27, 196.3, p6, p5),
      south = slope(200.6, 196.3, p7, p0)
    sheet(k, [north[1], north[0], north[4], north[3]], slate)
    sheet(k, [north[1], north[3], north[2]], slate)
    sheet(k, [south[0], south[1], south[3], south[4]], slate)
    sheet(k, [south[1], south[2], south[3]], slate)
    for (const [a, b] of [
      [p5, p6],
      [p7, p0],
    ])
      k.at(a[0], 0, a[1], yawOf(a, b), () =>
        bar(k, [0, length(a, b)], [low - 0.08, low + 0.03], [0, 0.12], iron, 'tb')
      )
    const stack = (s: number, o: number, from: number, high: number) => {
      const [x, z] = at(s, o)
      k.at(x, from, z, -0.271, () => chimney(k, 0, 0, 0, 2, 'stock:#cfcdc6', high))
    }
    stack(199, 10.1, ridge, 1.35)
    stack(193, 7.7, 7.35, 1.6)
    return true
  },
} satisfies BuildingDetail
