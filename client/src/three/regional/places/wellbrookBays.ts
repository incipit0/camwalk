import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length } from '../../streetPlan'
import { parkedCar } from '../parking'
import { along, boardFence, hedge, pave } from '../placeParts'
import type { Place } from '../placePainters'
import {
  bayHome,
  detached,
  endHome,
  facingCorner,
  garage,
  hedgeCorner,
  seenCorner,
  tallHome,
} from '../wellbrookBayHomes'
import { green, lilac, railings } from '../wellbrookParts'
import { bays, cars, divisions, fences, hedges, main, north, rails, south } from './plans/wellbrookBays'

// Wellbrook Way, Girton: the homes round the crossroads and the row with
// rendered bays to the south-east.
//
// Outlines: OpenStreetMap contributors. Ridges, eaves, garages and hedge lines:
// Environment Agency 1 m LiDAR, 11 December 2019.
// Seen on 1 September 2012, Hugh Venables, CC BY-SA 2.0: the two corner houses
// w486142394 and w259788620, and the row as far as w486138231.
// https://www.geograph.org.uk/photo/3154134
// The tall pair follows the same type in the view from a Girton Green balcony.
// https://www.abbeyfieldliving.org.uk/independent-living/girton-green-in-cambridge-at-cb3-0gq/
// Attic dormers: Keith Edkins, 9 May 2010.
// https://www.geograph.org.uk/photo/1849491
//
// Estimated: every rear, the east end of the row, the fronts of the tall pair
// and of w486142408, w486142367 and w486142415, door colours, planting, parked
// cars and the use of the two unmapped garages. The 2012 photograph shows a low
// wing with two dormers on w486142394. The 2019 survey reads a full 8 m ridge
// there, so the wing has two storeys here.

const blocks = 'herringbone:#b3a08f',
  slabs = 'flags:#cbbfa9',
  lawn = 'grass:#7d9a55',
  bed = 'aggregate:#6d6250',
  leaves = '#7b9a55',
  mixed = ['#6f8f4b', '#8a9a5a', '#5d7d48', '#93a366']

type Street = typeof main
/** Rectangle between two distances along a street and two offsets from it. */
const plot = (at: Street, t: number, T: number, o: number, O: number): Vec2[] => [
  at(t, o),
  at(T, o),
  at(T, O),
  at(t, O),
]

/** Low clumps along a line, too low to need a guard. */
function planting(k: Kit, [a, b]: Vec2[], size: number, gap = size * 1.15) {
  const n = Math.max(1, Math.round(length(a, b) / gap))
  terrain(k, () => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        w = size * (0.48 + ((i * 3) % 4) * 0.05)
      k.ball(
        a[0] + (b[0] - a[0]) * t,
        size * 0.3,
        a[1] + (b[1] - a[1]) * t,
        w,
        size * (0.4 + ((i * 5) % 3) * 0.09),
        w * 0.94,
        'grass:' + mixed[(i * 7 + n) % mixed.length]
      )
    }
  })
}

/** Run a painter in a rigid frame at ground level. +Z faces the street from the given side. */
function set(k: Kit, at: Street, t: number, o: number, paint: () => void) {
  const [x, z] = at(t, o),
    [X, Z] = at(t, 0)
  rigid(k, terrainHeight(x, z), () => k.at(x, 0, z, Math.atan2(X - x, Z - z), paint))
}
function bin(k: Kit, at: Street, t: number, o: number, tint: string) {
  set(k, at, t, o, () => {
    k.box(0, 0.5, 0, 0.56, 0.96, 0.6, 'matte:' + tint)
    k.box(0, 1.01, 0.02, 0.6, 0.07, 0.7, 'matte:' + tint)
  })
}

