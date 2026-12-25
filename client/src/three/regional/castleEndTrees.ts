import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'

// Mature trees of the two churchyards, the green by Kettle’s Yard and the
// Mallory Court lawn. The map has no trees here, so each is grown from a few
// limbs and cut-out sprays of leaves. Positions, heights and spreads are read
// from photographs and are estimates. Species are given only where the bark,
// blossom or habit makes them plain.
type V = [number, number, number]
type Random = ReturnType<typeof rng>
export type Tree = {
  at: Vec2
  /** Overall height, clear stem and spread from the stem, in metres. */
  h: number
  clear: number
  r: number
  girth: number
  tints: string[]
  bark: string
  /** Main limbs, sprays on each limb and the size of a spray. */
  limbs: number
  sprays: number
  size: number
  /** Leaves closer to the limbs, as a share of the usual spread. They face all ways, which fills the edge of the crown. */
  tight?: number
  /** Lean of the stem towards east and south. */
  lean?: Vec2
  /** Outer boughs fall instead of rising. */
  weep?: number
  /** Leading stems above the fork. */
  stems?: number
}
const green = ['#7f9c5c', '#6f8c4f', '#90ab68', '#5f7c46'],
  // The scanned leaf is green, so a purple crown needs a mauve tint.
  copper = ['#84436f', '#74395f', '#8e4c6c', '#663452'],
  bronze = ['#c9ad7a', '#b39d6a', '#d3b98a', '#a69a66'],
  birch = ['#a3b56c', '#8fa45c', '#b5c27c']

// Pollarded limes inside the Castle Street wall, seen from both sides.
// https://www.geograph.org.uk/photo/6674864 (24 September 2019)
// https://www.geograph.org.uk/photo/6252633 (31 August 2019)
// https://www.geograph.org.uk/photo/5777091 (10 February 2018, bare)
// https://www.geograph.org.uk/photo/492182 (4 July 2007)
export const limes: Vec2[] = [
  [-190.9, -789.5],
  [-186.5, -785.2],
  [-181.5, -780.5],
  [-177, -775.5],
]
// Dark crown behind the chancel.
// https://www.geograph.org.uk/photo/6964251 (5 October 2020)
export const gilesTrees: Tree[] = [
  {
    at: [-151.4, -809.4],
    h: 10.5,
    clear: 2.6,
    r: 3.7,
    girth: 0.24,
    tints: copper,
    bark: '#5b5148',
    limbs: 10,
    sprays: 70,
    size: 0.74,
  },
]
// From east to west along St Peter’s Street: a copper beech, a maple that
// leans over the yew and a broad ivy-clad sycamore near Honey Hill. Bearings
// from the two October 2020 views meet within about a metre.
// https://www.geograph.org.uk/photo/6949911 (3 October 2020)
// https://www.geograph.org.uk/photo/6958080 (5 October 2020)
// https://www.geograph.org.uk/photo/7797445 (28 April 2024)
// https://www.geograph.org.uk/photo/5342374 (10 December 2016, bare)
export const peterTrees: Tree[] = [
  {
    at: [-222.3, -795],
    h: 11.5,
    clear: 2.3,
    r: 4.6,
    girth: 0.3,
    tints: copper,
    bark: '#57504a',
    limbs: 15,
    sprays: 86,
    size: 0.78,
    stems: 2,
  },
  {
    at: [-231.4, -794],
    h: 9,
    clear: 2.4,
    r: 3.8,
    girth: 0.24,
    tints: ['#a3a457', '#8b9a51', '#b3a95a', '#76884a'],
    bark: '#5a5044',
    limbs: 11,
    sprays: 66,
    size: 0.66,
    lean: [-0.9, -0.5],
    stems: 2,
  },
  {
    at: [-246.4, -797.3],
    h: 16,
    clear: 3,
    r: 6.2,
    girth: 0.42,
    tints: green,
    bark: '#75604f',
    limbs: 21,
    sprays: 100,
    size: 0.95,
    lean: [0.4, -0.3],
    stems: 3,
  },
]
// A white-stemmed birch and a weeping cherry, which is in summer leaf here.
// https://www.geograph.org.uk/photo/783920 (14 April 2008)
// https://www.geograph.org.uk/photo/4434676 (18 April 2015, cherry in flower)
export const greenTrees: Tree[] = [
  {
    at: [-226.3, -752],
    h: 10.5,
    clear: 2.8,
    r: 2.6,
    girth: 0.14,
    tints: birch,
    bark: '#dad8cf',
    limbs: 13,
    sprays: 34,
    size: 0.6,
    weep: 0.5,
  },
  {
    at: [-246, -752],
    h: 4.6,
    clear: 1.7,
    r: 2.4,
    girth: 0.13,
    tints: bronze,
    bark: '#4c423b',
    limbs: 14,
    sprays: 60,
    size: 0.5,
    weep: 1.2,
  },
]
// Glossy red-stemmed tree on the lawn. It is absent from the 2010 view. The
// corners of the two buildings behind it fix the camera and its bearing.
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Magdalene_College_Mallory_Court.jpg (uploaded 2024)
export const malloryTree: Tree = {
  at: [-167.6, -679.5],
  h: 5.4,
  clear: 1.7,
  r: 2.3,
  girth: 0.075,
  tints: ['#94a45c', '#7f9450', '#a9b06a', '#8a8a4a'],
  bark: '#6a2c24',
  limbs: 13,
  sprays: 58,
  size: 0.34,
}

