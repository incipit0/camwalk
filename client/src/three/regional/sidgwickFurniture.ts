import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Cycle stands, lamps, bollards and seats for the Sidgwick Site. Sizes are
// estimates from the photographs cited in sidgwickPrecinct.ts.
const steel = 'metal:#a3a7a7',
  slate = 'metal:#697276'

const placed = (k: Kit, x: number, z: number, yaw: number, paint: () => void) =>
  k.at(x, 0, z, yaw, () => rigid(k, k.ground(0, 0), paint))

/** Upright bicycle along local X, light enough to stand in long rows. */
function bicycle(k: Kit, tint: string, basket: boolean) {
  const paint = 'enamel:' + tint,
    tyre = 'matte:#25262a',
    hub = 0.34
  for (const x of [-0.52, 0.52]) {
    const n = 16,
      span = 2 * 0.325 * Math.sin(Math.PI / n) + 0.008
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n
      k.box(x + 0.325 * Math.cos(a), hub + 0.325 * Math.sin(a), 0, 0.03, span, 0.034, tyre, 0, 0, a)
    }
    for (let i = 0; i < 5; i++) k.box(x, hub, 0, 0.006, 0.63, 0.006, 'metal:#b5b8b8', 0, 0, (i * Math.PI) / 5)
    k.box(x, hub, 0, 0.05, 0.05, 0.09, 'metal:#8c9091')
  }
  const rod = (a: Vec2, b: Vec2, r: number, colour = paint) => k.rod(a[0], a[1], 0, b[0], b[1], 0, r, colour, 6)
  const crank: Vec2 = [-0.05, 0.3],
    seat: Vec2 = [-0.21, 0.8],
    head: Vec2 = [0.36, 0.82]
  rod(crank, head, 0.019)
  rod(crank, seat, 0.017)
  rod(seat, [0.35, basket ? 0.62 : 0.8], 0.016)
  rod([-0.52, hub], seat, 0.011)
  rod([-0.52, hub], crank, 0.012)
  rod([0.52, hub], [0.34, 0.98], 0.016)
  rod(seat, [-0.24, 0.93], 0.013, steel)
  k.box(-0.25, 0.95, 0, 0.26, 0.055, 0.13, 'matte:#2b2826')
  k.box(0.31, 1, 0, 0.03, 0.03, 0.54, steel)
  for (const s of [-1, 1]) k.box(0.25, 1, s * 0.26, 0.14, 0.036, 0.036, 'matte:#2b2826')
  k.box(-0.05, 0.3, 0, 0.2, 0.2, 0.02, 'metal:#6d7071', 0, 0, 0.6)
  k.box(-0.05, 0.3, 0.05, 0.3, 0.02, 0.02, 'metal:#6d7071', 0, 0, 0.7)
  k.box(-0.8, 0.52, 0, 0.03, 0.06, 0.05, 'enamel:#b3322c')
  if (!basket) return
  // Open wicker basket on the handlebars.
  const cane = 'matte:#8a6f4e'
  k.box(0.6, 0.815, 0, 0.23, 0.016, 0.29, cane)
  for (const s of [-1, 1]) {
    k.box(0.6 + s * 0.12, 0.92, 0, 0.016, 0.22, 0.32, cane)
    k.box(0.6, 0.92, s * 0.152, 0.24, 0.22, 0.016, cane)
  }
}
const paints = ['#23262b', '#8f2f2b', '#2c4d72', '#3a6f68', '#30343a', '#a9b0b2', '#4d2f3b', '#51633d']

/** Rounded Sheffield stand along local X. */
function hoop(k: Kit) {
  for (const s of [-1, 1]) {
    k.rod(s * 0.38, -0.1, 0, s * 0.38, 0.68, 0, 0.025, steel, 7)
    k.rod(s * 0.38, 0.68, 0, s * 0.29, 0.78, 0, 0.025, steel, 6)
  }
  k.rod(-0.29, 0.78, 0, 0.29, 0.78, 0, 0.025, steel, 7)
}

// A row of stands set square to the line from a to b. Occupancy repeats a
// short pattern: 0 is empty, 1 has one bicycle and 2 has one on each side.
export function hoops(k: Kit, a: Vec2, b: Vec2, count: number, pattern: number[]) {
  const yaw = yawOf(a, b),
    gap = length(a, b) / Math.max(1, count - 1)
  for (let i = 0; i < count; i++) {
    const x = a[0] + Math.cos(yaw) * gap * i,
      z = a[1] - Math.sin(yaw) * gap * i
    placed(k, x, z, yaw + Math.PI / 2, () => {
      hoop(k)
      const n = pattern[i % pattern.length]
      for (let j = 0; j < n; j++) {
        const flip = (i + j) % 3 === 0 ? Math.PI : 0,
          side = j ? -1 : 1
        k.at(0.06 * ((i % 3) - 1), 0, side * 0.13, flip + side * 0.05, () =>
          bicycle(k, paints[(i * 3 + j * 5) % paints.length], (i + j) % 4 === 1)
        )
      }
    })
  }
}

