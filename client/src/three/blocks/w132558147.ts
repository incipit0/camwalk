import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { flatRoof } from '../regional/bandedWall'
import { length, yawOf } from '../streetPlan'
import { masonry, mix, opening, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Pendlebury Library, part of the University Music School by Sir Leslie
// Martin with Colen Lumley and Ivor Richards, 1978–84. One tall storey
// under two tiers of standing-seam roof, which fall outwards to the south
// and east. The 2022 surface gives the levels. Michael Behrend’s October
// 2014 view of the English Faculty shows the east side from a distance.
// Brick and doors follow the hall next door. The other sides are estimates.
// https://commons.wikimedia.org/wiki/File:Faculty_of_English%2C_Sidgwick_Site%2C_Cambridge_-_geograph.org.uk_-_4199802.jpg
// https://cambridge2000.com/cambridge2000/html/0007/P7071622.html
const brick = 'stock:#fff0c4',
  zinc = 'metal:#a3abae',
  cladding = 'matte:#8f979a',
  seam = 'matte:#7c8487',
  flat = 'matte:#6d6f6b'
const pier = 'matte:#a2a5a2',
  fin = '#e9e4d6',
  glass = 'glass:#394a52',
  frame = 'metal:#a9aeaf'

// Distance in from the wall and height above the floor, tier by tier.
const eave = 2.28,
  fascia = 2.86,
  lower = 3.7,
  upper = 4.3,
  ridge = 5.25
const terrace = 2.5,
  depth = 6.1
const inner = 3.7,
  store = 2.95,
  link = 3.25

const from = ([x, z]: Vec2, y: number): Point => [x, y, z]

/** Shift a line towards the building and find where it meets a second line. */
function meet(a: Vec2, b: Vec2, c: Vec2, d: Vec2): Vec2 {
  const u = [b[0] - a[0], b[1] - a[1]],
    v = [d[0] - c[0], d[1] - c[1]]
  const t = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0])
  return [a[0] + u[0] * t, a[1] + u[1] * t]
}
function inset(a: Vec2, b: Vec2, d: number): [Vec2, Vec2] {
  const w = length(a, b),
    x = ((b[1] - a[1]) / w) * d,
    z = (-(b[0] - a[0]) / w) * d
  return [
    [a[0] + x, a[1] + z],
    [b[0] + x, b[1] + z],
  ]
}

/** One zinc slope with raised seams running up it. */
function slope(k: Kit, a: Vec2, b: Vec2, c: Vec2, d: Vec2, low: number, high: number) {
  k.tri(from(a, low), from(b, low), from(c, high), zinc)
  k.tri(from(a, low), from(c, high), from(d, high), zinc)
  // Seams stop on the hip where the south and east ranges meet.
  const w = length(a, b),
    yaw = yawOf(a, b)
  const along = (p: Vec2) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / w
  const run = Math.abs((d[0] - a[0]) * Math.sin(yaw) + (d[1] - a[1]) * Math.cos(yaw))
  const left = along(d),
    right = along(c)
  const n = Math.round(w / 0.62)
  k.at(a[0], 0, a[1], yaw, () => {
    for (let i = 0; i <= n; i++) {
      const x = (w * i) / n
      const t = Math.min(
        1,
        left > 0.01 && x < left ? x / left : 1,
        right < w - 0.01 && x > right ? (w - x) / (w - right) : 1
      )
      if (t < 0.08) continue
      k.rod(x, low + 0.012, 0, x, low + (high - low) * t + 0.012, -run * t, 0.018, seam, 4)
    }
  })
}

function band(k: Kit, a: Vec2, b: Vec2, low: number, high: number, tint = cladding, seams = true) {
  const w = length(a, b)
  const [x, z] = mix(a, b, 0.5)
  k.at(x, 0, z, yawOf(a, b), () => {
    k.box(0, (low + high) / 2, -0.03, w, high - low, 0.06, tint)
    if (!seams) return
    const n = Math.round(w / 0.62)
    for (let i = 0; i <= n; i++)
      k.box((i / n - 0.5) * w, (low + high) / 2, 0.012, 0.022, high - low, 0.03, seam)
  })
}

