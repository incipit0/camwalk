import { southBerths } from './southBerths'
import type { Pose, PuntPose } from './index'

export * from './southBerths'

export type HireBerth = { x: number; z: number; yaw: number; color: string; height: number }

// The long Mill Lane landing runs north behind the Laundress Lane buildings.
// Measure u along it from the kiosk end, v towards the path on the bank.
const x = -108.82,
  z = 271.968
const dx = -119.91 - x,
  dz = 245.188 - z
const length = Math.hypot(dx, dz)
const yaw = Math.atan2(-dz, dx)
export const millLanding = { x, z, yaw, length }

export function millPoint(u: number, v: number): [number, number] {
  return [x + (dx * u - dz * v) / length, z + (dz * u + dx * v) / length]
}

export const millGate = { u: 2.613, halfWidth: 0.91, ramp: 0.7, height: 0.23, edge: -1.601 }
export const millSlots = [millGate.u, 0.89, ...Array.from({ length: 12 }, (_, i) => 4.5 + i * 1.9)]

// The Anchor's separate landing starts at the foot of the Silver Street
// steps w165371915. Its narrower extension runs east beside the pub.
export const dock = {
  x: -131.8,
  z: 234.4,
  yaw: -0.65,
  edge: 1.76,
  height: 0.116,
  left: -2.7,
  corner: 2.7,
  right: 13.8,
  apron: -0.36,
}
export function dockPoint(u: number, v: number): [number, number] {
  const c = Math.cos(dock.yaw),
    s = Math.sin(dock.yaw)
  return [dock.x + c * u + s * v, dock.z - s * u + c * v]
}

export const anchorSlots = Array.from({ length: 6 }, (_, i) => 4.75 + i * 1.63)
const colors = ['#475463', '#632b24', '#325272', '#893e34']

// Array index is the boat's identity. At rest the bow (local -Z) is about
// 2 cm from the landing and the till (+Z) faces the river. The first slot
// lines up with the mapped approach on w165371916.
export const hireBerths: HireBerth[] = [
  ...millSlots.map((u, i) => {
    const [x, z] = millPoint(u, -5.32)
    return {
      x,
      z,
      yaw: yaw - Math.PI,
      color: i === 0 ? '#116363' : colors[i % colors.length],
      height: millGate.height,
    }
  }),
  ...anchorSlots.map((u, i) => {
    const [x, z] = dockPoint(u, dock.edge + 3.72)
    return { x, z, yaw: dock.yaw, color: colors[(i + 1) % colors.length], height: dock.height }
  }),
  ...southBerths,
]

// Half extents in boat space. The bow points towards local -Z.
export const puntHalfBeam = 0.67,
  puntHalfLength = 3.7

export const puntTill = { x: 0.27, z: 2.86, height: 0.4 }
export const puntTread = { bow: -2.8, stern: 2, run: 0.6, floor: 0.115 }

// Standing room between the cushions, then at the ends of the deck.
// The stern-most spot is to port so it stays clear of the punter.
const standingPlaces = [
  [0, -0.4],
  [0, 0.4],
  [0, -1.2],
  [0, -3.2],
  [0, 2.02],
  [-0.34, 3.26],
] as const

// Both ends of the connection choose the same local offset. The server
// uses the teammate's current hull even if it turned during the jump.
export function puntArrival(friend: Pose, slot: number) {
  const b = friend.punt
  if (!b) return
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw)
  const dx = friend.x - b.x,
    dz = friend.z - b.z
  const free = standingPlaces.filter(([x, z]) => Math.hypot(dx * c - dz * s - x, dx * s + dz * c - z) > 0.65)
  const [x, z] = free[slot % free.length]
  const punt: PuntPose = {
    id: b.id,
    x: b.x,
    z: b.z,
    yaw: b.yaw,
    speed: b.speed,
    phase: 0,
    stroke: 0,
    drive: 0,
    steer: 0,
    low: 0,
    control: false,
  }
  return {
    x: b.x + x * c + z * s,
    z: b.z - x * s + z * c,
    y: z < puntTread.bow || z > puntTread.stern ? puntTill.height : puntTread.floor,
    yaw: b.yaw,
    bodyYaw: b.yaw,
    pitch: -0.16,
    seated: false,
    punt,
  }
}

// Project onto the two axes of each hull. A positive gap on any axis
// separates the player's punt (c,s) from another hull or fixture (fc,fs).
export function hullGap(
  dx: number,
  dz: number,
  c: number,
  s: number,
  fc: number,
  fs: number,
  u = puntHalfBeam,
  v = puntHalfLength
) {
  const cos = Math.abs(c * fc + s * fs),
    sin = Math.abs(s * fc - c * fs)
  return Math.max(
    Math.abs(dx * fc - dz * fs) - (u + cos * puntHalfBeam + sin * puntHalfLength),
    Math.abs(dx * fs + dz * fc) - (v + sin * puntHalfBeam + cos * puntHalfLength),
    Math.abs(dx * c - dz * s) - (puntHalfBeam + cos * u + sin * v),
    Math.abs(dx * s + dz * c) - (puntHalfLength + sin * u + cos * v)
  )
}
