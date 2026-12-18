import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { bevel, courses, panel, round } from '../regional/chestertonCastleJoinery'
import type { BuildingDetail } from './types'
import { near } from './regionalDetails'

// The White Horse Inn, 2 Castle Street. Three gabled casements rise directly
// from the 16th-century front. The taller back range faces Northampton Street.
// The museum records repairs to the main chimney and reconstruction of the
// kitchen stack in 2022, and the yellow and green paint in 2023. Compare the
// April 2026 street views on both sides of the corner.
// https://historicengland.org.uk/listing/the-list/list-entry/1331827
// https://www.museumofcambridge.org.uk/visit/
// https://www.museumofcambridge.org.uk/2022/10/bricks-and-mortar/
// https://www.museumofcambridge.org.uk/2023/06/how-to-paint-a-pub/
// https://capturingcambridge.org/museum-of-cambridge/museum-exhibit-stories/2-castle-street-cambridge/
// https://www.google.com/maps/@?api=1&map_action=pano&pano=mahJoiI-4AC9W5fFyt4hpA&heading=235&pitch=10&fov=90
// https://www.google.com/maps/@?api=1&map_action=pano&pano=IS6f2MeLp4_MOo3NidRUdw&heading=301&pitch=8&fov=75
// https://www.google.com/maps/@?api=1&map_action=pano&pano=47A1iK6w6mYMZ9WrZTE4_A&heading=35&pitch=10&fov=80
const lime = '#d5b985',
  render = 'plaster:#ffebb2',
  grain = 52,
  paintedBrick = 'portland:#fff0c5',
  green = '#2c4a35',
  highlight = '#496651',
  shadow = '#182919',
  tile = 'slate:#af7a5b',
  stock = 'stock:#cec2a4',
  oak = '#493d32',
  height = 5.35,
  coach = 1.566,
  span = 2.74,
  depth = 2.84

function casement(k: Kit, x: number, y: number, w: number, h: number, lights = 4) {
  panel(k, x, y, 0.021, w + 0.136, h + 0.135, shadow)
  bevel(k, x, y, 0.015, w + 0.136, h + 0.135, 0.054, 0.071, green)
  panel(k, x, y, 0.051, w + 0.03, h + 0.024, 'glass:#8c9b94')
  for (let i = 1; i < lights; i++)
    panel(k, x + w * (i / lights - 0.5), y, 0.077, i === lights / 2 ? 0.067 : 0.025, h + 0.042, green)
  for (const s of [-1, 1]) panel(k, x, y + (s * h) / 6, 0.072, w + 0.046, 0.032, green)
  k.box(x, y - h / 2 - 0.065, 0.067, w + 0.213, 0.079, 0.221, green)
  panel(k, x, y + h / 2 + 0.068, 0.089, w + 0.16, 0.041, highlight)
}

// The two windows at street level are shop displays, with paperbacks,
// cards and hanging pennants visible behind a narrow grid of green bars.
function shop(k: Kit, x: number, w: number, columns: number) {
  const y = 1.644,
    h = 1.254
  panel(k, x, y, 0.019, w + 0.194, h + 0.176, shadow)
  panel(k, x, y, 0.037, w, h, 'glass:#3e3931')
  const spines = ['#a36c49', '#a99869', '#725255', '#b39576', '#487374', '#716344', '#947d67']
  for (let row = 0; row < 2; row++) {
    const n = columns * (row ? 2 : 3),
      dx = w / n
    for (let i = 0; i < n; i++) {
      const u = x - w / 2 + dx * (i + 0.5),
        tall = (row ? 0.177 : 0.244) + 0.042 * ((i + row) % 4),
        v = y - h / 2 + (row * h) / 2 + tall / 2 + 0.035
      panel(k, u, v, 0.067, dx * 0.86, tall, spines[(3 * i + row) % spines.length])
      panel(k, u, v + tall * 0.19, 0.073, dx * 0.66, 0.039, '#dac8a8')
    }
    k.box(x, y + ((row - 1) * h) / 2, 0.079, w + 0.026, 0.056, 0.131, oak)
  }
  if (columns > 4)
    for (let i = 0; i < 9; i++) {
      const u = x + ((i - 4) * w) / 9,
        v = y + 0.469 + Math.abs(4 - i) * 0.022
      k.tri([u - 0.095, v, 0.101], [u, v - 0.196, 0.101], [u + 0.095, v, 0.101], i % 2 ? '#ddd1b8' : '#927b68')
    }
  k.box(x, y, 0.143, w, h, 0.009, 'plateGlass:#b2c0b4')
  bevel(k, x, y, 0.023, w + 0.207, h + 0.207, 0.023, 0.146, green)
  bevel(k, x, y, 0.169, w + 0.161, h + 0.161, 0.082, -0.017, green)
  for (let i = 1; i < columns; i++)
    panel(k, x + w * (i / columns - 0.5), y, 0.159, i % 2 ? 0.024 : 0.056, h + 0.029, green)
  for (const row of [-1, 0, 1])
    panel(k, x, y + (row * h) / 4, 0.162, w + 0.021, row === 0 ? 0.062 : 0.026, highlight)
  k.box(x, y - h / 2 - 0.062, 0.101, w + 0.219, 0.088, 0.262, green)
}

