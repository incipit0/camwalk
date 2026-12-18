import type { Kit } from '../kit'
import { cafeRoof, guestGableRoof, guestShop } from '../regional/millGuestGables'
import { face, field, hungLight, quad, type Point } from '../regional/millGuestRelief'
import type { BuildingDetail } from './types'

// June 2011, p.29. The return lights are *curved*, with four sashes in
// the oriel and two more in the raised brick gable, as at No.34.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=33
// April 2026 https://www.google.com/maps/@?api=1&map_action=pano&pano=KSRiDCDXsVSSsxljsgWJNQ&heading=191&pitch=19
// https://www.eddisons.com/property-search/mill-road-cambridge-cambridgeshire-cb1-2ad-3022892
const wall = 'stock:#bdae99',
  frame = '#29292d',
  green = '#90ab51',
  shade = '#657b37',
  orange = '#ca7933',
  cream = '#f5eada'

function oriel(k: Kit) {
  const half = 0.923,
    front = 0.571
  k.box(0, 4.859, front - 0.043, 2 * half, 2.169, 0.092, frame)
  for (const s of [-1, 1]) {
    hungLight(k, s * 0.463, 4.869, front + 0.011, 0.758, 1.947, '#f1eee7', 'glass:#8897a3')
    // Roll both glass and mouldings through the same quarter circle.
    const rim = (i: number, r: number, y: number): Point => {
      const angle = (i * Math.PI) / 12
      return [s * (half + r * Math.sin(angle)), y, r * Math.cos(angle)]
    }
    for (let i = 0; i < 6; i++) {
      const strip = (radius: number, b: number, t: number, paint: string) =>
        quad(k, rim(i, radius, b), rim(i + 1, radius, b), rim(i + 1, radius, t), rim(i, radius, t), paint)
      strip(front, 3.768, 5.953, frame)
      strip(front + 0.012, 3.896, 5.836, '#eeece4')
      strip(front + 0.019, 3.959, 5.771, 'glass:#919fa3')
      strip(front + 0.061, 4.838, 4.897, '#e1e0da')
      strip(front + 0.104, 3.683, 3.799, frame)
      strip(front + 0.121, 5.899, 6.027, frame)
      strip(front + 0.139, 6.018, 6.064, '#5d6063')
      k.tri([s * half, 3.683, 0], rim(i, front + 0.104, 3.683), rim(i + 1, front + 0.104, 3.683), '#786a55')
      k.tri([s * half, 6.064, 0], rim(i, front + 0.139, 6.064), rim(i + 1, front + 0.139, 6.064), frame)
    }
    k.box(s * half, 4.852, 0.603, 0.118, 2.216, 0.143, frame)
    k.box(s * (half + 0.079), 4.866, 0.586, 0.052, 1.94, 0.051, '#ebe9df')
    k.box(s * 1.494, 4.852, 0.061, 0.153, 2.171, 0.127, frame)
    for (const x of [0.472, 1.066]) {
      k.box(s * x, 3.582, 0.316, 0.086, 0.178, 0.612, frame, -0.233)
    }
  }
  k.box(0, 3.741, 0.337, 2 * half, 0.116, 0.676, frame)
  face(k, 0, 3.701, 0.682, 1.845, 0.024, '#535250')
  k.box(0, 5.963, 0.344, 1.854, 0.128, 0.695, frame)
  k.box(0, 6.041, 0.353, 1.856, 0.046, 0.711, '#5d6063')
}

// Keep the existing seating from the private bistro in millCoventShops.ts.
function bistro(k: Kit, x: number) {
  const ivory = 'metal:#e8e4d6'
  k.cyl(x, 0.731, 0.688, 0.316, 0.316, 0.044, ivory, 16)
  k.cyl(x, 0.358, 0.688, 0.042, 0.042, 0.72, ivory, 8)
  k.cyl(x, 0.025, 0.688, 0.186, 0.22, 0.053, ivory, 10)
  for (const s of [-1, 1]) {
    k.at(x + s * 0.558, 0, 0.675, 0, () => {
      k.box(0, 0.456, 0, 0.37, 0.043, 0.391, ivory)
      for (const j of [-1, 1]) {
        k.rod(s * 0.166, 0, j * 0.156, -s * 0.164, 0.461, j * 0.156, 0.018, ivory, 6)
        k.rod(-s * 0.166, 0, j * 0.156, s * 0.197, 0.474, j * 0.156, 0.018, ivory, 6)
        k.rod(s * 0.197, 0.474, j * 0.156, s * 0.222, 0.867, j * 0.156, 0.019, ivory, 6)
      }
      for (const y of [0.712, 0.825]) k.box(s * 0.214, y, 0, 0.038, 0.067, 0.353, ivory)
    })
    k.cyl(x + s * 0.151, 0.803, 0.688, 0.054, 0.044, 0.099, '#f1d9b8', 8)
  }
}

