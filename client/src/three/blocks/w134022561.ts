import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { between, cut, jambs, quad, rect } from '../regional/stoneYardParts'
import type { BuildingDetail } from './types'

// The Henry Wellcome Building, home of the Leverhulme Centre for Human
// Evolutionary Studies, by Sheppard Robson. It was topped out in June 2005.
// https://www.cam.ac.uk/news/mapping-human-history (16 June 2005)
// Street front, court side and glazed end: 27 February 2006,
//   https://www.cambridge2000.com/cambridge2000/html/2006/P22717445.html, and Colin Smith, 6 June 2021,
//   https://www.geograph.org.uk/photo/6887685
// The openings are scaled from these views against the mapped walls. Roof levels
// come from Environment Agency 1 m lidar. The rear and east sides and the brick
// part of the court end are estimates.
// ../regional/places/fitzwilliamStreet.ts draws the gate, court and railings.
const brick = 'paintedStock:#d2c8b4',
  lining = 'paintedStock:#aea591',
  dark = 'metal:#3c4043',
  glass = 'glass:#33414a',
  joint = '#5f5545',
  felt = 'matte:#6a6d6d'
const front = 10.8,
  rear = 14.4,
  plant = 16.6

/** Left edge, sill, width and height. */
type Slot = [x: number, y: number, w: number, h: number]

/** Window without bars, deep in the brick. Wide ones have one light that opens. */
function slot(k: Kit, [x, y, w, h]: Slot) {
  const ring = rect(x, y, x + w, y + h),
    z = -0.42
  jambs(k, ring, 0, z, lining)
  quad(k, x, y, x + w, y + h, z, glass)
  k.box(x + w / 2, y + 0.03, z + 0.2, w, 0.06, 0.42, dark)
  k.box(x + w / 2, y + h - 0.04, z + 0.03, w, 0.08, 0.06, dark)
  for (const u of w > 1.5 ? [0.035, w * 0.36, w - 0.035] : [0.035, w - 0.035])
    k.box(x + u, y + h / 2, z + 0.03, 0.07, h, 0.06, dark)
}
/** Brick face from one corner to the next, with its slots and shadow gaps. */
function face(k: Kit, a: Vec2, b: Vec2, [low, top]: Vec2, slots: Slot[] = [], gaps: number[] = []) {
  between(k, a, b, (w) => {
    cut(
      k,
      rect(0, low, w, top),
      slots.map(([x, y, W, h]) => rect(x, y, x + W, y + h)),
      0,
      brick
    )
    for (const s of slots) slot(k, s)
    for (const y of gaps) quad(k, 0, y, w, y + 0.05, 0.012, joint)
    k.box(w / 2, top + 0.03, -0.14, w + 0.04, 0.09, 0.34, dark)
  })
}
const flat = (k: Kit, ring: Vec2[], y: number, finish: string) =>
  sheet(
    k,
    ring.map(([x, z]): P3 => [x, y, z]),
    finish
  )

/** Glazed stair and lobby in four bays, with the doors in the second. */
function curtain(k: Kit, w: number, low: number, top: number) {
  quad(k, 0, low, w, top, -0.05, 'glass:#7d9aa2')
  // Pale blinds behind the upper glass.
  quad(k, 0, 10.7, w, top - 0.9, -0.03, 'glass:#a9bec6')
  for (let i = 0; i <= 4; i++) k.box((w * i) / 4, (low + top) / 2, 0, i % 4 ? 0.055 : 0.1, top - low, 0.1, dark)
  for (const y of [0.05, 2.75, 3.75, 7.15, 10.6, 13.6, top - 0.05]) k.box(w / 2, y, 0, w, 0.07, 0.09, dark)
  const x = (w * 3) / 8
  k.box(x, 1.4, 0.01, 0.05, 2.7, 0.08, dark)
  for (const s of [-1, 1]) k.rod(x + s * 0.12, 0.75, 0.08, x + s * 0.12, 1.45, 0.08, 0.018, 'metal:#b9bcbc', 6)
}