function passage(k: Kit, x: number, h: number) {
  // Keep all joinery behind the existing opening. The rear is a closed
  // scenic return, so the court never becomes a second walking route.
  k.box(x, (h + 2.96) / 2, -depth / 2, span + 0.044, h - 2.96, depth + 0.019, lime)
  k.box(x, 2.861, 0.014, span + 0.497, 0.296, 0.315, green)
  k.box(x, 3.051, 0.041, span + 0.514, 0.087, 0.393, lime)
  panel(k, x, 2.974, 0.179, span + 0.451, 0.035, highlight)
  k.box(x, 0, -depth / 2, span + 0.01, 0.043, depth, 'stock:#675949')
  panel(k, x, 1.519, 0.014 - depth, span, 3.02, '#88724b')
  for (const z of [-0.24, -1.26, -2.31]) k.box(x, 2.794, z, span, 0.167, 0.16, oak)
  for (const s of [-1, 1]) {
    const u = x + s * (span / 2 + 0.119)
    k.box(u, 1.394, 0.054, 0.21, 2.822, 0.176, lime)
    k.box(u, 2.063, 0.153, 0.131, 0.19, 0.039, '#353634')
    round(k, u, 2.085, 0.176, 0.029, 0.029, '#b59c6c', 0, Math.PI * 2, 8)
  }
  // One open leaf folded back against the jamb, and the balustrade on
  // the steps behind it. Keep the vertical boards at unequal brightness.
  k.at(x - span / 2 + 0.115, 0, -0.747, Math.PI / 2, () => {
    k.box(0, 1.37, 0, 1.274, 2.692, 0.084, green)
    for (let i = 0; i < 9; i++) panel(k, -0.563 + i * 0.14, 1.37, 0.05, 0.126, 2.687, i % 3 ? green : '#395241')
    for (const y of [0.32, 2.39]) k.box(0, y, 0.067, 1.284, 0.109, 0.064, shadow)
  })
  for (let i = 0; i < 3; i++)
    k.box(x + 0.224, 0.079 + i * 0.153, -1.975 - i * 0.327, 2.226, 0.156, 0.336, '#82664e')
  for (const d of [-1.885, -2.613])
    k.box(x - 0.098, 0.693 + (d < -2 ? 0.15 : 0), d, 0.038, 1.088, 0.036, shadow)
  k.box(x - 0.098, 1.289, -2.26, 0.051, 0.052, 0.918, shadow, 0.274)
  k.box(x + 0.82, 1.473, 0.083 - depth, 0.711, 2.07, 0.126, green)
  panel(k, x + 0.824, 1.796, 0.155 - depth, 0.529, 1.02, 'glass:#546460')
  panel(k, x - 0.637, 1.671, 0.021 - depth, 0.428, 0.533, '#ede0bc')
  for (let i = 0; i < 6; i++)
    panel(k, x - 0.637, 1.847 - i * 0.063, 0.025 - depth, i % 2 ? 0.317 : 0.283, 0.021, '#8a7754')
}

