import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  arc,
  brick,
  clear,
  dark,
  edge,
  glass,
  hoop,
  panel,
  quad,
  steel,
  stone,
  timber,
  zinc,
} from '../regional/mathsCentreParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Faulkes Gatehouse by Edward Cullinan Architects, 2001: offices and a seminar room in
// a drum, with the stair in a brick tower cut off at a slope, and a gated way between them.
// Measured: outline and roof heights, Environment Agency 1 m lidar, December 2019.
// Plans and east elevation: cms.cam.ac.uk/faulkes-gatehouse. Court side, courses, slot
// window and roof: photograph of June 2001 on cms.cam.ac.uk/history-construction-cms-buildings.
// The real passage is open by day. Here its gates are shut, because the whole outline is solid.
const middle: [number, number] = [-974.87, -653.5],
  // The tower stands on -Z, to the north
  yaw = -0.178,
  r = 6.95,
  low = 5.1,
  top = 12.1,
  /** Edges of the passage, from the south. */
  gate: [number, number] = [1.62, 2.12]

/** Shallow barrel, highest along the middle. */
const roof = (x: number) => 14 - 0.022 * (x + 1.2) ** 2

function drum(k: Kit) {
  const [a, b] = gate,
    n = 6,
    pier = 0.075,
    turn = (2 * 1.5) / n
  // Offices in the south half, between brick piers
  for (let i = 0; i <= n; i++)
    k.at(0, 0, 0, -1.5 + i * turn, () =>
      k.box(0, (low + 9.7) / 2, r - 0.17, 2 * pier * r, 9.7 - low, 0.36, brick)
    )
  for (let i = 0; i < n; i++) {
    const [p, q] = [-1.5 + i * turn + pier, -1.5 + (i + 1) * turn - pier]
    for (const [y, Y, finish] of [
      [8.84, 9.5, panel],
      [8, 8.63, dark],
      [6.32, 7.79, glass],
      [low, 6.13, panel],
    ] as const)
      arc(k, r - 0.26, p, q, y, Y, finish)
    k.at(0, 0, 0, (p + q) / 2, () => k.box(0, 7.48, r - 0.22, 0.08, 2.4, 0.08, steel))
  }
  for (const y of [9.6, 8.735, 7.895, 6.225])
    hoop(k, r - 0.26, r + 0.05, -1.5 - pier, 1.5 + pier, y - 0.095, y + 0.095, stone)
  for (const s of [-1, 1]) {
    const span = (p: number, q: number): [number, number] => (s > 0 ? [p, q] : [-q, -p])
    arc(k, r, ...span(1.5, a), low, 9.6, brick)
    arc(k, r, ...span(b, Math.PI), low, 9.6, brick)
    arc(k, r, ...span(a, b), 9.05, 9.6, brick)
    hoop(k, r - 0.3, r + 0.04, ...span(a, b), 8.95, 9.13, stone)
    // Gates of upright bars, below a dark ceiling
    const mid = (a + b) / 2
    arc(k, r - 0.9, ...span(a, b), low, 9.05, 'matte:#4a4a47')
    k.at(0, 0, 0, s * mid, () => {
      const y = k.ground(0, r)
      for (let x = -1.62; x < 1.63; x += 0.18) k.box(x, y + 1.32, r - 0.3, 0.035, 2.5, 0.035, edge)
      for (const v of [0.18, 2.5]) k.box(0, y + v, r - 0.3, 3.3, 0.07, 0.05, edge)
      for (const x of [-1.66, 0, 1.66]) k.box(x, y + 1.35, r - 0.3, 0.09, 2.7, 0.09, steel)
    })
  }
  // Upper floor in plain brick, with a tall slot of glass above the passage
  const slot = 0.13
  for (const s of [-1, 1]) {
    const mid = (s * (a + b)) / 2 + s * 0.06
    arc(k, r - 0.12, mid - slot, mid + slot, 9.7, top + 0.6, glass)
    k.at(0, 0, 0, mid, () => k.box(0, 11.2, r - 0.08, 0.07, 3, 0.1, steel))
  }
  const m = (a + b) / 2 + 0.06
  arc(k, r, -m + slot, m - slot, 9.6, top, brick)
  arc(k, r, m + slot, 2 * Math.PI - m - slot, 9.6, top, brick)
  hoop(k, r - 0.3, r + 0.03, 0, 2 * Math.PI, top, top + 0.08, edge)
  // Glass below the roof
  const under = (t: number) => roof(r * Math.sin(t)) - 0.2
  arc(k, r - 0.1, 0, 2 * Math.PI, top + 0.08, under, clear, 0.16)
  for (let i = 0; i < 24; i++) {
    const t = (i * Math.PI) / 12
    k.at(0, 0, 0, t, () => k.box(0, (top + under(t)) / 2, r - 0.06, 0.07, under(t) - top, 0.1, steel))
  }
  // Roof in strips across the barrel
  const R = 7.75,
    n2 = 14
  const p = (i: number, side: number, drop: number): P3 => {
    const x = -R + (2 * R * i) / n2
    return [x, roof(x) - drop, side * Math.sqrt(Math.max(0, R * R - x * x))]
  }
  for (let i = 0; i < n2; i++) {
    sheet(k, [p(i, 1, 0), p(i + 1, 1, 0), p(i + 1, -1, 0), p(i, -1, 0)], zinc)
    sheet(k, [p(i, -1, 0.2), p(i + 1, -1, 0.2), p(i + 1, 1, 0.2), p(i, 1, 0.2)], timber)
    sheet(k, [p(i, 1, 0.2), p(i + 1, 1, 0.2), p(i + 1, 1, 0), p(i, 1, 0)], edge)
    sheet(k, [p(i + 1, -1, 0.2), p(i, -1, 0.2), p(i, -1, 0), p(i + 1, -1, 0)], edge)
  }
}

