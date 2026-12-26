import type { Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { along, pave, shrub } from '../placeParts'
import plan, { at } from './plans/magnoliaGarden'

// 2010 house in the bend, photographs on both pages of the 2013 case
// study. White render, chestnut boarding and coloured portholes face
// the drive. The large bank of shaded glazing faces the south garden.
// https://cambridgecarbonfootprint.org/wp-content/uploads/2021/09/Magnolia-Close-Case-Study.pdf
// The 2008 planning description gives the rising roof, screen and angle
// between the two wings. Fit those to the EA height range and the mapped
// T footprint. Bay widths, port sizes, board spacing and colours estimated.
// https://democracy.cambridge.gov.uk/Data/South%20Area%20Committee/20081218/Agenda/Item%2010.2%20-%205%20Magnolia%20Close.pdf
const plaster = 'plaster:#e8e6dc',
  wood = 'matte:#9f8064',
  zinc = 'metal:#666d73',
  glass = 'glass:#465865',
  trim = 'metal:#565953'

function light(k: Kit, x: number, w: number, b: number, h: number, panes: number) {
  k.box(x, b + h / 2, 0.042, w + 0.136, h + 0.13, 0.095, trim)
  k.box(x, b + h / 2, 0.095, w, h, 0.027, glass)
  for (let i = 1; i < panes; i++) k.box(x + (i / panes - 0.5) * w, b + h / 2, 0.125, 0.067, h, 0.062, trim)
  k.box(x, b - 0.066, 0.092, w + 0.19, 0.082, 0.198, 'metal:#8f9492')
}

function chestnut(k: Kit) {
  k.box(3.09, 1.23, -10.73, 6.54, 3.02, 21.46, plaster)
  k.box(3.09, 2.945, -10.82, 6.68, 0.44, 21.7, wood)
  const roof = (front: number, back: number, low: number, high: number) => {
    const mid = (back + front) / 2,
      lean = Math.atan2(high - low, back - front)
    // Narrow uprights follow the slope without projecting through its seams.
    for (const side of [-1, 1]) {
      const x = 3.09 + side * 3.34
      k.tri([x, 3.15, -front], [x, 3.15, -back], [x, low, -front], wood, [
        [front, 3.15],
        [back, 3.15],
        [front, low],
      ])
      k.tri([x, low, -front], [x, 3.15, -back], [x, high, -back], wood, [
        [front, low],
        [back, 3.15],
        [back, high],
      ])
      for (let i = front + 0.17; i < back; i += 0.32) {
        const h = low + ((high - low) * (i - front)) / (back - front) - 2.74
        k.box(x, 2.74 + h / 2, -i, 0.035, h, 0.029, '#82684e')
      }
    }
    const length = Math.hypot(back - front, high - low)
    k.box(3.09, (low + high) / 2, -mid, 6.93, 0.16, length + 0.14, zinc, lean)
    for (let i = -6; i <= 6; i++)
      k.box(3.09 + i * 0.521, (low + high) / 2 + 0.102, -mid, 0.038, 0.062, length + 0.086, zinc, lean)
  }
  roof(-0.03, 16.37, 3.29, 6.11)
  roof(16.37, 21.67, 6.11, 5.94)
  k.box(3.09, 3.197, 0.024, 6.68, 0.11, 0.111, wood)
  k.box(3.09, 4.52, -21.62, 6.68, 2.804, 0.129, wood)

  k.box(3.06, 1.359, 0.033, 3.35, 2.721, 0.097, wood)
  light(k, 2.12, 1.04, 0.94, 1.35, 2)
  light(k, 5.66, 0.46, 1.75, 0.54, 1)
  // East wall above the return. Round metal frames stand proud of the timber.
  k.at(-0.25, 0, 0, -Math.PI / 2, () => {
    for (const [u, y, colour] of [
      [-2.24, 3.19, '#4073a5'],
      [-4.19, 3.43, '#718d4b'],
      [-6.29, 3.89, '#b44635'],
      [-8.84, 4.26, '#4779a2'],
    ] as const) {
      k.cyl(u, y, 0.061, 0.345, 0.345, 0.155, 'enamel:' + colour, 20, Math.PI / 2)
      k.cyl(u, y, 0.141, 0.258, 0.258, 0.034, glass, 20, Math.PI / 2)
    }
    k.box(-8.18, 1.368, 0.027, 3.27, 2.777, 0.114, wood)
    light(k, -7.04, 0.564, 0.2, 2.14, 1)
    k.box(-8.081, 1.188, 0.111, 1.172, 2.426, 0.118, 'matte:#77513b')
    k.box(-7.618, 1.097, 0.217, 0.032, 0.638, 0.071, 'metal:#c2c4bc')
    light(k, -2.99, 2.108, 1.725, 0.44, 3)
    light(k, -18.75, 2.6, 0.133, 2.29, 3)
  })
  k.at(3.09, 0, -21.46, Math.PI, () => {
    light(k, 0, 5.44, 0.132, 2.301, 5)
    k.at(0, 0, 0.24, 0, () => {
      light(k, 0.37, 3.93, 3.364, 1.815, 3)
      for (let j = 0; j < 7; j++) k.box(0.37, 3.57 + j * 0.264, 0.257, 4.09, 0.062, 0.25, wood, -0.28)
      for (const u of [-1.62, 2.36]) k.box(u, 4.336, 0.21, 0.057, 1.962, 0.25, wood)
    })
  })
}

function kitchen(k: Kit) {
  // Low east wing, with the rear roof falling towards the garden.
  k.box(-3.89, 1.33, -13.394, 7.41, 3.208, 5.802, plaster)
  const pitch = Math.atan2(1.57, 5.8)
  k.box(-3.89, 3.672, -13.394, 7.582, 0.15, 6.18, zinc, -pitch)
  k.box(-3.89, 3.7, -10.486, 7.416, 1.946, 0.145, plaster)
  k.tri([-7.596, 2.929, -10.5], [-7.596, 2.929, -16.28], [-7.596, 4.46, -10.5], plaster, [
    [0, 0],
    [5.78, 0],
    [0, 1.53],
  ])
  k.at(-3.89, 0, -10.396, 0, () => {
    k.box(-1.47, 1.152, 0.05, 3.565, 2.336, 0.118, wood)
    for (let j = 1; j < 9; j++) k.box(-1.47, j * 0.254, 0.113, 3.523, 0.013, 0.018, '#6a4e39')
    light(k, 2.08, 2.438, 1.42, 0.786, 3)
  })
  k.at(-3.89, 0, -16.315, Math.PI, () => light(k, 0.32, 5.364, 0.229, 2.28, 4))
  for (let i = -2; i <= 2; i++)
    k.box(-3.89 + 1.136 * i, 3.765, -13.84, 1.082, 0.108, 2.102, 'glass:#263951', -pitch)
}

const place: Place = {
  homes: {
    w172265142(k, { points }) {
      k.at(1949.5, 0, 1984.9, yawOf(points[6], points[7]), () => {
        chestnut(k)
        kitchen(k)
      })
    },
  },
  *paint(k) {
    pave(k, [at(-7.57, -10.48), at(-0.25, -10.48), at(-0.25, 1.89), at(-7.57, -2.1)], -0.035, 'flags:#c6bcb0')
    pave(k, [at(-0.25, 1.89), at(-0.25, 0), at(5.97, 0), at(5.97, 2.03)], -0.035, 'flags:#c6bcb0')
    yield
    along(k, plan.walls[0][1], 4, () => {
      for (const s of [-1, 1]) k.box(s * 1.294, 1.016, 0, 0.71, 2.372, 0.266, plaster)
      for (let i = -7; i <= 7; i++) k.box(i * 0.127, 1.134, 0, 0.046, 2.116, 0.081, trim)
      for (const y of [0.17, 2.1]) k.box(0, y, 0, 1.913, 0.084, 0.112, trim)
    })
    yield
    shrub(k, ...at(4.86, 2.31), 1.044, '#657740')
    shrub(k, ...at(-1.34, -1.22), 0.825, '#648248')
  },
}
export default place
