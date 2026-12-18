import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { arcade, bronze, limestone, pane, rail, recessed } from '../regional/stationCourts'
import { courtDoors, face, grocery, jamb, ribs, soffit } from '../regional/stationSquareFacades'
import { length, yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// I1. The 2016 report §§8.43–48 distinguishes the buff brick, bronze
// infill and faceted western bays from the loggias on the square. The
// July 2024 panorama, looking north past the silo, shows the repeated
// pairs and the dark outer bays. Bidwells pp.6–8 confirm the retail
// footprint, charcoal blade signs and upper terrace arrangements.
// https://democracy.cambridge.gov.uk/documents/s36398/151759FUL%20-%20Murdoch%20House%2040-44%20Station%20Road.pdf#page=41
// https://formationarchitects.co.uk/projects/3-4-station-square
// https://www.google.com/maps/@?api=1&map_action=pano&pano=dwLY3TjjIbmKavxqh4jE7w&heading=321&pitch=17
// https://s3-eu-west-1.amazonaws.com/agents-society-assets-files/08c4c61a4b0723fda58cf24de8120fb8-bidwells-3-4-station-square-investment-final-brochure.pdf#page=6
// https://www.tesco.com/store-locator/cambridge/4-station-square
// https://www.cb1cambridge.co.uk/offices/three-and-four-station-square
const stock = 'stock:#f8dfb5',
  depth = 1.88,
  cornice = 7.08,
  terrace = 20.24
const zinc = 'metal:#454548',
  windowBar = 'metal:#393232',
  anodised = 'metal:#796452'

// A shallow run of merchandise visible behind the plate glass. Keep the
// central automatic door clear. Product lines and tickets are illustrative.
function shelving(k: Kit, x: number, w: number, bay: number) {
  const paint = [
    'metal:#e6bd53',
    'metal:#a5c6ce',
    'metal:#c65940',
    'metal:#bbdc84',
    'metal:#f7e9cf',
    'metal:#5d8dbb',
  ]
  face(k, x, 0.895, -1.801, w, 1.71, zinc)
  for (let j = 0; j <= 4; j++) {
    const y = 0.186 + j * 0.355
    k.box(x, y, -1.727, w, 0.085, 0.175, rail)
    if (j === 4) break
    // Three packs per run, sharing one label strip along the shelf.
    for (let i = 0; i < 4; i++) {
      const u = x + w * ((i + 0.5) / 4 - 0.5)
      const seed = bay + 5 * j + i
      const height = 0.187 + 0.023 * (seed % 4)
      const colour = paint[seed % paint.length]
      face(k, u, y + 0.042 + height / 2, -1.696 + (seed % 3) * 0.013, w / 4 - 0.014, height, colour)
      if (j === 2)
        ribs(k, u, y + height + 0.066, -1.675, w / 4, 0.067, colour.replace('metal', 'grate'), 3, true)
      if (seed % 2) face(k, u, y, -1.628, 0.116, 0.065, 'metal:#fcde76')
    }
    ribs(k, x, y + 0.164, -1.645, w, 0.047, j % 2 ? 'grate:#f8eac9' : 'grate:#556276', 12, true)
  }
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 2, 0.908, -1.728, 0.036, 1.782, 0.221, rail)
  }
}

// A shallow view into the western lobby. The office interiors on p.8
// show pale oak slats, linear lights and a suspended ring. Their exact
// positions behind this entrance are estimates.
function reception(k: Kit, x: number) {
  face(k, x, 1.619, -1.751, 2.379, 3.141, 'glass:#997e68')
  for (const side of [-1, 1]) {
    const u = x + side * 0.925
    ribs(k, u, 1.571, -1.706, 0.382, 3.086, 'grate:#d4a672', 5, true)
    face(k, x + side * 0.692, 1.598, -1.664, 0.034, 2.988, '!#d8c8a6')
    face(k, x + side * 0.451, 2.807, -1.645, 0.015, 0.677, bronze)
  }
  const desk = x + 0.497
  ribs(k, desk, 0.484, -1.65, 1.019, 0.967, 'grate:#daa16f', 11, true)
  face(k, desk, 0.898, -1.594, 1.046, 0.044, '!#d5b986')
  face(k, desk, 0.961, -1.582, 1.109, 0.083, limestone)
  soffit(k, desk, 1.002, -1.637, 1.11, 0.119, limestone)
  const lamp = (j: number, r: number): [number, number, number] => {
    const t = (j * Math.PI) / 8
    return [x + Math.cos(t) * r, 2.403 + Math.sin(t) * r * 0.18, -1.634 + Math.sin(t) * 0.026]
  }
  for (let j = 0; j < 16; j++) {
    k.tri(lamp(j, 0.581), lamp(j, 0.666), lamp(j + 1, 0.666), '!#f1ddbd')
    k.tri(lamp(j, 0.581), lamp(j + 1, 0.666), lamp(j + 1, 0.581), '!#f1ddbd')
  }
}