// Counter and pastry trays between the parallax room and the outer pane.
// https://www.millmediterraneancoffeespot.co.uk/
// https://cambridgefoodies.me.uk/2025/02/18/mill-mediterranean-coffee-spot-mill-road/
function counter(k: Kit, width: number) {
  k.box(-0.24, 0.763, 0.114, width - 0.537, 0.544, 0.123, '#a68256')
  for (let i = 0; i < 25; i++) face(k, -0.236 + (i - 12) * 0.147, 0.743, 0.181, 0.017, 0.428, '#684b31')
  k.box(-0.24, 1.058, 0.137, width - 0.476, 0.082, 0.163, '#73472c')
  for (const i of [-1, 0, 1]) {
    const x = 0.087 + i * 0.592
    k.box(x, 1.129, 0.127, 0.516, 0.058, 0.158, '#ebddcc')
    for (const j of [-1, 0, 1]) {
      const u = x + j * 0.147
      const crust = ['#d79b50', '#cc823e', '#b8753b'][i + 1]
      const a: Point = [u - 0.067, 1.157, 0.183],
        b: Point = [u + 0.067, 1.157, 0.183]
      const top = 1.222 + (i + j) * 0.009
      const c: Point = [u + 0.043, top, 0.144],
        d: Point = [u - 0.041, top, 0.144]
      const peak: Point = [u + 0.008, top - 0.013, 0.175]
      k.tri(a, b, peak, crust)
      k.tri(a, d, peak, '#e5a350')
      k.tri(b, c, peak, '#c78a4a')
      k.tri(c, d, peak, '#ecc07a')
      quad(k, c, d, [u - 0.063, 1.201, 0.086], [u + 0.062, 1.201, 0.086], '#e1b462')
      k.tri(a, d, [u - 0.063, 1.201, 0.086], crust)
      k.tri(b, c, [u + 0.062, 1.201, 0.086], crust)
    }
  }
  // Espresso machine and cups at the end of the bar.
  k.box(-1.398, 1.314, 0.106, 0.747, 0.434, 0.15, 'metal:#aea39a')
  k.box(-1.398, 1.334, 0.183, 0.681, 0.172, 0.051, '#4c3e34')
  for (const x of [-1.632, -1.409, -1.19]) {
    k.box(x, 1.405, 0.204, 0.114, 0.065, 0.048, 'metal:#c9c3b9')
    k.box(x + 0.049, 1.372, 0.219, 0.147, 0.024, 0.037, '#282426')
    face(k, x, 1.349, 0.226, 0.038, 0.034, '#bcaf97')
    for (const i of [-1, 0, 1])
      face(k, x + i * 0.035, 1.47, 0.184, 0.022, 0.024, i === -1 ? '#ae4633' : '#43372e')
  }
  k.box(-1.398, 1.201, 0.192, 0.672, 0.038, 0.071, 'metal:#beb7ad')
  for (const x of [-1.601, -1.473, -1.345, -1.217]) k.cyl(x, 1.579, 0.134, 0.054, 0.044, 0.098, cream, 8)
  k.box(0, 1.321, 0.113, 1.975, 0.031, 0.104, 'metal:#bdaf90')
  for (const s of [-1, 1]) k.box(s * 0.956, 1.212, 0.109, 0.032, 0.234, 0.054, 'metal:#908570')
  // Three shallow pendant shades inside the window reveal.
  for (const i of [-1, 0, 1]) {
    const x = (i * width) / 3
    face(k, x, 2.458, 0.132, 0.016, 0.687, '#342d29')
    const rim = (side: number, top: boolean): Point => {
      const a = (side * Math.PI) / 6
      return [
        x + Math.sin(a) * (top ? 0.047 : 0.125),
        top ? 2.117 : 1.991,
        0.133 + Math.cos(a) * (top ? 0.032 : 0.075),
      ]
    }
    for (let side = -3; side < 3; side++) {
      quad(k, rim(side, false), rim(side + 1, false), rim(side + 1, true), rim(side, true), '#ac7650')
      k.tri([x, 1.966, 0.132], rim(side, false), rim(side + 1, false), '#ffdc93')
      k.tri([x, 2.117, 0.132], rim(side, true), rim(side + 1, true), '#805638')
    }
  }
}

