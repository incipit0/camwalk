import { quad } from '../regional/churchillGlass'
import { corners, hall, ranges, works } from '../regional/churchillCollegeCentre'
import {
  band,
  bay,
  blank,
  brick,
  concrete,
  felt,
  lights,
  shaded,
  shell,
  within,
  type Wall,
} from '../regional/churchillCollegeParts'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Dining Hall and northern range of the central buildings, Churchill College, by Richard
// Sheppard, Robson and Partners, 1959 to 1968.
// Three concrete vaults with glazed ends over upright blades: Geograph 6067890,
// 20 February 2019, and 3108971, 26 August 2012. Twin flues and their base: 5631395,
// 19 December 2017. West end: 6572120, May 1968. All are on Wikimedia Commons.
// Size and crown of the vaults, flues and plant rooms: Environment Agency 1 m lidar,
// December 2019.
// Estimated: the east and west walls of the hall, and the north side towards the yard.
const [left, back, right, front] = hall,
  spring = 13.4,
  crown = 15.8,
  span = (right - left) / 3,
  half = span / 2 - 0.12,
  rise = crown - spring,
  radius = (half * half + rise * rise) / (2 * rise),
  turn = Math.asin(half / radius),
  steps = 10,
  cap = 'metal:#75716a'

/** Upper storeys of the hall. The ranges hide what is below them. */
function upper(k: Kit, { w, low, side }: Wall, base: number) {
  const beam = spring - 0.75,
    sill = 9.9
  if (low < sill - 1.6) quad(k, 0, w, base, sill - 1.5, 0, brick)
  band(k, w, sill - 1.5, sill - 0.2, 0.06)
  band(k, w, beam, spring, 0.12)
  quad(k, 0, w, sill - 0.2, beam, -0.16, 'glass:#5c5a4e')
  // Upright concrete blades in front of the glass
  const n = Math.round(w / 0.62)
  for (let i = 0; i <= n; i++) {
    const x = Math.min(w - 0.05, Math.max(0.05, (i * w) / n)),
      broad = side === 'n' || side === 's' ? Math.abs((x / span) % 1) < 0.04 : i % 12 === 0
    k.box(x, (sill - 0.2 + beam) / 2, 0, broad ? 0.32 : 0.09, beam - sill + 0.2, 0.3, concrete)
  }
  if (low > 4 || w < 12) return
  // Lower walls that face the gardens
  for (const x of [3, 8.6, 14.2]) lights(k, x - 1.2, x + 1.2, 4.4, 7.4, { pitch: 0.8, z: 0.01 })
}

/** One barrel with its thin edge, and the arched window at each end. */
function vault(k: Kit, middle: number) {
  const on = (i: number, r = radius): [number, number] => {
    const a = -turn + (2 * turn * i) / steps
    return [middle + r * Math.sin(a), crown - radius + r * Math.cos(a)]
  }
  const [z, Z] = [back - 0.45, front + 0.45]
  for (let i = 0; i < steps; i++) {
    const [a, b] = on(i),
      [c, d] = on(i + 1),
      [e, f] = on(i, radius - 0.24),
      [g, h] = on(i + 1, radius - 0.24)
    k.tri([a, b, z], [a, b, Z], [c, d, Z], cap)
    k.tri([a, b, z], [c, d, Z], [c, d, z], cap)
    for (const [y, s] of [
      [Z, 1],
      [z, -1],
    ]) {
      const ring: [number, number, number][] = [
        [e, f, y],
        [g, h, y],
        [c, d, y],
        [a, b, y],
      ]
      // Glass stands a little behind the edge
      const y2 = y - s * 0.5
      const fan: [number, number, number][] = [
        [middle, spring, y2],
        [g, h, y2],
        [e, f, y2],
      ]
      const under: [number, number, number][] = [
        [e, f, y],
        [e, f, y2],
        [g, h, y2],
        [g, h, y],
      ]
      if (s < 0) {
        ring.reverse()
        fan.reverse()
        under.reverse()
      }
      k.tri(ring[0], ring[1], ring[2], concrete)
      k.tri(ring[0], ring[2], ring[3], concrete)
      k.tri(under[0], under[2], under[1], shaded)
      k.tri(under[0], under[3], under[2], shaded)
      k.tri(fan[0], fan[1], fan[2], 'glass:#6d6a5a')
    }
  }
  for (const y of [front - 0.03, back + 0.03])
    for (const t of [-0.6, -0.3, 0, 0.3, 0.6]) {
      const x = t * half,
        h = Math.sqrt((radius - 0.24) ** 2 - x * x) + crown - radius - spring
      k.box(middle + x, spring + h / 2, y, 0.08, h, 0.1, 'matte:#6b5a48')
    }
}

