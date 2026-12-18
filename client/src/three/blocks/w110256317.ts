import type { Kit } from '../kit'
import { chestertonApron } from '../regional/chestertonRoad'
import { bevel, courses, panel, quad, round, type Point } from '../regional/chestertonCastleJoinery'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The former Spring, west of the cinema. The 2002 report describes several
// linked ranges, with a stepped garden towards the Cam. The 2023 CAMRA photo,
// October 2024 west view and April 2026 street view resolve the fascia,
// casements, wall ties and sign. The two rear gables are clearest in the
// earlier riverside photo and August 2015 view from Jesus Green.
// https://capturingcambridge.org/chesterton-2/chesterton-road/14-chesterton-roadspring-brewery-tivoli-cinema/
// https://democracy.cambridge.gov.uk/Data/Planning/20021009/Agenda/C020544%2014%20Chesterton%20Road.pdf
// https://camra.org.uk/pubs/boathouse-cambridge-131389
// https://www.geograph.org.uk/photo/6830058
// https://thebestpubs.co.uk/pub/the-boathouse-cambridge
// https://www.greeneking.co.uk/pubs/cambridgeshire/boathouse/beer-garden
// https://www.google.com/maps/@?api=1&map_action=pano&pano=F7rV8RCFf2OVC8KpG38cJQ&heading=158&pitch=8&fov=75
// https://www.google.com/maps/@?api=1&map_action=pano&pano=TkOegdE-K5RqBPg4jC2nag&heading=112&pitch=8&fov=75
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CwneaaUd0QTp3MaAfZhOww&heading=340&pitch=8&fov=75
const paint = '#252931',
  light = '#444751',
  shadow = '#14171e',
  chalk = 'portland:#fffdf7',
  cream = '#f7f2e6',
  slate = 'slate:#918e8f',
  gold = '#b9995d',
  raised = '#e4c687',
  lower = 3.122,
  wingHeight = 5.757

function upper(
  k: Kit,
  x: number,
  base: number,
  top: number,
  width = 1.099,
  arched = false,
  triple = false,
  rear = false
) {
  const y = (base + top) / 2,
    h = top - base,
    frame = rear ? cream : paint
  if (arched) {
    round(k, x, top - 0.006, 0.036, width / 2 + 0.116, 0.239, '#cbc4b8', 0, Math.PI, 12)
    round(k, x, top - 0.009, 0.053, width / 2 + 0.072, 0.161, paint, 0, Math.PI, 12)
    round(k, x, top - 0.012, 0.056, width / 2 + 0.035, 0.099, 'glass:#84919a', 0, Math.PI, 12)
  }
  panel(k, x, y, 0.029, width + 0.173, h + 0.114, shadow)
  bevel(k, x, y, 0.031, width + 0.23, h + 0.117, 0.066, 0.084, '#dfd8ca')
  bevel(k, x, y, 0.114, width + 0.103, h - 0.009, 0.067, -0.019, frame)
  panel(k, x, y, 0.069, width + 0.019, h - 0.039, 'glass:#80919e')
  const paneY = triple ? top - 0.447 : y + 0.017
  k.box(x, paneY, 0.097, width + 0.016, 0.059, 0.088, frame)
  for (let i = 1; i < (triple ? 3 : 2); i++)
    panel(k, x + width * (i / (triple ? 3 : 2) - 0.5), y, 0.101, triple ? 0.071 : 0.035, h - 0.072, frame)
  k.box(x, base - 0.031, 0.071, width + 0.304, 0.117, 0.256, frame)
  panel(k, x, base + 0.003, 0.207, width + 0.293, 0.016, rear ? '#fff9ee' : light)
}

