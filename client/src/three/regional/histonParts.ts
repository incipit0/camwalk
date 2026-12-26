import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { displayCase, glazedEntrance, type Display } from '../blocks/shopDisplays'
import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'
import { glazed, sheet, threshold, walls, type P3 } from './placeParts'

// Shared construction at the Histon Road shops and two residential corners.
// The ground outline stays whole under a shallower street range. Upper
// polygons are specified in the same clockwise order as the mapped walls.
export function deck(k: Kit, ring: Vec2[], y: number, finish: string) {
  const points = ring.map(([x, z]): P3 => [x, y, z])
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  ))
    k.tri(points[a], points[c], points[b], finish)
}

export function range(
  k: Kit,
  site: Feature,
  ring: Vec2[],
  low: number,
  high: number,
  wall: string,
  cap: string,
  elevation: (face: Elevation, edge: number) => void
) {
  deck(k, ring, high - 0.004, cap)
  walls(
    k,
    site,
    high,
    (face, base, i) => {
      const foot = low === 0 ? base : low
      k.box(0, (foot + high) / 2, -0.101, face.w + 0.018, high - foot, 0.202, wall)
      elevation(face, i)
    },
    ring
  )
}

// Deep split displays, continuous head and a central pair of doors. The
// fascia continues past both jambs. The doors sit behind the display glass.
export function retailBay(
  k: Kit,
  site: Feature,
  face: Elevation,
  x: number,
  span: number,
  paint: string,
  trim: string,
  goods: Display | 'tools' | 'wheels',
  offset: number,
  variant: number,
  h = 3.65
) {
  const centre = x + offset
  const ground = threshold(k, site, face, centre)
  const door = span > 7 ? 2.04 : 1.22
  const top = h - 0.83
  k.at(centre, ground, 0, 0, () => glazedEntrance(k, door, top - ground, trim, door > 1.5))
  for (const s of [-1, 1]) {
    const a = centre + (s * door) / 2,
      b = x + s * (span / 2 - 0.18)
    const length = (b - a) * s
    const middle = (a + b) / 2
    if (length > 0.35) {
      k.at(middle, ground, 0, 0, () => {
        const style = variant + (s + 1) / 2
        if (goods === 'tools' || goods === 'wheels') tradeWindow(k, length, top - ground, trim, goods, style)
        else displayCase(k, length, top - ground, trim, goods, style)
      })
      k.box(middle, ground - 0.11, 0.138, length, 0.245, 0.31, trim)
    }
    k.box(a, (ground + top) / 2, 0.167, 0.11, top - ground, 0.335, trim)
    k.box(b + s * 0.071, (ground + top) / 2, 0.117, 0.156, top - ground + 0.08, 0.264, trim)
  }
  k.box(x, h - 0.415, 0.139, span - 0.05, 0.815, 0.31, paint)
  k.box(x, h - 0.035, 0.18, span - 0.018, 0.105, 0.416, trim)
  k.box(x, top + 0.016, 0.188, span - 0.05, 0.094, 0.394, trim)
}

// The tool merchant at 181 and the fitting shop at 143 need different
// stock behind the glass. The shallow cabinets and wheel stands are
// illustrative. Keep them within the depth of the ordinary cases.
function tradeWindow(k: Kit, w: number, top: number, trim: string, kind: 'tools' | 'wheels', style: number) {
  const steel = 'metal:#595d60',
    silver = 'metal:#adaead'
  const n = Math.max(1, Math.round(w / 1.47)),
    pitch = w / n
  k.box(0, top / 2, 0.022, w, top, 0.059, '#433e3b')
  k.box(0, 0.169, 0.145, w, 0.376, 0.311, trim)
  k.box(0, top - 0.08, 0.148, w, 0.157, 0.326, trim)
  k.box(0, top - 0.176, 0.166, w - 0.16, 0.038, 0.182, 'light:#f7e3b5')
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5 - n / 2)
    const red = (i + style) % 2 === 0
    if (kind === 'tools') {
      // Enamelled chests under a perforated board of hand tools.
      const width = Math.min(1.21, pitch - 0.24),
        mid = red ? 1.01 : 0.86
      k.box(x, mid, 0.167, width, 2 * mid - 0.701, 0.216, red ? 'enamel:#bc3f2b' : 'enamel:#415f73')
      k.box(x, 2 * mid - 0.303, 0.17, width + 0.04, 0.072, 0.25, steel)
      for (let j = 0; j < (red ? 6 : 5); j++)
        k.box(x, 0.564 + j * 0.18, 0.278, width - 0.14, 0.038, 0.027, silver)
      k.box(x, 2.013, 0.072, width, 0.54, 0.044, 'grate:#b7b5a4')
      for (const s of [-1, 0, 1]) {
        const u = x + width * s * 0.245
        k.box(u, 1.973, 0.115, 0.048, 0.342, 0.042, red ? steel : '#713d2a')
        k.box(u, 2.136, 0.126, 0.184, 0.061, 0.089, silver)
      }
    } else {
      // The alloy face and dark sidewall sit in front of a narrow rack.
      const r = Math.min(0.401, pitch * 0.32)
      k.box(x, 0.501, 0.168, pitch - 0.22, 0.292, 0.245, steel)
      for (let j = 0; j < 2; j++) {
        const y = 0.666 + r + j * (2 * r + 0.161)
        if (j) k.box(x, y - r - 0.073, 0.167, pitch - 0.21, 0.076, 0.226, silver)
        k.cyl(x, y, 0.161, r, r, 0.196, '#252729', 16, Math.PI / 2)
        k.cyl(x, y, 0.263, 0.61 * r, 0.61 * r, 0.018, silver, 12, Math.PI / 2)
        k.cyl(x, y, 0.275, 0.51 * r, 0.51 * r, 0.012, '#3e4244', 12, Math.PI / 2)
        for (let spoke = 0; spoke < 3; spoke++)
          k.box(x, y, 0.285, r * 1.1, 0.051, 0.014, silver, 0, 0, (spoke * Math.PI) / 3)
      }
    }
  }
  k.box(0, top / 2 + 0.156, 0.302, w, top - 0.317, 0.008, 'plateGlass:#a1b7be')
  for (let j = 0; j <= n; j++) k.box((j / n - 0.5) * (w - 0.045), top / 2, 0.292, 0.055, top, 0.084, trim)
  k.box(0, top - 0.408, 0.296, w, 0.054, 0.081, trim)
}

