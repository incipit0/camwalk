import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { alongRun, bays, course, flatRoof, ivy, onRun, ribbon, wallRun, type Run } from '../regional/bandedWall'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'
import { divinityGrounds } from '../regional/sidgwickPrecinct'

// Faculty of Divinity, Sidgwick Site. Edward Cullinan Architects, 2000.
// A four-storey banded drum opens towards the site with a slice of glass.
// Terraces step down on the garden side to a round stair and a low, wavy
// range. Heights follow the 2022 surface and Cmglee’s September 2018 view.
// No photograph of the west and south-west sides was found. They repeat
// the bands of the visible faces.
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_University_Faculty_of_Divinity.jpg
// https://commons.wikimedia.org/wiki/File:Divinity_Faculty%2C_Cambridge_university.jpg
// https://commons.wikimedia.org/wiki/File:New_faculty_of_Divinity_%28160284887%29.jpg
const panel = 'matte:#dcd6ca',
  joint = 'matte:#8b867d',
  blade = 'matte:#adb0af',
  steel = 'metal:#c2c6c7',
  beam = 'metal:#7c8083'
const column = 'enamel:#3b4b80',
  door = 'enamel:#2c4474',
  teal = 'enamel:#6f9a98',
  ink = 'enamel:#1b2022'
const panes = ['glass:#5d7a85', 'glass:#4d666f', 'glass:#6c8791', 'glass:#56717c']
const concrete = 'matte:#c9c4ba',
  brick = 'stock:#957d6d',
  deck = 'matte:#73736e',
  terrace = 'flags:#b7b3aa'

// The survey datum lies slightly below the paving in the entrance court.
const paving = 0.15
const centre: Vec2 = [-652.49, 236.44]
const radius = 11.25
export const drumTop = 12.55
const both = [-1, 1]
type Band = [number, number]

function polar([x, z]: Vec2, r: number, bearing: number): Vec2 {
  const a = (bearing * Math.PI) / 180
  return [x + r * Math.sin(a), z - r * Math.cos(a)]
}
const between = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Anticlockwise from above, the same way round as the footprint. */
function arc(c: Vec2, r: number, from: number, to: number, steps: number) {
  return Array.from({ length: steps + 1 }, (_, i) => polar(c, r, from + ((to - from) * i) / steps))
}

/** Where a line leaves the circle, walking from inside. */
function onCircle(a: Vec2, b: Vec2, r: number): Vec2 {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    x = a[0] - centre[0],
    z = a[1] - centre[1]
  const A = dx * dx + dz * dz,
    B = x * dx + z * dz,
    C = x * x + z * z - r * r
  return between(a, b, (Math.sqrt(B * B - A * C) - B) / A)
}
const bearingOf = ([x, z]: Vec2) => (Math.atan2(x - centre[0], centre[1] - z) * 180) / Math.PI

/** A smooth line through the surveyed bends in the low east wall. */
function smooth(points: Vec2[], steps: number) {
  const out: Vec2[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const [p, q, r, s] = [
      points[Math.max(0, i - 1)],
      points[i],
      points[i + 1],
      points[Math.min(points.length - 1, i + 2)],
    ]
    const n = length(q, r) > 5 ? 1 : steps
    for (let j = 0; j < n; j++) {
      const t = j / n
      const f = (n: 0 | 1) =>
        0.5 *
        (2 * q[n] +
          (r[n] - p[n]) * t +
          (2 * p[n] - 5 * q[n] + 4 * r[n] - s[n]) * t * t +
          (3 * q[n] - p[n] - 3 * r[n] + s[n]) * t ** 3)
      out.push([f(0), f(1)])
    }
  }
  out.push(points[points.length - 1])
  return out
}

/** Every solid band has a projecting metal shelf at its foot. */
function solid(k: Kit, run: Run, band: Band, span: Band, shelf = 0.4) {
  course(k, run, band, [-0.06, 0.14], panel, span)
  course(k, run, [band[0] - 0.045, band[0]], [-0.06, shelf], blade, span)
  // The panels meet at narrow open joints, staggered on alternate bands.
  const stops = bays(run, 2.6, span)
  const lag = Math.round(band[0] * 3) % 2 ? 0.5 : 0
  for (const [s, t] of stops)
    onRun(k, run, s + (t - s) * lag, s + (t - s) * lag + 0.02, 0.141, () =>
      k.box(0, (band[0] + band[1]) / 2, 0, 0.022, band[1] - band[0], 0.006, joint)
    )
}