function street(k: Kit, w: number, h: number) {
  const x = -w / 2 + coach
  passage(k, x, h)
  // The plastered upper floor projects slightly beyond the brick underbuild.
  const start = x + span / 2 + 0.169
  k.box(0, (h + 2.47) / 2, 0.045, w + 0.008, h - 2.47, 0.123, lime)
  // Only the later underbuild has visible courses. Use a finer plaster
  // grain on the timber first floor and the faces of the dormers.
  courses(k, -w / 2, w / 2, 2.47, h, 0.117, render, grain)
  courses(k, x + span / 2 + 0.159, w / 2, 0, 2.47, 0.011, paintedBrick)
  k.box((start + w / 2) / 2, 2.454, 0.075, w / 2 - start, 0.064, 0.174, green)
  for (const u of [start + 0.422, w / 2 - 0.856]) {
    k.box(u, 1.198, 0.059, 0.842, 2.427, 0.073, green)
    bevel(k, u, 1.206, 0.138, 0.897, 2.411, 0.089, -0.041, shadow)
    for (const s of [-1, 1]) panel(k, u + s * 0.172, 1.199, 0.101, 0.3, 2.071, '#294434')
    panel(k, u, 0.846, 0.124, 0.291, 0.067, '#242521')
  }
  shop(k, 0.392, 1.061, 4)
  shop(k, 3.435, 2.228, 6)
  panel(k, 4.169, 0.428, 0.027, 0.748, 0.837, '#272521')
  for (let i = 0; i < 8; i++) panel(k, 3.841 + 0.094 * i, 0.429, 0.039, 0.023, 0.828, '#56524b')
  k.sign(-0.954, 2.203, 0.052, 0.947, 0.161, 'CASTLE STREET', '#e5e0ce', '#283144', 0, {
    border: true,
    height: 0.74,
  })
  k.at(0, 0, 0.119, 0, () => {
    for (const u of [-3.96, 0, 3.96]) casement(k, u, 4.034, 0.964, 1.446)
    const u = -2.382
    round(k, u, 4.279, 0.031, 0.363, 0.454, '#bfaa87')
    round(k, u, 4.279, 0.033, 0.359, 0.449, '#ebd7b0', 0, 2 * Math.PI, 20, 0.85, 0.047)
    round(k, u, 4.279, 0.079, 0.307, 0.384, '#f4deb5')
    for (const [i, t] of ['WHITE', 'HORSE', 'INN'].entries())
      k.sign(
        u,
        4.268 + (1 - i) * 0.122,
        0.085,
        [0.45, 0.443, 0.267][i],
        0.115,
        t,
        'transparent',
        '#665338',
        0,
        {
          height: 1.163,
          weight: 600,
        }
      )
  })
  k.box(-w / 2 + 0.05, h / 2, 0.117, 0.071, h, 0.088, shadow)
  for (const s of [-1, 1]) k.box(-w / 2 + 0.05, 2.84 + 1.25 * s, 0.137, 0.133, 0.064, 0.141, green)
}
// A pitched dormer carried up from the front wall. Clip the cheeks against
// the roof slope so no rear edge hangs out into the valley.
function dormer(k: Kit, x: number, w: number, tall: number, rise: number, run: number, rear = false) {
  const y = height + tall
  courses(k, x - w / 2, x + w / 2, height, y, 0, render, grain)
  k.tri([x - w / 2, y, 0], [x + w / 2, y, 0], [x, y + rise, 0], render, [
    [0, 0],
    [w * grain, 0],
    [(w * grain) / 2, rise * grain],
  ])
  for (const s of [-1, 1]) {
    const side = x + (s * w) / 2
    k.tri([side, height, 0], [side, y, 0], [side, y, -run], lime)
    const edge = Math.hypot(w / 2, rise),
      slope = -s * Math.atan2(rise, w / 2)
    k.box(x + (s * w) / 4, y + rise / 2, 0.067 - run / 2, edge + 0.181, 0.103, run + 0.264, tile, 0, 0, slope)
    panel(k, x + (s * w) / 4, y + rise / 2 - 0.063, 0.18, edge + 0.137, 0.089, oak, slope)
  }
  k.box(x, y + rise + 0.043, 0.09 - run / 2, 0.145, 0.099, run + 0.26, 'slate:#996049')
  casement(k, x, y - (rear ? 0.546 : 0.654), rear ? 2.141 : 1.208, rear ? 0.756 : 1.161, rear ? 6 : 4)
}