function frontage(k: Kit, w: number) {
  const span = w - 1.04,
    opening = span - 1.586,
    home = 0.52 - w / 2
  const glass = 'cafeWindow:#b2a987'
  // The dark panel door is separate from the green business entrance.
  k.box(home, 1.424, 0.041, 1.031, 2.886, 0.096, '#201f25')
  k.box(home, 1.104, 0.105, 0.84, 2.218, 0.069, '#1d2730')
  k.box(home, 2.486, 0.111, 0.852, 0.466, 0.048, 'glass:#3e464b')
  for (const s of [-1, 1]) {
    for (const y of [0.554, 1.523])
      field(k, home + s * 0.19, y, 0.141, 0.306, 0.711, 0.044, '#222d39', '#101421')
    k.box(home + s * 0.458, 1.375, 0.116, 0.063, 2.811, 0.178, frame)
  }
  k.sign(home, 1.998, 0.159, 0.298, 0.126, '32A', 'transparent', '#bda879', 0, { height: 0.968 })
  k.box(home, 1.012, 0.169, 0.308, 0.068, 0.04, 'metal:#b7a06f')

  k.at(0.52, 0, 0, 0, () => {
    const door = span / 2 - 0.794
    k.box(0, 1.373, 0.017, span, 2.879, 0.046, green)
    k.box(door, 1.138, 0.076, 1.139, 2.294, 0.113, shade)
    k.box(door, 1.344, 0.137, 0.971, 1.564, 0.039, glass)
    k.box(door, 2.588, 0.124, 0.979, 0.559, 0.056, 'glass:#5e695d')
    k.box(door, 0.313, 0.156, 0.981, 0.402, 0.087, green)
    k.box(door + 0.493, 1.18, 0.197, 0.038, 0.456, 0.145, 'metal:#b7a48a')
    k.box(door, 0.019, 0.141, 1.157, 0.064, 0.284, 'stone:#a69d8a')
    const x = -0.566
    k.box(x, 1.593, 0.052, opening, 2.369, 0.021, glass)
    k.at(x, 0, 0, 0, () => counter(k, opening))
    k.box(x, 1.643, 0.246, opening, 2.337, 0.017, 'plateGlass:#acbbc3')
    k.box(x, 0.213, 0.133, opening, 0.516, 0.257, green)
    for (const s of [-1, 1]) {
      const u = x + s * (opening / 2 - 0.046)
      k.box(u, 1.673, 0.168, 0.105, 2.454, 0.263, green)
      k.box(x + (s * opening) / 6, 1.651, 0.268, 0.046, 2.304, 0.037, green)
      k.box(s * (span / 2 - 0.129), 1.394, 0.135, 0.236, 2.898, 0.305, green)
      for (let i = -2; i <= 2; i++)
        face(k, s * (span / 2 - 0.129) + i * 0.038, 1.711, 0.296, 0.012, 2.003, shade)
    }
    k.box(x, 0.499, 0.141, opening, 0.079, 0.355, green)
    k.box(x, 2.428, 0.266, opening, 0.053, 0.061, green)
    k.box(x, 1.063, 0.277, opening, 0.063, 0.091, '#b27b4b')
    bistro(k, x)
  })

  // The amber roller and green dentil cornice continue over the flat door.
  const width = w - 0.455
  k.box(0, 3.138, 0.08, w - 0.016, 0.693, 0.197, shade)
  k.box(0, 3.454, 0.146, w, 0.098, 0.344, green)
  k.box(0, 3.26, 0.167, w, 0.086, 0.268, green)
  k.box(0, 3.189, 0.207, width, 0.083, 0.241, cream)
  for (let i = 0; i < 61; i++) face(k, width * ((i + 0.5) / 61 - 0.5), 3.346, 0.199, 0.065, 0.103, green)
  k.box(0, 3.033, 0.542, width, 0.046, 0.666, '#e8a149', 0.356)
  k.box(0, 2.812, 0.848, width - 0.012, 0.224, 0.041, orange)
  face(k, 0, 2.726, 0.875, width - 0.012, 0.018, cream)
  k.sign(0.399 - width / 2, 2.817, 0.881, 0.621, 0.194, 'mill', 'transparent', cream, 0, { height: 1.063 })
  k.sign(width / 2 - 1.523, 2.817, 0.881, 2.901, 0.147, 'MEDITERRANEAN COFFEE SPOT', 'transparent', cream, 0, {
    height: 0.972,
    tracking: 0.037,
    font: 'Arial,sans-serif',
  })
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.155)
    k.box(x, 3.193, 0.189, 0.306, 0.892, 0.377, green)
    k.box(x, 3.184, 0.39, 0.197, 0.73, 0.061, shade)
    k.tri([x - 0.151, 3.635, 0.379], [x + 0.151, 3.635, 0.379], [x, 3.802, 0.379], green)
    k.box(x, 2.723, 0.143, 0.151, 0.17, 0.275, shade)
    k.rod(x, 2.696, 0.213, s * (width / 2 - 0.03), 2.917, 0.849, 0.018, 'metal:#777966', 6)
  }
}

const model: BuildingDetail = {
  id: 'w135037205',
  name: 'Mill Mediterranean Coffee Spot',
  aliases: ['32 Mill Road', '32A Mill Road'],
  view: [1150.54, 307.58, 1144.15, 318.5, 3.98],
  ...guestShop({ front: [1147.1, 320.4], wall }, (k, w) => {
    for (const s of [-1, 1]) {
      const width = w / 2 - 1.251
      const x = s * (w / 2 - width / 2),
        y = cafeRoof.eaves - 0.19
      k.box(x, y, 0.08, width - 0.016, 0.229, 0.135, 'brick:#bb7357')
      for (let i = 0; i < 12; i++)
        face(k, x + width * ((i + 0.5) / 12 - 0.5), y + 0.002, 0.156, 0.12, 0.097, '#804937')
    }
    guestGableRoof(k, 0, wall)
    oriel(k)
    frontage(k, w)
  }),
}
export default model