function colonnade(
  k: Kit,
  w: number,
  count: number,
  door: number,
  rear: boolean,
  left: number,
  right: number,
  retail: (index: number) => boolean
) {
  const bay = w / count
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * bay - w / 2
    const start = i === 0 ? left : x - bay / 2,
      end = i === count - 1 ? right : x + bay / 2,
      centre = (start + end) / 2
    const span = end - start - 0.51
    // Keep the two half-piers and the existing 1.55 m window line. The
    // cream reveals continue behind the brick and carry the up/downlights.
    face(k, centre, 3.525, -1.851, end - start, 7.055, bronze)
    for (const s of [-1, 1]) {
      const edge = x + s * (bay / 2 - 0.589)
      k.box(x + s * (bay / 2 - 0.273), cornice / 2, -0.311, 0.58, cornice, s > 0 ? 0.612 : 0.622, stock)
      face(k, edge, cornice / 2, 0.01, 0.093, cornice, limestone)
      for (const u of [-1, 1]) jamb(k, edge + u * 0.0465, cornice / 2, -0.454, 0.928, cornice, limestone)
      face(k, edge, cornice / 2, -0.918, 0.093, cornice, limestone)
      for (let j = 1; j < 4; j++) jamb(k, edge - s * 0.052, j * 1.764, -0.45, 0.903, 0.012, anodised)
      jamb(k, edge - s * 0.069, 5.994, -0.318, 0.147, 0.293, rail)
      jamb(k, edge - s * 0.08, 5.994, -0.318, 0.102, 0.181, 'metal:#ffe6b7')
      k.box(centre + s * (span / 2 + 0.117), 3.53, -1.706, 0.263, 7.031, 0.288, bronze)
    }
    // The first floor is office space. Its frit below the transom and
    // the bronze floor edge divide the two otherwise continuous lights.
    face(k, centre, 5.503, -1.543, span, 3.064, i % 2 ? pane : 'glass:#617b84')
    face(k, centre, 4.42, -1.528, span, 0.908, 'glass:#a4b3ae')
    face(k, centre, 4.855, -1.499, span, 0.049, anodised)
    face(k, centre, 3.615, -1.408, end - start, 0.724, anodised)
    for (const y of [3.276, 3.971, 6.937]) face(k, centre, y, -1.391, span, 0.055, rail)
    const lights = Math.max(3, Math.round(span / 1.58))
    for (let j = 0; j <= lights; j++) {
      const u = centre + (j / lights - 0.5) * span
      if (i === door && Math.abs(u - x) < 1.05) face(k, u, 5.476, -1.462, 0.066, 3.064, windowBar)
      else k.box(u, 3.513, -1.561, 0.071, 7.001, 0.267, windowBar)
    }
    const shop = retail(i)
    k.box(centre, 1.657, -1.55, span - 0.018, 3.258, 0.094, 'plateGlass:#92afbb')
    if (shop) {
      grocery(k, centre, -1.843, span, i, i === door, 'Tesco')
      const side = i % 2 ? -1 : 1
      shelving(k, centre + side * (span / 2 - 1.154), 1.685, i)
      const u = centre - side * (span / 2 - 1.002)
      // Blue point-of-sale panels in metal sleeves and suspended strip lights.
      if (i === door ? Math.abs(u - x) > 1.56 : i % 2 === 0 && count > 1) {
        face(k, u, 1.71, -1.562, 0.914, 1.246, 'metal:#dcd3bc')
        face(k, u, 1.71, -1.54, 0.852, 1.18, 'metal:#284d83')
        const radius = 0.307
        for (let n = 0; n < 16; n++) {
          const point = (t: number): [number, number, number] => [
            u + Math.cos((t * Math.PI) / 8) * radius,
            1.814 + Math.sin((t * Math.PI) / 8) * radius,
            -1.528,
          ]
          k.tri([u, 1.814, -1.528], point(n), point(n + 1), 'metal:#ffcc49')
        }
        for (let j = 0; j < 2; j++)
          face(k, u, 1.273 + 0.119 * j, -1.513, 0.531 - j * 0.183, 0.034, 'metal:#f6ead8')
        for (let j = 0; j < 3; j++)
          face(k, u, 1.718 + 0.091 * j, -1.513, j === 1 ? 0.424 : 0.293, 0.049, 'metal:#254474')
      }
      for (let j = 0; j < 3; j++) {
        const lamp = centre + ((j - 1) * span) / 3
        face(k, lamp, 2.912, -1.719, span / 3 - 0.49, 0.049, '!#eae3cd')
        face(k, lamp, 2.962, -1.683, span / 3 - 0.464, 0.051, zinc)
        for (const s of [-1, 1]) face(k, lamp + s * span * 0.08, 3.117, -1.699, 0.021, 0.308, rail)
      }
    } else {
      face(k, centre, 1.64, -1.786, span, 3.298, rear ? 'glass:#414e52' : 'glass:#606c70')
      if (rear && i !== door) ribs(k, centre, 1.68, -1.65, span, 2.711, 'grate:#596569', 12)
      if (i === door) {
        reception(k, x)
        for (const s of [-1, 1]) {
          const u = x + s * 1.666
          ribs(k, u, 1.62, -1.707, 0.961, 3.179, 'grate:#926f58', 9, true)
          face(k, u, 1.47, -1.452, 0.29, 0.418, rail)
          face(k, u, 1.518, -1.417, 0.152, 0.121, 'metal:#e7cf99')
        }
      }
    }
    face(k, centre, 0.102, -1.412, span, 0.171, rail)
    // Window manifestations run up to, but not through, the paired leaves.
    const markings = (u: number, w: number) =>
      ribs(k, u, 1.077, -1.469, w, 0.036, 'grate:#c3bdaf', Math.round(w / 0.182), true)
    if (i === door)
      for (const s of [-1, 1]) {
        const extent = span / 2 - 1.041 + s * (centre - x)
        markings(x + s * (1.041 + extent / 2), extent)
      }
    else markings(centre, span)
    if (i === door) {
      courtDoors(k, x, -1.351, bronze)
      k.box(x, 3.212, -1.037, 3.83, 0.152, 1.159, bronze)
      face(k, x, 3.225, -0.451, 3.796, 0.039, anodised)
      if (rear)
        k.sign(x, 3.638, -1.339, 2.61, 0.314, '4  STATION SQUARE', 'transparent', '#f5e4cd', 0, {
          font: 'Arial',
          tracking: 0.097,
        })
      else
        k.sign(x, 3.634, -1.336, 3.282, 0.53, 'TESCO express', '#483f38', '#fff9ef', 0, {
          font: 'Arial',
          weight: 700,
          height: 0.756,
          tracking: 0.025,
        })
    }
  }
}

