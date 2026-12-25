import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import type { Elevation } from '../blocks/types'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { beside } from './madingleyRoad'
import { sheet, threshold, walls, type P3 } from './placeParts'
import {
  dressing,
  eaves,
  gault,
  light,
  panel,
  pierced,
  pipe,
  rearWall,
  ridge,
  ridgeStack,
  sash,
  sill,
  slate,
  upperFront,
  weathered,
  type Hole,
} from './stationTerrace'

// 55 to 59 Hills Road, one terrace with 1 to 7 Station Road, about 1870. It shares
// their levels, brick and upper floors. Heights: Environment Agency 1 m lidar
// composite, 2022. Colours and openings of the shops: photographs of June 2021 and
// March 2023. The rear and the panes of the shops are estimates. The boards are
// blank, because no evidence of the tenants from 2025 or later was checked.
// https://www.geograph.org.uk/photo/7049686
// https://www.geograph.org.uk/photo/7646237
// https://greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf
const deck = 3.7,
  dark = '#26282a'
/** Front corners from Claremont to Station Road, then the party walls behind them. */
const front: Vec2[] = [
    [924.2, 956.1],
    [926.9, 960.9],
    [929.6, 965.8],
    [932.9, 971.9],
    [935.9, 977],
    [939.9, 981.2],
    [943.3, 983.2],
  ],
  rear: Vec2[] = [
    [931.4, 952.1],
    [934.1, 956.8],
    [936.8, 961.6],
    [940.2, 967.8],
    [942.7, 972],
    [945.3, 974.7],
  ]
const over = beside(front)

type Shop = {
  /** Its place in the row from Claremont. */
  order: number
  paint: string
  fascia: string
  /** Centre and width of the shop door, then the glazed part. */
  door: number
  glass: [from: number, to: number][]
  /** A narrow door to the flats. */
  flats?: number
  /** Window centres of the upper floors. */
  upper?: number[]
  riser?: number
  awning?: string
}
const shops: Record<string, Shop> = {
  w134808006: {
    order: 0,
    paint: '#4a382c',
    fascia: '#33271f',
    door: 1.15,
    glass: [
      [-1.35, 0.55],
      [1.75, 2.35],
    ],
    flats: -2.15,
  },
  w134808011: {
    order: 1,
    paint: '#7e292a',
    fascia: dark,
    door: -0.1,
    glass: [
      [-2.4, -0.7],
      [0.5, 2.4],
    ],
  },
  w134808010: {
    order: 2,
    paint: '#46534d',
    fascia: '#39443f',
    door: 0.15,
    glass: [
      [-3.1, -0.45],
      [0.75, 2.3],
    ],
    flats: 2.95,
    upper: [-2.3, 0, 2.3],
    awning: '#38496b',
  },
  w134808007: {
    order: 3,
    paint: '#26292b',
    fascia: '#1b1d1f',
    door: -1.9,
    glass: [[-1.3, 2.6]],
    upper: [-1.95, 0, 1.95],
  },
  w407494963: {
    order: 4,
    paint: '#9c5546',
    fascia: '#82443a',
    door: 0.35,
    glass: [
      [-2.55, -0.25],
      [0.95, 2.55],
    ],
    upper: [-1.95, -0.05],
    riser: 0.75,
  },
}
export const parade = Object.keys(shops)