// The two suspended lamps have hexagonal hoods and a continuous metal
// frame. Build the tapered faces directly instead of separate cylinders.
function lantern(k: Kit, x: number) {
  const levels = [
    [2.795, 0.011],
    [2.891, 0.085],
    [2.939, 0.132],
    [3.336, 0.185],
    [3.371, 0.209],
    [3.532, 0.047],
    [3.615, 0.024],
  ]
  const at = (r: number, y: number, i: number): Point => [
    x + r * Math.cos((i * Math.PI) / 3),
    y,
    0.818 + r * Math.sin((i * Math.PI) / 3),
  ]
  k.box(x, 3.489, 0.602, 0.049, 0.043, 0.478, paint)
  for (let i = 0; i < 6; i++) {
    for (let j = 1; j < levels.length; j++) {
      const [y, r] = levels[j - 1],
        [Y, R] = levels[j]
      quad(
        k,
        at(r, y, i),
        at(r, y, i + 1),
        at(R, Y, i + 1),
        at(R, Y, i),
        j === 3 ? '#ead6ab' : j === 4 ? gold : paint
      )
      if (j === 3)
        quad(
          k,
          at(r + 0.006, y, i - 0.078),
          at(r + 0.006, y, i + 0.078),
          at(R + 0.006, Y, i + 0.063),
          at(R + 0.006, Y, i - 0.063),
          paint
        )
    }
  }
}

function pub(k: Kit) {
  // One continuous room behind the five tall sash windows. The two
  // frosted panels and narrow door form a separate bay beside the cinema.
  k.box(7.339, 1.741, 0.055, 14.667, 3.526, 0.127, paint)
  k.box(9.94, 1.802, 0.139, 8.617, 2.11, 0.037, 'restaurantWindow:#493c34')
  k.box(9.875, 1.802, 0.199, 8.479, 2.108, 0.009, 'plateGlass:#71889a')
  // A dark counter and pendant lights in front of the shared interior,
  // behind the reflective outer panes. Keep the upper sightline clear.
  panel(k, 9.875, 0.934, 0.168, 8.456, 0.331, '#453428')
  panel(k, 9.875, 1.101, 0.17, 8.456, 0.039, '#91724d')
  for (const x of [6.82, 9.331, 11.687, 13.774]) {
    panel(k, x, 2.637, 0.165, 0.019, 0.554, shadow)
    round(k, x, 2.302, 0.171, 0.078, 0.087, '#ffda9f', 0, Math.PI * 2, 9)
    round(k, x, 2.335, 0.174, 0.181, 0.133, '#62412e', 0, Math.PI, 8)
    panel(k, x, 2.336, 0.177, 0.361, 0.022, gold)
  }
  for (const x of [6.033, 8.612, 11.063, 13.551]) {
    for (let i = 0; i < 3; i++) {
      const u = x + 0.133 * i,
        top = 1.291 + (i === 1 ? 0.058 : 0),
        tint = ['#373b29', '#623c24', '#273b30'][i]
      panel(k, u, (top + 1.111) / 2, 0.175, 0.086, top - 1.111, tint)
      panel(k, u, top + 0.035, 0.175, 0.042, 0.081, tint)
      panel(k, u, 1.204, 0.18, 0.077, 0.081, i === 1 ? '#cda967' : '#d7c6a4')
    }
  }
  for (const [i, x] of [1.19, 2.95, 4.69, 6.41, 8.14, 9.86, 11.58, 13.34].entries()) {
    const door = i === 2,
      base = door ? 0.147 : 0.718,
      y = (2.859 + base) / 2
    if (i <= 2) {
      panel(k, x, y, 0.164, 1.501, 2.859 - base, 'glass:#49505b')
      if (!door) {
        panel(k, x, 2.282, 0.178, 1.491, 1.133, '#868e90')
        for (const s of [-1, 1]) panel(k, x, 2.291, 0.186, 0.564, 0.024, '#4b5357', s * 0.235)
        round(k, x, 2.292, 0.191, 0.226, 0.232, '#5b6367', 0, Math.PI * 2, 16, 0.908)
      } else {
        k.box(x, 0.389, 0.177, 1.486, 0.434, 0.076, paint)
        k.box(x + 0.529, 1.113, 0.249, 0.033, 0.383, 0.035, gold)
        for (const s of [-1, 1]) k.box(x + 0.529, 1.113 + s * 0.17, 0.217, 0.038, 0.041, 0.073, gold)
      }
    } else {
      for (const s of [-1, 1]) {
        // The ogee shoulders of the shopfront trim the head of the glass.
        const u = x + s * 0.746
        k.tri([u, 2.877, 0.226], [u, 2.628, 0.226], [u - s * 0.204, 2.877, 0.226], paint)
        panel(k, u - s * 0.105, 2.774, 0.23, 0.281, 0.029, light, s * -0.873)
      }
    }
    bevel(k, x, y, 0.128, 1.692, 2.98 - base, 0.028, 0.122, shadow)
    bevel(k, x, y, 0.251, 1.642, 2.926 - base, 0.089, -0.017, paint)
    k.box(x, 1.701, 0.221, 1.527, 0.098, 0.112, paint)
    k.box(x, base, 0.226, 1.592, 0.112, 0.181, paint)
    panel(k, x, base + 0.034, 0.321, 1.568, 0.017, light)
    if (!door) {
      bevel(k, x, 0.351, 0.121, 1.329, 0.444, 0.052, 0.042, light)
      panel(k, x, 0.351, 0.144, 1.233, 0.342, '#33363f')
    }
  }
  for (const x of [0.229, 3.809, 5.57, 10.73, 14.39]) {
    k.box(x, 1.552, 0.188, 0.341, 3.106, 0.307, paint)
    k.box(x, 0.193, 0.212, 0.404, 0.408, 0.368, shadow)
    for (let i = -2; i <= 2; i++) panel(k, x + i * 0.056, 1.545, 0.347, 0.022, 2.255, i % 2 ? light : '#414249')
    k.box(x, 2.732, 0.232, 0.406, 0.088, 0.353, gold)
    k.box(x, 2.886, 0.22, 0.532, 0.239, 0.381, '#80674a')
    for (let i = -2; i <= 2; i++)
      panel(k, x + i * 0.089, 2.882, 0.416, 0.065, 0.18, i % 2 ? gold : raised, i * -0.132)
    k.box(x, 3.017, 0.213, 0.611, 0.083, 0.423, raised)
  }
  k.box(7.33, 3.429, 0.197, 14.679, 0.798, 0.466, paint)
  for (const y of [3.066, 3.824]) k.box(7.33, y, 0.223, 14.706, 0.051, 0.479, shadow)
  k.box(7.33, 3.876, 0.204, 14.717, 0.072, 0.541, light)
  k.sign(7.32, 3.439, 0.446, 6.611, 0.659, 'THE BOATHOUSE', 'transparent', '#fff9ed', 0, {
    font: 'Arial',
    tracking: 0.038,
    weight: 500,
    height: 1.03,
    pixelsPerMetre: 139,
    raised: true,
  })
  // Keep the existing planters and foliage on the fascia.
  for (let i = 0; i < 6; i++) {
    const x = 1.31 + 2.389 * i
    k.box(x, 3.988, 0.282, 2.231, 0.221, 0.301, paint)
    k.box(x, 4.173, 0.286, 2.16, 0.33, 0.289, '#41583b')
  }
  for (const x of [3.809, 10.73]) lantern(k, x)
}