// The guard in the sandstone-coloured openings sits just behind the
// brickwork. On the Mill side it wraps the projecting metal trays instead.
function loggias(k: Kit, x: number, bottom: number, w: number, rear: boolean) {
  const out = rear ? 1.36 : -0.063,
    back = rear ? -0.169 : -1.46
  const height = 3.05
  const mid = bottom + 2 * height
  // The glazing and reveals continue behind the floor slabs. Each slab
  // forms the ceiling of the loggia below it.
  face(k, x, mid, back, w, 4 * height, rail)
  face(k, x, mid, back + 0.059, w - 0.229, 4 * height - 0.37, 'glass:#3c464e')
  face(k, x + (rear ? 0.29 : -0.285), mid, back + 0.09, 0.071, 4 * height - 0.33, bronze)
  if (!rear) {
    soffit(k, x, bottom + 4 * height - 0.03, back / 2, w, -back, 'portland:#ae906f')
    for (const s of [-1, 1])
      jamb(k, x + s * (w / 2 - 0.011), mid, back / 2, -back, 4 * height, 'portland:#917f66')
  }
  const edge = out + 0.047,
    width = w - 0.104
  for (let row = 0; row < 4; row++) {
    const floor = bottom + row * height + 0.055,
      middle = floor + 0.588
    if (rear) {
      k.box(x, floor, (back + edge) / 2, w, 0.173, edge - back, zinc)
      for (const s of [-1, 1]) {
        const u = x + s * (w / 2 - 0.011)
        k.box(u - s * 0.03, middle, (back + out) / 2, 0.035, 1.026, out - back, 'plateGlass:#465158')
        k.box(u - s * 0.006, middle + 0.519, (back + out) / 2, 0.046, 0.064, out - back, rail)
        jamb(k, u - s * 0.006, middle, (back + out) / 2, 0.046, 1.027, rail)
      }
    } else {
      face(k, x, floor, edge, w, 0.173, 'portland:#c8b18d')
      soffit(k, x, floor - 0.086, (back + edge) / 2, w, edge - back, 'portland:#ae906f')
    }
    k.box(x, middle, out, width, 1.02, 0.033, 'plateGlass:#475866')
    k.box(x, middle + 0.519, out, width + 0.046, 0.049, 0.07, rail)
    for (let j = 0; j <= 4; j++)
      k.box(x + (j / 4 - 0.5) * width, middle, out + 0.013, 0.041, 1.071, 0.032, rail)
  }
}