/** A sloping visor on short posts along the top of a parapet. */
function visor(k: Kit, run: Run, y: number, span: Band, h = 0.52) {
  for (const [s] of bays(run, 1.95, span))
    onRun(k, run, s, s + 0.05, 0.05, () => k.box(0, y + h / 2, 0, 0.05, h, 0.07, steel))
  onRun(k, run, span[1] - 0.05, span[1], 0.05, () => k.box(0, y + h / 2, 0, 0.05, h, 0.07, steel))
  // Tilted sheets share their mitres. Separate tilted boxes would cross at
  // a square corner and leave a loose chip against the sky.
  const stops = [span[0], ...run.starts.filter((s) => s > span[0] + 0.01 && s < span[1] - 0.01), span[1]]
  for (let i = 1; i < stops.length; i++) {
    // Stay on the near facet at its far end.
    const [s, t] = [stops[i - 1], stops[i] - 1e-7]
    const point = (at: number, depth: number, height: number): [number, number, number] => {
      const [x, z] = alongRun(run, at, depth)
      return [x, height, z]
    }
    const [a, b, c, d] = [
      point(s, 0.3, y + h - 0.06),
      point(t, 0.3, y + h - 0.06),
      point(t, -0.02, y + h + 0.08),
      point(s, -0.02, y + h + 0.08),
    ]
    k.tri(a, b, c, blade)
    k.tri(a, c, d, blade)
  }
  course(k, run, [y + h - 0.08, y + h - 0.05], [0.27, 0.31], blade, span)
  course(k, run, [y + h + 0.05, y + h + 0.11], [-0.06, 0], steel, span)
}

function lamp(k: Kit, run: Run, s: number, y: number) {
  onRun(k, run, s, s + 0.5, 0.42, () => {
    k.box(0, y, 0, 0.5, 0.09, 0.2, 'enamel:#d9dbd8', 0.12)
    k.box(0, y, -0.18, 0.07, 0.06, 0.24, steel)
  })
}

/** The steel ladder at a cut end, tied back to every shelf. */
function mast(k: Kit, at: Vec2, foot: number, top: number, ties: [Vec2, number[]][]) {
  const [x, z] = at
  k.cyl(x, (foot + top) / 2, z, 0.052, 0.052, top - foot, steel, 10)
  for (const [to, levels] of ties) for (const y of levels) k.rod(x, y, z, to[0], y, to[1], 0.024, steel, 6)
}

type Zone = { low: number; high: number; rails: number[] }
// Ground, first, second and third floors between the dark floor beams.
const zones: Zone[] = [
  { low: 0.72, high: 3.62, rails: [1.86, 2.75] },
  { low: 3.95, high: 7.28, rails: [4.62, 5.86] },
  { low: 7.58, high: 9.72, rails: [8.24] },
  { low: 9.98, high: 12.08, rails: [10.55, 11.66] },
]
const beams: Band[] = [
  [3.62, 3.95],
  [7.28, 7.58],
  [9.72, 9.98],
  [12.08, 12.5],
]

function light(k: Kit, x: number, w: number, { low, high, rails }: Zone, tint: number) {
  const h = high - low,
    y = (high + low) / 2
  k.box(x, y, -0.05, w, h, 0.05, panes[tint % 4])
  for (const s of both) k.box(x + s * (w / 2 - 0.035), y, 0.005, 0.07, h, 0.1, steel)
  for (const d of [low + 0.035, high - 0.035]) k.box(x, d, 0.01, w, 0.07, 0.09, steel)
  for (const d of rails) k.box(x, d, 0.01, w, 0.062, 0.085, steel)
}

