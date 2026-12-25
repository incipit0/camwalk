import { terrain, type Kit } from '../kit'
import { foundationLevel } from '../foundations'
import { walkHeight } from '../walkHeight'
import { onWall, pitch, wall, type Point2, type Point3 } from '../regional/emmanuelPlanes'
import type { BuildingDetail } from './types'

// Public toilets on Drummer Street, at the edge of Christ’s Pieces. One low
// storey of red brick and roughcast under a brown tile roof with hipped ends.
// https://www.geograph.org.uk/photo/7648700 (22 October 2023, street front)
// https://www.geograph.org.uk/photo/7650691 (22 October 2023, wider view)
// https://www.geograph.org.uk/photo/7866477 (28 July 2023, plain brick north end)
// The sides towards the yard have no photograph. Louvres there are estimated.
// Architect and date were not found.
const brick = 'stock:#f0a27c',
  cast = 'plaster:#e0dacb',
  green = 'enamel:#1d5140',
  gutter = 'metal:#234a3b',
  tile = 'slate:#c4aa93',
  cap = 'slate:#a8927f'
const eaves = 2.45,
  ridge = 4.4,
  foot = -0.5
const over = 0.3
// The street front runs along local X. Local Z is the pavement side.
const origin: Point2 = [487.4, -123.7],
  yaw = -0.4376
const front = 15.32,
  deep = -3.94,
  arm = 5.42,
  end = -13.38
/** Centre and width of each opening in the street front. */
export const doors: [x: number, w: number][] = [
  [5.4, 0.92],
  [7.2, 0.74],
  [8.85, 0.76],
  [10.8, 0.82],
  [12.5, 0.86],
]
const boardedDoor = 14.25

// Two ridges meet above the corner. The valley over the yard closes them.
export function roofPlanes(): { face: Point3[]; eave: boolean }[] {
  const low = eaves - 0.02
  const w = -over,
    e = front + over,
    s = over,
    n = end - over,
    x = arm + over,
    z = deep - over
  const mid = (s + z) / 2,
    spine = (w + x) / 2,
    half = (s - z) / 2
  const p = (u: number, y: number, v: number): Point3 => [u, y, v]
  const corner = p(spine, ridge, mid),
    right = p(e - half, ridge, mid),
    back = p(spine, ridge, n + (x - w) / 2),
    inner = p(x, low, z)
  return [
    { eave: true, face: [p(w, low, s), p(e, low, s), right, corner] },
    { eave: true, face: [p(e, low, s), p(e, low, z), right] },
    { eave: true, face: [p(e, low, z), inner, corner, right] },
    { eave: true, face: [inner, p(x, low, n), back, corner] },
    { eave: true, face: [p(x, low, n), p(w, low, n), back] },
    { eave: true, face: [p(w, low, n), p(w, low, s), corner, back] },
  ]
}

function roof(k: Kit) {
  const faces = roofPlanes()
  for (const { face } of faces) {
    pitch(k, face, tile)
    // Gutter and fascia below each eave, then the soffit back to the wall.
    const [a, b] = face
    onWall(k, [a[0], a[2]], [b[0], b[2]], (w) => {
      k.box(0, a[1] - 0.05, 0.02, w + 0.04, 0.1, 0.1, gutter)
      k.box(0, a[1] - 0.09, -over / 2 - 0.02, w, 0.03, over + 0.06, '#39483d')
    })
  }
  const [street, hip, , , north] = faces.map((f) => f.face)
  const line = (a: Point3, b: Point3) => k.rod(a[0], a[1] + 0.02, a[2], b[0], b[1] + 0.02, b[2], 0.075, cap, 6)
  line(street[3], street[2])
  line(street[3], north[2])
  line(street[0], street[3])
  line(street[1], street[2])
  line(hip[1], street[2])
  line(north[0], north[2])
  line(north[1], north[2])
  // The slatted vent in the front slope.
  const slope = Math.atan2(ridge - eaves, 2.27)
  k.at(5.75, 3.78, -1.19, 0, () => {
    k.box(0, 0, 0, 0.72, 0.42, 0.12, '#5b4a40', slope - Math.PI / 2)
    k.box(0, 0.12, 0.02, 0.6, 0.14, 0.1, '#2a2522', slope - Math.PI / 2)
  })
}