/** Timber shopfront under a blank board, between brackets. */
function shopfront(k: Kit, shop: Shop, w: number, base: number, step: (x: number) => number) {
  const { paint, fascia, door, glass, flats, riser = 0.55, awning } = shop
  const head = 2.85,
    low = step(door)
  const lights = glass.map(([a, b]): Hole => [(a + b) / 2, riser, b - a, head - riser])
  const entry: Hole = [door, low, 1, head - low],
    private_: Hole[] = flats === undefined ? [] : [[flats, step(flats), 0.82, 2.5]]
  pierced(k, [-w / 2, w / 2], [base, deck], [...lights, entry, ...private_], paint, { depth: 0.2 })
  for (const hole of lights) {
    const [x, y, a] = hole
    const n = Math.max(1, Math.round(a / 0.95))
    light(
      k,
      hole,
      -0.16,
      paint,
      Array.from({ length: n - 1 }, (_, i) => ((i + 1) / n - 0.5) * a),
      0.8,
      'glass:#3c4547'
    )
    k.box(x, y - 0.03, 0.03, a + 0.12, 0.08, 0.16, paint)
    k.box(x, (y + base) / 2 + 0.08, 0.012, a - 0.14, y - base - 0.35, 0.02, fascia)
  }
  k.at(door, low, 0, 0, () => {
    light(k, [0, 0, 1, head - low], -0.2, paint, [], 0.78, 'glass:#333b3e')
    k.box(0, 0.32, -0.16, 0.9, 0.56, 0.05, paint)
    k.box(0.36, 1.05, -0.12, 0.03, 0.4, 0.04, 'metal:#b9b4a6')
    k.box(0, -0.05, 0, 1.04, 0.12, 0.36, 'stone:#a59d90')
  })
  for (const [x, y] of private_) {
    k.box(x, y + 1, -0.17, 0.78, 2, 0.05, fascia)
    for (const s of [-1, 1])
      for (const v of [0.5, 1.4]) k.box(x + s * 0.18, y + v, -0.14, 0.26, 0.7, 0.02, paint)
    k.box(x, y + 2.26, -0.17, 0.74, 0.42, 0.04, 'glass:#4a5356')
    k.box(x, y - 0.05, 0, 0.86, 0.12, 0.34, 'stone:#a59d90')
  }
  // Board, cornice and the pilasters with their console brackets
  k.box(0, 3.2, 0.07, w - 0.36, 0.52, 0.14, fascia)
  k.box(0, 2.9, 0.09, w - 0.36, 0.07, 0.18, paint)
  k.box(0, 3.53, 0.14, w - 0.02, 0.1, 0.3, paint)
  k.box(0, 3.62, 0.1, w - 0.02, 0.08, 0.2, 'metal:#8a8d8e')
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.12)
    k.box(x, (2.86 + base) / 2, 0.05, 0.22, 2.86 - base, 0.1, paint)
    k.box(x, 0.2, 0.06, 0.26, 0.36, 0.13, fascia)
    k.box(x, 3.17, 0.13, 0.2, 0.6, 0.24, paint)
    k.box(x, 2.92, 0.1, 0.16, 0.18, 0.16, fascia)
  }
  if (awning)
    k.at((glass[0][0] + glass[1][1]) / 2, 2.9, 0.1, 0, () => {
      const a = (glass[1][1] - glass[0][0]) / 2,
        out = 1.15,
        fall = 0.62
      const top: P3[] = [
        [-a, -fall, out],
        [a, -fall, out],
        [a, 0, 0],
        [-a, 0, 0],
      ]
      sheet(k, top, awning)
      sheet(k, top.map(([x, y, z]): P3 => [x, y - 0.015, z]).reverse(), '#26395e')
      k.box(0, -fall - 0.09, out, 2 * a, 0.18, 0.015, awning)
      for (const s of [-1, 1]) k.rod(s * (a - 0.05), -0.75, 0, s * (a - 0.05), -fall, out, 0.015, dark, 5)
    })
}

/** Bricked-up window with its stone sill and head. */
function blind(k: Kit, x: number) {
  for (const [y, h, w] of [
    [4.75, 1.95, 1],
    [8, 1.5, 0.95],
  ]) {
    panel(k, x - w / 2, y, x + w / 2, y + h, 0.006, weathered)
    k.box(x, y - 0.05, 0.05, w + 0.24, 0.1, 0.18, dressing)
    k.box(x, y + h + 0.13, 0.03, w + 0.4, 0.24, 0.07, dressing)
  }
}

