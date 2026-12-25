import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import {
  along,
  boardFence,
  glazed,
  houseDoor,
  pave,
  pitched,
  sheet,
  stack,
  threshold,
  walls,
  type P3,
} from '../placeParts'
import type { Place } from '../placePainters'
import { leafy, wcmcGrounds } from '../wcmcGrounds'
import { boards, compound, frontHedge } from './plans/fiveAcresHomes'

// Water booster station, substation and three detached houses near Five
// Acres. Heights and roof shapes: Environment Agency 1 m lidar, about 2019.
// Utility finishes: Robin Lee Architecture and Architects' Journal, July 2019,
// with a distant view on 2 March 2026 (geograph.org.uk/photo/8268530).
// Junction house: Geograph 4442925, 8 April 2015, and 5533633, 9 September 2017.
// Utility doors and compound fence, and all walls of the larger house and
// bungalow, are estimates. No photograph of them was found.
const cream = 'paintedStock:#f0e4cb',
  concrete = 'matte:#efede5',
  bronze = 'matte:#34322f',
  sheetSteel = 'metal:#b4b9bb',
  render = 'matte:#f1ede3',
  redTile = 'slate:#a2563f',
  brownTile = 'slate:#8a5f4d',
  white = '#efede6'

/** Frame of one wall, with X left to right from outdoors and Z facing out. */
function front(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}

/** Draped paving in front of a wall, between two distances from its middle. */
function ground(k: Kit, a: Vec2, b: Vec2, left: number, right: number, depth: number, finish: string) {
  terrain(k, () =>
    front(k, a, b, () =>
      k.convexGround(
        [
          [left, 0],
          [left, depth],
          [right, depth],
          [right, 0],
        ],
        -0.034,
        finish
      )
    )
  )
}

function steelDoors(k: Kit, x: number, w: number, h: number, louvred = false) {
  k.box(x, h / 2, 0.02, w + 0.14, h + 0.07, 0.05, concrete)
  k.box(x, h / 2, 0.05, w, h, 0.05, bronze)
  k.box(x, h / 2, 0.08, 0.025, h - 0.04, 0.01, 'matte:#5b5752')
  if (louvred)
    for (let i = 0; i < 9; i++)
      k.box(x, 0.35 + (i * (h - 0.6)) / 8, 0.085, w - 0.2, 0.05, 0.05, 'matte:#4c4945')
  for (const s of [-1, 1]) k.box(x + s * 0.12, 1.1, 0.1, 0.03, 0.22, 0.05, 'metal:#a9adad')
}
function louvre(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y, 0.02, w, h, 0.05, bronze)
  for (let i = 1; i < h / 0.13; i++)
    k.box(x, y - h / 2 + i * 0.13, 0.055, w - 0.08, 0.04, 0.05, 'matte:#55514c')
}

/** Pale brick box under one steep steel slope, low on the side of edge 1. */
function utility(k: Kit, site: Feature, low: number, high: number, doors: (side: string) => void) {
  const [a, b, c] = site.points,
    w = length(b, c) / 2,
    d = length(a, b) / 2
  const x = (a[0] + c[0]) / 2,
    z = (a[1] + c[1]) / 2
  const angle = Math.atan2(high - low, 2 * d),
    run = Math.hypot(high - low, 2 * d)
  const foot = -0.5
  k.at(x, 0, z, yawOf(b, c), () => {
    const corners: Vec2[] = [
      [-w, d],
      [w, d],
      [w, -d],
      [-w, -d],
    ]
    const tops = [low, low, high, high]
    corners.forEach((p, i) => {
      const j = (i + 1) % 4
      front(k, p, corners[j], (width) => {
        const u = width / 2
        sheet(
          k,
          [
            [-u, foot, 0],
            [u, foot, 0],
            [u, tops[j], 0],
            [-u, tops[i], 0],
          ],
          cream
        )
        k.box(0, 0.05, 0.015, width + 0.06, 0.4, 0.05, concrete)
        doors(['road', 'west', 'yard', 'east'][i])
      })
    })
    // Precast edges frame the ribbed roof.
    const y = (high + low) / 2
    for (const s of [-1, 1]) k.box(s * (w - 0.04), y - 0.02, 0, 0.2, 0.36, run + 0.1, concrete, angle)
    k.box(0, low - 0.09, d, 2 * w + 0.12, 0.34, 0.16, concrete)
    k.box(0, high - 0.09, -d, 2 * w + 0.12, 0.36, 0.16, concrete)
    const roof: P3[] = [
      [-w, low + 0.1, d],
      [w, low + 0.1, d],
      [w, high + 0.1, -d],
      [-w, high + 0.1, -d],
    ]
    sheet(k, roof, sheetSteel)
    const n = Math.round((2 * w) / 0.42)
    for (let i = 1; i < n; i++) {
      const u = w * ((2 * i) / n - 1)
      k.box(u, y + 0.12, 0, 0.06, 0.05, run - 0.1, 'metal:#a5abad', angle)
    }
  })
}

