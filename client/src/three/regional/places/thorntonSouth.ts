import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { boardFence, lampColumn, pave, shrub } from '../placeParts'
import { parkedCar } from '../parking'
import { sapling, thicket } from '../ruralParts'
import { thorntonHomes } from '../thorntonSouthHomes'
import { thorntonRibbon } from '../thorntonRoad'
import plan, { alongShop, cars, heading, lamps, nameSign, road, visitors } from './plans/thorntonSouth'

// Thornton Road, Girton, from Huntingdon Road to Thornton Court.
// Verge, kerb, hedge, name sign and the brick house with the outside stack,
// 29 June 2013: https://www.geograph.org.uk/photo/3536629
// Footway and kerb at the north end, 5 July 2020: https://www.cyclestreets.net/location/142123/
// Roof forms, hedges, crowns and kerb lines: Environment Agency 1 m lidar, flight
// date not established. Outlines and the 20 mph limit: OpenStreetMap.
// No photograph shows the fronts of 135 to 141. Their walls, windows, doors and
// drives follow the neighbours of 2013 and are estimates, like the lamp type and
// spacing, the drives across the verges, the rear boundaries and all planting
// species.
const flags = 'flags:#cbc3b4',
  gravel = 'aggregate:#b8a98d',
  sett = 'pavers:#b3917d',
  tar = 'asphalt:#a9a59e'
const row = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => road(flat[i * 2], flat[i * 2 + 1]))

/** Drives and paths, in metres up the road and to its right. */
const grounds: [line: Vec2[], y: number, finish: string][] = [
  [row(84.8, 6.95, 89.3, 6.95, 89.3, 17.3, 85, 17.5), -0.03, sett],
  [row(79.2, 14.6, 85.1, 14.6, 85.1, 15.8, 80.7, 15.8, 80.7, 18.6, 79.2, 18.6), -0.034, flags],
  [row(97.2, 6.95, 102, 6.95, 101.2, 12.4, 100.4, 15.2, 95.3, 15.2, 97.2, 12.4), -0.03, tar],
  [row(117.6, 6.95, 123, 6.95, 122.7, 15.3, 118, 15.3), -0.03, gravel],
  [row(111.6, 16.4, 118.1, 15.2, 118.1, 16.4, 113.4, 17.3, 113.4, 18.3, 111.6, 18.3), -0.035, flags],
  [row(129.2, 6.95, 134.7, 6.95, 134.9, 15.3, 129.6, 15.3), -0.03, tar],
  [row(128.7, 13.2, 130.1, 13.2, 130.1, 17.5, 128.7, 17.5), -0.025, flags],
  [row(74.6, -8.6, 79.5, -8.6, 79.5, -4.6, 74.6, -4.6), -0.03, sett],
  [row(72.5, -8.6, 74.7, -8.6, 74.7, -7.1, 72.5, -7.1), -0.034, flags],
  [row(94.3, -7.4, 95.8, -7.4, 95.8, -4.6, 94.3, -4.6), -0.03, flags],
  [row(88.9, -10, 90.6, -10, 90.6, -7.3, 95.8, -7.3, 95.8, -6, 88.9, -6), -0.034, flags],
  [row(107.2, -12.6, 112.9, -12.6, 112.9, -4.6, 107.2, -4.6), -0.03, gravel],
  [row(95.4, -65.6, 116, -65.6, 116, -60.4, 97, -60.4), -0.026, gravel],
  [row(70, -47.9, 77.8, -47.9, 77.8, -40.3, 70, -40.6), -0.026, tar],
]

/** Black-framed plate in the verge, facing the road. */
function plate(k: Kit) {
  const black = 'metal:#232524',
    back = '#f1efe7',
    ink = '#22231f'
  terrain(k, () =>
    k.at(...([road(...nameSign)[0], 0, road(...nameSign)[1]] as const), 1.046, () => {
      for (const s of [-1, 1]) k.box(s * 0.8, 0.43, 0, 0.1, 1.2, 0.1, black)
      k.box(0, 0.72, 0, 1.52, 0.5, 0.035, 'enamel:' + back)
      const lines: [text: string, y: number, h: number, w: number][] = [
        ['THORNTON ROAD', 0.865, 0.17, 1.3],
        ['LEADING TO', 0.745, 0.07, 0.5],
        ['THORNTON WAY, THORNTON CLOSE', 0.655, 0.085, 1.3],
        ['THORNTON COURT, THE BRAMBLES', 0.56, 0.085, 1.3],
      ]
      for (const [text, y, h, w] of lines)
        k.sign(0, y, 0.02, w, h, text, back, ink, 0, {
          font: 'Arial,sans-serif',
          weight: 600,
          height: 0.86,
          border: false,
          pixelsPerMetre: 420,
        })
    })
  )
}