function projectingSign(k: Kit) {
  k.box(14.936, 5.406, 0.862, 0.087, 0.119, 1.782, paint)
  k.box(14.936, 5.088, 0.96, 0.128, 0.398, 1.356, '#19392f')
  k.box(14.936, 3.841, 0.96, 0.127, 0.407, 1.358, paint)
  for (const s of [-1, 1]) {
    k.box(14.936, 4.475, 0.96 + s * 0.647, 0.059, 1.856, 0.061, paint)
    k.box(14.936 + s * 0.027, 4.472, 0.96, 0.051, 0.041, 1.523, raised, s * -0.705)
    k.box(14.936 + s * 0.027, 4.672, 0.96 + 0.258 * s, 0.058, 0.135, 0.474, gold, s * -0.705)
    k.at(14.936 + s * 0.071, 5.088, 0.96, (s * Math.PI) / 2, () => {
      round(k, 0, -0.037, 0, 0.073, 0.089, raised, 0, Math.PI * 2, 8)
      for (const side of [-1, 1]) {
        panel(k, side * 0.105, 0.056, 0, 0.19, 0.026, raised, side * 0.673)
        panel(k, side * 0.388, -0.012, 0, 0.278, 0.02, gold)
      }
    })
    k.sign(14.936 + s * 0.074, 3.83, 0.96, 1.254, 0.266, 'BOATHOUSE', 'transparent', cream, (s * Math.PI) / 2, {
      font: 'Arial',
      height: 0.857,
      pixelsPerMetre: 186,
    })
  }
}