function roof(k: Kit, w: number, h: number) {
  const run = 2.731,
    rise = 3.062
  for (const s of [-1, 1])
    k.box(
      0,
      h + rise / 2,
      -run + 0.5 * s * run,
      w + 0.176,
      0.098,
      Math.hypot(run, rise) + 0.295,
      tile,
      s * Math.atan2(rise, run)
    )
  // The taller west range presents a second gable above the main ridge.
  const centre = 1.356
  k.box(centre, h + 0.809, -5.215, 3.919, 1.673, 5.553, lime)
  k.tri(
    [centre - 1.964, h + 1.644, -2.436],
    [centre + 1.964, h + 1.644, -2.436],
    [centre, h + 3.866, -2.436],
    lime
  )
  for (const s of [-1, 1])
    k.box(centre + s * 0.982, h + 2.755, -5.215, 3.081, 0.105, 5.762, tile, 0, 0, -s * Math.atan2(2.222, 1.964))
  k.box(0, h + rise + 0.024, -run, w + 0.187, 0.136, 0.17, 'slate:#935c44')
  k.tri([w / 2, h, -2 * run], [w / 2, h, 0], [w / 2, h + rise, -run], lime)
  k.box(0, h - 0.049, 0.137, w + 0.24, 0.128, 0.179, shadow)
  k.at(0, 0, 0.119, 0, () => {
    for (const x of [-3.96, 0, 3.96]) dormer(k, x, 1.893, 1.328, 1.015, 2.233)
  })
  // The 2025 visitor photograph shows a stepped outline and a dark
  // shoulder on the large original gault stack behind the near gable.
  k.box(-2.78, h + 2.822, -3.352, 1.316, 3.576, 0.992, stock)
  k.box(-2.78, h + 4.628, -3.352, 1.415, 0.112, 1.091, 'stock:#b7aa8a')
  k.box(-2.347, h + 3.401, -2.601, 0.664, 1.644, 0.624, 'stock:#c4b698')
  k.box(-2.347, h + 4.242, -2.601, 0.758, 0.102, 0.714, stock)
  k.box(-2.347, h + 3.593, -2.601, 0.723, 0.116, 0.693, 'stock:#897d69')
  // The rebuilt kitchen chimney carries the only long terracotta pot.
  k.box(-0.54, h + 2.499, -7.401, 0.724, 3.154, 0.693, stock)
  k.box(-0.54, h + 4.07, -7.401, 0.831, 0.184, 0.797, stock)
  k.box(-0.54, h + 4.734, -7.401, 0.234, 1.155, 0.222, '#9b6444')
}

// View up Northampton Street. The western extension has a taller ridge
// behind the front range, a broad dormer and a high brick yard wall.
function rearRange(k: Kit, w: number, h: number) {
  const run = 3.831,
    rise = 3.547
  k.box(0, 1.235, 0.035, w, 2.719, 0.134, stock)
  k.box(0, 2.588, 0.057, w + 0.036, 0.086, 0.249, stock)
  courses(k, -w / 2, w / 2, 2.609, h, 0.014, render, grain)
  casement(k, -2.183, 4.406, 1.106, 1.063)
  casement(k, 2.115, 3.994, 0.751, 1.341, 2)
  for (const s of [-1, 1]) {
    k.box(
      0,
      h + rise / 2,
      -run + (s * run) / 2,
      w + 0.153,
      0.112,
      Math.hypot(run, rise) + 0.164,
      tile,
      s * Math.atan2(rise, run)
    )
    const x = (s * w) / 2
    k.tri([x, h, 0], [x, h, -2 * run], [x, h + rise, -run], lime)
  }
  k.box(0, h + rise, -run, w + 0.201, 0.14, 0.184, tile)
  k.box(0, h - 0.047, 0.027, w, 0.109, 0.199, green)
  k.box(-w / 2 + 0.237, h / 2, 0.124, 0.093, h, 0.102, green)
  k.at(0, 0, 0.031, 0, () => dormer(k, -0.392, 2.635, 1.309, 1.293, 2.998, true))
}