/** Pale upright fins over a tall light, between flat metal piers. */
function finned(k: Kit, x: number, w: number, base: number) {
  const h = eave - base
  k.box(x, base + h / 2, -0.13, w, h, 0.05, glass)
  k.box(x, base + 0.06, -0.06, w, 0.12, 0.16, frame)
  const n = Math.round(w / 0.17)
  for (let i = 0; i < n; i++)
    k.box(x + w * ((i + 0.5) / n - 0.5), base + 0.12 + (h - 0.12) / 2, -0.045, 0.062, h - 0.12, 0.09, fin)
}

function narrowLight(k: Kit, x: number, sill: number) {
  // The hall next door has a grey panel above each tall narrow light.
  const head = eave - 0.02,
    w = 0.74
  k.box(x, (sill + head) / 2, -0.15, w, head - sill, 0.05, frame)
  k.box(x, sill + 0.74, -0.115, w - 0.14, 1.3, 0.04, glass)
  k.box(x, sill + 0.03, -0.05, w + 0.04, 0.06, 0.22, frame)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.035), (sill + head) / 2, -0.1, 0.07, head - sill, 0.1, frame)
}

function serviceDoor(k: Kit, x: number, base: number) {
  k.box(x, base + 1.07, 0.02, 1.75, 2.14, 0.08, 'enamel:#8d9698')
  k.box(x, base + 1.07, 0.062, 0.02, 2.08, 0.006, '#4c5254')
  for (const s of [-1, 1]) k.box(x + s * 0.16, base + 1.02, 0.085, 0.045, 0.24, 0.05, 'metal:#c1c5c5')
  k.box(x, base + 2.18, 0.05, 1.95, 0.1, 0.16, cladding)
}

