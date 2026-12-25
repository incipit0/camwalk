import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { cornerChalet, creamHouse, northTwin, southTwin } from '../huntingdonCornerHomes'
import {
  boardedGable,
  bungalow,
  courtyardHouse,
  finches,
  infillHouse,
  lowHouse,
  splitGarage,
  splitSlope,
  timberedHouse,
} from '../huntingdonSetBackHomes'
import { hedgeEnds } from '../madingleyRoad'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { thicket } from '../ruralParts'
import { box, laurel, lowHedges, roadHedge, spot, tallHedge } from './plans/huntingdonHomes'

// Homes at the Huntingdon Road end of Thornton Road, The Brambles and the
// private drive, with the paving and planting beside them. The photographs of
// 29 June 2013, 3 June 2016 and 6 April 2019 are listed with each group of
// painters. Heights follow 1 m Environment Agency lidar and walls follow
// OpenStreetMap. The hedge between the cream house and the pair is surveyed.
// The laurel in front of Finches is in the photograph of 2013. The drives,
// paths, terraces, low hedges and shrubs were not seen and are estimates that
// lead to the modelled doors.
const gravel = 'aggregate:#bba98c',
  tarmac = 'asphalt:#a19d96',
  blocks = 'pavers:#b59a86',
  flags = 'flags:#c5beb0'
const level = -0.03
const clipped = { rough: 0.05, sprays: 11, size: 0.45, core: ['#7b9759', '#739050', '#82a058'] }

/** Drives, paths and terraces. Each ends at the back of the mapped footway. */
function* paving(k: Kit) {
  const slab = (ring: Vec2[], finish: string) => pave(k, ring, level, finish)
  slab(box('pair', -12.85, -0.1, 0.5, 5.2), blocks)
  slab(box('pair', -12.85, -0.1, -5.2, -0.5), blocks)
  slab(box('cream', 10.9, 22.9, -4.7, -1.2), gravel)
  yield
  // The garage of the corner chalet opens beside the end of the boundary fence.
  slab(
    [spot('chalet', -7.55, -7.1), spot('chalet', -7.55, -4.4), [-1832.6, -2258.2], [-1830.9, -2261.2]],
    gravel
  )
  // From its door round the low wing to the drive.
  pave(
    k,
    (
      [
        [4.7, 0.05],
        [5.8, 0.05],
        [5.8, 2.1],
        [-2.4, 2.1],
        [-2.4, -3.1],
        [-8.7, -3.1],
        [-8.7, -5.2],
        [-7.5, -4.15],
        [-1.3, -4.15],
        [-1.3, 1],
        [4.7, 1],
      ] as Vec2[]
    ).map(([u, v]) => spot('chalet', u, v)),
    level + 0.006,
    flags
  )
  slab(box('finches', 11.7, 15.1, 0.05, 4.9), tarmac)
  slab(
    (
      [
        [4.1, 0.05],
        [5.5, 0.05],
        [5.5, 0.9],
        [11.7, 0.9],
        [11.7, 2.1],
        [4.1, 2.1],
      ] as Vec2[]
    ).map(([u, v]) => spot('finches', u, v)),
    flags
  )
  slab(box('infill', 4.9, 11, 0.05, 3.2), gravel)
  slab(box('boarded', 1.2, 4, 0, 1.7), flags)
  yield
  slab(box('timbered', 2.9, 14.2, -12.4, -8.45), gravel)
  slab(box('low', 7.6, 12.6, 5.9, 11.1), gravel)
  slab(
    [
      spot('bungalow', 18.8, -3.1),
      spot('bungalow', 21.1, -5.3),
      spot('bungalow', 24.55, -1.7),
      spot('bungalow', 22.25, 0.5),
    ],
    tarmac
  )
  slab(
    [
      spot('bungalow', 16.75, -1.2),
      spot('bungalow', 17.65, -2),
      spot('bungalow', 21, 1.5),
      spot('bungalow', 20.1, 2.35),
    ],
    flags
  )
  yield
  slab(box('split', 6.7, 8.7, 0.05, 3.2), flags)
  // The turning space meets the end of the private drive.
  slab(
    (
      [
        [22, -2.45],
        [32, -2.45],
        [32, 3.4],
        [29.6, 7.9],
        [24, 7.9],
        [24, 3.4],
        [22, 3.4],
      ] as Vec2[]
    ).map(([u, v]) => spot('split', u, v)),
    gravel
  )
  slab(box('court', 7.1, 34.4, -9, -6.6), flags)
  slab(box('court', 4.9, 7.1, -20.5, -9.9), flags)
  yield
}

const shrubs: [at: Vec2, size: number, tint?: string][] = [
  [spot('pair', -1, 6.7), 1.1],
  [spot('pair', -1, -6.6), 1.2, '#6f8a4c'],
  [spot('cream', 11.6, -7.6), 1],
  [spot('cream', 11.7, -11.4), 1.25, '#6a8a48'],
  [spot('chalet', 1.9, 0.52), 0.7],
  [spot('chalet', 8.6, 1.2), 0.85, '#77904f'],
  [spot('finches', 9, 2.9), 1],
  [spot('finches', -1.3, -5.2), 1.2, '#6a8a48'],
  [spot('boarded', 3.3, -12.9), 0.9],
  [spot('boarded', -2.4, -9.4), 1, '#77904f'],
  [spot('timbered', 0.9, -10.9), 0.95],
  [spot('timbered', -7.1, -2), 1.2, '#527040'],
  [spot('bungalow', 4.6, 1.1), 0.9],
  [spot('bungalow', 9.3, 1.2), 0.8, '#77904f'],
  [spot('low', 3, 9.4), 0.9],
  [spot('low', 6, 9.5), 1, '#6f8a4c'],
  [spot('split', 2.6, 1.1), 0.85],
  [spot('split', 12.4, 1.2), 0.9, '#6a8a48'],
  [spot('infill', 2.2, 1.2), 0.95],
]

const place: Place = {
  at: [-1812, -2255],
  reach: 75,
  *paint(k) {
    yield* paving(k)
    thicket(k, tallHedge, 0.8, 2.15, clipped)
    hedgeEnds(k, tallHedge, 0.8, 2.15, 0.45)
    thicket(k, roadHedge, 0.85, 1.65, clipped)
    hedgeEnds(k, roadHedge, 0.85, 1.65, 0.45)
    for (const line of lowHedges) thicket(k, line, 0.5, 0.85, { ...clipped, size: 0.32 })
    yield
    thicket(k, laurel, 0.95, 1.95, {
      rough: 0.12,
      sprays: 9,
      size: 0.75,
      core: clipped.core,
      tints: ['#c9d79c', '#b3c886', '#dce3a5', '#9fb87a'],
    })
    hedgeEnds(k, laurel, 0.95, 1.95)
    yield
    for (const [[x, z], size, tint] of shrubs) shrub(k, x, z, size, tint)
    yield
  },
  homes: {
    w171570899: cornerChalet,
    w171570906: creamHouse,
    w1436401359: southTwin,
    w171570908: northTwin,
    w171764977: timberedHouse,
    w171753914: finches,
    w171753917: boardedGable,
    w171764982: courtyardHouse,
    w171570907: splitSlope,
    w171570895: splitGarage,
    w171764975: bungalow,
    w1436401357: lowHouse,
    w1436401356: infillHouse,
  },
}
export default place
