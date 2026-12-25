import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { rigid, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, glazed } from '../placeParts'
import { arch, band, reveal } from '../tenisonMasonry'
import { sheer, tint } from '../tenisonSouthParts'
import { divider, fence, wall as gardens } from './plans/tenisonSouth'

// Details of these streets which the house kit cannot draw.
//
// Curved brick gables on the fronts of 12 to 22 Tenison Avenue: plain half circles on 12 and 14,
// Dutch ones with a small pediment on 16 and 18, half circles on shoulders on 20 and 22.
// Seen in the photographs of 3 May 2020 on Capturing Cambridge, for example
// https://capturingcambridge.org/petersfield/tenison-avenue/16-tenison-avenue-lea-vale/
// The Environment Agency survey of 11 December 2019 has their tops at 8.4 to 8.6 m.
// Widths and curves are read from the photographs. The roofs behind the gables are estimates.
//
// The long lead canopies over the ground floor of 126 to 130 Tenison Road, seen in
// https://www.geograph.org.uk/photo/7873387 (July 2023), and the white porch with an open pediment
// which breaks through them at the door of 128. The brackets and the depth of the porch are estimates.
//
// The board fence and the garden wall on both corners of the avenue, seen in
// https://www.geograph.org.uk/photo/3895071 (March 2014) and 5885310 (April 2018). Their exact
// lines, heights and the door are estimates, and so is the fence between the gardens of 140 and 142.
const wall = 'gault:#94866a',
  rubbed = tint('gault:#6f6147'),
  slate = tint('slate:#585c62'),
  white = '#f0eee6',
  buff = '#d0b98c'
/** Foot of a gable, just below the gutter, and how far it stands in front of the wall. */
const foot = 5.4,
  out = 0.26

type Shape = 'round' | 'dutch' | 'shoulders'
const steps = 14
const arc = (r: number, y: number, up = r): Vec2[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * Math.PI
    return [r * Math.cos(t), y + up * Math.sin(t)]
  })
/** Right half of a Dutch gable, from its foot to the top of the pediment. */
const half: Vec2[] = [
  [2.1, foot],
  [2.1, 6.3],
  ...Array.from({ length: 8 }, (_, i): Vec2 => {
    const t = (i / 7) * (Math.PI / 2)
    return [2.1 - 1.35 * Math.sin(t), 7.75 - 1.45 * Math.cos(t)]
  }).slice(1),
  [0.75, 7.95],
  [0, 8.55],
]
/** Outlines run anticlockwise from the bottom left. `at` is the first point of the coping. */
const shapes: Record<Shape, { ring: Vec2[]; at: number; half: number }> = {
  round: { ring: [[-1.7, foot], [1.7, foot], ...arc(1.7, 6.8)], at: 2, half: 1.7 },
  shoulders: {
    ring: [[-2, foot], [2, foot], [2, 6.75], ...arc(1.65, 6.95), [-2, 6.75]],
    at: 2,
    half: 2,
  },
  dutch: {
    ring: [
      [-2.1, foot],
      ...half,
      ...half
        .slice(1, -1)
        .reverse()
        .map(([x, y]): Vec2 => [-x, y]),
    ],
    at: 2,
    half: 2.1,
  },
}

function gable(k: Kit, kind: Shape, trim: string) {
  const { ring, at, half } = shapes[kind]
  sheer(k, ring, 0, wall)
  reveal(k, [...ring].reverse(), 0, -0.42, tint(wall))
  // A course of stone along the foot hides the step from the wall.
  k.box(0, foot + 0.02, -0.06, 2 * half + 0.1, 0.14, 0.3, kind === 'round' ? rubbed : 'matte:' + trim)
  // The coping follows the curve and stands a little higher and further out.
  const inner = ring.slice(at),
    grown = inner.map(([x, y]): Vec2 => {
      const d = Math.hypot(x, y - 6.6) || 1
      return [x * (1 + 0.11 / d), y + ((y - 6.6) * 0.11) / d]
    })
  const cap = kind === 'shoulders' ? 'matte:' + trim : rubbed
  k.at(0, 0, 0.05, 0, () => band(k, inner, grown, 0, cap))
  for (let i = 1; i < grown.length; i++) {
    const [[a, b], [c, d]] = [grown[i - 1], grown[i]]
    k.tri([a, b, 0.05], [a, b, -0.46], [c, d, -0.46], cap)
    k.tri([a, b, 0.05], [c, d, -0.46], [c, d, 0.05], cap)
  }
  const window =
    kind === 'dutch' ? { w: 0.62, h: 1.05, y: 6.25, lights: 1 } : { w: 1.35, h: 0.85, y: 6.65, lights: 3 }
  const { w, h, y, lights } = window
  k.box(0, y + h / 2, 0.015, w + 0.26, h + 0.24, 0.05, 'matte:' + trim)
  k.at(0, 0, 0.04, 0, () => glazed(k, 0, y, w, h, { frame: white, lights, transom: 0.55, sill: '' }))
  if (kind === 'round') arch(k, { x: 0, w: w + 0.3, sill: y, head: y + h + 0.28, rise: 0.16 }, 0.2, rubbed)
  if (kind === 'dutch') k.box(0, 7.92, 0.05, 1.7, 0.1, 0.16, rubbed)
  // Slates behind, falling to both sides and running back into the main roof.
  const top = 7.75,
    side = half - 0.35,
    deep = -3.6
  k.tri([side, 5.75, -0.3], [side, 5.75, -0.6], [0, top, deep], slate)
  k.tri([side, 5.75, -0.3], [0, top, deep], [0, top, -0.3], slate)
  k.tri([-side, 5.75, -0.6], [-side, 5.75, -0.3], [0, top, -0.3], slate)
  k.tri([-side, 5.75, -0.6], [0, top, -0.3], [0, top, deep], slate)
}