/** Flat glass on each side of the entrance. The door is beside the centre. */
function slice(k: Kit, a: Vec2, b: Vec2, low: number, side: 1 | -1, blinds: boolean) {
  const w = length(a, b),
    step = w / 3
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    zones.forEach((zone, i) => {
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * step
        if (!i && (j - 1) * side === 1) {
          const u = step - 0.12
          light(k, x, step, { low: 2.75, high: 3.62, rails: [] }, 1)
          k.box(x, (low + 2.75) / 2, -0.02, step, 2.75 - low, 0.08, beam)
          k.box(x, (low + 2.7) / 2, 0.03, u, 2.7 - low, 0.06, door)
          k.box(x - side * u * 0.17, (low + 2.7) / 2, 0.062, 0.012, 2.7 - low, 0.004, ink)
          k.box(x + side * (step / 2 - 0.045), (low + 2.75) / 2, 0.04, 0.09, 2.75 - low, 0.12, steel)
          k.box(x - side * u * 0.1, 1.08, 0.075, 0.05, 0.16, 0.035, steel)
          continue
        }
        light(k, x, step, zone, i + j)
        if (!i) {
          k.box(x, (low + 0.72) / 2, 0.02, step, 0.72 - low, 0.24, concrete)
          k.box(x, 0.735, 0.08, step, 0.045, 0.36, blade)
        }
      }
      if (!blinds || !i) return
      // External slats cover the upper lights. The lowest pane stays clear.
      const foot = zone.low + (zone.high - zone.low) * 0.36
      for (let y = foot; y < zone.high - 0.08; y += 0.115)
        for (let j = 0; j < 3; j++)
          k.box((j - 1) * step, y, 0.17, step - 0.05, 0.02, 0.085, 'metal:#9b9fa0', 0.5)
      for (let j = 0; j <= 3; j++)
        k.box((j - 1.5) * step * 0.995, (foot + zone.high) / 2, 0.17, 0.03, zone.high - foot, 0.05, steel)
    })
    for (const [y, Y] of beams) k.box(0, (y + Y) / 2, 0.02, w, Y - y, 0.2, beam)
    // Guard rail around the roof terrace.
    for (let j = 0; j <= 3; j++) k.box((j - 1.5) * step * 0.98, 13.0, -0.12, 0.04, 1, 0.04, steel)
    for (const y of [13.0, 13.5]) k.box(0, y, -0.12, w, 0.035, 0.035, steel)
  })
}

const innerRadius = 5.6
const bayWidth = 4.3
const sagitta = (x: number) =>
  Math.sqrt(innerRadius ** 2 - x * x) - Math.sqrt(innerRadius ** 2 - (bayWidth / 2) ** 2)

/** The convex middle bay continues up into the library clerestory. */
function middleBay(k: Kit, a: Vec2, b: Vec2, low: number) {
  const stops = [-bayWidth / 2, -1.62, 0, 1.62, bayWidth / 2]
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    for (let j = 0; j < 4; j++) {
      const p: Vec2 = [stops[j], sagitta(stops[j])],
        q: Vec2 = [stops[j + 1], sagitta(stops[j + 1])]
      const w = length(p, q),
        wide = j === 1 || j === 2
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => {
        zones.forEach((zone, i) => {
          if (i) {
            light(k, 0, w, zone, i + j)
            if (!wide) return
            // White radiators stand behind the lowest pane of each floor.
            const top = zone.rails[0] - 0.06,
              foot = zone.low + 0.1
            for (let n = 0; n < 15; n++)
              k.box(
                ((n + 0.5) / 15 - 0.5) * (w - 0.24),
                (top + foot) / 2,
                -0.02,
                0.028,
                top - foot,
                0.02,
                '#c8d0ce'
              )
          } else if (wide) {
            light(k, 0, w, { low: 2.78, high: 3.62, rails: [] }, j)
            k.box(0, (low + 2.8) / 2, -0.06, w + 0.05, 2.8 - low, 0.05, ink)
          } else {
            light(k, 0, w, { low: 0.9, high: 3.62, rails: [1.86] }, 1)
            k.box(0, (low + 0.9) / 2, 0.01, w + 0.05, 0.9 - low, 0.22, concrete)
          }
        })
        for (const [y, Y] of beams) k.box(0, (y + Y) / 2, 0.01, w + 0.06, Y - y, 0.21, beam)
      })
    }
    k.at(0, 0, sagitta(0) - 0.33, 0, () => revolvingDoor(k, low))
  })
}