/** Small speed limit sign beside the first drive, facing the mouth of the road. */
function limit(k: Kit) {
  const [x, z] = road(28.6, 4.85)
  terrain(k, () =>
    k.at(x, 0, z, -0.525, () => {
      k.cyl(0, 1.15, 0, 0.035, 0.035, 2.5, 'metal:#8d9292', 8)
      for (const [r, y, tint] of [
        [0.3, 0.05, '#b8262b'],
        [0.235, 0.056, '#f3f1ea'],
      ] as const)
        k.cyl(0, 2.15, y, r, r, 0.012, tint, 20, Math.PI / 2)
      k.sign(0, 2.15, 0.066, 0.32, 0.24, '20', '#f3f1ea', '#1d1e1c', 0, {
        font: 'Arial,sans-serif',
        weight: 700,
        height: 0.9,
        border: false,
      })
    })
  )
}

const leaf = {
  clipped: { rough: 0.05, core: ['#7b9759', '#739050'], tints: ['#b4c698', '#c3d0a4'], sprays: 14, size: 0.42 },
  low: {
    rough: 0.15,
    core: ['#7f9256', '#87965b'],
    tints: ['#c9d3a4', '#b9c791', '#dcd3a6'],
    sprays: 12,
    size: 0.48,
  },
  tall: {
    rough: 0.2,
    core: ['#66803f', '#6f8848'],
    tints: ['#a9bd8d', '#bccb9b', '#98b080'],
    sprays: 13,
    size: 0.8,
  },
  wild: { rough: 0.2, core: ['#728b4a', '#7a9152'], sprays: 13, size: 0.6 },
}
/** Upright shrubs that rise out of the thickets: place, height and crown. */
const uprights: [s: number, r: number, height: number, crown: number][] = [
  [77.1, 9.5, 3.6, 2.6],
  [79.2, 9.4, 4, 2.8],
  [93.4, 10.9, 4.2, 3],
  [95.2, 10.7, 4.7, 3.4],
  [104.4, 10.2, 3, 2.4],
  [106.2, 10.1, 3.3, 2.5],
  [71.6, 10.6, 2.8, 2.2],
  [98.2, -9.3, 2.3, 2],
  [98.3, -6.4, 2, 1.8],
  [136.9, 13.4, 3, 2.2],
]

const place: Place = {
  at: road(98, 0),
  reach: 105,
  ribbon: thorntonRibbon,
  *paint(k) {
    for (const [line, y, finish] of grounds) pave(k, line, y, finish)
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'fence') boardFence(k, line, height, name.endsWith('137') ? '#7d6a50' : '#8f7b60')
      else thicket(k, line, depth, height, leaf[kind as keyof typeof leaf])
      yield
    }
    for (const [s, r, height, crown] of uprights) sapling(k, ...road(s, r), height, crown, leaf.tall.tints)
    yield
    for (const [s, r, size, tint] of [
      [113.4, 10.3, 0.75, '#6d8748'],
      [82, 9.1, 0.9, '#6d8748'],
      [83.3, 9, 0.7, '#7b8d4f'],
      [90.6, 9.4, 0.95, '#5d7f45'],
      [115.6, 10, 0.95, '#5d7f45'],
      [64.4, -7.4, 0.9, '#6d8748'],
      [69.4, -7.6, 0.7, '#7b8d4f'],
      [84.6, -8.7, 0.8, '#5d7f45'],
      [86.6, -8.9, 0.6, '#86914f'],
      [102.2, -11.2, 0.9, '#5d7f45'],
      [109.6, 16.9, 0.7, '#6d8748'],
      [126.4, 14.4, 0.8, '#5d7f45'],
      [92.8, 16.4, 0.9, '#6d8748'],
    ] as const)
      shrub(k, ...road(s, r), size, tint)
    yield
    lamps.forEach(([s, r]) => lampColumn(k, ...road(s, r), 1.0461 + (r > 0 ? Math.PI : 0), 5.6))
    plate(k)
    limit(k)
    yield
    for (const [centre, yaw, paint] of [
      ...cars.map(([s, r, turn, paint]) => [road(s, r), heading(turn), paint] as const),
      ...visitors.map(([at, turn, paint]) => [at, alongShop(turn), paint] as const),
    ]) {
      parkedCar(k, {
        way: 'w4076057',
        segment: 0,
        centre,
        yaw,
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: paint % 2 ? 1.05 : 0.982,
        panels: [],
      })
      yield
    }
  },
  homes: thorntonHomes,
}
export default place