/** Dark steel compound fence, with the gate on its last bay. */
function meshFence(k: Kit, line: Vec2[]) {
  const steel = 'metal:#33393a'
  along(k, line, 2.5, (size, _, last) => {
    k.box(-size / 2, 0.98, 0, 0.07, 2.2, 0.07, steel)
    for (const y of [0.1, 1.9]) k.box(0, y, 0, size, 0.05, 0.03, steel)
    for (let i = 1; i < 9; i++) k.box(size * (i / 9 - 0.5), 1, 0, 0.022, 1.8, 0.022, steel)
    if (last) k.box(0, 1, 0, 0.09, 2, 0.09, steel)
  })
}

type Block = {
  /** Distances along the front, then back from it. */
  along: Vec2
  depth: Vec2
  eaves: number
  ridge: number
  turned?: boolean
  hips?: Vec2
}
/** Rectangular range under its own pitched roof, in the frame of one front. */
function range(
  k: Kit,
  { along: [u, U], depth: [v, V], eaves, ridge, turned, hips }: Block,
  wall: string,
  tile: string
) {
  k.at((u + U) / 2, 0, -(v + V) / 2, turned ? Math.PI / 2 : 0, () => {
    const [w, d] = turned ? [V - v, U - u] : [U - u, V - v]
    k.box(0, eaves / 2 - 0.4, 0, w, eaves + 0.8, d, wall)
    pitched(k, { w: w / 2, d: d / 2, eaves, ridge, finish: tile, wall, hips, over: 0.35, trim: '#e4dfd2' })
  })
}

function junctionHouse(k: Kit, site: Feature) {
  const [garden, street, far, back] = site.points
  const eaves = 5.45
  walls(k, site, eaves, (face, base, i) => {
    k.box(0, (eaves + base) / 2, -0.1, face.w + 0.01, eaves - base, 0.2, render)
    k.box(0, 0.12, 0.012, face.w + 0.04, 0.5, 0.04, 'brick:#8f5a48')
    k.box(0, 2.78, 0.02, face.w + 0.08, 0.17, 0.08, 'brick:#a35a45')
    const pane = (x: number, y: number, w: number, h: number, lights = 2) =>
      glazed(k, x, y, w, h, { lights, transom: 0.72, frame: white, sill: 'stone:#d9d2c4' })
    if (i === 1) {
      for (const x of [-2.75, 2.75]) {
        pane(x, 0.85, 1.7, 1.35, 3)
        pane(x, 3.5, 1.7, 1.3, 3)
      }
      pane(0, 3.75, 0.8, 1.05, 1)
      const step = threshold(k, site, face, 0)
      houseDoor(k, 0, step + 0.1, '#3c4a44', white)
      // Small flat hood over the front door.
      k.box(0, step + 2.52, 0.42, 1.7, 0.12, 0.84, white)
      for (const x of [-0.7, 0.7]) k.box(x, step + 2.28, 0.2, 0.07, 0.4, 0.4, white)
    } else if (i === 3) {
      for (const x of [-2.9, 2.8]) pane(x, 3.5, 1.4, 1.25)
      pane(3, 0.9, 1.5, 1.25, 3)
    } else if (i === 0) {
      pane(-1.5, 1.05, 0.95, 1.15)
      k.rod(2.6, 0.1, 0.09, 2.6, 5.3, 0.09, 0.045, 'metal:#c9c8c2', 6)
    } else pane(0.9, 3.7, 0.8, 1, 1)
  })
  const w = length(street, far) / 2,
    d = length(garden, street) / 2
  k.at((garden[0] + far[0]) / 2, 0, (garden[1] + far[1]) / 2, yawOf(street, far), () => {
    pitched(k, { w, d, eaves, ridge: 7.45, finish: redTile, wall: render, hips: [2.9, 2.9], over: 0.4 })
    // Brighter tiles mark the hips.
    const low = eaves - (2 / d) * 0.4
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        k.rod(s * (w - 2.9), 7.46, 0, s * (w + 0.4), low + 0.02, t * (d + 0.4), 0.08, 'slate:#e0855c', 6)
    // A stack on each hipped end, turned to lie along the wall.
    for (const s of [-1, 1])
      k.at(s * (w - 0.45), 0, 0, Math.PI / 2, () => stack(k, 0, 0, 5.2, 8.7, 'stock:#d9c49c', 2))
  })
  // Flat-roofed rear addition, shown by the lidar and the 2017 view.
  front(k, back, garden, (width) => {
    k.at(width / 2 - 5.05, 0, 1.2, 0, () => {
      k.box(0, 1.2, 0, 4.5, 3.4, 2.4, render)
      k.box(0, 2.95, 0.02, 4.7, 0.16, 2.62, 'matte:#5b5a57')
      k.at(0, 0, 1.2, 0, () => {
        glazed(k, -1, 1, 1.4, 1.1, { lights: 2, frame: white })
        houseDoor(k, 1.2, 0.1, '#e9e6dc', white)
      })
      k.at(2.25, 0, 0, Math.PI / 2, () => glazed(k, 0, 1.35, 0.9, 0.7, { lights: 1, frame: white }))
    })
  })
  if (k.scope !== 'district') return
  boardFence(k, boards, 1.8, '#9d8059')
  for (const line of frontHedge) leafy(k, line, 1.6, 1.1)
  // Path from the door through the gap in the hedge to the footway.
  ground(k, street, far, -0.55, 0.65, 8.2, 'flags:#c9c1b2')
}

