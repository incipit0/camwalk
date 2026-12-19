import type { Vec2 } from '../geo'
import type { Kit } from './kit'

type Point = [number, number, number]
type Edge = (offset: number, y: number) => Point
type Projection = (p: Point, offset: number) => Vec2

// King’s Parade w3993048. York stone, granite-set gutters and a resin-bonded centre.
// https://www.greatercambridgeplanning.org/media/blfjfm4s/king-s-parade-senate-house-hill.pdf#page=2
// /parade-photo/{4,9,10,12}.jpg, 30 September 2023. Estimate the slab lengths,
// gully positions and small covers from the shop thresholds and kerb courses.
const caps = ['stone:#b5aea0', 'stone:#c7bdac', 'stone:#bfb5a7', 'stone:#bdb7ae', 'stone:#ada79c']

// Measure across the actual kerb mitres, with a shared northward coordinate.
// Keeping this in ground metres avoids restarting the stonework at each turn
// or stretching whole courses diagonally into the Bene’t Street junction.
const north = ([x, , z]: Point) => 0.1 * x - z
const york: Projection = (p, offset) => [offset * 0.86, north(p) * 0.81]
const kerb: Projection = (p, offset) => [north(p), offset + p[1]]
const granite: Projection = (p, offset) => [north(p), (-0.065 - offset) * 1.04]
const grille: Projection = (p, offset) => [offset, north(p) * 1.23]

// Z on the kerb and perpendicular reach to the middle of the low lawn
// walls w95406723/26, including the two turns back into the gate forecourt.
// These are measured along the mitres, so Z differs from Z on the wall.
const gate = 3.948
const lawn = [
  [-122.8, 5.8],
  [-103.77, 4.25],
  [-73.19, 3.02],
  [-63.78, 2.62],
  [-53.34, 2.82],
  [-53.03, gate],
  [-27.17, gate],
  [-27.17, 1.5],
  [-13.835, 0.41],
  [6.873, 1.33],
  [9, 1.66],
  [24.15, 4.17],
]
function backEdge(z: number, shops: boolean) {
  // Follow the recessed foot of nos. 7–14 on the shop side.
  if (shops) return z < -115 || z > -16 ? 3.948 : z < -56 ? 5.62 : 5.19
  for (let i = 1; i < lawn.length; i++) {
    const [end, far] = lawn[i]
    if (z >= end) continue
    const [start, near] = lawn[i - 1]
    return near + ((far - near) * Math.max(0, z - start)) / (end - start)
  }
  return lawn[lawn.length - 1][1]
}