function apartments(k: Kit, w: number, count: number, rear: boolean, endBay: boolean) {
  const step = w / count,
    bottom = 7.654,
    height = 3.05
  const edge = rear ? zinc : stock
  k.box(0, 7.358, -0.306, w + 0.039, 0.614, 0.638, edge)
  k.box(0, 20.002, -0.23, w + 0.016, 0.476, 0.502, edge)
  face(k, 0, 7.083, 0.04, w + 0.022, 0.094, limestone)
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * step - w / 2
    // Pair of narrow fixed lower lights followed by the deep opening.
    // At the ends the larger third light is flush with bronze side panels.
    const unit = (step - 1.025) / 4
    const narrow = unit - 0.232,
      wide = 2 * unit - 0.232
    const pier = step / 2 - unit * 2 + 0.116
    const open = !endBay && !(count === 3 && i === 2)
    for (const s of [-1, 1]) {
      k.box(x + (s * (step - pier)) / 2, 13.72, -0.226, pier, 12.26, 0.452, edge)
      k.box(x + (s < 0 ? -unit : 0), 13.72, -0.171, 0.235, 12.26, 0.342, edge)
    }
    if (open) loggias(k, x + unit, bottom, wide, rear)
    for (let j = 0; j < (open ? 1 : 2); j++) {
      const big = j === 1
      const cx = x + (big ? 1 : -1) * unit
      face(k, cx, 13.731, -0.274, wide + 0.026, 12.388, bronze)
      if (big) {
        face(k, cx + 0.287, 13.732, -0.132, 0.374, 12.085, anodised)
        face(k, cx + 0.291, 13.732, -0.118, 0.031, 12.085, bronze)
      }
      for (let row = 0; row < 4; row++) {
        const y = bottom + height * (row + 0.5)
        const shade = (11 * i + (big ? 6 : 0) + row * 5) % 8
        const light = shade === 0 ? 'glass:#a8b6ba' : shade < 4 ? pane : 'glass:#566b78'
        face(k, cx, y + 0.475, -0.201, wide - 0.119, 1.912, light)
        face(k, cx, y - 0.986, -0.201, wide - 0.119, 0.868, shade % 3 ? 'glass:#93a1a4' : 'glass:#afbab9')
        k.box(cx, y - 0.515, -0.18, wide - 0.012, 0.071, 0.062, rail)
        if (shade < 3)
          face(
            k,
            big ? cx : cx + (shade % 2 ? -0.5 : 0.5) * unit,
            y + 1.173 - shade * 0.153,
            -0.171,
            (big ? wide : narrow) - 0.139,
            0.435 + shade * 0.311,
            'metal:#c2baab'
          )
      }
    }
  }
  for (let j = 1; j < 4; j++) {
    const y = bottom + height * j
    face(k, 0, y, 0.054, w + 0.018, 0.077, limestone)
    soffit(k, 0, y - 0.036, -0.123, w + 0.018, 0.351, limestone)
  }
}