/** The gable toward Claremont, painted cream at its foot. */
function gable(k: Kit, w: number, base: number) {
  const holes: Hole[] = [
    [1.7, 4.75, 0.95, 1.8],
    [-1.9, 8, 0.9, 1.4],
  ]
  pierced(k, [-w / 2, w / 2], [1.5, eaves], holes, gault)
  panel(k, -w / 2, base, w / 2, 1.5, 0.004, 'paintedStock:#e2d8bd')
  for (const hole of holes) {
    sash(k, hole, 1)
    sill(k, hole)
    k.box(hole[0], hole[1] + hole[3] + 0.12, 0.02, 1.3, 0.24, 0.05, dressing)
  }
  k.tri([-w / 2, eaves, 0], [w / 2, eaves, 0], [0, ridge, 0], gault)
  const run = Math.hypot(w / 2, ridge - eaves),
    pitch = Math.atan2(ridge - eaves, w / 2)
  for (const s of [-1, 1])
    k.box((s * w) / 4, (eaves + ridge) / 2 - 0.05, 0.04, run, 0.16, 0.09, weathered, 0, 0, -s * pitch)
}

/** Both slopes of one shop. Each edge meets the next shop, and the last meets the corner. */
function roof(k: Kit, order: number) {
  const mid = (i: number): P3 => [(front[i][0] + rear[i][0]) / 2, ridge, (front[i][1] + rear[i][1]) / 2]
  const lip = (i: number): P3 => {
    const [x, z] = over(i, 0.34)
    return [x, eaves + 0.02, z]
  }
  const back = (i: number): P3 => [rear[i][0], eaves + 0.06, rear[i][1]]
  const [a, b] = [mid(order), mid(order + 1)]
  sheet(k, [lip(order), lip(order + 1), b, a], slate)
  sheet(k, [back(order + 1), back(order), a, b], slate)
  k.rod(...a, ...b, 0.1, 'slate:#5d6063', 6)
  // Stacks stand on the gable and on the party walls, long side across the roof.
  const [p, q] = [front[order], rear[order]]
  if (order !== 1)
    k.at(a[0], 0, a[2], yawOf(p, q) + Math.PI / 2, () =>
      k.at(order ? 0 : -0.52, 0, 0, 0, () => ridgeStack(k, 1, 1.9, 11.6, 14.7, 6))
    )
}

const corner = region.buildings.find((b) => b.id === 'w134808009')!
export function paradeShop(k: Kit, site: Feature) {
  const shop = shops[site.id],
    { order } = shop
  // The whole row keeps the floor level of the corner, so that its eaves run on.
  const lift = k.scope === 'building' ? 0 : foundationLevel(corner) - foundationLevel(site)
  k.at(0, lift, 0, 0, () => {
    walls(k, site, eaves, (face: Elevation, ground, i) => {
      const { w } = face,
        base = ground - lift
      const step = (x: number) => threshold(k, site, face, x) - lift
      if (i === 3) {
        shopfront(k, shop, w, base, step)
        if (shop.upper) upperFront(k, w, shop.upper)
        if (order === 4) {
          blind(k, 1.95)
          pipe(k, w / 2 - 0.12, 0.13, base, eaves)
        }
        // The middle bay of the first two shops stands over their party wall, so
        // the first shop draws the upper floors of both.
        if (!order) {
          const whole = length(front[0], front[2])
          k.at((whole - w) / 2, 0, 0, 0, () => upperFront(k, whole, [-4.4, -2.2, 0, 2.2, 4.4]))
        }
      }
      if (i === 2 && !order) gable(k, w, base)
      if (i === 1) {
        const x = w > 5 ? 1.2 : 0.7
        rearWall(k, w, base, [
          [x, 1.2, 0.9, 1.5],
          [x - 0.3, 4.75, 0.9, 1.6],
          [x, 8, 0.9, 1.35],
        ])
        k.box(-1.2, base / 2 + 1, 0.03, 0.9, 2.1 - base, 0.05, '#4d5a52')
        pipe(k, -w / 2 + 0.2, 0.07, base, eaves)
      }
    })
    roof(k, order)
  })
}