/** Building, shape, colour of its stone, and the middle of the gable as a share of the front. */
const fronts: [id: string, kind: Shape, trim: string, at: number][] = [
  ['w134692266', 'round', white, 0.5],
  ['w430553191', 'round', white, 0.5],
  ['w134692238', 'dutch', white, 0.5],
  ['w430553236', 'dutch', white, 0.5],
  ['w134692240', 'shoulders', buff, 0.52],
  ['w430553274', 'shoulders', white, 0.48],
]

/** Metres along the front of 126 to 136 from its south end, and the height at the wall. */
const canopies: [from: number, to: number, top: number][] = [
  [17.15, 21.5, 3.2],
  [21.75, 32.1, 3.4],
]
/** Middle of the door of 128 on the same line. */
const door = 26.92
function pediment(k: Kit) {
  const half = 0.98,
    out = 1.02,
    eaves = 2.68,
    rise = 0.68,
    reach = half + 0.14
  const slope = Math.atan2(rise, reach),
    long = Math.hypot(reach, rise)
  for (const s of [-1, 1]) {
    k.box(door + s * half, (eaves - 0.15) / 2, out - 0.07, 0.12, eaves + 0.15, 0.12, white)
    k.box(door + s * half, eaves + 0.05, out / 2, 0.13, 0.14, out, white)
    k.box(door + (s * reach) / 2, eaves + 0.1 + rise / 2, out, long, 0.13, 0.08, white, 0, 0, -s * slope)
    // Lead on both slopes, back to the wall.
    const [foot, top] = [eaves + 0.17, eaves + 0.17 + rise]
    const sheet: [number, number, number][] = [
      [door + s * reach, foot, out + 0.06],
      [door, top, out + 0.06],
      [door, top, 0],
      [door + s * reach, foot, 0],
    ]
    if (s < 0) sheet.reverse()
    k.tri(sheet[0], sheet[2], sheet[1], 'matte:#74797b')
    k.tri(sheet[0], sheet[3], sheet[2], 'matte:#74797b')
  }
}
function canopy(k: Kit, from: number, to: number, top: number) {
  const out = 0.85,
    drop = 0.42,
    lead = 'matte:#74797b'
  k.tri([from, top - drop, out], [to, top - drop, out], [to, top, 0], lead)
  k.tri([from, top - drop, out], [to, top, 0], [from, top, 0], lead)
  k.box((from + to) / 2, top - drop - 0.05, out - 0.03, to - from, 0.13, 0.06, white)
  k.box((from + to) / 2, top - drop - 0.02, out / 2, to - from - 0.04, 0.03, out - 0.06, white)
  for (const x of [from + 0.05, to - 0.05]) {
    k.tri([x, top - drop, 0], [x, top - drop, out], [x, top, 0], white)
    k.tri([x, top - drop, 0], [x, top, 0], [x, top - drop, out], white)
  }
  const bays = Math.round((to - from) / 2.6)
  for (let i = 0; i <= bays; i++) {
    const x = from + 0.1 + ((to - from - 0.2) * i) / bays
    if (Math.abs(x - door) < 1.2) continue
    k.rod(x, top - 1, 0.04, x, top - drop - 0.06, out - 0.12, 0.025, white, 6)
  }
}

const place: Place = {
  *paint(k) {
    for (const [id, kind, trim, at] of fronts) {
      const site = region.buildings.find((f: Feature) => f.id === id)
      if (!site) continue
      const [a, b] = [site.points[3], site.points[0]]
      const [x, z] = [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at]
      if (length(a, b) < 4.3) continue
      rigid(k, foundationLevel(site), () =>
        k.at(x, 0, z, yawOf(a, b), () => k.at(0, 0, out, 0, () => gable(k, kind, trim)))
      )
      yield
    }
    const row = region.buildings.find((f: Feature) => f.id === 'w134700801')
    if (!row) return
    const [a, b] = row.points
    rigid(k, foundationLevel(row), () =>
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        for (const [from, to, top] of canopies) canopy(k, from, to, top)
        pediment(k)
      })
    )
    yield
    boardFence(k, fence, 1.8, '#64503d')
    boardFence(k, divider, 1.7, '#64503d')
    yield
    gardenWall(k, gardens, 1.85, tint('gault:#a8966f'), 'stone:#b9ad95', 0.24)
    // A plank door in the wall.
    const [p, q] = gardens,
      [x, z] = [p[0] + (q[0] - p[0]) * 0.4, p[1] + (q[1] - p[1]) * 0.4]
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0, z, yawOf(q, p), () => {
        k.box(0, 0.96, -0.12, 1.02, 1.96, 0.06, white)
        k.box(0, 0.94, -0.15, 0.86, 1.86, 0.06, 'matte:#3f5a49')
        k.box(0, 0.96, 0.12, 1.02, 1.96, 0.06, white)
        k.box(0, 0.94, 0.15, 0.86, 1.86, 0.06, 'matte:#3f5a49')
      })
    )
  },
}
export default place