function wing(k: Kit, w: number) {
  const x = 15.989
  k.box((w + 14.67) / 2, 3.843, 0.007, w - 14.65, 0.908, 0.036, paint)
  k.box((w + 14.67) / 2, 3.191, 0.047, w - 14.65, 0.054, 0.053, '#dbd5cc')
  for (const u of [16.99, 20.617, 25.966]) upper(k, u, 3.492, 5.318, 1.036, true)
  for (const u of [18.1, 21.49, 24.98]) {
    k.box(u, 5.056, 0.311, 0.034, 0.036, 0.63, paint)
    k.box(u, 4.863, 0.568, 0.023, 0.531, 0.023, paint)
    k.box(u, 4.988, 0.143, 0.024, 0.034, 0.319, paint, -0.469)
    for (const s of [-1, 1]) panel(k, u + s * 0.105, 4.811, 0.571, 0.017, 0.547, paint, s * 0.415)
    k.cyl(u, 4.246, 0.56, 0.287, 0.098, 0.244, paint, 10)
    k.ball(u, 4.441, 0.56, 0.382, 0.181, 0.347, '#496038')
    for (const j of [-1, 0, 1])
      k.ball(u + 0.225 * j, 4.406, 0.813, 0.079, 0.086, 0.078, j ? '#ae4457' : '#e3b253')
  }
  // Keep the entrance between the shopfront and the menu case. A dark
  // reveal and separate glazed leaves sit behind the projecting name.
  k.box(x, 1.229, 0.071, 1.928, 2.485, 0.154, shadow)
  k.box(x + 0.028, 1.201, 0.167, 1.667, 2.229, 0.035, 'restaurantWindow:#392e25')
  for (const s of [-1, 1]) {
    const u = x + s * 0.402
    k.box(u, 1.391, 0.195, 0.733, 1.742, 0.015, 'plateGlass:#6b797c')
    bevel(k, u, 1.218, 0.194, 0.803, 2.242, 0.067, 0.034, paint)
    panel(k, u, 0.343, 0.226, 0.712, 0.421, light)
    bevel(k, u, 0.347, 0.23, 0.642, 0.316, 0.051, -0.016, shadow)
    k.box(x + s * 0.082, 1.203, 0.249, 0.036, 0.402, 0.059, raised)
    k.box(x + s * 0.901, 1.229, 0.144, 0.123, 2.421, 0.233, paint)
  }
  k.box(x, 0.071, 0.143, 1.853, 0.161, 0.324, shadow)
  k.box(x, 2.639, 0.131, 2.062, 0.536, 0.262, light)
  k.box(x, 2.943, 0.164, 2.182, 0.062, 0.331, paint)
  for (const [i, name] of ['THE', 'BOATHOUSE'].entries())
    k.sign(x, 2.786 - i * 0.249, 0.273, i ? 1.913 : 0.593, 0.238, name, 'transparent', cream, 0, {
      font: 'Arial',
      height: 1.165,
      pixelsPerMetre: 196,
      raised: true,
    })
  // Coloured event notices behind glass, avoiding time-specific offers.
  k.box(18.14, 1.782, 0.07, 1.502, 1.134, 0.103, paint)
  for (let i = 0; i < 4; i++) {
    const v = 2.151 - 0.246 * i
    panel(k, 18.14, v, 0.128, 1.367, 0.228, ['#a16a57', '#c2bdac', '#638186', '#8d905f'][i])
    for (let j = 0; j < 3; j++)
      panel(
        k,
        18.14,
        v + 0.063 - j * 0.064,
        0.134,
        j === 1 ? 1.091 : 0.786,
        j === 1 ? 0.047 : 0.019,
        i === 1 ? paint : cream
      )
  }
  k.box(18.14, 1.782, 0.143, 1.38, 1.026, 0.008, 'plateGlass:#bdc9c6')
  // Iron S ties and the five lines of black lettering on the limewash.
  for (const u of [20.136, 22.984, 26.681]) {
    for (const s of [-1, 1]) {
      const a = s > 0 ? -Math.PI / 2 : Math.PI / 2
      round(k, u, 1.934 + s * 0.212, 0.039, 0.187, 0.243, paint, a, a - 4.311, 13, 0.717, 0.017)
      panel(k, u + s * 0.152, 1.934 + s * 0.297, 0.057, 0.086, 0.059, paint, -0.528)
    }
    round(k, u, 1.934, 0.064, 0.042, 0.042, light, 0, Math.PI * 2, 7)
  }
  for (const [i, label] of [
    'RIVERSIDE GARDEN',
    'FUNCTION ROOM',
    'HEATED PATIO',
    'AREA',
    'OUTSIDE BAR',
  ].entries()) {
    const y = [2.579, 2.216, 1.857, 1.607, 1.236][i]
    k.sign(24.867, y, 0.029, [3.029, 2.723, 2.284, 0.868, 2.241][i], 0.239, label, 'transparent', paint, 0, {
      font: 'Arial',
      height: 1.09,
      pixelsPerMetre: 175,
      weight: 600,
      tracking: 0.046,
    })
  }
  projectingSign(k)
}