// Brick to 1.35 m with a bullnose course, then roughcast to the eaves.
function dado(k: Kit, w: number, gaps: [number, number][] = []) {
  const cuts = [...gaps].sort((a, b) => a[0] - b[0])
  let from = -w / 2
  const run = (a: number, b: number) => {
    if (b - a < 0.02) return
    const x = (a + b) / 2,
      s = b - a
    k.box(x, (1.31 + foot) / 2, -0.1, s, 1.31 - foot, 0.22, brick)
    k.box(x, 1.35, -0.09, s, 0.085, 0.25, 'stock:#d58a66')
    k.box(x, (1.39 + eaves) / 2, -0.115, s, eaves - 1.39, 0.21, cast)
  }
  for (const [x, s] of cuts) {
    run(from, x - s / 2)
    k.box(x, 2.33, -0.115, s, 0.24, 0.21, cast)
    from = x + s / 2
  }
  run(from, w / 2)
}

function streetFront(k: Kit, level: number) {
  const mid = front / 2
  const floor = (x: number) => {
    if (k.scope === 'building') return 0
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    return walkHeight(origin[0] + x * c + 0.2 * s, origin[1] - x * s + 0.2 * c) - level
  }
  dado(
    k,
    front,
    [...doors, [boardedDoor, 0.86] as [number, number]].map(([x, w]) => [x - mid, w + 0.16])
  )
  for (const [i, [at, w]] of [...doors, [boardedDoor, 0.86] as [number, number]].entries()) {
    const x = at - mid,
      y = floor(at) + 0.03,
      h = 2.2 - y
    const boarded = i === doors.length
    // A pale rendered jamb on the left, and a worn step at pavement level.
    k.box(x - w / 2 - 0.045, y + h / 2, -0.1, 0.09, h + 0.02, 0.23, 'plaster:#d6cfbe')
    k.box(x + w / 2 + 0.04, y + h / 2, -0.12, 0.08, h + 0.02, 0.2, 'plaster:#d6cfbe')
    k.box(x, (y + foot) / 2, -0.06, w + 0.16, y - foot, 0.3, 'stone:#a49c90')
    if (boarded) {
      k.box(x, y + h / 2, -0.09, w, h, 0.05, '#93714a')
      k.box(x, y + h * 0.56, -0.062, w, 0.012, 0.012, '#7c5d38')
      continue
    }
    k.box(x, y + h / 2, -0.13, w, h, 0.04, green)
    for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.05), y + h / 2, -0.1, 0.1, h, 0.04, green)
    for (const [v, r] of [
      [0.09, 0.18],
      [0.92, 0.12],
      [h - 0.62, 0.09],
      [h - 0.05, 0.1],
    ])
      k.box(x, y + v, -0.1, w, r, 0.04, green)
    // Wired glass above, a steel pull and small notices with no wording.
    k.box(x, y + h - 0.34, -0.107, w - 0.2, 0.48, 0.02, 'glass:#8d9288')
    if (!i) k.box(x, y + h - 0.34, -0.095, 0.05, 0.48, 0.03, green)
    k.box(x + (i ? w / 2 - 0.06 : 0.06 - w / 2), 1.1, -0.07, 0.05, 0.46, 0.012, 'metal:#c9ccca')
    k.box(x + 0.02, 1.5, -0.072, 0.27, 0.19, 0.01, '#f0efe9')
    k.box(x, 1.68, -0.072, 0.2, 0.09, 0.01, '#2f9d74')
    if (i) {
      // Round white sign with an arrow to the right.
      k.cyl(x, 1.17, -0.075, 0.13, 0.13, 0.02, '#eef0ea', 20, Math.PI / 2)
      k.box(x, 1.17, -0.063, 0.14, 0.022, 0.006, '#26302b')
      for (const s of [-1, 1])
        k.box(x + 0.042, 1.17 + s * 0.026, -0.063, 0.075, 0.02, 0.006, '#26302b', 0, 0, -s * 0.72)
    }
    k.box(x, 2.31, 0.02, 0.16, 0.05, 0.12, '#cfd2cd')
  }
  // Pale plaques with round heads beside the doors.
  for (const at of [4.62, 7.88, 9.5, 11.42, 13.28, 14.92]) {
    const x = at - mid
    k.box(x, 1.04, 0.018, 0.25, 0.3, 0.025, '#e7dcc5')
    k.cyl(x, 1.19, 0.018, 0.125, 0.125, 0.025, '#e7dcc5', 16, Math.PI / 2)
    k.box(x, 1.08, 0.033, 0.16, 0.2, 0.006, '#c9b99a')
  }
  for (const [at, w] of [
    [3.55, 0.36],
    [9.95, 0.46],
    [11.79, 0.38],
  ])
    k.box(at - mid, 1.24, 0.02, w, 0.28, 0.014, '#f0efe9')
}