/** Dark posts with a short cross bar for one bicycle on either side. */
export function postStands(k: Kit, a: Vec2, b: Vec2, count: number, pattern: number[]) {
  const yaw = yawOf(a, b),
    gap = length(a, b) / (count - 1)
  for (let i = 0; i < count; i++)
    placed(k, a[0] + Math.cos(yaw) * gap * i, a[1] - Math.sin(yaw) * gap * i, yaw, () => {
      k.cyl(0, 0.31, 0, 0.038, 0.038, 0.84, slate, 8)
      k.box(0, 0.75, 0, 0.62, 0.05, 0.06, 'matte:#282b2d')
      for (const s of [-1, 1]) k.box(s * 0.28, 0.79, 0, 0.06, 0.09, 0.06, 'matte:#282b2d')
      if (pattern[i % pattern.length])
        k.at(0.26, 0, 0.1, Math.PI / 2, () => bicycle(k, paints[(i * 5 + 1) % paints.length], i % 3 === 0))
    })
}

/** Steel post carrying two open rings, by the Divinity entrance. */
export function ringStand(k: Kit, x: number, z: number, yaw: number, parked = false) {
  placed(k, x, z, yaw, () => {
    if (parked)
      k.at(0.17, 0, 0.12, Math.PI / 2, () =>
        bicycle(k, paints[Math.round(Math.abs(x * 7)) % paints.length], false)
      )
    k.rod(0, -0.1, 0, 0, 0.92, 0, 0.028, steel, 8)
    for (const s of [-1, 1]) {
      const ring = (i: number): [number, number, number] => {
        const a = (i * Math.PI) / 6
        return [s * 0.17 + 0.15 * Math.cos(a), 0.88 + 0.15 * Math.sin(a), 0]
      }
      for (let i = 0; i < 12; i++) k.rod(...ring(i), ...ring(i + 1), 0.018, steel, 6)
    }
  })
}

/** Low lamp with a flared disc, found all over the site. */
export function lampPost(k: Kit, x: number, z: number) {
  placed(k, x, z, 0, () => {
    k.cyl(0, 0.44, 0, 0.062, 0.062, 1.08, slate, 12)
    k.cyl(0, 1.03, 0, 0.21, 0.066, 0.13, slate, 16)
    k.cyl(0, 1.105, 0, 0.205, 0.21, 0.02, 'metal:#8f9698', 16)
    k.cyl(0, 0.94, 0, 0.064, 0.064, 0.06, 'matte:#d9d7ca', 12)
  })
}

/** Stout grey bollard with a striped band under a sloping cap. */
export function bollard(k: Kit, x: number, z: number) {
  placed(k, x, z, 0, () => {
    k.cyl(0, 0.36, 0, 0.12, 0.12, 0.92, 'metal:#59686d', 14)
    k.cyl(0, 0.63, 0, 0.122, 0.122, 0.1, 'enamel:#d4c33e', 14)
    k.cyl(0, 0.63, 0, 0.124, 0.124, 0.034, 'matte:#23272a', 14)
    k.cyl(0, 0.845, 0, 0.075, 0.12, 0.05, 'metal:#59686d', 14)
  })
}

/** Slim stainless gateway bollard with a red band. */
export function gatePost(k: Kit, x: number, z: number) {
  placed(k, x, z, 0, () => {
    k.cyl(0, 0.44, 0, 0.055, 0.055, 1.08, 'metal:#b9bdbd', 12)
    k.cyl(0, 0.9, 0, 0.057, 0.057, 0.06, 'enamel:#b23a33', 12)
    k.cyl(0, 0.985, 0, 0.05, 0.055, 0.015, 'metal:#d2d5d4', 12)
  })
}

/** Backless timber seat on dark steel ends, along local X. */
export function bench(k: Kit, x: number, z: number, yaw: number, w = 1.9) {
  placed(k, x, z, yaw, () => {
    for (let i = 0; i < 5; i++)
      k.box(0, 0.45, (i - 2) * 0.1, w, 0.05, 0.085, i % 2 ? 'matte:#9b7a5c' : 'matte:#8f6f53')
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.24), 0.16, 0, 0.1, 0.52, 0.44, slate)
  })
}

/** Black cast bin with a domed lid. */
export function bin(k: Kit, x: number, z: number) {
  placed(k, x, z, 0, () => {
    k.cyl(0, 0.42, 0, 0.28, 0.25, 0.94, 'enamel:#24282a', 16)
    k.cyl(0, 0.93, 0, 0.3, 0.3, 0.05, 'enamel:#2e3335', 16)
    k.cyl(0, 1.06, 0, 0.17, 0.29, 0.07, 'enamel:#24282a', 16)
    k.cyl(0, 1, 0, 0.24, 0.24, 0.09, 'matte:#101213', 12)
  })
}

// Tall steel directory. The lettering cannot be read in any photograph, so
// its panel is left plain.
export function directory(k: Kit, x: number, z: number, yaw: number) {
  placed(k, x, z, yaw, () => {
    k.box(0, 0.92, 0, 0.5, 2.06, 0.13, 'metal:#6b6f70')
    k.box(0, 1.35, 0.068, 0.42, 1.02, 0.006, 'metal:#777c7c')
    k.box(0, 1.35, -0.068, 0.42, 1.02, 0.006, 'metal:#777c7c')
    k.box(0, 0.02, 0, 0.56, 0.1, 0.19, slate)
  })
}