// Three eaves levels above the continuous ground floor. The rear corners
// follow the surveyed west wall and the two returns of the garden range.
function roofs(k: Kit, w: number) {
  const rear = 5.956
  // Project each near-perpendicular cheek along its length, including
  // the first ridge step, which runs exactly down the local depth axis.
  const cheek = (front: Point, back: Point, bottom: number) => {
    const [x, y, z] = front,
      [u, , v] = back
    const p: Point = [x, bottom, z],
      q: Point = [u, bottom, v]
    const run = Math.hypot(x - u, v - z),
      rise = y - bottom
    k.tri(p, q, back, chalk, [
      [0, 0],
      [run, 0],
      [run, rise],
    ])
    k.tri(p, back, front, chalk, [
      [0, 0],
      [run, rise],
      [0, rise],
    ])
  }
  for (const [a, b, c, d, z, h] of [
    [0, 4.12, 0.356, 4.12, rear, 6.484],
    [4.12, 14.71, 4.12, 14.525, rear, 6.021],
    [14.71, w, 14.525, 27.267, 6.483, wingHeight],
  ]) {
    const rise = 1.708,
      frontA: Point = [a, h, 0],
      frontB: Point = [b, h, 0],
      rearA: Point = [c, h, -rear],
      rearB: Point = [d, h, -z],
      left: Point = [(a + c) / 2, h + rise, -rear / 2],
      right: Point = [(b + d) / 2, h + rise, -z / 2]
    courses(k, a, b, lower, h, 0.006, chalk)
    quad(k, rearA, rearB, [d, lower, -z], [c, lower, -rear], chalk)
    quad(k, [a, h, 0.163], [b, h, 0.163], right, left, slate)
    quad(k, left, right, [d, h, -z - 0.119], [c, h, -rear - 0.119], slate)
    // At the steps in the ridge only the upper range needs a cheek.
    if (!a) cheek(frontA, rearA, lower)
    if (!a)
      k.tri(frontA, rearA, left, chalk, [
        [0, 0],
        [rear, 0],
        [rear / 2, rise],
      ])
    if (b < w) {
      cheek(frontB, rearB, h - 0.526)
      k.tri(frontB, rearB, right, chalk, [
        [0, 0],
        [z, 0],
        [z / 2, rise],
      ])
    }
    const angle = Math.atan2((z - rear) / 2, right[0] - left[0])
    k.box(
      (left[0] + right[0]) / 2,
      h + rise,
      -(z + rear) / 4,
      right[0] - left[0] + 0.051,
      0.112,
      0.168,
      light,
      0,
      angle
    )
    k.box((a + b) / 2, h - 0.031, 0.067, b - a + 0.036, 0.117, 0.241, paint)
    k.box(
      (d + c) / 2,
      h - 0.024,
      -(z + rear) / 2 - 0.023,
      d - c + 0.032,
      0.092,
      0.21,
      paint,
      0,
      Math.atan2(z - rear, d - c)
    )
    const count = Math.round((b - a) / 0.394)
    for (let i = 0; i < count; i++) {
      const x = a + ((i + 0.5) * (b - a)) / count
      panel(k, x, h - 0.123, 0.089, 0.071, 0.111, light)
      for (const s of [-1, 1]) {
        const u = x + s * 0.0355
        k.tri([u, h - 0.179, 0.089], [u, h - 0.073, 0.089], [u, h - 0.073, 0.004], paint)
      }
      quad(
        k,
        [x - 0.0355, h - 0.179, 0.089],
        [x + 0.0355, h - 0.179, 0.089],
        [x + 0.0355, h - 0.073, 0.004],
        [x - 0.0355, h - 0.073, 0.004],
        paint
      )
    }
  }
  // Stock brick shaft, corbelled head and two short clay pots.
  k.box(3.447, 7.569, -2.627, 0.786, 2.765, 0.766, 'stock:#a3977d')
  for (const [y, width] of [
    [8.514, 0.854],
    [8.632, 0.939],
    [8.908, 0.874],
  ])
    k.box(3.447, y, -2.627, width, 0.144, width, 'stock:#92816c')
  for (const s of [-1, 1]) {
    const x = 3.447 + s * 0.208
    const pot = (i: number, y: number, r: number): Point => [
      x + r * Math.cos((i * Math.PI) / 4),
      y,
      -2.627 + r * Math.sin((i * Math.PI) / 4),
    ]
    for (let i = 0; i < 8; i++) {
      const a = pot(i, 9.19, 0.123),
        b = pot(i + 1, 9.19, 0.123),
        c = pot(i, 9.19, 0.081),
        d = pot(i + 1, 9.19, 0.081)
      quad(k, pot(i, 8.954, 0.151), pot(i + 1, 8.954, 0.151), b, a, '#925b47')
      quad(k, a, b, d, c, '#b07459')
      k.tri(c, d, [x, 9.136, -2.627], shadow)
    }
  }
  k.at(14.525, 0, -rear, Math.PI, () => {
    for (const x of [2.331, 5.477, 12.312]) upper(k, x, 3.766, 5.432, 1.146, false, false, true)
  })
}