const place: Place = {
  at: [-1838, -2862],
  reach: 75,
  *paint(k) {
    // The row stands close behind its footway, so each front is one narrow bed
    // with a paved step to the door.
    pave(k, plot(bays, 9.9, 26.6, -4.4, -6.3), -0.036, bed)
    pave(k, plot(bays, 26.6, 54.9, -4.4, -6.9), -0.036, bed)
    for (const t of [11.05, 18.72, 23.28, 30.51, 34.09, 42.44, 46.2, 53.75])
      pave(k, plot(bays, t - 0.68, t + 0.68, -4.4, t < 27 ? -6.3 : -6.9), -0.029, slabs)
    for (const [t, T] of [
      [19.5, 22.5],
      [31.3, 33.3],
      [43.2, 45.4],
    ])
      planting(k, [bays(t, -5.3), bays(T, -5.3)], 0.62)
    yield

    // Seen corner: paved margin, shrubs outside the rails and a lawn inside.
    pave(k, plot(bays, -7.2, 11.1, 4.4, 8.75), -0.034, blocks)
    pave(k, plot(bays, -7.2, 7.8, 8.75, 9.75), -0.036, bed)
    pave(k, plot(bays, -7.2, 7.8, 9.75, 12.5), -0.04, lawn)
    pave(k, plot(bays, 7.8, 11.1, 8.75, 14.2), -0.034, blocks)
    pave(k, plot(south, 12.4, 22.9, -4.4, -8.5), -0.04, lawn)
    pave(k, plot(south, 16.8, 18.1, -4.4, -8.4), -0.03, slabs)
    pave(k, plot(south, 22.9, 27.3, -4.4, -12.6), -0.034, blocks)
    planting(k, [bays(-6, 9.2), bays(7.7, 9.2)], 0.66)
    planting(k, [south(13, -8), south(16.4, -8)], 0.7)
    planting(k, [south(19.4, -7.9), south(22.4, -7.9)], 0.5)
    terrain(k, () => {
      for (const t of [18.9, 21.3]) {
        const [x, z] = south(t, -7.1)
        k.cyl(x, 0.3, z, 0.05, 0.06, 0.7, 'matte:#6d5a45', 6)
        k.ball(x, 0.98, z, 0.52, 0.5, 0.52, 'grass:#6b8a4a')
      }
    })
    bin(k, south, 23.5, -11.9, '#3f5f49')
    yield

    // Its partner, inside the rails.
    pave(k, plot(north, 4.6, 17.8, 4.5, 6.5), -0.036, bed)
    pave(k, plot(north, 4.6, 6.7, 6.5, 19), -0.036, bed)
    pave(k, plot(north, 11.3, 12.6, 4.4, 6.4), -0.029, slabs)
    planting(k, [north(5.3, 5.5), north(10.9, 5.5)], 0.72)
    planting(k, [north(13.1, 5.5), north(17.5, 5.5)], 0.72)
    planting(k, [north(5.5, 6.4), north(5.5, 18.8)], 0.72)
    yield

    // Behind the clipped hedge.
    pave(k, plot(main, 61.6, 74.7, 4.5, 15), -0.04, lawn)
    pave(k, plot(south, 15.1, 27, 4.5, 7.9), -0.04, lawn)
    pave(k, plot(main, 65.95, 67.25, 4.4, 15), -0.031, slabs)
    planting(k, [main(62.2, 14.3), main(65.6, 14.3)], 0.68)
    planting(k, [main(67.8, 14.3), main(71, 14.3)], 0.68)
    planting(k, [south(16, 7.2), south(26.4, 7.2)], 0.6, 1.3)
    // Shared drive to the double garage.
    pave(k, plot(main, 54.9, 61.6, 4.4, 24.3), -0.034, blocks)
    pave(k, plot(main, 45.3, 54.9, 4.5, 15.4), -0.04, lawn)
    pave(k, plot(main, 49.55, 50.85, 4.4, 15.4), -0.031, slabs)
    planting(k, [main(45.8, 14.7), main(49.2, 14.7)], 0.68)
    planting(k, [main(51.2, 14.7), main(54.5, 14.7)], 0.68)
    yield

    // A drive and a path for each half of the tall pair.
    pave(k, plot(main, 26.9, 45.3, 4.5, 13.3), -0.04, lawn)
    for (const [t, T] of [
      [27, 29.9],
      [39.6, 42.5],
    ])
      pave(k, plot(main, t, T, 4.4, 13.2), -0.031, blocks)
    for (const t of [32.15, 37.4]) pave(k, plot(main, t - 0.6, t + 0.6, 4.4, 13.2), -0.031, slabs)
    planting(k, [main(33.1, 12.6), main(36.5, 12.6)], 0.7)
    pave(k, plot(south, 30.7, 41.7, 4.5, 6.3), -0.036, bed)
    pave(k, plot(south, 34.9, 36.2, 4.4, 6.2), -0.029, slabs)
    pave(k, plot(south, 41.7, 47.3, 4.4, 8.1), -0.034, blocks)
    planting(k, [south(31, 5.2), south(34.6, 5.2)], 0.6)
    planting(k, [south(36.6, 5), south(41.4, 4.9)], 0.5)
    yield

    for (const [line, depth, height] of Object.values(hedges)) hedge(k, line, height, depth, leaves)
    for (const line of Object.values(rails)) railings(k, line)
    for (const line of Object.values(fences)) boardFence(k, line, 1.8)
    for (const line of Object.values(divisions))
      along(k, line, 2.4, (size) => {
        k.box(0, 0.85, 0, size, 1.8, 0.04, 'matte:#8a7558')
        k.box(-size / 2, 0.88, 0, 0.1, 1.9, 0.1, 'matte:#8a7558')
      })
    yield

    set(k, main, 58, 26.9, () => garage(k, 5.8, 5.3, [-1.4, 1.4]))
    set(k, south, 44.5, 10.6, () => garage(k, 5.6, 5.2, [-1.35, 1.35], 4.5))
    bin(k, main, 43.2, 16, '#2f3336')
    bin(k, main, 44, 16, '#3f5f49')
    bin(k, bays, 9.4, -7.8, '#2f3336')
    for (const { at, t, o, paint } of Object.values(cars)) {
      const centre = at(t, o),
        [x, z] = at(t, 0)
      parkedCar(k, {
        way: 'w1369947957',
        segment: 0,
        centre,
        yaw: Math.atan2(x - centre[0], z - centre[1]) + (paint % 2 ? 0 : Math.PI),
        paint,
        scale: 1,
        height: 1,
        panels: [],
      })
    }
  },
  homes: {
    w1098930173: endHome(-1),
    w1098930174: bayHome(-1, green),
    w486138210: bayHome(1, green, '#33453f'),
    w1098930172: bayHome(-1, lilac),
    w486138231: bayHome(1, lilac),
    w1098930171: bayHome(-1, green, '#3a4657'),
    w486138217: bayHome(1, green),
    w486138204: endHome(1, '#5d2f31'),
    w486142394: seenCorner,
    w259788620: facingCorner,
    w486142367: hedgeCorner,
    w1098930181: tallHome(-1, '#a5524b'),
    w486142366: tallHome(1, '#efeeea'),
    w486142408: detached({
      edge: 1,
      eaves: 5.5,
      ridge: 9.6,
      door: -0.2,
      paint: '#2f3b4a',
      ground: [
        [-2.9, 1.3],
        [2.9, 1.3],
      ],
      upper: [
        [-2.9, 1.1],
        [-0.2, 0.9],
        [2.9, 1.1],
      ],
      dormers: [-2.1, 2.1],
    }),
    w486142415: detached({
      edge: 0,
      eaves: 5,
      ridge: 7.8,
      door: 0.6,
      paint: '#efeeea',
      style: 'leanTo',
      ground: [
        [-3.2, 1.3],
        [3.7, 1.3],
      ],
      upper: [
        [-3.2, 1.25],
        [-0.4, 0.46],
        [1.2, 0.46],
        [3.7, 1.25],
      ],
    }),
  },
}
export default place