/** Teal curved screens with one dark disc running across both of them. */
function revolvingDoor(k: Kit, low: number) {
  const r = 1.44,
    top = 2.66,
    gap = 0.58
  const start = Math.asin(gap / r)
  const point = (a: number, y: number, d: number): [number, number, number] => [
    Math.sin(a) * (r + d),
    y,
    Math.cos(a) * (r + d),
  ]
  const patch = (a: number, b: number, [y0, y1]: Band, [Y0, Y1]: Band, d: number, finish: string) => {
    k.tri(point(a, y0, d), point(b, Y0, d), point(b, Y1, d), finish)
    k.tri(point(a, y0, d), point(b, Y1, d), point(a, y1, d), finish)
  }
  const disc = (a: number): Band => {
    const h = Math.sqrt(Math.max(0, 1.06 ** 2 - (Math.sin(a) * r) ** 2))
    return [1.36 - h, 1.36 + h]
  }
  const edge = Math.asin(1.06 / r)
  for (const s of both) {
    const n = 12
    for (let i = 0; i < n; i++) {
      const p = start + ((Math.PI / 2 - start) * i) / n,
        q = start + ((Math.PI / 2 - start) * (i + 1)) / n
      const [a, b] = s > 0 ? [p, q] : [-q, -p]
      patch(a, b, [low, top], [low, top], 0, teal)
    }
    for (let i = 0; i < 8; i++) {
      const p = start + ((edge - start) * i) / 8,
        q = start + ((edge - start) * (i + 1)) / 8
      const [a, b] = s > 0 ? [p, q] : [-q, -p]
      patch(a, b, disc(a), disc(b), 0.008, ink)
    }
    // Five dark rays open out from the edge of the disc.
    for (let i = -2; i <= 2; i++) {
      const [p, q] = [edge + 0.02, 1.36]
      const inner = 1.36 + i * 0.15,
        outer = 1.36 + i * 0.29
      const ray = (t: number): Band => {
        const y = inner + (outer - inner) * t,
          h = 0.045 + 0.055 * t
        return [y - h, y + h]
      }
      for (let j = 0; j < 5; j++) {
        const [t, u] = [j / 5, (j + 1) / 5]
        const [a, b] = [t, u].map((v) => p + (q - p) * v)
        if (s > 0) patch(a, b, ray(t), ray(u), 0.008, ink)
        else patch(-b, -a, ray(u), ray(t), 0.008, ink)
      }
    }
    const x = s * gap,
      z = Math.cos(start) * r
    k.box(x, (low + top) / 2, z, 0.09, top - low, 0.13, 'metal:#8b8984')
    k.box(s * r, (low + top) / 2, 0.02, 0.05, top - low, 0.1, 'metal:#7c736b')
  }
  k.cyl(0, top + 0.03, 0, r + 0.07, r + 0.07, 0.07, ink, 40)
  k.cyl(0, low + 0.03, 0, r + 0.02, r + 0.02, 0.06, 'metal:#77787a', 40)
  const z = Math.cos(start) * r
  // The leaves of the door rest behind the open front of the drum.
  k.box(0, 1.2, z - 0.09, gap * 2, 2.36, 0.03, 'glass:#30393d')
  k.box(0, 1.2, z - 0.05, 0.07, 2.36, 0.06, 'metal:#8b8984')
  for (const y of [low + 0.12, 2.33]) k.box(0, y, z - 0.05, gap * 2, 0.09, 0.06, 'metal:#8b8984')
  k.box(-0.42, 1.12, z + 0.02, 0.03, 0.72, 0.03, steel)
  k.box(0, 2.5, z + 0.02, gap * 2 + 0.06, 0.25, 0.09, 'metal:#a9a59d')
  k.sign(0, 2.5, z + 0.068, gap * 2 - 0.03, 0.17, 'FACULTY OF DIVINITY', '#aaa69e', '#2f2f2d', 0, {
    height: 0.52,
    weight: 500,
    tracking: 0.12,
    font: 'Arial,sans-serif',
    border: false,
    pixelsPerMetre: 420,
  })
}

/** Set-back library lights below the wide, shallow disc of the roof. */
function library(k: Kit, c: Vec2) {
  const lights = 24
  const ring = wallRun(arc(c, innerRadius, 0, -360, lights))
  course(k, ring, [12.2, 12.56], [-0.05, 0.1], beam)
  ribbon(k, ring, [12.56, 13.5], { pitch: ring.length / lights, glass: panes, frame: steel })
  k.cyl(c[0], 13.52, c[1], 6.5, 5.66, 0.16, 'matte:#aeb0ab', 48)
  k.cyl(c[0], 13.69, c[1], 6.56, 6.5, 0.18, 'metal:#696b62', 48)
  k.cyl(c[0], 13.9, c[1], 3.1, 6.5, 0.24, 'metal:#7d7f76', 48)
  k.cyl(c[0], 14.09, c[1], 0.4, 3.1, 0.14, 'metal:#7d7f76', 48)
}

/** Drum bands, measured down the cut edge in the 2018 view. */
const drum: { solids: Band[]; lights: Band[] } = {
  solids: [
    [11.72, drumTop],
    [9.66, 10.7],
    [7.36, 8.55],
    [6.1, 6.8],
    [3.5, 4.9],
    [2.12, 2.86],
  ],
  lights: [
    [10.7, 11.68],
    [8.55, 9.62],
    [6.8, 7.32],
    [4.9, 6.06],
    [2.86, 3.46],
    [0.85, 2.08],
  ],
}