function west(k: Kit, w: number) {
  const h = wingHeight
  courses(k, -w / 2, w / 2, 0, h, 0.013, chalk)
  k.tri([-w / 2, h, 0.013], [w / 2, h, 0.013], [0, h + 1.708, 0.013], chalk, [
    [-w * 2.71, 0],
    [w * 2.71, 0],
    [0, 9.257],
  ])
  for (const s of [-1, 1]) {
    k.box(
      (s * w) / 4,
      h + 0.857,
      0.039,
      Math.hypot(w / 2, 1.708) + 0.119,
      0.123,
      0.177,
      paint,
      0,
      0,
      -s * Math.atan2(1.708, w / 2)
    )
    k.box(0, 4.753, 0.086 + s * 0.032, 4.233, 0.066, 0.056, paint, 0, 0, s * 0.203)
    k.box(s * 1.703, 5.103, 0.086 + s * 0.032, 0.934, 0.201, 0.063, paint, 0, 0, s * 0.203)
    panel(k, s * 0.144, 6.57, 0.039, 0.317, 0.042, gold, s * 0.646)
  }
  round(k, 0, 6.448, 0.044, 0.093, 0.115, gold, 0, 2 * Math.PI, 9)
  k.sign(0, 6.183, 0.042, 2.237, 0.307, 'GREENE KING', 'transparent', '#1c362e', 0, {
    font: 'Arial',
    height: 0.945,
    pixelsPerMetre: 175,
  })
  k.sign(0, 5.567, 0.054, 4.387, 0.431, 'THE BOATHOUSE', 'transparent', '#997047', 0, {
    font: 'Arial',
    height: 0.968,
    pixelsPerMetre: 162,
    tracking: 0.051,
    raised: true,
  })
  k.box(-w / 2 + 0.155, h / 2, 0.105, 0.091, h, 0.106, paint)
  k.box(0, 2.932, 0.027, w, 0.071, 0.092, '#c6bcaa')
}

