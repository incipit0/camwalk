import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  arc,
  cut,
  inFrame,
  iron,
  lead,
  plane,
  ribbon,
  side,
  sides,
  type Point,
} from '../regional/newnhamLibrary'
import type { BuildingDetail } from './types'

// Katharine Stephen Room, the rare books library at Newnham College.
// van Heyningen and Haward, 1981–82. Bands of red and blue brick, four
// courses each, under a lead vault with a light along the ridge. The west
// gable and the street side follow the 2009 view. The listing gives the same
// two windows in both gables, blind long sides and a way in through the
// lobby at the west end of the south side. The ridge light is an estimate.
// https://www.geograph.org.uk/photo/1254659
// https://www.geograph.org.uk/photo/5525372
// https://britishlistedbuildings.co.uk/101450935
const red = 'brick:#f6cbb1',
  blue = 'stock:#a6b3c9'
const steel = 'enamel:#7b91ab'
const spring = 4.9,
  bands = 16,
  course = spring / bands
const crown = 2.74
// Both windows fill a blue, a red and a blue band.
const sills = [12, 4].map((n) => spring - n * course)
const light = 1.02

function gable(k: Kit, w: number, base: number) {
  for (let i = 0; i < bands; i++) {
    const high = spring - i * course,
      low = i === bands - 1 ? base : high - course
    const open = sills.some((y) => low > y - 0.01 && low < y + 3 * course - 0.01)
    const finish = i % 2 ? blue : red
    if (!open) k.box(0, (low + high) / 2, -0.15, w, high - low, 0.3, finish)
    else
      for (const s of sides)
        k.box((s * (w + light)) / 4, (low + high) / 2, -0.15, (w - light) / 2, high - low, 0.3, finish)
  }
  for (const y of sills) {
    const h = 3 * course,
      c = y + h / 2
    k.box(0, c, -0.12, light, h, 0.03, 'glass:#b4bfc0')
    for (const s of sides) {
      k.box((s * (light - 0.07)) / 2, c, -0.05, 0.07, h, 0.12, steel)
      k.box(0, c + (s * (h - 0.06)) / 2, -0.05, light - 0.14, 0.06, 0.12, steel)
      k.box((s * (light - 0.07)) / 6, c, -0.075, 0.035, h - 0.12, 0.05, steel)
      k.box(0, c + (s * (h - 0.06)) / 6, -0.075, light - 0.14, 0.035, 0.05, steel)
    }
    k.box(0, y + 0.01, 0.02, light + 0.06, 0.05, 0.12, steel)
  }
  // Blue semicircle above the last red band, trimmed in lead.
  const line = arc(0, spring, w / 2, crown, 0, Math.PI, 20)
  const tint = cut(blue)
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      [u, v] = line[i]
    k.tri([0, spring, 0], [a, b, 0], [u, v, 0], tint)
  }
  ribbon(k, arc(0, spring, w / 2 + 0.03, crown + 0.03, 0, Math.PI, 20), -0.1, 0.07, 0.3, lead)
  for (const s of sides) k.box(s * (w / 2 + 0.05), spring + 0.2, -0.1, 0.26, 0.46, 0.34, lead)
}

// Curved skin between two arcs that share a crown.
function loft(k: Kit, a: Point[], b: Point[], finish: string) {
  for (let i = 1; i < a.length; i++) plane(k, [a[i - 1], b[i - 1], b[i], a[i]], finish)
}