const model: BuildingDetail = {
  id: 'w134022561',
  name: 'The Henry Wellcome Building',
  view: [241.6, 380.2, 258.4, 376.2, 4.4],
  wall: brick,
  eaves: front,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    const [sw, se, ne, inner, east, west, court, back] = site.points,
      foot = -1.05
    // The taller range starts on the line of its own north wall.
    const t = 12.21 / 17.08
    const turn: Vec2 = [west[0] + (court[0] - west[0]) * t, west[1] + (court[1] - west[1]) * t]

    // Front block. X runs from the east on the street and from the street in the court.
    face(
      k,
      east,
      west,
      [foot, front],
      [
        [3.3, 0.75, 0.8, 2.1],
        [7.85, 4.15, 0.75, 2.3],
        [4.45, 7.85, 0.7, 1.95],
        [8.35, 7.85, 0.7, 1.95],
      ],
      [3.6, 9.9]
    )
    between(k, west, court, (w) => {
      const slots: Slot[] = [
        [1.8, 0.2, 1.1, 2.55],
        [7.2, 0.9, 1.6, 1.85],
        [1.4, 5.25, 1.8, 1.2],
        [4, 5.25, 2.8, 1.2],
        [1.7, 7.8, 2.8, 2.05],
        [5.7, 7.85, 1.5, 1.95],
        [9.2, 7.85, 0.8, 1.95],
        [12.9, 5.25, 1.6, 1.2],
        [12.9, 7.85, 1.6, 1.85],
      ]
      const step = 12.21
      cut(
        k,
        [
          [0, foot],
          [w, foot],
          [w, rear],
          [step, rear],
          [step, front],
          [0, front],
        ],
        slots.map(([x, y, W, h]) => rect(x, y, x + W, y + h)),
        0,
        brick
      )
      for (const s of slots) slot(k, s)
      quad(k, 0, 3.6, w, 3.65, 0.012, joint)
      quad(k, 0, 9.9, step, 9.95, 0.012, joint)
      k.box(step / 2, front + 0.03, -0.14, step, 0.09, 0.34, dark)
      k.box((step + w) / 2, rear + 0.03, -0.14, w - step, 0.09, 0.34, dark)
    })
    face(
      k,
      inner,
      east,
      [foot, front],
      [
        [2, 4.2, 2.4, 1.5],
        [6.6, 4.2, 2.4, 1.5],
        [2, 7.9, 2.4, 1.5],
        [6.6, 7.9, 2.4, 1.5],
      ],
      [3.6]
    )
    flat(k, [east, west, turn, inner], front - 0.25, felt)
    face(k, inner, turn, [front - 0.3, rear])

    // Rear range, narrower to the west. The glazed bays stand at the inner corner.
    const ribbon = (from: number, to: number, y: number, step = 3.7, wide = 2.9): Slot[] =>
      Array.from({ length: Math.floor((to - from) / step) }, (_, i) => [from + i * step, y, wide, 1.45])
    between(k, court, back, (w) => {
      const glazed = 5.2
      curtain(k, glazed, foot, rear)
      k.at(glazed, 0, 0, 0, () => {
        const slots: Slot[] = [
          [1.4, 0.9, 2.2, 1.5],
          [5.4, 0.9, 2.2, 1.5],
          [1.4, 4.4, 2.2, 1.5],
          [5.4, 4.4, 2.2, 1.5],
          [1.4, 7.9, 2.2, 1.5],
          [5.4, 7.9, 2.2, 1.5],
          [3.2, 11.3, 2.6, 1.5],
        ]
        cut(
          k,
          rect(0, foot, w - glazed, rear),
          slots.map(([x, y, W, h]) => rect(x, y, x + W, y + h)),
          0,
          brick
        )
        for (const s of slots) slot(k, s)
        quad(k, 0, 3.6, w - glazed, 3.65, 0.012, joint)
      })
      k.box(w / 2, rear + 0.03, -0.14, w + 0.04, 0.09, 0.34, dark)
    })
    face(
      k,
      back,
      sw,
      [foot, rear],
      [
        [1.9, 4.4, 1.6, 1.5],
        [1.9, 7.9, 1.6, 1.5],
      ],
      [3.6]
    )
    face(
      k,
      sw,
      se,
      [foot, rear],
      [0.9, 4.4, 7.9, 11.3].flatMap((y) => ribbon(1.2, 29.6, y)),
      [3.6]
    )
    face(
      k,
      se,
      ne,
      [foot, rear],
      [4.4, 7.9, 11.3].flatMap((y) => ribbon(1.3, 9.6, y)),
      [3.6]
    )
    face(
      k,
      ne,
      inner,
      [foot, rear],
      [
        [1.6, 4.4, 1.4, 1.5],
        [1.6, 7.9, 1.4, 1.5],
      ],
      [3.6]
    )
    // The outline turns inwards at the court, so every roof face starts there.
    flat(k, [court, back, sw], rear - 0.25, felt)
    flat(k, [court, sw, se], rear - 0.25, felt)
    flat(k, [court, se, ne, inner, turn], rear - 0.25, felt)

    // Plant and stair head, set in from the edges.
    const [a, b] = [sw, se],
      yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
    k.at(a[0], 0, a[1], yaw, () => {
      k.box(16.8, (rear + plant) / 2 - 0.1, -3.9, 8.6, plant - rear + 0.2, 4.4, 'metal:#a9adad')
      k.box(16.8, plant + 0.04, -3.9, 8.8, 0.08, 4.6, dark)
      for (let i = 0; i < 5; i++)
        quad(k, 12.9 + i * 1.6, rear + 0.3, 14.3 + i * 1.6, plant - 0.25, -1.68, 'metal:#7f8586')
      k.box(2.6, (rear + plant) / 2 - 0.1, -3, 2.4, plant - rear + 0.2, 4.6, 'glass:#8fa5ac')
      k.box(2.6, plant + 0.04, -3, 2.6, 0.08, 4.8, dark)
    })
    return true
  },
}
export default model