// The Cam side has two low black pediments. Keep the taller pub range
// visible behind them, with white-painted frames against the dark glazing.
function garden(k: Kit, w: number, depth: number, outer: boolean) {
  const rise = 1.486,
    h = lower
  k.tri([-w / 2, h, 0.013], [w / 2, h, 0.013], [0, h + rise, 0.013], paint)
  for (const s of [-1, 1]) {
    const slope = -s * Math.atan2(rise, w / 2),
      span = Math.hypot(w / 2, rise)
    const z = 0.174,
      end = -depth - 0.111,
      edge = s * (w / 2 + 0.077)
    quad(
      k,
      [0, h + rise + 0.062, z],
      [edge, h + 0.024, z],
      [edge, h + 0.024, end],
      [0, h + rise + 0.062, end],
      slate
    )
    k.box(edge, h - 0.039, (z + end) / 2, 0.072, 0.137, z - end, paint)
    k.box((s * w) / 4, h + rise / 2 - 0.088, 0.119, span + 0.153, 0.196, 0.085, paint, 0, 0, slope)
    k.box(s * (w / 2 - 0.047), h / 2, 0.079, 0.102, h + 0.043, 0.117, paint)
  }
  k.box(0, h + rise + 0.039, 0.026 - depth / 2, 0.142, 0.111, depth + 0.279, paint)
  k.box(0, h - 0.093, 0.041, w, 0.177, 0.205, paint)
  if (outer) {
    round(k, 0, h + 0.013, 0.021, 1.286, 0.833, 'glass:#485763', 0, Math.PI, 16)
    round(k, 0, h + 0.013, 0.034, 1.369, 0.908, light, 0, Math.PI, 16, 0.911, 0.057)
    k.sign(0, h + 0.323, 0.063, 1.832, 0.353, 'Boathouse', 'transparent', '#f2d8ab', 0, {
      height: 1.09,
      pixelsPerMetre: 180,
    })
  }
  const span = w - 0.807
  k.box(0, 1.603, 0.045, span, 2.293, 0.063, 'restaurantWindow:#493f36')
  k.box(0, 1.603, 0.115, span, 2.293, 0.008, 'plateGlass:#a0b4bb')
  bevel(k, 0, 1.603, 0.019, span + 0.195, 2.488, 0.118, 0.134, cream)
  for (const i of [-1, 0, 1]) k.box((i * span) / 4, 1.605, 0.122, 0.106, 2.351, 0.098, cream)
  k.box(0, 0.417, 0.081, span + 0.273, 0.136, 0.214, cream)
}

const model: BuildingDetail = {
  extra: chestertonApron,
  id: 'w110256317',
  name: 'The Boathouse',
  aliases: ['14 Chesterton Road'],
  view: [404.1, -1097.8, 410.25, -1082.9, 3.6],
  // Only the ground storey spans the complete footprint. Build the three
  // upper roofs against the shorter transverse Chesterton Road range.
  eaves: lower,
  wall: chalk,
  roof: slate,
  roofRise: 0,
  facade(k, { a, w }) {
    if (near(a, 426.5, -1077.8)) return true
    k.box(0, 0.201, 0.048, w, 0.441, 0.122, paint)
    if (near(a, 423, -1088.1)) {
      k.at(-w / 2, 0, 0, 0, () => {
        roofs(k, w)
        courses(k, 14.618, w, 0, lower, 0.009, chalk)
        upper(k, 1.672, 4.393, 6.066, 1.927, false, true)
        for (const x of [5.986, 9.274, 12.383]) upper(k, x, 4.082, 5.685, 0.983)
        pub(k)
        wing(k, w)
      })
    } else if (near(a, 397.5, -1077.7)) west(k, w)
    else if (near(a, 413.5, -1073.5)) garden(k, w, 4.068, false)
    else if (near(a, 421.1, -1070.5)) garden(k, w, 9.594, true)
    else if (w > 3.6) {
      const count = Math.round(w / 3.154)
      for (let i = 0; i < count; i++) {
        const x = w * ((i + 0.5) / count - 0.5)
        if (near(a, 400.2, -1071.8)) upper(k, x, 3.641, 5.408, 1.098, false, false, true)
        upper(k, x, 0.773, 2.693, Math.min(1.71, w / count - 0.531), false, false, true)
      }
      k.box(0, lower - 0.043, 0.075, w, 0.109, 0.17, paint)
    }
    return true
  },
}
export default model
