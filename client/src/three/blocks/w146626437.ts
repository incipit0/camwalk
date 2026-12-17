import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { near } from './regionalDetails'

// The former White Horse Inn at the corner of Castle and Northampton Streets.
// The listing describes the successive ranges. The museum's 2025 photograph
// shows the gable lettering, green joinery and three attic casements.
// https://historicengland.org.uk/listing/the-list/list-entry/1331827
// https://www.museumofcambridge.org.uk/visit/
const lime = 'plaster:#f3deaf',
  green = '#304937',
  slate = 'slate:#ac8368',
  oak = '#413931'
const height = 5.78
function windowLight(k: Kit, x: number, y: number, w: number, h: number, lights = 2) {
  k.box(x, y, 0.031, w + 0.148, h + 0.157, 0.113, green)
  k.box(x, y, 0.102, w, h, 0.051, 'sash:#aec0aa')
  for (let j = 1; j < lights; j++) k.box(x + w * (j / lights - 0.5), y, 0.137, 0.049, h, 0.039, green)
  for (const side of [-1, 1]) k.box(x, y + side * h * 0.177, 0.139, w, 0.036, 0.038, green)
  k.box(x, y - h / 2 - 0.088, 0.096, w + 0.225, 0.098, 0.201, green)
}

// A pitched dormer carried up from the front wall, with closed cheeks.
function dormer(k: Kit, x: number, y: number, z: number, w: number, tall: number, rise: number, depth: number) {
  k.box(x, y + tall / 2, z - depth / 2, w, tall + 0.014, depth, lime)
  k.tri([x - w / 2, y + tall, z], [x + w / 2, y + tall, z], [x, y + tall + rise, z], lime)
  k.tri(
    [x + w / 2, y + tall, z - depth],
    [x - w / 2, y + tall, z - depth],
    [x, y + tall + rise, z - depth],
    lime
  )
  for (const side of [-1, 1]) {
    const length = Math.hypot(w / 2, rise),
      angle = -side * Math.atan2(rise, w / 2)
    k.box(
      x + (side * w) / 4,
      y + tall + rise / 2,
      z - depth / 2,
      length + 0.19,
      0.118,
      depth + 0.245,
      slate,
      0,
      0,
      angle
    )
    k.box(
      x + (side * w) / 4,
      y + tall + rise / 2 - 0.07,
      z + 0.115,
      length + 0.135,
      0.074,
      0.085,
      oak,
      0,
      0,
      angle
    )
  }
}
const model: BuildingDetail = {
  id: 'w146626437',
  name: 'The Museum of Cambridge',
  aliases: ['Museum of Cambridge', 'Cambridge and County Folk Museum', '2 Castle Street'],
  view: [-165, -745, -180, -754, 4.35],
  wall: lime,
  eaves: height,
  roofRise: 0,
  roof: slate,
  facade(k, { a, w, h }) {
    const castle = near(a, -179.3, -753.5),
      end = near(a, -183.8, -750.4)
    k.box(0, 0.17, 0.025, w, 0.365, 0.111, 'stock:#b49876')
    if (!end) k.box(0, h - 0.044, 0.022, w, 0.118, 0.205, green)
    if (castle) {
      k.box(0, 2.904, 0.063, w, 0.141, 0.174, green)
      const entrance = -w / 2 + 1.566
      k.box(entrance, 1.502, 0.039, 2.74, 3.01, 0.108, '#211d18')
      k.box(entrance, 3.104, 0.102, 3.003, 0.245, 0.274, green)
      for (const s of [-1, 1]) k.box(entrance + s * 1.397, 1.52, 0.126, 0.158, 3.041, 0.172, lime)
      for (let j = 0; j < 6; j++) k.box(entrance - 1.2 + j * 0.099, 1.457, 0.11, 0.087, 2.864, 0.052, '#485347')
      k.box(entrance - 0.947, 1.062, 0.159, 0.599, 0.113, 0.052, green)
      windowLight(k, -0.99, 1.734, 1.22, 1.571)
      windowLight(k, 2.63, 1.734, 2.682, 1.571, 4)
      k.box(w / 2 - 0.856, 1.347, 0.036, 1.157, 2.71, 0.152, green)
      k.box(w / 2 - 0.856, 1.66, 0.121, 0.895, 1.37, 0.044, 'glass:#41564e')
      for (const x of [-3.96, 0, 3.96]) {
        windowLight(k, x, 4.41, 1.176, 1.878)
        dormer(k, x, h, 0.018, 2.043, 1.663, 1.012, 2.49)
        windowLight(k, x, h + 0.854, 1.303, 1.439)
      }
      k.cyl(-2.07, 4.465, 0.085, 0.385, 0.385, 0.101, 'portland:#ddcdab', 16, Math.PI / 2)
      return true
    }
    if (end) {
      // The painted panel faces Northampton Street, perpendicular to the doors.
      k.box(0, 1.298, 0.025, w, 2.618, 0.13, 'stock:#c1a786')
      k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + 2.73, 0], lime)
      const centre = 4.676
      for (const s of [-1, 1]) {
        k.box(s * 1.941, centre, 0.045, 0.039, 3.507, 0.039, green)
        k.box(0, centre + s * 1.754, 0.045, 3.92, 0.041, 0.039, green)
      }
      for (const [i, label] of ['MUSEUM', 'OF', 'CAMBRIDGE'].entries())
        k.sign(
          0,
          centre + (1 - i) * 0.935,
          0.057,
          [2.51, 1, 3.48][i],
          0.75,
          label,
          'transparent',
          '#303528',
          0,
          { font: 'Georgia', weight: 500, height: 0.83 }
        )
      k.box(-1.6, 1.418, 0.129, 0.851, 1.136, 0.101, green)
      k.box(-1.6, 1.418, 0.195, 0.712, 0.969, 0.049, '#d8ccb7')
      return true
    }
    if (w > 3)
      for (let i = 0; i < Math.round(w / 3.65); i++)
        windowLight(k, w * ((i + 0.5) / Math.round(w / 3.65) - 0.5), 4.32, 1.47, 1.41)
    return true
  },
  extra(k, f, h) {
    const a = f.points[3],
      b = f.points[4]
    const w = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      for (const s of [-1, 1])
        k.box(0, h + 1.365, -2.73 + s * 1.365, w + 0.175, 0.13, 4.001, slate, (s * Math.PI) / 4)
      k.box(0, h + 2.744, -2.73, w + 0.22, 0.123, 0.154, 'slate:#96654b')
      k.tri([w / 2, h, -5.46], [w / 2, h, 0], [w / 2, h + 2.73, -2.73], lime)
      dormer(k, -0.6, h, -3.6, 4.51, 0.263, 2.31, 4.48)
      k.box(-1.72, h + 2.36, -3.07, 1.34, 2.372, 0.85, 'stock:#baa184')
      k.box(-1.72, h + 3.528, -3.07, 1.452, 0.141, 0.967, 'stock:#b2997e')
    })
  },
}
export default model