/** Stair tower. Its sloping top is lowest at the north and ends upright over the drum. */
function tower(k: Kit) {
  const R = 3.12,
    z0 = -7.1,
    z1 = -4.1,
    // From the north end to the upright face
    crest = (z: number) => 13 + ((z - (z0 - R)) / (z1 - z0 + R)) * 4.7
  k.at(0, 0, z0, 0, () => {
    const h = (t: number) => crest(z0 + R * Math.cos(t))
    arc(k, R, Math.PI / 2, 1.5 * Math.PI, low, h, brick)
    const n = 14
    const rim = (i: number): P3 => {
      const t = Math.PI / 2 + (Math.PI * i) / n
      return [(R + 0.12) * Math.sin(t), h(t) + 0.03, (R + 0.12) * Math.cos(t)]
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = [rim(i), rim(i + 1)]
      sheet(k, [a, b, [0, crest(z0) + 0.03, 0]], zinc)
      k.rod(...a, ...b, 0.09, edge, 5)
    }
  })
  const d = z1 - z0
  for (const m of [-1, 1])
    k.at(m * R, 0, (z0 + z1) / 2, (m * Math.PI) / 2, () => {
      // Local X runs north on the east side and south on the west
      const y = (x: number) => crest((z0 + z1) / 2 - m * x)
      const [l, t] = [-d / 2, d / 2]
      sheet(
        k,
        [
          [l, low, 0],
          [t, low, 0],
          [t, y(t), 0],
          [l, y(l), 0],
        ],
        brick
      )
    })
  sheet(
    k,
    [
      [-R - 0.1, crest(z0) + 0.03, z0],
      [-R - 0.1, crest(z1) + 0.03, z1],
      [R + 0.1, crest(z1) + 0.03, z1],
      [R + 0.1, crest(z0) + 0.03, z0],
    ],
    zinc
  )
  k.at(0, 0, z1, 0, () => {
    quad(k, -R, R, 11, crest(z1), 0, brick)
    quad(k, -1.1, 1.1, 14.2, crest(z1) - 0.5, 0.02, glass)
    for (const x of [-1.1, 0, 1.1])
      k.box(x, (14.2 + crest(z1) - 0.5) / 2, 0.05, 0.08, crest(z1) - 14.7, 0.1, steel)
    k.box(0, crest(z1), 0.05, 2 * R + 0.24, 0.16, 0.16, edge)
  })
}

const model: BuildingDetail = {
  id: 'w31775561',
  name: 'Faulkes Gatehouse',
  view: [-993, -650, -980, -654, 4],
  wall: brick,
  eaves: 6.5,
  roofRise: 0,
  mass(k, site) {
    k.at(middle[0], -foundationLevel(site), middle[1], yaw, () => {
      drum(k)
      tower(k)
    })
    return true
  },
}
export default model