function largeHouse(k: Kit, site: Feature) {
  const brick = 'stock:#d2a082',
    upper = 'matte:#e6dcc6'
  // The frame follows the short front nearest the road. Depth runs to the garden.
  const [x, z] = site.points[3]
  k.at(x, 0, z, yawOf(site.points[3], site.points[4]), () => {
    range(
      k,
      { along: [0.1, 13.4], depth: [0.1, 6.5], eaves: 2.6, ridge: 4.25, hips: [0, 2.6] },
      brick,
      brownTile
    )
    range(k, { along: [0.15, 9.05], depth: [6, 15.5], eaves: 5.2, ridge: 8.35, turned: true }, upper, brownTile)
    range(k, { along: [0, 9.1], depth: [13.9, 19], eaves: 5.05, ridge: 8.2 }, upper, brownTile)
    range(k, { along: [8.6, 20.3], depth: [14.9, 20], eaves: 4.7, ridge: 6.8 }, brick, brownTile)
    // One-storey link in the inner corner.
    k.box(11.7, 1.2, -12.1, 5.3, 3.6, 5.8, brick)
    k.box(11.75, 3.04, -12.05, 5.5, 0.14, 5.9, 'matte:#5f5e5b')
    // Brick ground storey under the rendered first floor.
    for (const [u, U, v, V] of [
      [0.09, 9.11, 6, 15.5],
      [-0.06, 9.16, 13.84, 19.06],
    ])
      k.box((u + U) / 2, 0.9, -(v + V) / 2, U - u, 3.4, V - v, brick)
    stack(k, 2.4, -14.6, 6, 9.6, brick, 3)
    stack(k, 19.7, -17.45, 5.4, 8, brick, 2)

    const pane = (px: number, y: number, w: number, lights = 3) =>
      glazed(k, px, y, w, 1.2, { lights, transom: 0.7, frame: white, lintel: y < 2 ? 'brick:#a06c54' : '' })
    // Entrance range towards the road.
    k.at(6.75, 0, -0.1, 0, () => {
      for (const px of [-4.9, -2.3, 2.6, 5]) pane(px, 0.95, 1.5)
      houseDoor(k, 0.2, 0.1, '#4d5b45', white)
    })
    // Upper windows over the entrance range.
    k.at(4.6, 0, -6, 0, () => {
      for (const px of [-2.2, 2.2]) pane(px, 3.75, 1.5)
      glazed(k, 0, 6.05, 0.9, 0.9, { lights: 2, frame: white })
    })
    // Garden fronts.
    k.at(4.55, 0, -19, Math.PI, () => {
      for (const px of [-2.6, 2.4]) {
        k.at(0, 0, 0.06, 0, () => pane(px, 0.7, 2.2, 4))
        pane(px, 3.45, 1.7)
      }
    })
    k.at(15, 0, -20, Math.PI, () => {
      for (const px of [-3.3, 0.3, 3.4]) {
        pane(px, 0.8, 1.7)
        pane(px, 3.1, 1.4)
      }
    })
    // East and west ends.
    k.at(0, 0, -11, -Math.PI / 2, () => {
      // Local X runs back towards the road.
      for (const px of [-0.9, 2.7]) {
        k.at(0, 0, -0.09, 0, () => pane(px, 0.85, 1.5))
        k.at(0, 0, -0.15, 0, () => pane(px, 3.45, 1.4))
      }
      k.at(0, 0, 0.06, 0, () => pane(-5.45, 0.85, 1.6))
      pane(-5.45, 3.45, 1.4, 2)
    })
    k.at(20.3, 0, -17.45, Math.PI / 2, () => pane(0, 0.85, 1.6))
    k.at(13.4, 0, -3.3, Math.PI / 2, () => pane(0, 0.95, 1.5))
    k.at(14.35, 0, -12.1, Math.PI / 2, () => {
      pane(-1.2, 0.95, 1.3, 2)
      houseDoor(k, 1.2, 0.1, '#e6e2d6', white)
    })
    k.at(17.3, 0, -14.9, 0, () => {
      pane(0.8, 3.1, 1.3, 2)
      pane(0.8, 0.9, 1.3, 2)
    })
    k.at(9.05, 0, -7.7, Math.PI / 2, () => pane(0, 3.45, 1.2, 2))
  })
}