// A deeper second set-back above the storey with individual projecting
// shades. Close the roof over the inset ring with a fan inside its kernel.
function upperRoof(k: Kit, f: Feature) {
  const inset = recessed(f, 4.39)
  const high = 25.82
  const hub: [number, number, number] = [1280, high, 1100]
  for (const [i, a] of inset.entries()) {
    const b = inset[(i + 1) % inset.length],
      w = length(a, b)
    k.tri(hub, [a[0], high, a[1]], [b[0], high, b[1]], zinc)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      face(k, 0, 24.622, 0, w, 2.396, zinc)
      const n = Math.max(1, Math.round(w / 3.009))
      for (let j = 0; j < n; j++)
        face(k, w * ((j + 0.5) / n - 0.5), 24.648, 0.042, (w / n) * 0.539, 2.093, pane)
      face(k, 0, 25.77, 0.076, w, 0.123, rail)
    })
  }
  k.box(1279.5, 26.528, 1099.73, 6.786, 1.502, 14.732, zinc, 0, 0.247)
}

const model: BuildingDetail = {
  id: 'w915481006',
  name: '4 Station Square',
  aliases: ['Four Station Square', 'Four The Square', '4 The Square'],
  view: [1310, 1108, 1288.1, 1103.1, 8.5],
  eaves: 23.46,
  wall: zinc,
  roof: zinc,
  roofRise: 0,
  shell: (f) => ({ ...f, points: recessed(f, depth) }),

  facade(k, { w }) {
    const n = Math.max(1, Math.round(w / 3.3)),
      step = w / n
    face(k, 0, 23.433, 0.124, w, 0.097, rail)
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * step - w / 2
      const width = Math.min(1.652, step * 0.59)
      face(k, x, 21.817, 0.09, width, 2.677, pane)
      face(k, x, 20.726, 0.126, width, 0.591, 'glass:#526772')
      face(k, x, 21.036, 0.125, width, 0.061, rail)
      face(k, x - step / 2, 21.798, 0.036, 0.031, 3.17, rail)
      for (let l = 0; l < 5; l++) k.box(x, 23.14, 0.232 * l + 0.155, width + 0.392, 0.048, 0.121, rail)
      for (const s of [-1, 1]) jamb(k, x + s * (width / 2 + 0.186), 23.139, 0.575, 1.169, 0.146, rail)
    }
    return true
  },
  extra(k, f) {
    upperRoof(k, f)
    arcade(k, f, depth, cornice, terrace, (a, w, left, right) => {
      const rear = near(a, 1271.1, 1080.3),
        east = near(a, 1282.7, 1116)
      const corner = near(a, 1293.6, 1090.7)
      const north = near(a, 1297.2, 1083.1)
      const tip = near(a, 1279, 1123.1)
      const south = near(a, 1262.9, 1117.4)
      const n = Math.max(1, Math.round(w / 6.85))
      // Follow the shop around the southern tip. It ends short of the
      // office entrance on the Station Road side of the ground-floor plan.
      colonnade(
        k,
        w,
        n,
        east ? 1 : rear ? 2 : -1,
        rear,
        left,
        right,
        (i) => east || corner || tip || (north && i < 2) || (south && i === n - 1)
      )
      apartments(k, w, n, rear, n === 1)
      if (corner || north) {
        // The p. 6 photograph shows both blades on the first full
        // pier back from the corner, with a short bracket on its face.
        const x = (corner ? 0.139 : w / n) - w / 2
        const projection = 0.676
        k.box(x, 3.984, projection, 0.128, 0.689, 0.982, zinc)
        k.box(x, 3.984, 0.097, 0.115, 0.356, 0.23, rail)
        k.box(x, 3.984, 0.018, 0.276, 0.46, 0.063, rail)
        for (const side of [-1, 1]) {
          // The narrow back of the second blade carries the five dashes.
          if (corner || side === -1)
            k.sign(
              x + side * 0.075,
              4.019,
              projection,
              0.856,
              0.331,
              'TESCO',
              'transparent',
              '#f9f5ec',
              (side * Math.PI) / 2,
              { font: 'Georgia', height: 0.755, weight: 600 }
            )
          for (let i = -2; i <= 2; i++)
            jamb(k, x + side * 0.076, 3.831, projection + i * 0.124, 0.108, 0.029, limestone)
        }
      }
    })
  },
}
export default model
