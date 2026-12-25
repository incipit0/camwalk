import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { verge, verges, type Verge } from './vergePlan'

const byWay = new Map<string, Verge[]>()
for (const v of verges) byWay.set(v.way, [...(byWay.get(v.way) ?? []), v])

/** Grass on the footway of one mapped segment, 12 mm over the tarmac, and its birches. */
export function paintVerges(k: Kit, id: string, index: number) {
  for (const { segment, side, from, to, footway, at, birch } of byWay.get(id) ?? []) {
    if (segment !== index) continue
    const { near, far } = verge(footway)
    const on = (along: number, behind: number): V => {
      const [x, z] = at(along, behind)
      return [x, 0.042 + (behind * 0.036) / footway, z]
    }
    // Rounded at both ends, where feet cut the corner.
    const end = (along: number, turn: number) =>
      [
        [0.12, near],
        [0, near + (far - near) * 0.3],
        [0.06, near + (far - near) * 0.75],
        [0.34, far],
      ].map(([inset, behind]) => on(along + turn * inset, behind))
    const ring = [...end(from, 1).reverse(), ...end(to, -1)]
    if (side < 0) ring.reverse()
    for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i], ring[i - 1], 'grass:#b3c985')
    if (birch) paintBirch(k, birch.at, birch.height)
  }
}

type V = [number, number, number]
const bark = ['#e3dfd4', '#d9d4c8', '#c9c1b2'],
  scars = ['#3a3632', '#565048', '#77706a'],
  twig = '#7d675a',
  leaves = ['#dfeaa6', '#cbdc93', '#ecf2bd', '#bccf84']

/**
 * Street birch in leaf, drawn after the bark, forks and crowns in the four
 * Geograph views of Langham Road. Two or three stems rise from a fork at head
 * height, and strings of small leaves hang from the ends of the boughs.
 */