// One cut-out spray centred on p. It faces along n with its stem turned by
// spin, and light falls off towards the middle of the crown.
function spray(k: Kit, p: V, n: V, spin: number, size: number, tint: string, light: number) {
  const l = Math.hypot(...n) || 1,
    [x, y, z] = n.map((v) => v / l)
  const flat = Math.hypot(x, z) || 1e-6,
    a: V = [-z / flat, 0, x / flat],
    b: V = [y * a[2] - z * a[1], z * a[0] - x * a[2], x * a[1] - y * a[0]]
  const c = Math.cos(spin) * size,
    s = Math.sin(spin) * size
  const at = (u: number, v: number): V => {
    const e = u * 0.44 * c - v * 0.5 * s,
      f = u * 0.44 * s + v * 0.5 * c
    return [p[0] + a[0] * e + b[0] * f, p[1] + a[1] * e + b[1] * f, p[2] + a[2] * e + b[2] * f]
  }
  const q = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)],
    shade: V = [light, light, light]
  k.tri(
    q[0],
    q[1],
    q[2],
    'xuLeaves:' + tint,
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    shade
  )
  k.tri(
    q[0],
    q[2],
    q[3],
    'xuLeaves:' + tint,
    [
      [0, 0],
      [1, 1],
      [0, 1],
    ],
    shade
  )
}
const direction = (r: Random): V => {
  const y = r() * 2 - 1,
    t = r(Math.PI * 2),
    f = Math.sqrt(1 - y * y)
  return [f * Math.cos(t), y, f * Math.sin(t)]
}

export function broadTree(k: Kit, t: Tree) {
  const [x, z] = t.at,
    r = rng(Math.round(Math.abs(x * 97 + z * 53)))
  const [ex, ez] = t.lean ?? [0, 0]
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, 0, () => {
      const low = t.clear / t.h,
        middle = t.clear + (t.h - t.clear) * 0.48,
        stems = t.stems ?? 1,
        turned = r(Math.PI * 2)
      // Stems part at the fork and lean away from each other.
      const stem = (f: number, i = 0): V => {
        const out = stems > 1 ? Math.max(0, f - low) * t.r * 0.95 : 0,
          a = turned + (i * Math.PI * 2) / stems
        return [ex * f * f + out * Math.cos(a), t.h * f, ez * f * f + out * Math.sin(a)]
      }
      const thick = (f: number) => t.girth * (1.08 - f)
      const stops = [low, 0.5, 0.72],
        part = stems > 1 ? 0.72 : 1
      k.cyl(0, -0.05, 0, t.girth * 1.12, t.girth * 1.6, 0.5, t.bark, 9)
      k.rod(...stem(0), ...stem(low), thick(0), t.bark, 9)
      for (let j = 0; j < stems; j++)
        for (let i = 1; i < stops.length; i++)
          k.rod(...stem(stops[i - 1], j), ...stem(stops[i], j), thick(stops[i - 1]) * part, t.bark, 8)
      for (let i = 0; i < t.limbs; i++) {
        // Lower limbs reach furthest. The last few close the top.
        const f = i / (t.limbs - 1),
          turn = i * 2.39996 + r(0.6)
        const root = stem(Math.min(0.7, low * 0.9 + f * 0.5), i % stems),
          out = t.r * Math.sqrt(Math.max(0.03, 1 - (f * 1.06 - 0.16) ** 2)) * (0.72 + r(0.16))
        const top = t.clear + (t.h - t.clear) * (0.2 + 0.72 * f)
        const tip: V = [
          root[0] + out * Math.cos(turn),
          top - (t.weep ?? 0) * 0.5,
          root[2] + out * Math.sin(turn),
        ]
        const elbow: V = [
          root[0] + (tip[0] - root[0]) * 0.48,
          root[1] + (top - root[1]) * 0.66,
          root[2] + (tip[2] - root[2]) * 0.48,
        ]
        const wide = Math.max(0.025, thick(low + f * 0.6) * 0.46)
        k.rod(...root, ...elbow, wide, t.bark, 6)
        k.rod(...elbow, ...tip, wide * 0.62, t.bark, 5)
        for (const s of t.weep ? [] : [-1, 1]) {
          const u = turn + s * (0.7 + r(0.4)),
            d = t.r * (0.26 + r(0.14))
          k.rod(
            ...elbow,
            elbow[0] + d * Math.cos(u),
            elbow[1] + d * 0.55,
            elbow[2] + d * Math.sin(u),
            wide * 0.42,
            t.bark,
            5
          )
        }
        // Leaves gather round the outer half of each limb.
        const cloud = t.r * (0.36 + r(0.1)) * (t.tight ?? 1)
        for (let j = 0; j < t.sprays; j++) {
          const v = direction(r),
            g = 0.3 + 0.7 * r() ** 0.5,
            w = 0.42 + 0.62 * ((j + r()) / t.sprays)
          const c: V = [0, 1, 2].map((m) => elbow[m] + (tip[m] - elbow[m]) * w) as V
          const drop = (t.weep ?? 0) * (r(1.5) - 0.25)
          const p: V = [c[0] + v[0] * cloud * g, c[1] + v[1] * cloud * g * 0.72 - drop, c[2] + v[2] * cloud * g]
          if (p[1] < t.clear * 0.8) p[1] = t.clear * (0.8 + r(0.25))
          const away: V = [p[0] / t.r, (p[1] - middle) / (t.h - middle), p[2] / t.r]
          const depth = Math.min(1, Math.hypot(...away))
          const any = t.tight ? direction(r) : [0, 0, 0]
          spray(
            k,
            p,
            [v[0] + away[0] + any[0], v[1] + away[1] * 0.6 + 0.35 + any[1], v[2] + away[2] + any[2]],
            t.weep ? Math.PI + r(0.8) - 0.4 : r(Math.PI * 2),
            t.size * (0.75 + r(0.5)),
            t.tints[Math.floor(r(t.tints.length))],
            0.42 + 0.58 * depth
          )
        }
      }
    })
  )
}