// Pressed sectional doors with four vision panels and steel tracks.
export function shutter(
  k: Kit,
  site: Feature,
  face: Elevation,
  x: number,
  wide: number,
  head: number,
  paint: string
) {
  const y = threshold(k, site, face, x)
  const h = head - y,
    mid = y + h / 2
  k.box(x, mid, 0.026, wide, h, 0.072, paint)
  for (const side of [-1, 1]) k.box(x + (side * wide) / 2, mid, 0.055, 0.1, h + 0.04, 0.15, 'metal:#484b4d')
  for (let i = 1; i < 7; i++) k.box(x, y + (h * i) / 7, 0.076, wide - 0.12, 0.024, 0.032, 'metal:#555a5e')
  k.at(x, y + (h * 3) / 7 + 0.04, 0.077, 0, () =>
    glazed(k, 0, 0, wide - 0.32, h / 7 - 0.085, { lights: 4, frame: '#51575a', sill: '' })
  )
  k.box(x, head + 0.034, 0.05, wide + 0.32, 0.155, 0.189, 'metal:#595b59')
}

// Compact perforated screens in the yards.
export function vent(k: Kit, x: number, y: number, wide: number, high: number) {
  k.box(x, y, 0.02, wide, high, 0.071, 'grate:#575c5a')
  for (const s of [-1, 1])
    k.box(x, y + s * (high / 2 - 0.034), 0.082, wide + 0.05, 0.074, 0.118, 'metal:#888984')
}

// A number on the pier or the fascia, independent of the tenant.
export function numberPlate(k: Kit, x: number, y: number, z: number, number: string) {
  const w = 0.2 + 0.126 * number.length
  k.box(x, y, z, w, 0.292, 0.042, 'enamel:#29414a')
  k.sign(x, y, z + 0.024, w - 0.06, 0.225, number, 'transparent', '#f1eee4', 0, { height: 0.78, weight: 600 })
}
// One pitched street range over two retail footprints. The ridge bends
// with the shop wall. The two drawings share their intermediate section.
export function paradeFlats(
  k: Kit,
  site: Feature,
  fronts: Vec2[],
  backs: Vec2[],
  bays: number[],
  end: 'north' | 'south'
) {
  const n = bays.length
  const wall = 'brick:#b98067',
    cap = 'stone:#cdc3ae',
    tile = 'slate:#865d4d'
  const high = 6.53,
    ridge = 8.22
  range(k, site, [...fronts, ...backs.slice().reverse()], 3.96, high, wall, 'metal:#656055', ({ w }, edge) => {
    const front = edge < n
    const party = end === 'north' ? edge === 2 * n + 1 : edge === n
    if (party) return
    const count = front ? bays[edge] : edge === n || edge === 2 * n + 1 ? 2 : bays[2 * n - edge]
    k.box(0, high - 0.19, 0.04, w, 0.11, 0.166, cap)
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) / count - 0.5) * w
      const wide = front && i % 3 !== 1
      glazed(k, x, 4.61, wide ? 1.98 : 1.32, 1.42, {
        lights: wide ? 3 : 2,
        transom: 0.72,
        frame: '#f0ebdc',
        sill: cap,
      })
    }
  })
  const edge = (p: Vec2): P3 => [p[0], high, p[1]]
  const peaks = fronts.map(([x, z], i): P3 => [(x + backs[i][0]) / 2, ridge, (z + backs[i][1]) / 2])
  for (let i = 0; i < n; i++) {
    sheet(k, [edge(fronts[i]), edge(fronts[i + 1]), peaks[i + 1], peaks[i]], tile)
    sheet(k, [edge(backs[i + 1]), edge(backs[i]), peaks[i], peaks[i + 1]], tile)
    k.rod(...peaks[i], ...peaks[i + 1], 0.086, tile, 6)
  }
  const index = end === 'south' ? 0 : n
  const gable = [edge(fronts[index]), edge(backs[index]), peaks[index]]
  sheet(k, index === 0 ? gable.reverse() : gable, wall)
}

// The two industrial buildings have skewed eaves, with one range running
// much further into the yard than the other. Trace all four endpoints of
// each span instead of extending a rectangular roof beyond its gable.
export function spanRoof(
  k: Kit,
  [a, b, c, d]: Vec2[],
  eaves: number,
  ridge: number,
  finish: string,
  wall: string
) {
  const foot = ([x, z]: Vec2): P3 => [x, eaves, z]
  const tip = (p: Vec2, q: Vec2): P3 => [(p[0] + q[0]) / 2, ridge, (p[1] + q[1]) / 2]
  const near = tip(a, b),
    far = tip(c, d)
  sheet(k, [foot(a), near, far, foot(d)], finish)
  sheet(k, [near, foot(b), foot(c), far], finish)
  sheet(k, [foot(a), foot(b), near], wall)
  sheet(k, [foot(c), foot(d), far], wall)
  k.rod(...near, ...far, 0.092, 'metal:#676b69', 6)
  for (const p of [a, b]) k.rod(...foot(p), ...near, 0.118, 'metal:#c9c7bf', 6)
}