function endWall(k: Kit, w: number, h: number) {
  const y = 4.749,
    dx = 2.025,
    dy = 1.812,
    r = 0.235
  k.box(0, 1.332, 0.033, w, 2.913, 0.131, stock)
  k.box(0, 2.796, 0.056, w + 0.026, 0.089, 0.163, 'stock:#b7a686')
  k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + 3.062, 0], render, [
    [0, 0],
    [w * grain, 0],
    [(w * grain) / 2, 3.062 * grain],
  ])
  courses(k, -w / 2, w / 2, 2.815, h, 0.014, render, grain)
  // A painted cartouche with four re-entrant quadrant corners.
  panel(k, 0, y, 0.032, 2 * dx - 2 * r, 2 * dy, '#f8e4b7')
  for (const s of [-1, 1]) panel(k, s * (dx - r / 2), y, 0.032, r, 2 * dy - 2 * r, '#f8e4b7')
  for (const s of [-1, 1]) {
    panel(k, s * dx, y, 0.047, 0.042, 2 * dy - 2 * r, green)
    panel(k, 0, y + s * dy, 0.047, 2 * dx - 2 * r, 0.043, green)
    for (const t of [-1, 1]) {
      const from = Math.atan2(-t, -s) - Math.PI / 4
      round(
        k,
        s * dx,
        y + t * dy,
        0.048,
        r + 0.021,
        r + 0.021,
        green,
        from,
        from + Math.PI / 2,
        5,
        (r - 0.021) / (r + 0.021)
      )
    }
  }
  for (const [i, label] of ['MUSEUM', 'OF', 'CAMBRIDGE'].entries())
    k.sign(0, y + (1 - i) * 1.001, 0.064, [2.395, 0.824, 3.36][i], 0.771, label, 'transparent', '#342a22', 0, {
      font: 'Georgia,serif',
      weight: 500,
      height: 1.118,
      pixelsPerMetre: 217,
    })
  k.box(w / 2 - 0.052, 2.693, 0.132, 0.083, 5.425, 0.084, shadow)
  k.box(-1.59, 1.548, 0.152, 0.642, 0.941, 0.136, green)
  panel(k, -1.59, 1.548, 0.227, 0.478, 0.778, '#d8ccb7')
  panel(k, -1.592, 1.495, 0.231, 0.392, 0.509, '#aa725a')
  k.box(-0.84, 1.553, 0.139, 0.514, 0.952, 0.126, shadow)
  for (let i = 0; i < 7; i++)
    panel(k, -0.84, 1.803 - i * 0.076, 0.207, i % 3 === 0 ? 0.27 : 0.387, i === 0 ? 0.043 : 0.015, '#ebd7ad')
}

const model: BuildingDetail = {
  id: 'w146626437',
  name: 'The Museum of Cambridge',
  aliases: ['Museum of Cambridge', 'Cambridge and County Folk Museum', '2 Castle Street'],
  view: [-165, -745, -180, -754, 4.35],
  wall: lime,
  eaves: height,
  roofRise: 0,
  roof: tile,
  shell(f) {
    // Recess just the backing of the coach entrance. Both jambs and the
    // overhanging first floor follow the original Castle Street alignment.
    const a = f.points[3],
      b = f.points[4],
      w = length(a, b),
      u = (b[0] - a[0]) / w,
      v = (b[1] - a[1]) / w
    const point = (x: number, d: number): Vec2 => [a[0] + u * x + v * d, a[1] + v * x - u * d]
    const left = coach - span / 2,
      right = coach + span / 2
    return {
      ...f,
      points: [
        ...f.points.slice(0, 4),
        point(left, 0),
        point(left + 0.106, depth),
        point(right, depth),
        point(right, 0),
        ...f.points.slice(4),
      ],
    }
  },
  facade(k, { a, w, h }) {
    if (near(a, -183.8, -750.4)) endWall(k, w, h)
    else if (near(a, -191.2, -749.7)) rearRange(k, w, h)
    else if (near(a, -185.6, -752.6)) {
      k.box(0, 1.332, 0.03, w, 2.913, 0.133, stock)
      k.box(0, h - 0.031, 0.089, w, 0.097, 0.192, shadow)
      courses(k, -w / 2, w / 2, 2.701, h, 0.014, render, grain)
      casement(k, -0.506, 4.027, 0.936, 1.419, 2)
    } else if (near(a, -195.9, -756.5)) {
      for (const x of [-2.056, 0.672]) casement(k, x, 4.016, 1.156, 1.187)
    }
    return true
  },
  extra(k, f, h) {
    const a = f.points[3],
      b = f.points[4],
      w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      street(k, w, h)
      roof(k, w, h)
    })
  },
}
export default model