/** A lime cut back to a knuckle, with a season or two of upright shoots. */
export function pollard(k: Kit, [x, z]: Vec2) {
  const r = rng(Math.round(Math.abs(x * 71 + z * 29))),
    bark = '#5f564b'
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, 0, () => {
      const bend = r(0.3) - 0.15,
        knuckle = 3.5 + r(0.5)
      const stem: V[] = [
        [0, -0.2, 0],
        [bend, 1.3, -bend * 0.6],
        [bend * 0.2, 2.5, bend * 0.5],
        [bend * 1.3, knuckle, 0],
      ]
      for (let i = 1; i < 4; i++) k.rod(...stem[i - 1], ...stem[i], 0.29 - i * 0.015, bark, 10)
      k.cyl(0, 0.12, 0, 0.272, 0.4, 0.66, bark, 10)
      // Burrs where shoots are cut every few years
      for (let i = 0; i < 4; i++) {
        const y = 1.3 + i * 0.6,
          a = i * 2.4 + r(0.5)
        k.ball(0.16 * Math.cos(a), y, 0.16 * Math.sin(a), 0.21, 0.24, 0.21, bark)
      }
      const [cx, cy, cz] = stem[3]
      k.ball(cx, cy, cz, 0.42, 0.36, 0.42, bark)
      const top = cy + 3.1
      for (let i = 0; i < 8; i++) {
        const a = i * 2.39996,
          out = 0.35 + 0.95 * Math.sqrt((i + 0.5) / 8)
        const mid: V = [cx + out * 0.6 * Math.cos(a), cy + 1.1, cz + out * 0.6 * Math.sin(a)]
        k.rod(cx + 0.2 * Math.cos(a), cy + 0.1, cz + 0.2 * Math.sin(a), ...mid, 0.045, bark, 5)
        k.rod(...mid, cx + out * Math.cos(a), top - out * 0.8, cz + out * Math.sin(a), 0.026, bark, 5)
      }
      // The head is a ragged column with twigs hanging below the knuckle.
      const low = 2.05,
        n = 340
      for (let i = 0; i < n; i++) {
        const f = (i + r()) / n,
          a = i * 2.39996 + r(0.8)
        const wide = 1.42 * Math.min(1, 0.52 + f * 1.5) * Math.sqrt(Math.max(0.05, 1 - f ** 2.6)),
          out = wide * (0.5 + 0.55 * Math.sqrt(r()))
        const p: V = [cx + out * Math.cos(a), low + (top + 0.25 - low) * f, cz + out * Math.sin(a)]
        spray(
          k,
          p,
          [Math.cos(a) + r(0.9) - 0.45, r(1.1) - 0.3, Math.sin(a) + r(0.9) - 0.45],
          r(Math.PI * 2),
          0.54 + r(0.28),
          green[Math.floor(r(4))],
          0.4 + (0.6 * out) / Math.max(0.3, wide * 1.05)
        )
      }
    })
  )
}