/** Two joined concrete flues on a square base. */
function flues(k: Kit) {
  for (const v of [-26.35, -24.45]) {
    k.cyl(50.6, 15.4, v, 0.93, 0.93, 12.2, 'portland:#cbbf9f', 20)
    k.cyl(50.6, 21.52, v, 0.72, 0.72, 0.05, '#2b2927', 16)
    for (const y of [11.6, 14.1, 16.6, 19.1]) k.cyl(50.6, y, v, 0.945, 0.945, 0.07, shaded, 20)
  }
}

const model: BuildingDetail = {
  id: 'w26211383',
  name: 'Dining Hall, Churchill College',
  view: [-980, -946, -984, -983, 12],
  wall: brick,
  roof: felt,
  eaves: 7.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 27) return false
    shell(
      k,
      site,
      ranges,
      [
        { at: [-8.55, -34.45, 0.3, -29.3], top: 8.5, look: 'end' },
        { at: [-7, -29.3, 0.3, -17.1], top: 8.5, look: 'end' },
        { at: [0.3, -36, 28, -17], top: 7.9, look: 'works' },
        { at: [28, -36, 50.3, -16.3], top: 7.9, look: 'works' },
        { at: [50.3, -36, 57.9, -17.8], top: 7.9, look: 'works' },
        { at: [57.9, -33.65, 63.25, -17.8], top: 7.7, look: 'blank' },
        { at: [63.25, -30, 69.5, -21.2], top: 7.7, look: 'blank' },
        { at: hall, top: spring, look: 'hall', roof: false },
        { at: [0, -17, 2.7, 0], top: 0.75, look: 'blank', roof: 'grass:#5f7d45' },
        // Plant rooms and the base of the flues
        { at: [4.8, -28.6, 11.2, -23.9], base: 7.7, top: 11, look: 'plant' },
        { at: [49, -28.2, 52.4, -22.6], base: 7.7, top: 9.4, look: 'plant' },
        // Southern range and the gallery to the north
        { at: [0, 2, 25.7, 11.7], top: 7.8, ghost: true },
        { at: [-14.5, 3.5, 0, 9], top: 8.2, ghost: true },
        { at: [-1, -46, 7, -36], top: 7, ghost: true },
      ],
      (wall, base) => {
        const { look, side, w, low, top } = wall
        if (look === 'hall') upper(k, wall, base)
        else if (look === 'end' && side === 'w') corners(k, wall, base)
        else if (look === 'plant') {
          quad(k, 0, w, low, top, 0, concrete)
          for (let i = 0; i < 5; i++) k.box(w / 2, top - 0.6 - i * 0.22, 0.03, w - 0.8, 0.07, 0.12, shaded, 0.5)
        } else if (look === 'works' && side === 's' && low < 1) bay(k, wall, base, 2)
        else if (look === 'blank' || w < 2.5) blank(k, wall, base)
        else works(k, wall, base, 3)
      }
    )
    within(k, ranges, () => {
      for (const i of [0, 1, 2]) vault(k, left + (i + 0.5) * span)
      flues(k)
    })
    return true
  },
}
export default model
