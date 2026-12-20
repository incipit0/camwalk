import type { Kit } from './kit'

const iron = '#253939',
  patina = '#36534b',
  brass = '#c68b3c'
const oak = '#874933',
  chestnut = '#66382c'
const tau = Math.PI * 2
type Vec = [number, number, number]

function blooms(k: Kit, r: number, y: number, count: number, offset = 0) {
  const tones = ['#df5358', '#f29381', '#f0ae33', '#fff0ce', '#e14d75']
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count + offset,
      x = r * Math.cos(a),
      z = r * Math.sin(a)
    const top = y + 0.09 + 0.04 * Math.sin(2.5 * i + offset)
    k.ball(x, y, z, 0.075, 0.068, 0.075, i % 2 ? '#436938' : '#739540')
    k.rod(x, y, z, x * 1.1, top, z * 1.1, 0.006, '#4a743c', 6)
    k.ball(x * 1.1, top, z * 1.1, 0.044, 0.041, 0.044, tones[(i + offset) % 5])
    k.ball(x * 1.1, top + 0.031, z * 1.1, 0.021, 0.017, 0.021, '#ffe37b')
  }
}

// Row origin, stand count and yaw. The first bicycle is movable.
// Keep its mounting point aligned with the fixed stands in Streets.
export const bikeRacks = [
  [2.75, -4, 4, -0.08],
  [3.6, -45, 4, -0.07],
  [7.26, -67, 7, -0.11],
  [13.31, -112, 5, -0.08],
  [86, -156, 4, 0.09],
  [132, -152, 6, 0.11],
  // Silver Street, parallel to the Essex frontage on w762083761.
  [-129.353, 215.337, 4, -0.873],
] as const

export function bicycle(k: Kit, color: string, basket: boolean) {
  const rubber = '#332d32',
    metal = '#a4a698'
  // Two wheels in the YZ plane, with separate rim, spokes and hub.
  for (const hub of [-0.536, 0.536]) {
    const point = (r: number, a: number): Vec => [0, 0.355 + Math.cos(a) * r, hub + Math.sin(a) * r]
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24,
        b = ((i + 1) * tau) / 24
      k.rod(...point(0.336, a), ...point(0.336, b), 0.025, rubber, 6)
      k.rod(...point(0.307, a), ...point(0.307, b), 0.011, metal, 6)
      if (i % 2 === 0) k.rod(...point(0.021, a), ...point(0.307, a), 0.004, metal, 6)
      if (i > 18 || i < 5) k.rod(...point(0.384, a), ...point(0.384, b), 0.016, color, 6)
    }
    k.rod(-0.052, 0.355, hub, 0.052, 0.355, hub, 0.032, metal)
    k.rod(0, 0.355, hub, 0, 0.734, hub - 0.08, 0.01, metal, 6)
  }
  const rear: Vec = [0, 0.355, -0.536],
    axle: Vec = [0, 0.317, -0.016],
    saddle: Vec = [0, 0.833, -0.196]
  const fork: Vec = [0, 0.822, 0.396],
    front: Vec = [0, 0.355, 0.536]
  k.rod(...rear, ...axle, 0.018, color)
  k.rod(...rear, ...saddle, 0.017, color)
  k.rod(...saddle, ...axle, 0.028, color)
  k.rod(...axle, ...fork, 0.028, color)
  k.rod(...saddle, 0, basket ? 0.593 : 0.803, 0.104, 0.021, color)
  k.rod(0, basket ? 0.593 : 0.803, 0.104, ...fork, 0.023, color)
  k.rod(...front, ...fork, 0.021, color)
  k.rod(...saddle, 0, 0.971, -0.241, 0.016, metal)
  k.ball(0, 0.974, -0.242, 0.099, 0.046, 0.157, chestnut)
  k.rod(...fork, 0, 1.047, 0.363, 0.022, metal)
  k.rod(-0.214, 1.076, 0.347, 0.214, 1.076, 0.347, 0.018, metal)
  for (const s of [-1, 1]) {
    k.rod(s * 0.21, 1.076, 0.347, s * 0.222, 1.067, 0.211, 0.025, chestnut)
    k.rod(s * 0.061, 0.317, -0.016, s * 0.068, 0.317 + 0.126 * s, -0.016, 0.012, iron)
    k.box(s * 0.102, 0.317 + 0.126 * s, -0.016, 0.085, 0.023, 0.063, rubber)
  }
  k.ball(0.148, 1.1, 0.343, 0.032, 0.032, 0.032, brass)
  k.rod(-0.058, 0.317, -0.016, 0.059, 0.317, -0.016, 0.09, patina, 12)
  for (const s of [-1, 1])
    k.rod(0.063, 0.317 + s * 0.08, -0.016, 0.063, 0.355 + s * 0.039, -0.536, 0.008, iron, 6)
  k.box(0, 0.773, -0.557, 0.198, 0.026, 0.324, iron)
  k.box(0, 0.77, -0.731, 0.068, 0.045, 0.026, '#d83834')
  if (!basket) return
  k.at(0, 0.812, 0.576, 0, () => {
    k.box(0, 0.033, 0, 0.329, 0.092, 0.26, '#a06439')
    for (let i = 0; i < 4; i++) {
      const y = 0.06 + i * 0.04
      for (const s of [-1, 1]) {
        k.box(s * 0.163, y, 0, 0.025, 0.03, 0.292, '#d49a51')
        k.box(0, y, s * 0.135, 0.344, 0.03, 0.024, '#bd7d3a')
      }
    }
    for (const s of [-1, 1]) for (const z of [-0.112, 0.112]) k.box(s * 0.16, 0.099, z, 0.022, 0.22, 0.016, oak)
    blooms(k, 0.097, 0.159, 6)
  })
}
