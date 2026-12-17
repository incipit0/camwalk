import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'

export const aluminium = 'metal:#a6afb2'
export const charcoal = 'metal:#3b464c'
export const wayfinding = { font: 'Arial', weight: 600, height: 0.85, border: false }

// Full-height metal-framed sliding doors, with the meeting stiles slightly
// forward of the two sidelights. Origin is on the outside of the glazing.
export function vestibule(k: Kit, x: number, w: number, z: number, trim: string, glass: string) {
  k.box(x, 1.22, z, w, 2.48, 0.09, glass)
  for (let i = -2; i <= 2; i++) k.box(x + (i * w) / 4, 1.22, z + 0.07, 0.074, 2.48, 0.09, trim)
  for (const y of [0.08, 2.39]) k.box(x, y, z + 0.076, w, 0.13, 0.109, trim)
  for (const s of [-1, 1]) k.box(x + s * 0.118, 1.12, z + 0.101, 0.034, 0.73, 0.056, aluminium)
  for (let i = -6; i <= 6; i++) k.box(x + (i * w) / 14, 1.41, z + 0.055, 0.066, 0.066, 0.01, '#ede6cf')
}

// The paved square ends at the two mapped lawns on Cherry Hinton Road.
// All triangles sit below the mapped paths, service lanes and kerbs. One
// mesh owns the shared edges, including the dog-leg outside J2's porches.
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646198.jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7163967.jpg
export function leisureSquare(k: Pick<Kit, 'tri'>) {
  const flags = 'flags:#d2c6b1'
  const edge = 'pavement:#c5bfb3'
  const setts = 'setts:#bbaea4'
  const p = ([x, z]: Vec2): [number, number, number] => [x, -0.041, z]
  function strip(a: Vec2[], b: Vec2[], finishes: string[]) {
    finishes.forEach((finish, i) => {
      k.tri(p(a[i]), p(b[i]), p(b[i + 1]), finish)
      k.tri(p(a[i]), p(b[i + 1]), p(a[i + 1]), finish)
    })
  }

  // The parking bays in front of the theatre open towards Clifton Way.
  const west: Vec2[] = [
    [1233.7, 1497.6],
    [1273, 1498.2],
  ]
  strip(
    [
      [1233.7, 1491.2],
      [1273.4, 1491.6],
    ],
    west,
    [flags]
  )
  strip(
    west,
    [
      [1233.7, 1505],
      [1272.3, 1509.8],
    ],
    ['asphalt:#928c88']
  )

  // Continue the back of the footway into the court. The w587712625
  // passage between J1 and the cinema stays open through to the north.
  strip(
    [
      [1318.3, 1457],
      [1328.1, 1458.8],
    ],
    [
      [1318.18, 1469.8],
      [1326.62, 1469.84],
    ],
    [edge]
  )
  strip(
    [
      [1318.18, 1469.8],
      [1326.62, 1469.84],
    ],
    [
      [1318, 1489.7],
      [1325.96, 1489.7],
    ],
    [edge]
  )
  const north: Vec2[] = [
    [1273.4, 1491.6],
    [1285.9, 1489.12],
    [1286.6, 1489.14],
    [1316.2, 1489.67],
    [1318, 1489.7],
    [1325.96, 1489.7],
  ]
  const bend: Vec2[] = [
    west[1],
    [1285.7, 1498.4],
    [1286.4, 1498.4],
    [1315.9, 1498.8],
    [1316.6, 1498.8],
    [1325.67, 1498.82],
  ]
  const hotel: Vec2[] = [
    [1272.3, 1509.8],
    [1285.54, 1513.07],
    [1286.24, 1513.08],
    [1315.5, 1513.6],
    [1316.2, 1513.62],
    [1325.18, 1513.8],
  ]
  const paving = [flags, edge, setts, edge, flags]
  k.tri(p([1273.4, 1488.9]), p(north[0]), p(north[1]), flags)
  strip(north, bend, paving)
  strip(bend, hotel, paving)
  // The service road sweeps past the north gable of the hotel.
  k.tri(p(hotel[0]), p([1265.4, 1512.7]), p([1281.3, 1513]), edge)
  k.tri(p(hotel[0]), p([1281.3, 1513]), p(hotel[1]), flags)
  // Continue the line between the two northern corners of w135859531
  // through the sett border so that the south apron shares this edge.
  const lawnEdge = (x: number): Vec2 => [x, 1567.9 + ((x - 1285.4) * (1568.6 - 1567.9)) / (1302.2 - 1285.4)]
  const lawn: Vec2[] = [[1279.6, 1567.7], ...[1285.4, 1286.1, 1313.8, 1314.5, 1323.37].map(lawnEdge)]
  strip([[1281.3, 1513], ...hotel.slice(1)], lawn, paving)
  strip(
    lawn.slice(0, 2),
    [
      [1279.3, 1577.7],
      [1285.05, 1577.8],
    ],
    [flags]
  )
  strip(
    [[1302.2, 1568.6], lawn[5]],
    [
      [1304, 1572.6],
      [1323.12, 1576.9],
    ],
    [edge]
  )
  k.tri(p([1304, 1572.6]), p([1307, 1573.6]), p([1323.12, 1576.9]), edge)
  k.tri(p([1307, 1573.6]), p([1313.4, 1576.8]), p([1323.12, 1576.9]), edge)
}