function banded(k: Kit, run: Run, wall: typeof drum, span: Band, lowest = -9) {
  for (const band of wall.solids) if (band[0] >= lowest) solid(k, run, band, span)
  for (const band of wall.lights)
    if (band[0] >= lowest) {
      // Long shallow lights on the terraces are divided by a second shelf.
      const mid = wall === steps && band[1] - band[0] > 0.9 && band[0] > 4 ? (band[0] + band[1]) / 2 : undefined
      ribbon(k, run, band, { pitch: 1.3, span, glass: panes, frame: steel, transom: mid })
      if (mid) course(k, run, [mid - 0.02, mid + 0.02], [0, 0.34], blade, span)
    }
}

function plinth(k: Kit, run: Run, span: Band, level: number) {
  for (let i = 0; i < run.points.length - 1; i++) {
    const s = Math.max(span[0], run.starts[i]),
      t = Math.min(span[1], run.starts[i + 1])
    if (t - s < 0.01) continue
    const low =
      k.scope === 'building'
        ? -0.12
        : wallProfile(alongRun(run, s, 0.4), alongRun(run, t, 0.4), level, -0.12).base
    course(k, run, [low - paving, 0.78], [-0.06, 0.06], concrete, [s, t])
  }
  course(k, run, [0.76, 0.85], [-0.06, 0.4], blade, span)
}

// The terraces share the lower courses. Two extra floors step back.
const steps: typeof drum = {
  solids: [
    [9.45, 10.65],
    [6.95, 8.1],
    [5.7, 6.32],
    [3.4, 4.6],
    [2.12, 2.76],
  ],
  lights: [
    [8.1, 9.41],
    [6.32, 6.91],
    [4.6, 5.66],
    [2.76, 3.36],
    [0.85, 2.08],
  ],
}

/** Glass between a terrace and the floor beam above it. */
function terraceWall(k: Kit, a: Vec2, b: Vec2, low: number, high: number, slats = false) {
  const w = length(a, b),
    n = Math.max(1, Math.round(w / 1.35)),
    step = w / n
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    k.box(0, high - 0.31, -0.05, w, 0.62, 0.22, panel)
    k.box(0, high - 0.66, -0.02, w, 0.1, 0.34, beam)
    k.box(0, low + 0.12, -0.05, w, 0.24, 0.2, panel)
    for (let i = 0; i < n; i++)
      light(k, (i + 0.5) * step - w / 2, step, { low: low + 0.24, high: high - 0.7, rails: [low + 1] }, i)
    if (slats)
      for (let y = low + 1.6; y < high - 0.75; y += 0.13)
        k.box(w / 2 - step * 1.5, y, 0.16, step * 3, 0.02, 0.09, 'metal:#9b9fa0', 0.5)
  })
}

const tower: Vec2 = [-649.78, 257.85]
function stair(k: Kit, low: number) {
  const r = 2.52,
    top = 11.75,
    ring = wallRun(arc(tower, r, 0, -360, 36))
  const at = (bearing: number) => ((360 - bearing) / 360) * ring.length
  course(k, ring, [low, top], [-0.08, 0.02], panel)
  for (const y of [2.9, 5.1, 7.3, 9.5]) course(k, ring, [y, y + 0.02], [0, 0.024], joint)
  // Broad louvres screen the lights on the garden side.
  const glazed: Band = [at(222), at(130)]
  course(k, ring, [1.0, 11.1], [0, 0.03], 'glass:#48606a', glazed)
  for (let y = 1.0; y < 11.2; y += 0.56) course(k, ring, [y, y + 0.2], [0.03, 0.17], blade, glazed, 0.3)
  for (const s of glazed) onRun(k, ring, s, s + 0.05, 0.05, () => k.box(0, 6.05, 0, 0.09, 10.3, 0.2, steel))
  // A narrow gallery and a paler glass crown finish the top.
  course(k, ring, [top - 0.06, top + 0.06], [-0.1, 0.4], blade)
  for (let i = 0; i < 18; i++) {
    const [x, z] = polar(tower, r + 0.34, i * 20)
    k.cyl(x, top + 0.4, z, 0.018, 0.018, 0.72, steel, 6)
  }
  const guard = wallRun(arc(tower, r + 0.34, 0, -360, 36))
  for (const y of [top + 0.42, top + 0.76]) course(k, guard, [y - 0.018, y + 0.018], [-0.018, 0.018], steel)
  k.cyl(tower[0], top + 0.72, tower[1], 2.18, 2.18, 1.36, 'glass:#aebfc4', 36)
  k.cyl(tower[0], top + 1.42, tower[1], 2.22, 2.22, 0.05, steel, 36)
  for (let i = 0; i < 12; i++) {
    const [x, z] = polar(tower, 2.19, i * 30)
    k.cyl(x, top + 0.72, z, 0.022, 0.022, 1.36, steel, 6)
  }
  // Wendy Mann’s May 2006 view shows a climber over the north-east side.
  const random = (n: number) => {
    const v = Math.sin(n * 91.7) * 24634.63
    return v - Math.floor(v)
  }
  for (let i = 0; i < 400; i++) {
    const y = 4.9 + 6.7 * Math.sqrt(random(i))
    const spread = 18 + 27 * ((y - 4) / 7.6)
    const bearing = 76 + (random(i + 0.3) - 0.5) * 2 * spread + 9 * Math.sin(y * 1.7)
    const [x, z] = polar(tower, r + 0.05 + 0.13 * random(i + 0.6), bearing)
    const a = 0.2 + 0.2 * random(i + 0.8)
    k.box(
      x,
      y,
      z,
      a,
      a,
      0.04,
      'grass:' + ['#8fb066', '#a5c274', '#76955a', '#b9cf86'][i % 4],
      random(i + 0.1) - 0.5,
      -(bearing * Math.PI) / 180 + Math.PI + random(i + 0.2) - 0.5,
      3 * random(i + 0.4)
    )
  }
}