function bungalow(k: Kit, site: Feature) {
  const [a, b, c] = site.points,
    w = length(b, c) / 2,
    d = length(a, b) / 2,
    eaves = 2.5,
    brick = 'stock:#f0dcb8'
  walls(k, site, eaves, (face, base, i) => {
    k.box(0, (eaves + base) / 2, -0.1, face.w + 0.01, eaves - base, 0.2, brick)
    const pane = (x: number, size: number, lights = 3) =>
      glazed(k, x, 0.95, size, 1.2, { lights, transom: 0.72, frame: white })
    if (i === 1) {
      for (const x of [-4.8, -2, 4.6]) pane(x, x === -2 ? 1.2 : 1.9)
      houseDoor(k, 1.2, threshold(k, site, face, 1.2) + 0.08, '#5a3a30', white)
    } else if (i === 3) {
      for (const x of [-4.4, 0.2, 4.4]) pane(x, x < 0 ? 2.3 : 1.7, x < 0 ? 4 : 3)
    } else pane(i ? 1.6 : -1.4, 1.5)
  })
  k.at((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, yawOf(b, c), () => {
    pitched(k, { w, d, eaves, ridge: 5.65, finish: redTile, wall: brick, over: 0.35 })
    stack(k, 2.6, 0.4, 4.6, 6.7, brick, 2)
  })
}

const place: Place = {
  at: [-1745, -1755],
  reach: 60,
  paint: wcmcGrounds,
  homes: {
    // Water booster station beside the avenue. Its yard lies to the south-west.
    w501347177(k, site) {
      utility(k, site, 2.7, 5.2, (side) => {
        if (side === 'yard') {
          steelDoors(k, -1.9, 2.6, 2.8)
          louvre(k, 2.1, 3.6, 2.2, 1.1)
          steelDoors(k, 2.1, 1.7, 2.2, true)
        } else if (side === 'east') {
          steelDoors(k, 1.2, 1, 2.15)
          louvre(k, -1.4, 2.6, 1.2, 0.8)
        } else if (side === 'road') louvre(k, 2.2, 1.6, 1.4, 0.8)
      })
      if (k.scope !== 'district') return
      pave(
        k,
        [
          [-1876.8, -2011.2],
          [-1870.3, -2006.6],
          [-1868.5, -2000.4],
          [-1864.9, -1997.7],
          [-1867.9, -1993.8],
          [-1870.8, -1996],
          [-1881.5, -2003.2],
        ],
        -0.034,
        'asphalt:#c6c1b7'
      )
      meshFence(k, compound)
    },
    // Substation. The dark doors face the Five Acres layby.
    w919829409(k, site) {
      utility(k, site, 2.7, 5.1, (side) => {
        if (side === 'road') for (const x of [-1.25, 1.25]) steelDoors(k, x, 2.1, 2.2, true)
        else if (side === 'yard') louvre(k, 0, 3.4, 1.8, 0.9)
        else louvre(k, side === 'east' ? 1.2 : -1.2, 0.8, 1, 0.6)
      })
      if (k.scope !== 'district') return
      // Hardstanding between the doors and the footway of Five Acres, as on the site plan.
      const [, b, c] = site.points
      ground(k, b, c, -2.5, 2.5, 6.4, 'setts:#aeb0b0')
    },
    w171764949: junctionHouse,
    w171764986: largeHouse,
    w171776617: bungalow,
  },
}
export default place