export function paintBirch(k: Kit, [x, z]: Vec2, h: number) {
  const r = rng(Math.round(Math.abs(x * 97 + z * 53)))
  const pick = (tints: string[]) => tints[Math.floor(r(tints.length))]
  const girth = 0.035 + h * 0.0088,
    fork = 1.35 + h * 0.06 + r(0.35),
    // Lowest leaves. The boughs are cut back over the footway and the road.
    low = 1.55 + h * 0.15,
    wide = h * 0.35
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, 0, () => {
      // Trunk with a flare at the root.
      k.cyl(0, 0.05, 0, girth * 1.3, girth * 1.75, 0.16, bark[2], 12)
      k.cyl(0, 0.27, 0, girth * 1.07, girth * 1.3, 0.28, bark[0], 12)
      k.cyl(0, (fork + 0.41) / 2, 0, girth * 0.9, girth * 1.07, fork - 0.41, bark[0], 12)
      const radius = (y: number) =>
        girth *
        (y < 0.13
          ? 1.3 + (0.13 - y) * 2.81
          : y < 0.41
            ? 1.07 + (0.41 - y) * 0.82
            : 1.07 - (0.17 * (y - 0.41)) / (fork - 0.41))

      // The bark splits into ragged dark patches near the ground and carries
      // short dashes further up. No two run round the trunk at one height.
      const scar = (y: number, span: number, high: number, tint: string) => {
        const turn = r(Math.PI * 2),
          n = Math.max(3, Math.ceil(span / 0.34)),
          // Where two cross, one lies clearly over the other.
          proud = 0.002 + r(0.004)
        const rim = Array.from({ length: n + 1 }, (_, i): [V, V] => {
          const a = turn + (i / n - 0.5) * span,
            open = high * (i && i < n ? 0.25 + r(0.45) : 0)
          const at = (v: number): V => {
            const out = radius(v) * 1.03 + proud
            return [out * Math.cos(a), v, out * Math.sin(a)]
          }
          const mid = y + (r() - 0.5) * high * 0.4
          return [at(Math.max(0.01, mid - open)), at(mid + open)]
        })
        for (let i = 0; i < n; i++) {
          const [[a, b], [d, c]] = [rim[i], rim[i + 1]]
          // Both ends run out to a point.
          if (i) k.tri(a, b, c, tint)
          if (i < n - 1) k.tri(a, c, d, tint)
        }
      }
      for (let i = 0; i < 9; i++) scar(0.03 + r(0.2), 0.7 + r(0.9), 0.14 + r(0.12), pick(scars))
      for (let i = 0; i < 12; i++) scar(0.2 + 1.1 * r() ** 1.4, 0.35 + r(0.6), 0.07 + r(0.14), pick(scars))
      for (let i = 0; i < 26; i++) scar(0.4 + r(fork - 0.45), 0.4 + r(1.1), 0.012 + r(0.02), pick(scars))

      // Stems lean apart and carry the boughs.
      const stems = r() < 0.35 ? 3 : 2,
        turned = r(Math.PI * 2),
        top = h * 0.93
      const stem = (y: number, i: number): V => {
        const f = Math.max(0, (y - fork) / (h - fork)),
          a = turned + (i * Math.PI * 2) / stems + f * 0.5,
          out = wide * 0.5 * f ** 0.8
        return [out * Math.cos(a), y, out * Math.sin(a)]
      }
      const thick = (y: number) => girth * 0.74 * (1.04 - (y - fork) / (h - fork)) ** 0.9 + 0.006
      const joints = [0, 0.2, 0.45, 0.7, 1].map((f) => fork - 0.06 + f * (top - fork))
      for (let i = 0; i < stems; i++)
        for (let j = 1; j < joints.length; j++)
          k.rod(
            ...stem(joints[j - 1], i),
            ...stem(joints[j], i),
            thick((joints[j - 1] + joints[j]) / 2),
            bark[Math.min(2, j - 1)],
            8
          )
      const boughs = Math.round(9 + h * 1.5),
        middle = low + (h - low) * 0.42,
        strings = (h * h * 9.5) / boughs
      for (let i = 0; i < boughs; i++) {
        const f = (i + 0.5) / boughs,
          a = i * 2.39996 + r(0.7),
          reach = wide * Math.sqrt(Math.max(0.06, 1 - ((f - 0.34) / 0.72) ** 2)) * (0.84 + r(0.22))
        const tip: V = [reach * Math.cos(a), low + 0.5 + (h - low - 0.55) * f ** 0.92, reach * Math.sin(a)]
        // Boughs leave the stem at a steep angle all the way up, and the ends bend over.
        const least = fork + 0.15 + f * (top - fork) * 0.55 + r(0.35)
        const from = stem(Math.min(top - 0.4, Math.max(least, tip[1] - reach * (0.75 + r(0.3)))), i % stems)
        const elbow: V = [
          from[0] + (tip[0] - from[0]) * 0.55,
          from[1] + (tip[1] - from[1]) * 0.72 + 0.12,
          from[2] + (tip[2] - from[2]) * 0.55,
        ]
        const w = 0.01 + thick(from[1]) * 0.27
        k.rod(...from, ...elbow, w, bark[1], 6)
        k.rod(...elbow, ...tip, w * 0.5, bark[2], 5)
        for (let j = 0; j < strings; j++) {
          // Fine twigs leave the outer half of the bough and droop.
          const t = Math.min(1, 0.2 + 0.85 * r() ** 0.7),
            b = r(Math.PI * 2),
            spread = wide * (0.1 + 0.34 * r() ** 0.6)
          const root = elbow.map((v, m) => v + (tip[m] - v) * t) as V
          const end: V = [
            root[0] + spread * Math.cos(b),
            root[1] + spread * (r(1.3) - 0.35),
            root[2] + spread * Math.sin(b),
          ]
          if (j < 4) k.rod(...root, ...end, 0.005, twig, 4)
          const count = 3 + Math.floor(r(3))
          let y = end[1]
          for (let s = 0; s < count; s++) {
            const size = 0.26 + r(0.11)
            if (y - size * 0.5 < low) break
            const p: V = [end[0] + r(0.2) - 0.1, y, end[2] + r(0.2) - 0.1]
            const deep = Math.min(1, Math.hypot(p[0] / wide, (y - middle) / (h - middle), p[2] / wide))
            const turn = Math.atan2(p[2], p[0]) + r(2.4) - 1.2
            hang(k, p, turn, r(1.1) - 0.55, size, pick(leaves), 0.5 + 0.5 * deep)
            y -= size * (0.6 + r(0.3))
          }
        }
      }
    })
  )
}

/**
 * Hanging sprig with its stalk at the top, facing `turn`. One triangle holds
 * the whole picture, whose surroundings are clear and cost nothing.
 */
function hang(k: Kit, [x, y, z]: V, turn: number, tilt: number, size: number, tint: string, light: number) {
  const [ax, az] = [-Math.sin(turn), Math.cos(turn)],
    [s, c] = [Math.sin(tilt) * size, Math.cos(tilt) * size]
  // Leans out a little, so the leaves catch the sky.
  const [ox, oz] = [Math.cos(turn) * 0.3, Math.sin(turn) * 0.3]
  const at = (u: number, v: number): V => {
    const e = u * 0.44 * c + v * s,
      f = u * 0.44 * s - v * c
    return [x + ax * e - ox * f, y + f, z + az * e - oz * f]
  }
  k.tri(
    at(-1, -0.5),
    at(1, -0.5),
    at(0, 1.5),
    'xuLeaves:' + tint,
    [
      [-0.5, 0],
      [1.5, 0],
      [0.5, 2],
    ],
    [light, light, light]
  )
}