const model: BuildingDetail = {
  id: 'w26987097',
  name: 'Faculty of Divinity',
  aliases: ['Divinity Faculty', 'Divinity Faculty Library'],
  view: [-637, 217, -648.7, 232.25, 6],
  eaves: 12.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    const level = foundationLevel(site)
    // The bay is narrower in the photographs than the mapped inner edge. Set
    // it back so that the outline still stops people at the revolving door.
    const inset = 0.5 - bayWidth / 2 / length(p[28], p[29])
    const back = yawOf(p[28], p[29])
    const [right, left] = [inset, 1 - inset].map((t): Vec2 => {
      const [x, z] = between(p[28], p[29], t)
      return [x - Math.sin(back), z - Math.cos(back)]
    })
    const east = onCircle(right, p[27], radius + 0.06),
      west = onCircle(left, p[30], radius + 0.06)
    const start = bearingOf(west),
      end = bearingOf(east) - 360
    const facets = 76
    const round = wallRun(arc(centre, radius, start, end, facets))
    const at = (bearing: number) => ((start - bearing) / (start - end)) * round.length
    const all: Band = [0, round.length]
    // Leave the blue columns exposed beside the slice.
    const cut = 0.62
    const spans: Band[] = [
      [0, at(-147)],
      [at(-222), round.length],
    ]
    k.at(0, paving, 0, 0, () => {
      for (const [i, span] of spans.entries()) {
        const clear: Band = i ? [span[0], span[1] - cut] : [span[0] + cut, span[1]]
        for (const band of drum.solids) solid(k, round, band, span)
        for (const band of drum.lights)
          ribbon(k, round, band, { pitch: 1.3, span: clear, glass: panes, frame: steel })
        plinth(k, round, span, level)
      }
      const behind: Band = [spans[0][1], spans[1][0]]
      for (const band of drum.solids.slice(0, 2)) solid(k, round, band, behind)
      ribbon(k, round, drum.lights[0], { pitch: 1.3, span: behind, glass: panes, frame: steel })
      visor(k, round, drumTop, all)
      ivy(k, round, [-0.35, 0.72], 0.5, [0.5, at(-62)])
      ivy(k, round, [-0.35, 0.72], 0.5, [at(-225), round.length - 0.5])
      for (const s of [2.6, 9.5]) lamp(k, round, s, 4.35)
      for (const s of [2.6, 7.4]) lamp(k, round, round.length - s, 4.35)

      const mid = between(right, left, 0.5),
        yaw = yawOf(right, left)
      const deep = Math.sqrt(innerRadius ** 2 - (bayWidth / 2) ** 2)
      const inner: Vec2 = [mid[0] - Math.sin(yaw) * deep, mid[1] - Math.cos(yaw) * deep]
      const low = k.scope === 'building' ? -0.27 : -0.42
      // The two flat walls start behind the round corner columns.
      const eastGlass = onCircle(right, p[27], radius - 0.42),
        westGlass = onCircle(left, p[30], radius - 0.42)
      slice(k, eastGlass, right, low, 1, false)
      slice(k, left, westGlass, low, -1, true)
      middleBay(k, right, left, low)
      for (const i of [0, 1]) {
        const s = i ? round.length - 0.34 : 0.34
        const [x, z] = alongRun(round, s, -0.2)
        k.cyl(x, (drumTop - 0.1 + low) / 2, z, 0.23, 0.23, drumTop - 0.1 - low, column, 20)
        // Close the reveal behind the column with a dark return.
        const back = alongRun(round, i ? round.length - cut : cut, -0.05),
          glass = i ? eastGlass : westGlass
        const [a, b] = i ? [back, glass] : [glass, back]
        k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
          k.box(
            0,
            (drumTop - 0.1 + low) / 2,
            -0.12,
            length(a, b) + 0.1,
            drumTop - 0.1 - low,
            0.06,
            'metal:#3b4246'
          )
        )
        const pole = alongRun(round, i ? round.length + 0.12 : -0.12, 0.42)
        const shelf = alongRun(round, i ? round.length - 0.02 : 0.02, 0.3)
        const inside = between(glass, i ? right : left, 0.02)
        k.cyl(pole[0], 0.17, pole[1], 0.29, 0.36, 1.1, concrete, 20)
        mast(k, pole, 0.6, 13.72, [
          [shelf, [0.8, 2.1, 3.48, 4.9, 6.08, 7.34, 8.55, 9.64, 10.7, 11.7, 13.12, 13.6]],
          [inside, [3.78, 7.43, 9.85, 12.3]],
        ])
      }
      library(k, inner)
      flatRoof(k, [...round.points, eastGlass, right, left, westGlass], 12.35, deck)

      // The low east range bends back into the line of the terraces.
      const line = smooth(
        [
          p[18],
          [-634.1, 265.2],
          [-634.42, 263.6],
          [-635.1, 262.35],
          [-636.1, 261.25],
          [-637.05, 260.2],
          [-637.75, 258.9],
          [-638.1, 257.2],
          p[21],
        ],
        3
      )
      const inward = wallRun([...line, p[22], [-644.9, 244.5]])
      const lowWall = wallRun(inward.points.map((_, i) => alongRun(inward, inward.starts[i], -0.45)))
      const along = (z: number) => {
        const i = lowWall.points.findIndex((q, j) => j && q[1] <= z)
        const [a, b] = [lowWall.points[i - 1], lowWall.points[i]]
        return lowWall.starts[i - 1] + ((a[1] - z) / (a[1] - b[1])) * length(a, b)
      }
      const second = along(258.3),
        third = along(251.3)
      // Tuck the first posts behind the brick end wall.
      const range: Band = [0.3, lowWall.length]
      for (const band of steps.solids)
        solid(k, lowWall, band, [band[0] > 9 ? third : band[0] > 5 ? second : range[0], range[1]])
      for (const band of steps.lights) {
        const from = band[0] > 8 ? third : band[0] > 4 ? second : range[0]
        const transom = band[0] > 4 && band[1] - band[0] > 0.9 ? (band[0] + band[1]) / 2 : undefined
        ribbon(k, lowWall, band, {
          pitch: band[0] < 1 ? 1.1 : 1.3,
          span: [from, range[1]],
          glass: panes,
          frame: steel,
          transom,
        })
        if (transom) course(k, lowWall, [transom - 0.02, transom + 0.02], [0, 0.34], blade, [from, range[1]])
      }
      plinth(k, lowWall, range, level)
      ivy(k, lowWall, [-0.35, 0.72], 0.48, [0.3, range[1] - 0.8])
      visor(k, lowWall, 4.6, [range[0], second])
      visor(k, lowWall, 8.1, [second, third])
      visor(k, lowWall, 10.65, [third, range[1]])
      for (const s of [4, 9.6, 16, 22]) lamp(k, lowWall, s, 4.15)

      // Garden side. Only the plan and heights are known.
      const outer = wallRun([p[3], p[4], p[5], p[6], p[7]])
      const garden = wallRun(outer.points.map((_, i) => alongRun(outer, outer.starts[i], -0.45)))
      const step = garden.starts[2] + 2.4
      banded(k, garden, { solids: steps.solids.slice(1), lights: steps.lights.slice(1) }, [0, garden.length])
      solid(k, garden, steps.solids[0], [0, step])
      ribbon(k, garden, steps.lights[0], { pitch: 1.3, span: [0, step], glass: panes, frame: steel })
      plinth(k, garden, [0, garden.length], level)
      visor(k, garden, 10.65, [garden.starts[1], step])
      visor(k, garden, 8.1, [step, garden.length])

      const corner = alongRun(garden, garden.starts[3]),
        shoulder = alongRun(garden, step),
        turn = alongRun(lowWall, second),
        ledge = alongRun(lowWall, third)
      const flank = wallRun([between(p[16], p[17], 0.01), between(p[16], p[17], 0.985)])
      const rear = wallRun(flank.points.map((_, i) => alongRun(flank, flank.starts[i], -0.45)))
      // The glass above the low terrace runs on past the rear wall to the
      // round stair. The terrace itself stops on the line of that wall.
      const link: Vec2 = [-647.6, turn[1] - 0.1]
      const rim = between(
        rear.points[0],
        rear.points[1],
        (link[1] - rear.points[0][1]) / (rear.points[1][1] - rear.points[0][1])
      )
      const spine: Vec2[] = [
        [-654.4, shoulder[1] - 0.3],
        [-652.3, 256.1],
        [-647.4, 256.1],
        [-646.6, ledge[1] - 0.2],
      ]
      terraceWall(k, shoulder, spine[0], 7.5, 10.65)
      terraceWall(k, spine[0], spine[1], 7.5, 10.65)
      terraceWall(k, spine[1], spine[2], 7.5, 10.65)
      terraceWall(k, spine[2], spine[3], 7.5, 10.65)
      terraceWall(k, spine[3], ledge, 7.5, 10.65)
      terraceWall(k, link, turn, 3.9, 8.1, true)
      const under = k.scope === 'building' ? -0.12 : wallProfile(link, rim, level, -0.12).base
      k.at((link[0] + rim[0]) / 2, 0, (link[1] + rim[1]) / 2, yawOf(link, rim), () =>
        k.box(0, (4 + under - paving) / 2, -0.05, length(link, rim) + 0.2, 4 - under + paving, 0.2, panel)
      )
      for (const [s, foot, top] of [
        [second, 4.6, 8.95],
        [third, 8.1, 11.5],
      ]) {
        const at = alongRun(lowWall, s - 0.1, 0.3)
        mast(k, at, foot, top, [
          [alongRun(lowWall, s + 0.05, 0.1), [foot + 1.1, foot + 2.35, top - 0.35, top - 0.04]],
        ])
      }
      const [n0, n1, n2] = [garden.points[0], garden.points[1], garden.points[2]]
      const eastEnd = lowWall.points[lowWall.points.length - 1],
        eastTurn = lowWall.points[lowWall.points.length - 2],
        eastCorner = lowWall.points[lowWall.points.length - 3]
      flatRoof(k, [n0, n1, n2, shoulder, ...spine, ledge, eastCorner, eastTurn, eastEnd, centre], 10.3, deck)
      flatRoof(k, [shoulder, corner, alongRun(garden, garden.length), tower, spine[1], spine[0]], 7.5, terrace)
      flatRoof(k, [spine[2], link, turn, ledge, spine[3]], 7.5, terrace)

      // Brown brick closes the south end of the low range.
      const bend = lowWall.points.filter((_, i) => lowWall.starts[i] < second)
      banded(k, rear, { solids: steps.solids.slice(3), lights: steps.lights.slice(3) }, [0, rear.length])
      plinth(k, rear, [0, rear.length], level)
      visor(k, rear, 4.6, [0, rear.length])
      const foot = k.scope === 'building' ? -0.12 : wallProfile(p[17], p[18], level, -0.12).base
      const w = length(p[17], p[18])
      k.at((p[17][0] + p[18][0]) / 2, 0, (p[17][1] + p[18][1]) / 2, yawOf(p[17], p[18]), () => {
        k.box(0, (4.62 + foot - paving) / 2, -0.19, w + 0.1, 4.62 - foot + paving, 0.38, brick)
        k.box(0, 4.66, -0.19, w + 0.18, 0.09, 0.46, 'stone:#b4aba0')
        for (let i = 0; i <= 7; i++) k.box((i / 7 - 0.5) * (w - 0.1), 4.96, -0.1, 0.045, 0.54, 0.045, steel)
        k.box(0, 5.22, -0.1, w, 0.045, 0.06, steel)
      })
      flatRoof(k, [rim, rear.points[1], ...bend, turn], 3.9, terrace)
      stair(k, low - 0.1)
    })
    if (k.scope !== 'building') divinityGrounds(k)
    return true
  },
}
export default model