const louvre = (k: Kit, x: number, w = 1.1) => {
  k.box(x, 2.02, 0.005, w, 0.5, 0.05, green)
  for (let i = 0; i < 5; i++) k.box(x, 1.84 + i * 0.09, 0.035, w - 0.1, 0.05, 0.02, '#2b6d54', 0.5)
}

const model: BuildingDetail = {
  id: 'w299736826',
  name: 'Drummer Street Public Toilets',
  view: [489.5, -106.5, 494.5, -120.2, 2.2],
  wall: brick,
  roof: tile,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const level = foundationLevel(site)
    k.at(origin[0], 0, origin[1], yaw, () => {
      const at = (x: number, z: number): Point2 => [x, z]
      onWall(k, at(0, 0), at(front, 0), () => streetFront(k, level))
      onWall(k, at(front, 0), at(front, deep), (w) => {
        dado(k, w)
        louvre(k, 0.2)
      })
      onWall(k, at(front, deep), at(arm, deep), (w) => {
        dado(k, w)
        louvre(k, -w / 2 + 2.2)
      })
      onWall(k, at(arm, deep), at(arm, end), (w) => {
        dado(k, w)
        for (const x of [-2.2, 2.2]) louvre(k, x)
      })
      // The north end is brick up to the eaves, with no openings in view.
      onWall(k, at(arm, end), at(0, end), (w) =>
        k.box(0, (eaves + foot) / 2, -0.1, w, eaves - foot, 0.22, brick)
      )
      onWall(k, at(0, end), at(0, 0), (w) => {
        dado(k, w)
        for (const x of [-4.2, -1, 2.2]) louvre(k, x)
      })
      roof(k)
      // A plain flat-roofed store fills the corner of the yard.
      const store: Point2[] = [
        [arm - 0.05, deep + 0.02],
        [arm - 0.05, -4.5],
        [7.07, -4.52],
        [7.1, -7.98],
        [10.58, -8.03],
        [10.54, deep + 0.02],
      ]
      const top = 2.98
      for (let i = store.length - 1; i > 0; i--)
        wall(k, store[i], store[i - 1], foot, i === 1 ? 2.2 : top, brick)
      wall(k, [10.54, deep - 0.01], [7.07, deep - 0.01], 2.2, top, brick)
      wall(k, [7.07, -4.5], [7.07, deep - 0.35], 2.2, top, brick)
      const lid = (a: Point2, b: Point2, y: number) => {
        const [x0, z0] = a,
          [x1, z1] = b
        pitch(
          k,
          [
            [x0, y, z0],
            [x1, y, z0],
            [x1, y, z1],
            [x0, y, z1],
          ],
          '#6a6a66'
        )
      }
      lid([7.02, -3.9], [10.62, -8.08], top)
      lid([arm - 0.1, deep], [7.1, -4.55], 2.2)
      k.box(8.83, top + 0.01, -8.02, 3.64, 0.1, 0.16, 'stone:#a49c90')
      k.box(10.56, top + 0.01, -5.98, 0.16, 0.1, 4.2, 'stone:#a49c90')
      k.box(7.09, top + 0.01, -5.98, 0.16, 0.1, 4.2, 'stone:#a49c90')
      if (k.scope === 'building') return
      // The pavement continues up to the doors.
      terrain(k, () => {
        const quad: Point3[] = [
          [-1.2, 0.012, 0.1],
          [-1.2, 0.012, 4.74],
          [16.4, 0.012, 4.74],
          [16.4, 0.012, 0.1],
        ]
        k.tri(quad[0], quad[1], quad[2], 'asphalt:#b9b2a8')
        k.tri(quad[0], quad[2], quad[3], 'asphalt:#b9b2a8')
      })
    })
    return true
  },
}
export default model