const model: BuildingDetail = {
  id: 'w160958895',
  name: 'Katharine Stephen Room',
  partOf: 'w628604790',
  view: [-642, 395.6, -632.6, 404.5, 4],
  wall: red,
  roof: lead,
  eaves: spring,
  roofRise: crown,
  mass(k, site) {
    inFrame(k, site, 3, 0, (p, base) => {
      const [east, ne, nw, west] = p
      side(k, nw, west, (w) => gable(k, w, base))
      side(k, east, ne, (w) => gable(k, w, base))
      for (const [a, b, street] of [
        [ne, nw, true],
        [west, east, false],
      ] as const)
        side(k, a, b, (w) => {
          for (let i = 0; i < bands; i++) {
            const high = spring - i * course,
              low = i === bands - 1 ? base : high - course
            k.box(0, (low + high) / 2, -0.15, w, high - low, 0.3, i % 2 ? blue : red)
          }
          // Deep lead gutter at the springing, lapped every sheet.
          k.box(0, spring + 0.2, 0.05, w + 0.1, 0.44, 0.24, lead)
          k.box(0, spring + 0.43, 0.06, w + 0.1, 0.04, 0.3, lead)
          for (let i = 1; i < 14; i++)
            k.box(w * (i / 14 - 0.5), spring + 0.2, 0.175, 0.03, 0.44, 0.02, 'metal:#8d9596')
          if (street) {
            const x = w / 2 - 8.4
            k.cyl(x, spring / 2 - 0.05, 0.12, 0.05, 0.05, spring - 0.1, iron, 8)
            k.box(x, spring - 0.03, 0.16, 0.24, 0.24, 0.2, iron)
          }
        })

      // The vault and its seams follow the slight taper of the plan.
      const end = (n: Vec2, s: Vec2, r: number, h: number, y: number, from = 0, to = Math.PI, steps = 14) =>
        arc(0, 0, 1, 1, from, to, steps).map(([u, v]): Point => {
          const half = (s[1] - n[1]) / 2
          return [(n[0] + s[0]) / 2, y + h * v, (n[1] + s[1]) / 2 + half * r * u]
        })
      const between = (t: number, [a, b, c]: Point, [u, v, w]: Point): Point => [
        a + (u - a) * t,
        b + (v - b) * t,
        c + (w - c) * t,
      ]
      const w0 = end(nw, west, 1, crown, spring),
        e0 = end(ne, east, 1, crown, spring)
      const inset = 0.02
      const L = w0.map((v, i) => between(inset / 15, v, e0[i])),
        R = e0.map((v, i) => between(inset / 15, v, w0[i]))
      loft(k, L, R, lead)
      const seams = 25
      for (let j = 1; j < seams; j++) {
        const ring = w0.map((v, i) => between(j / seams, v, e0[i]))
        for (let i = 1; i < ring.length; i++) k.rod(...ring[i - 1], ...ring[i], 0.028, 'metal:#98a0a0', 4)
      }

      // Ridge light, a low curved lead roof on glazed sides. It ends flush
      // with the gables, over a small round boss.
      const foot = spring + crown - 0.16
      const cap = (n: Vec2, s: Vec2) => end(n, s, 0.29, 0.62, foot, 0, Math.PI, 12)
      const a = cap(nw, west),
        b = cap(ne, east)
      const side4 = (i: number) => i <= 3 || i > 9
      for (let i = 1; i < a.length; i++)
        plane(k, [a[i - 1], b[i - 1], b[i], a[i]], side4(i) ? 'glass:#59666b' : lead)
      for (let j = 0; j <= 18; j++) {
        const ring = a.map((v, i) => between(j / 18, v, b[i]))
        for (let i = 1; i < ring.length; i++) k.rod(...ring[i - 1], ...ring[i], 0.022, 'metal:#8d9596', 4)
      }
      for (const [n, s, q] of [
        [nw, west, a],
        [ne, east, b],
      ] as const) {
        const out = n === nw ? -1 : 1
        const x = q[0][0] + out * 0.015,
          z = (n[1] + s[1]) / 2
        for (let i = 1; i < q.length; i++) {
          const u = q[i - 1],
            v = q[i]
          const face: Point[] = [
            [x, foot, z],
            [x, u[1], u[2]],
            [x, v[1], v[2]],
          ]
          plane(k, out < 0 ? face.reverse() : face, lead)
        }
        k.ball(x, foot + 0.24, z, 0.09, 0.24, 0.24, 'metal:#bcc3c4')
        for (const d of [-0.3, 0.3]) k.box(x, foot + 0.24, z + d, 0.03, 0.5, 0.03, 'metal:#8d9596')
      }
    })
    return true
  },
}
export default model