const model: BuildingDetail = {
  id: 'w132558147',
  name: 'Pendlebury Music Library',
  aliases: ['Pendlebury Library of Music'],
  view: [-635.6, 208.4, -646.6, 204.6, 3],
  eaves: eave,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    const level = foundationLevel(site)
    const base = (a: Vec2, b: Vec2) => (k.scope === 'building' ? -0.12 : wallProfile(a, b, level, -0.12).base)

    // The high roof stops short of the low link to 11 West Road.
    const north = meet(p[3], p[4], p[6], p[7])
    const [s0, s1] = [inset(p[2], p[3], terrace), inset(p[2], p[3], depth)]
    const [e0, e1] = [inset(p[3], north, terrace), inset(p[3], north, depth)]
    const over = inset(p[2], p[3], -0.24),
      out = inset(p[3], north, -0.24)
    const corner = meet(over[0], over[1], out[0], out[1]),
      hip = meet(s0[0], s0[1], e0[0], e0[1]),
      peak = meet(s1[0], s1[1], e1[0], e1[1])
    const west = (l: [Vec2, Vec2]) => meet(l[0], l[1], p[1], p[2]),
      end = (l: [Vec2, Vec2]) => meet(l[0], l[1], p[6], p[7])
    slope(k, west(over), corner, hip, west(s0), fascia, lower)
    slope(k, corner, end(out), end(e0), hip, fascia, lower)
    slope(k, west(s0), hip, peak, west(s1), upper, ridge)
    slope(k, hip, end(e0), end(e1), peak, upper, ridge)
    band(k, west(s0), hip, lower - 0.02, upper)
    band(k, hip, end(e0), lower - 0.02, upper)
    band(k, west(over), corner, eave, fascia + 0.02)
    band(k, corner, end(out), eave, fascia + 0.02)
    // Soffits close the overhang behind each fascia.
    for (const [a, b, c, d] of [
      [west(over), corner, p[3], p[2]],
      [corner, end(out), north, p[3]],
    ]) {
      k.tri(from(a, eave), from(c, eave), from(b, eave), cladding)
      k.tri(from(a, eave), from(d, eave), from(c, eave), cladding)
    }
    k.rod(...from(corner, fascia), ...from(hip, lower), 0.045, seam, 6)
    k.rod(...from(hip, upper), ...from(peak, ridge), 0.045, seam, 6)

    // The back of the clerestory faces a flat roof in the middle.
    band(k, peak, west(s1), store, ridge + 0.05)
    band(k, end(e1), peak, link - 0.4, ridge + 0.05)
    for (const [a, b] of [
      [peak, west(s1)],
      [end(e1), peak],
    ]) {
      const [x, z] = mix(a, b, 0.5)
      k.at(x, 0, z, yawOf(a, b), () => k.box(0, ridge + 0.05, -0.02, length(a, b) + 0.1, 0.07, 0.2, seam))
    }
    flatRoof(k, [p[8], p[1], west(s1), peak, end(e1), p[6], p[7]], inner, flat)
    flatRoof(k, [p[8], p[9], p[0], p[1]], store, flat)
    flatRoof(k, [p[4], p[5], p[6], north], link, flat)
    band(k, p[8], p[1], store, inner + 0.12)

    // Two solid verges follow the stepped section of the roof.
    for (const [side, foot] of [
      [west, inner - 0.8],
      [end, link - 0.3],
    ] as const) {
      const [o0, o1, o2] = side === west ? [over, s0, s1] : [out, e0, e1]
      const profile: Point[] = [
        [0, foot, 0],
        [0, fascia, 0],
        [-1, lower, 0],
        [-1, upper, 0],
        [-2, ridge, 0],
        [-2, foot, 0],
      ]
      const at = [o0, o1, o2].map(side)
      const ring = profile.map(([i, y]) => from(at[-i], y))
      const [x, z] = at[0]
      const yaw = side === west ? yawOf(at[2], at[0]) : yawOf(at[0], at[2])
      k.at(x, 0, z, yaw, () => {
        const local = ring.map(([u, y, v]): Point => {
          const d = Math.hypot(u - x, v - z)
          return [side === west ? -d : d, y, 0]
        })
        for (const [a, b, c] of [
          [0, 5, 2],
          [0, 2, 1],
          [5, 4, 3],
          [5, 3, 2],
        ]) {
          const t = [local[a], local[b], local[c]]
          const cross = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0])
          if (cross < 0) t.reverse()
          k.tri(t[0], t[1], t[2], cladding)
        }
      })
    }

    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length]
      // The library shares this wall with 11 West Road.
      if (i === 4) return
      const w = length(a, b),
        low = base(a, b)
      const [x, z] = mix(a, b, 0.5)
      k.at(x, 0, z, yawOf(a, b), () => {
        const plain = (h: number) => {
          k.box(0, (h + low) / 2, -0.11, w + 0.02, h - low, 0.22, brick)
          k.box(0, h - 0.19, 0.03, w + 0.08, 0.42, 0.1, cladding)
          const n = Math.max(1, Math.round(w / 3.4))
          // Shallow brick piers divide the yard walls.
          for (let j = 0; j <= n; j++)
            k.box((j / n - 0.5) * (w - 0.44), (h - 0.4 + low) / 2, 0.045, 0.44, h - 0.4 - low, 0.09, brick)
        }
        if (i === 3) {
          const main = length(a, north)
          k.at(-w / 2 + main / 2, 0, 0, 0, () => {
            const n = 12,
              step = main / n
            for (let j = 0; j < n; j++) {
              const u = (j + 0.5) * step - main / 2
              finned(k, u + 0.27, step - 0.54, -0.02)
              const solid = j % 4 === 0
              k.box(
                u - step / 2 + 0.27,
                (eave + low) / 2,
                -0.06,
                0.54,
                eave - low,
                // Both kinds of pier stand in front of the plinth between them.
                solid ? 0.24 : 0.18,
                solid ? brick : pier
              )
            }
            k.box(0, (low - 0.02) / 2, -0.1, main, -0.02 - low, 0.22, 'stone:#a8a297')
          })
          const rest = w - main
          k.at(w / 2 - rest / 2, 0, 0, 0, () => {
            k.box(0, (link + low) / 2, -0.11, rest, link - low, 0.22, brick)
            k.box(0, link - 0.14, 0.03, rest + 0.06, 0.42, 0.1, cladding)
            serviceDoor(k, -rest * 0.2, 0)
          })
        } else if (i === 2) {
          const n = 6,
            step = w / n
          const holes = Array.from({ length: n }, (_, j) =>
            opening((j + 0.5) * step - w / 2 + step / 2 - 0.72, 0.74, 0.18, eave - 0.02, 0.17)
          )
          masonry(k, w, low, eave, brick, holes)
          for (const { x, sill } of holes) narrowLight(k, x, sill)
          for (let j = 0; j <= n; j++)
            k.box((j / n - 0.5) * (w - 0.4), (eave + low) / 2, 0.03, 0.4, eave - low, 0.1, brick)
        } else {
          plain(i === 1 ? eave + 0.6 : i === 5 ? link + 0.05 : i === 6 || i === 7 ? inner + 0.1 : store + 0.1)
          if (i === 7) serviceDoor(k, 0, 0)
        }
      })
    })
    return true
  },
}
export default model
