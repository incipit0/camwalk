import type { Vec2 } from '../geo'
import { railTop } from './causeway'
import { absolute, type Kit } from './kit'
import { terrainBreaks } from './terrainDrape'

// Work in the fence's centred local frame. Each terrain plane has a
// straight grade. Its endpoints suffice for every upright on that plane.
function spans(k: Kit, a: Vec2, b: Vec2, paint: (x: number, y: number, X: number, Y: number) => void) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  let x = -w / 2,
    y = k.ground(x, 0)
  function next(t: number) {
    const X = w * (t - 0.5),
      Y = k.ground(X, 0)
    paint(x, y, X, Y)
    x = X
    y = Y
  }
  absolute(k, () => {
    terrainBreaks({ x: a[0], z: a[1] }, { x: b[0], z: b[1] }, next)
    next(1)
  })
}

export function fenceRails(k: Kit, a: Vec2, b: Vec2, height: number, metal: string, stone: string) {
  spans(k, a, b, (x, y, X, Y) => {
    const run = Math.hypot(X - x, Y - y),
      tilt = Math.atan2(Y - y, X - x)
    // A tilted rectangle loses some horizontal reach at its corners.
    // Extend both ends just enough to cover the joint at full vertical depth.
    const beam = (level: number, h: number, depth: number, tint: string) => {
      const width = run + (h * Math.abs(Y - y)) / run
      k.box((x + X) / 2, (y + Y) / 2 + level, 0, width, (h * (X - x)) / run, depth, tint, 0, 0, tilt)
    }
    beam(height, 0.08, 0.09, metal)
    // Retain the stone cap at +0.23 and bury the foot at -0.12.
    beam(0.055, 0.35, 0.115, stone)
  })
}

// The concrete cap can fall independently of the survey below the ramp.
export function rampRails(k: Kit, a: [number, number, number], b: [number, number, number], metal: string) {
  const levels = [0.287, 0.736, 1.223]
  if (k.scope !== 'district') {
    for (const h of levels) k.rod(a[0], a[1] + h, a[2], b[0], b[1] + h, b[2], 0.025, metal, 7)
    return
  }
  const yaw = Math.atan2(a[2] - b[2], b[0] - a[0])
  const grade = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[2] - a[2])
  k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, yaw, () => {
    spans(k, [a[0], a[2]], [b[0], b[2]], (x, y, X, Y) => {
      for (const h of levels) k.rod(x, y + x * grade + h, 0, X, Y + X * grade + h, 0, 0.025, metal, 7)
    })
  })
}

export function causewayRails(k: Kit, a: Vec2, b: Vec2, iron: string, levels = [0.55, railTop]) {
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw, () => {
    spans(k, a, b, (x, y, X, Y) => {
      for (const h of levels) k.rod(x, y + h, 0, X, Y + h, 0, 0.026, iron)
    })
  })
}
