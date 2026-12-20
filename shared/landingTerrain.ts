import { dock, millGate, millLanding, southPier, southSlots } from './punts'

// All three hire decks and the Mill Lane floating kiosk are tied to the
// water datum. Only the shore follows the surveyed ground. u follows the
// bank and v runs across it, in the same local axes as the berth layouts.
const mc = Math.cos(millLanding.yaw),
  ms = Math.sin(millLanding.yaw),
  ac = Math.cos(dock.yaw),
  az = Math.sin(dock.yaw),
  sc = Math.cos(southPier.yaw),
  ss = Math.sin(southPier.yaw)

// Return wall of w136330945, projected into the dock axes. The Silver
// Street threshold sits above the quay beside the descending stair.
const anchorWall = (u: number) => -4.69 + 0.277 * u
export const anchorPorch = {
  left: -3.1,
  right: 1.17,
  back: anchorWall,
  front: (u: number) => anchorWall(u) + 0.866,
  height: 3.02,
}
export const anchorTerraces = [
  anchorPorch,
  {
    left: dock.left,
    right: dock.corner,
    back: anchorWall,
    front: () => -dock.edge,
    height: dock.height - 0.017,
  },
  {
    left: dock.corner,
    right: dock.right,
    back: anchorWall,
    front: () => dock.apron,
    height: dock.height - 0.017,
  },
]

// The bevels follow each bow with a 2 cm gap. Truncate the narrow
// tips so the sloping sides leave a clear space beside the next hull.
export const southTreads = southSlots.map((u) => {
  const { angle } = southPier
  const reach = 1.34 * Math.sin(angle),
    offset = 0.67 * Math.cos(angle)
  const tip = u - offset - 0.08
  return { left: tip - reach * Math.tan(angle), tip, corner: u - offset, right: u + offset, depth: reach }
})

function blend(ground: number, grade: number, t: number) {
  if (t >= 1) return ground
  if (t <= 0) return grade
  return grade + (ground - grade) * t * t * (3 - 2 * t)
}

// Apply to the terrain mesh vertices before interpolation. Include a
// margin for the 2 m triangles spanning each quay. A 1 m DTM cannot
// resolve a timber edge or distinguish a bridge from the ground below.
export function settleLanding(x: number, z: number, ground: number) {
  if (x < -145 || x > -73 || z < 220 || z > 342) return ground
  if (z > 236 && z < 286) {
    const u = (x - millLanding.x) * mc - (z - millLanding.z) * ms
    const v = (x - millLanding.x) * ms + (z - millLanding.z) * mc
    // w165371916. The approach at (-108, 268.8) measures 5.54 m ODN
    // against the 5.38 m river. Keep the gangway clear of the bank.
    const d = Math.max(-u - 2, u - millLanding.length - 2, millGate.edge - v - 2, v - 2)
    // The kiosk occupies the water edge beside a raised sett pavement.
    // Keep its adjoining 2 m grid corners low enough to clear the deck,
    // with the bank rising back to road level at x = -100.
    const kiosk = Math.max(Math.abs(x + 107) - 3, Math.abs(z - 276) - 4)
    ground = blend(ground, millGate.bank - 0.015, Math.min(d / 3.5, kiosk / 3.25))
  }
  if (z < 254) {
    const u = (x - dock.x) * ac - (z - dock.z) * az
    const v = (x - dock.x) * az + (z - dock.z) * ac
    // The Anchor quay sits below the side of the Silver Street approach.
    // Its end abuts Mill Lane, so condition this lower pier last.
    const d = Math.max(
      dock.left - u - 2.8,
      u - dock.right - 2.8,
      v - dock.edge - 2,
      anchorWall(u) - v - 1.45,
      -v - 5.5
    )
    return blend(ground, 0.03, d / 2.5)
  }
  if (z > 273) {
    const u = (x - southPier.x) * sc - (z - southPier.z) * ss
    const v = (x - southPier.x) * ss + (z - southPier.z) * sc
    // The upper reach is impounded in the survey. Keep one navigable
    // water level and ease the difference into the Granta Place bank.
    const d = Math.max(-u - 2.6, u - southPier.length - 2.6, southPier.back - v - 2, v - 4)
    ground = blend(ground, 0.12, d / 12)
  }
  return ground
}

// Same top surfaces as the physical quads. Ignore the hulls themselves.
const epsilon = 1e-8
export function landingHeight(x: number, z: number): number | undefined {
  if (x < -137 || x > -95 || z < 228 || z > 320) return
  return millLandingHeight(x, z) ?? anchorLandingHeight(x, z) ?? southLandingHeight(x, z)
}
export function millLandingHeight(x: number, z: number) {
  const m = (x - millLanding.x) * mc - (z - millLanding.z) * ms
  if (m >= -epsilon && m <= millLanding.length + epsilon) {
    const v = (x - millLanding.x) * ms + (z - millLanding.z) * mc
    if (v >= millGate.edge - epsilon && v <= epsilon) return millGate.height
    if (Math.abs(m - millGate.u) <= millGate.halfWidth + epsilon && v >= 0 && v <= millGate.ramp + epsilon)
      return millGate.height + (millGate.bank - millGate.height) * (v / millGate.ramp)
  }
}
export function anchorLandingHeight(x: number, z: number) {
  const a = (x - dock.x) * ac - (z - dock.z) * az
  if (a >= anchorPorch.left - epsilon && a <= dock.right + epsilon) {
    const v = (x - dock.x) * az + (z - dock.z) * ac
    const back = a <= dock.corner + epsilon ? -dock.edge : dock.apron
    if (a >= dock.left - epsilon && v <= dock.edge + epsilon && v >= back - epsilon) return dock.height
    for (const p of anchorTerraces)
      if (
        a >= p.left - epsilon &&
        a <= p.right + epsilon &&
        v >= p.back(a) - epsilon &&
        v <= p.front(a) + epsilon
      )
        return p.height
  }
}
export function southLandingHeight(x: number, z: number) {
  const u = (x - southPier.x) * sc - (z - southPier.z) * ss
  if (u < -epsilon || u > southPier.length + epsilon) return
  const v = (x - southPier.x) * ss + (z - southPier.z) * sc
  if (v >= southPier.back - epsilon && v <= southPier.edge + epsilon) return southPier.height
  if (v > southPier.edge)
    for (const { left, tip, corner, right, depth } of southTreads) {
      const t = (v - southPier.edge) / depth
      if (
        t <= 1 + epsilon &&
        u >= left + (tip - left) * t - epsilon &&
        u <= right + (corner - right) * t + epsilon
      )
        return southPier.height
    }
}