export function paradeVerge(k: Kit, a: Edge, b: Edge, shops: boolean) {
  const start = a(0, 0),
    end = b(0, 0)
  const length = Math.hypot(end[0] - start[0], end[2] - start[2])
  function point(t: number, offset: number, y: number): Point {
    if (t === 0) return a(offset, y)
    if (t === 1) return b(offset, y)
    const p = a(offset, y),
      q = b(offset, y)
    return [p[0] + t * (q[0] - p[0]), y, p[2] + t * (q[2] - p[2])]
  }
  function band(
    from: number,
    to: number,
    inner: number,
    outer: number,
    y: number,
    finish: string,
    uv: Projection,
    rim = y,
    far = outer
  ) {
    // Both corners move together when the band is a vertical face.
    const inside = inner === outer ? far : inner
    const p = point(from, inner, y),
      q = point(from, outer, rim),
      r = point(to, far, rim),
      s = point(to, inside, y)
    const u = uv(p, inner),
      v = uv(q, outer),
      w = uv(r, far),
      x = uv(s, inside)
    k.tri(p, q, r, finish, [u, v, w])
    k.tri(p, r, s, finish, [u, w, x])
  }

  const wide = shops ? 1.68 : 0.34
  // A single heading course separates the resin aggregate from the
  // bay. Turn the broad inset through ninety degrees at the two gutter rows.
  band(0, 1, -wide - 0.104, -wide, -0.003, 'cobble:#ddccbc', (p, x) => [north(p) * 1.08, (x + wide) * 1.38])
  if (shops) band(0, 1, -wide, -0.34, -0.003, 'cobble:#ceb3a4', (p, x) => [(x + wide) * 0.95, north(p) * 1.11])

  // Cut the cast-iron frames into the gutter bed. No overlapping lids or
  // separate bars floating above the stones. The grate shader uses metres.
  const gutter = (left: number, right: number) =>
    band(left, right, -0.34, -0.065, -0.003, 'cobble:#a99788', granite)
  let last = 0
  for (let i = 2.8 + 1.13 * Math.sin(start[2]); i < length - 1; i += 18.4) {
    const u = i / length,
      v = (i + 0.43) / length,
      lip = 0.025 / length
    gutter(last, u)
    const frame = 'metal:#403d39'
    band(u, u + lip, -0.34, -0.065, -0.003, frame, grille)
    band(v - lip, v, -0.34, -0.065, -0.003, frame, grille)
    band(u + lip, v - lip, -0.34, -0.317, -0.003, frame, grille)
    band(u + lip, v - lip, -0.088, -0.065, -0.003, frame, grille)
    band(u + lip, v - lip, -0.317, -0.088, -0.003, 'grate:#48443f', grille)
    last = v
  }
  gutter(last, 1)

  // Keep the original 46 mm bevel height used by the collision strip.
  // Mitred, slightly uneven cut lengths share a single flush pointing joint.
  band(0, 1, -0.065, -0.065, -0.009, 'stone:#8a8074', kerb, 0.029)
  band(0, 1, -0.065, -0.048, 0.029, 'stone:#c6c0b3', kerb, 0.046)
  band(0, 1, 0.135, 0.135, 0.046, 'stone:#867b69', kerb, -0.086)
  const count = Math.max(1, Math.round(length / 0.91))
  let left = 0
  for (let i = 1; i <= count; i++) {
    const phase = i * 7.94 + start[2]
    const right = i === count ? 1 : i / count + (0.11 * Math.sin(phase)) / length
    const join = right - (0.011 + 0.003 * Math.cos(phase)) / length
    const tint = caps[Math.floor(caps.length * (0.5 + 0.49 * Math.sin(phase * 2.7)))]
    band(left, join, -0.048, 0.135, 0.046, tint, kerb)
    band(join, right, -0.048, 0.135, 0.046, 'stone:#716960', kerb)
    left = right
  }

  let near = backEdge(start[2], shops)
  const far = backEdge(end[2], shops)
  // Chipped, uneven joints outside the shop thresholds. The worn flag
  // finish picks up a shallow line of water at u = 0 alongside the kerb.
  if (shops) {
    band(0, 1, 0.135, near, 0.041, 'wornFlags:#ded0bd', york, 0.024, far)
    // The flags in St Edward's Passage meet this edge 22 mm lower.
    if (start[2] >= -66 && end[2] <= -60) band(0, 1, near, near, 0.024, 'stone:#a3988a', kerb, 0.002, far)
    return
  }

  const flags = 'york:#deceb9'
  let from = 0
  function flagsTo(to: number, width: number) {
    if (to === from) {
      // The south wall returns faster than the adjacent kerb. Close the
      // triangular corner, avoiding a folded quad on this one mitre.
      const end = to + 0.46 / length
      const p = point(to, width, 0.024),
        q = point(to, gate, 0.024),
        r = point(end, gate, 0.024)
      k.tri(p, q, r, flags, [york(p, width), york(q, gate), york(r, gate)])
      forecourtLip(to, end)
    } else {
      band(from, to, 0.135, near, 0.041, flags, york, 0.024, width)
      if (near === gate && width === gate) forecourtLip(from, to)
    }
    near = width
    from = to
  }
  function forecourtLip(from: number, to: number) {
    band(from, to, gate, gate, 0.024, 'stone:#a3988a', kerb, -0.012)
  }
  for (const [z, width] of lawn) {
    if (z > start[2] + 0.05 && z < end[2] - 0.05) flagsTo((z - start[2]) / (end[2] - start[2]), width)
  }
  flagsTo(1, far)
}

const lids = [
  [6, -18, -0.008],
  [8.45, -29, -0.008],
  [4.5, -42, 0.035],
  [10.76, -74, -0.008],
  [16, -118, 0.04],
] as const
const infills = [
  [15.26, -35.56, 1],
  [16.1, -43.18, 3],
  [17.86, -59.03, 1],
] as const

// Spalled edges retain fines around the ironwork. Stamp the existing wear
// map once so the darkening follows the frames in both dry and wet weather.
export function paradeWear(line: (a: Vec2, b: Vec2, radius: number, weight: number) => void) {
  for (const [x, z] of lids) line([x, z], [x, z], 0.96, 132)
  for (const [x, z, count] of infills) {
    const reach = 0.177 * (count - 1)
    line([x, z - reach], [x, z + reach], 0.71, 142)
  }
}

// The inspection lids in the traffic lane sit lower than the two by the
// college lawn. Set them flush with the pavement under the bevelled rim.
export function paradeCovers(k: Kit) {
  for (const [x, z, y] of lids) {
    k.cyl(x, y - 0.003, z, 0.339, 0.339, 0.014, 'metal:#403c38', 24)
    k.cyl(x, y, z, 0.302, 0.302, 0.014, 'grate:#6e665b', 24)
    for (const s of [-1, 1]) k.box(x + s * 0.226, y + 0.007, z, 0.038, 0.004, 0.083, '#292726')
  }

  // Ittou, Fudge Kitchen and Campkins. Set a small iron rim around the
  // stone infills. Three consecutive plates share one frame below no. 10.
  for (const [x, z, count] of infills) {
    k.at(x, 0.029, z, 1.465, () => {
      k.box(0, -0.008, 0, 0.354 * count + 0.023, 0.022, 0.339, 'metal:#514c44')
      for (let i = 0; i < count; i++) {
        const u = (i - (count - 1) / 2) * 0.354
        k.box(u, -0.004, 0, 0.333, 0.02, 0.297, 'stone:#b7aa96')
        k.box(u, 0.006, 0.096, 0.068, 0.004, 0.021, '#403b35')
      }
    })
  }
}
