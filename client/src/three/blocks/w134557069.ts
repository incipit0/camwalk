import type { Kit } from '../kit'
import { cream, foregarden, iron, red, rowRoof, slate } from '../regional/millNorth'
import { panel, quad, strip } from '../regional/millPanels'
import type { Point } from '../regional/millParadeRoof'
import { dormer, field, lead, paint, sash, stack } from '../regional/millTownEnd'
import { baySections } from '../regional/millWillisJoinery'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'
import { near } from './regionalDetails'

// Four houses facing Mill Road. The 2011 appraisal describes the stone
// bays, polychrome arches and Gothic recessed entries of the 3–25 group.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=47
const wall = 'stock:#ccc3ae'
const warm = 'portland:#d9c8a9'
const shadow = '#483f36'
// Door paint, stone trim and hedge height on the four plots, west to east.
const houses = [
  ['#354648', cream, 0.81],
  ['#773f32', warm, 0.4],
  ['#203146', cream, 0.88],
  ['#3a3029', 'portland:#f3eee0', 0.26],
] as const

// The door and the fanlight sit well back from the red imposts. The
// inner stone hood and the darker voussoirs share the same pointed arc.
function porch(k: Kit, index: number) {
  const [door, trim] = houses[index]
  const glazed = index === 0 || index === 3
  const spring = 2.456
  const pivot: Point = [0, spring, 0.049]
  panel(k, 0, spring / 2, 0.019, 1.217, spring, shadow)
  panel(k, 0, 1.17, 0.038, 1.061, 2.158, door)
  panel(k, 0, 2.373, 0.047, 1.168, 0.169, 'glass:#413d39')
  for (const s of [-1, 1]) {
    const x = s * 0.224
    field(k, x, 0.57, 0.049, 0.371, 0.719, 0.039, 0.027, '#241f20', door)
    if (index === 2) {
      field(k, x, 1.432, 0.049, 0.372, 0.707, 0.041, 0.029, '#282528', door)
      field(k, x, 1.991, 0.049, 0.372, 0.241, 0.038, 0.029, '#282528', door)
    } else field(k, x, 1.594, 0.049, 0.372, 1.031, 0.041, 0.029, '#282528', glazed ? 'glass:#556563' : door)
    if (glazed) {
      panel(k, x, 1.682, 0.084, 0.292, 0.021, '#b5ac93')
      panel(k, x, 1.589, 0.084, 0.019, 0.925, '#b5ac93')
    }
    const post = s * 0.649
    k.box(post, spring / 2, 0.057, 0.154, spring, 0.153, 'brick:#b37156')
    panel(k, s * 0.552, spring / 2, 0.073, 0.063, spring, door)
    k.box(post, spring, 0.099, 0.273, 0.117, 0.214, trim)
    k.box(post, 0.188, 0.073, 0.199, 0.323, 0.174, trim)
    // The glass, reveal and two coloured courses all meet at the
    // same joints. Compute each joint once, then sweep to the next.
    const joint = (i: number) => {
      const angle = (i * Math.PI) / 10,
        cos = Math.cos(angle),
        sin = Math.sin(angle),
        height = spring + 0.231 * (1 - cos)
      const point = (r: number, z: number): Point => [s * r * cos, height + r * sin, z]
      return [point(0.574, 0.049), point(0.574, 0.172), point(0.675, 0.166), point(0.784, 0.043)]
    }
    let a = joint(0)
    for (let i = 1; i <= 5; i++) {
      const b = joint(i)
      k.tri(pivot, a[0], b[0], 'glass:#413d39')
      quad(k, a[0], b[0], b[1], a[1], '#8a6e55')
      quad(k, a[1], b[1], b[2], a[2], trim)
      quad(k, a[2], b[2], b[3], a[3], i % 2 ? '#9e533b' : '#ddb994')
      if (i % 2 === 0) strip(k, 0, spring + 0.107, b[0][0], b[0][1], 0.062, 0.017, '#98886e')
      a = b
    }
  }
  field(k, 0, spring + 0.863, 0.178, 0.193, 0.238, 0.027, 0.042, trim, trim)
  for (const u of [-0.043, 0, 0.043]) panel(k, u, spring + 0.853, 0.224, 0.009, 0.146, '#9a8e73')
  for (const s of [-1, 1]) strip(k, 0, spring + 1.036, 0.139 * s, spring + 0.973, 0.198, 0.037, trim)
  panel(k, 0, 2.244, 0.085, 1.171, 0.088, door)
  panel(k, 0, 2.286, 0.09, 1.196, 0.029, '#978a70')
  // Trim 28 blank columns from each side, keeping the original texel size.
  k.sign(0, 2.43, 0.086, (0.698 * 129) / 185, 0.248, String(3 + 2 * index), 'transparent', paint, 0, {
    font: 'Georgia',
    height: 0.973,
  })
  field(k, 0, 1.004, 0.068, 0.326, 0.093, 0.021, 0.021, '#cbb58d', '#62482f')
  const hx = (index % 2 ? -1 : 1) * 0.386
  const tip: Point = [hx, 1.12, 0.153]
  let rim: Point = [hx + 0.052, 1.106, 0.08]
  for (let i = 1; i <= 8; i++) {
    const angle = (i * Math.PI) / 4
    const next: Point = [hx + 0.052 * Math.cos(angle), 1.106 + 0.052 * Math.sin(angle), 0.08]
    k.tri(rim, next, tip, 'metal:#d8b778')
    rim = next
  }
  k.box(0, 0.049, 0.131, 1.319, 0.112, 0.335, 'stone:#ccbda3')
}

// Shallow segmental heads on the hall lights and on the visible return.
function hallLight(k: Kit, x: number, y: number, w: number, h: number, index: number, trim: string) {
  const head = y + h / 2
  panel(k, x, y, 0.013, w + 0.104, h + 0.091, shadow)
  sash(k, x, y, 0.059, w, h, index)
  const arc = (i: number, t: number): Point => {
    const f = (i - 4.5) / 9
    return [x + (w + 0.104 + t * 0.621) * f, head + t + 0.018 + 0.191 * (1 - f * f * 4), 0.038]
  }
  const pivot: Point = [x, head + 0.018, 0.038]
  let a = arc(0, 0),
    d = arc(0, 0.167)
  for (let i = 0; i < 9; i++) {
    const b = arc(i + 1, 0),
      c = arc(i + 1, 0.167)
    k.tri(pivot, a, b, 'glass:#595857')
    quad(k, a, b, c, d, i % 4 === 2 ? '#d6b999' : i % 2 ? '#a65c42' : '#8e4e3b')
    a = b
    d = c
  }
  panel(k, x, head - 0.011, 0.07, w + 0.119, 0.066, trim)
  k.box(x, y - h / 2 - 0.065, 0.067, w + 0.257, 0.128, 0.218, trim)
}

// Two storeys of separately recessed sashes. The cills, corbelled
// inter-storey course and parapet continue round all three faces.
// https://capturingcambridge.org/mill-road-area/mill-road/3-mill-road/
// https://capturingcambridge.org/mill-road-area/mill-road/9-mill-road-mill-house/
function stoneBay(k: Kit, index: number) {
  const [, trim] = houses[index]
  const battlement = index === 0 || index === 3
  const buff = index === 1 ? 'portland:#b6a88e' : trim
  const band = index === 1 ? 'stock:#ac957e' : 'stock:#beaa94'
  const { sweep, close, each } = baySections(k, 0.921, 0.695, 0.851, true)
  sweep(-0.07, -0.014)
  sweep(0.566, -0.014, buff)
  sweep(0.637, 0.068, '#bbad97')
  sweep(0.734, 0.068, trim)
  sweep(0.754, -0.139, trim)
  sweep(2.797, -0.139)
  sweep(2.801, 0.032, trim)
  sweep(2.901, 0.032, trim)
  sweep(3.559, -0.016, band)
  sweep(3.641, 0.078, '#bcad94')
  sweep(3.751, 0.078, trim)
  sweep(3.773, -0.139, buff)
  sweep(5.803, -0.139)
  sweep(5.816, 0.048, trim)
  sweep(5.932, 0.048, trim)
  sweep(6.214, 0.065, buff)
  sweep(6.271, 0.065, battlement ? trim : lead)
  close(lead)
  each((length, side) => {
    const centre = side === 0,
      margin = centre ? 0.133 : 0.091
    for (const [j, y] of [1.772, 4.786].entries()) {
      field(k, 0, y, 0, length, 2.11, margin, -0.092, trim, shadow)
      sash(k, 0, y, -0.048, length - 2 * margin - 0.091, 2.009 - 2 * margin, index + 2 * j + (centre ? 1 : 0))
    }
    // Pair of consoles beneath the upstairs cill.
    for (const s of [-1, 1]) {
      const u = s * (length / 2 - 0.144)
      k.box(u, 3.512, 0.02, 0.121, 0.155, 0.112, trim, -0.376)
    }
    if (centre && index >= 2) {
      // The name panels survive but the lettering is indistinct in the
      // April 2026 view. Leave them blank.
      field(k, 0, 3.247, 0.004, 1.437, 0.411, 0.049, 0.042, buff, trim)
      field(k, 0, 3.247, 0.048, 1.271, 0.253, 0.027, 0.019, '#a3967f', warm)
    } else if (centre) {
      const x = 0,
        y = 3.247
      field(k, x, y, 0.007, 0.477, 0.474, 0.041, 0.037, buff, trim)
      field(k, x, y, 0.049, 0.347, 0.342, 0.034, 0.024, '#a3947b', '#bcac8e')
      for (const s of [-1, 1])
        for (const rise of [0.104, -0.104]) strip(k, 0, y, s * 0.107, y + rise, 0.081, 0.062, trim)
    }
    if (battlement)
      for (const s of centre ? [-1, 0, 1] : [-1, 1]) {
        const u = s * length * (centre ? 0.371 : 0.285)
        k.box(u, 6.339, 0.019, 0.191, 0.142, 0.192, buff)
        panel(k, u, 6.209, 0.093, 0.127, 0.072, '#ae9a7f')
      }
  })
}

// The white insert is lower than its two neighbours. Its roof and slate
// cheeks run back into the same pitch as the brick-fronted attic rooms.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=qbp5_KQGraQx14b3FlYdrA&heading=34&pitch=11
function flatDormer(k: Kit) {
  const half = 1.184,
    bottom = 6.669,
    top = 7.931,
    front = -0.561,
    back = -2.47
  panel(k, 0, (bottom + top) / 2, front, half * 2, top - bottom, paint)
  k.box(0, top, (front + back) / 2, 2.49, 0.094, front - back + 0.179, lead)
  k.box(0, top - 0.094, front, 2.447, 0.081, 0.142, paint)
  k.box(0, 6.71, front + 0.051, 2.122, 0.084, 0.154, paint)
  for (const s of [-1, 1]) {
    k.tri([s * half, bottom, front], [s * half, top, front], [s * half, top, back], slate, [
      [0, bottom],
      [0, top],
      [1.909, top],
    ])
    sash(k, s * 0.526, 7.239, front + 0.039, 1.004, 1.019, 2)
  }
}

function pipe(k: Kit, x: number, h: number) {
  k.cyl(x, h / 2 - 0.038, 0.112, 0.059, 0.059, h, iron, 8)
  for (const y of [0.484, 2.697, 5.712]) k.box(x, y, 0.088, 0.149, 0.069, 0.197, iron)
}

function quoin(k: Kit, x: number, h: number, direction: number) {
  // Return past the overlap of the wall solids, meeting the adjacent
  // vertical strip at the outer corner.
  panel(k, x + direction * 0.1035, h / 2, 0.031, 0.269, h, red)
  // Bond a pair of header courses into each alternating corner block.
  for (let y = 0.077; y < h; y += 0.308) panel(k, x + direction * 0.284, y, 0.031, 0.092, 0.154, red)
}

function terrace(k: Kit, w: number, h: number) {
  const width = w / houses.length
  for (const y of [2.428, 3.571, 5.695]) panel(k, 0, y, 0.007, w, 0.077, red)
  k.box(0, h - 0.184, 0.017, w, 0.232, 0.157, red)
  k.box(0, h - 0.031, 0.096, w + 0.033, 0.103, 0.239, iron)
  // Project the header course over one dark recess at the eaves.
  panel(k, 0, h - 0.218, 0.098, w, 0.093, '#6a4435')
  const teeth = Math.round(width / 0.248)
  for (let i = 0; i <= houses.length; i++) {
    const x = width * i - w / 2
    if (i === 0 || i === houses.length) quoin(k, x, h, i === 0 ? 1 : -1)
    else panel(k, x, h / 2, 0.012, 0.252, h, red)
    if (i % 2 === 0) pipe(k, x * 0.994, h)
  }
  for (const [i, [, trim, hedge]] of houses.entries()) {
    const x = width * (i + 0.5) - w / 2
    const side = i % 2 ? 1 : -1
    const door = side * (width / 2 - 1.216),
      centre = -side * 1.058
    k.at(x, 0, 0, 0, () => {
      // Omit the stretch of the course buried by the bay parapet.
      for (let j = 0; j < teeth; j++) {
        const u = width * ((j + 0.5) / teeth - 0.5)
        if (Math.abs(u - centre) > 1.465) k.box(u, h - 0.218, 0.109, 0.126, 0.101, 0.057, red)
      }
      k.at(door, 0, 0, 0, () => {
        porch(k, i)
        hallLight(k, 0, 4.696, 1.081, 1.812, i, trim)
      })
      k.at(centre, 0, 0, 0, () => stoneBay(k, i))
      dormer(k, centre, 'house', wall, i)
      foregarden(k, width, side, 1.4, hedge)
    })
  }
  // Bias the flat insert towards the right of the paired entrances.
  k.at(1.106, 0, 0, 0, () => flatDormer(k))
  // The outer privet at No. 3 rounds the low iron fence.
  for (let i = 0; i < 10; i++) k.box(0.092 - w / 2, 0.917, 0.092 + i * 0.128, 0.033, 0.452, 0.035, iron)
  k.box(0.092 - w / 2, 1.128, 0.662, 0.047, 0.045, 1.268, iron)
}

const model: BuildingDetail = {
  id: 'w134557069',
  name: '3–9 Mill Road',
  aliases: [
    '3 Mill Road',
    '5 Mill Road',
    '7 Mill Road',
    '9 Mill Road',
    'Plemont House',
    'Waverley House',
    'Mill House, Mill Road',
  ],
  view: [1056, 254.86, 1059.5, 244.25, 4.32],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.31,

  extra(k, b, h) {
    const rise = 2.91
    rowRoof(k, b, h, wall, rise, [], 6)
    // The gables are slightly skew. Centre each six-pot stack on the
    // surveyed ridge instead of repeating a fixed offset from the eaves.
    const [right, backRight, backLeft, left] = b.points
    const yaw = yawOf(left, right)
    for (const f of [0.018, 0.5, 0.982]) {
      const at = (i: number) => ((1 - f) * (left[i] + backLeft[i]) + f * (right[i] + backRight[i])) / 2
      k.at(at(0), h + rise, at(1), yaw, () => stack(k, wall, 6))
    }
  },
  facade(k, { a, w, h }) {
    if (near(a, 1048, 236.9)) terrace(k, w, h)
    else if (near(a, 1052.7, 229.6)) {
      // The only opening facing Petersfield is the tall, divided stair
      // light. Both archive photographs show the upper pair of short panes.
      // https://capturingcambridge.org/mill-road-area/mill-road/3-mill-road/
      quoin(k, w / 2, h, -1)
      const x = 0.49,
        y = h + 0.984
      panel(k, x, y, 0.011, 0.951, 1.696, shadow)
      field(k, x, y, 0.083, 0.876, 1.598, 0.046, -0.047, '#afa99f', 'glass:#4d5052')
      panel(k, x, y + 0.424, 0.081, 0.858, 0.049, paint)
      panel(k, x, y - 0.027, 0.048, 0.816, 0.031, '#c5bca9')
      panel(k, x, y, 0.084, 0.035, 1.565, paint)
      for (const s of [-1, 1]) k.box(x, y + s * 0.851, 0.079, 1.154, 0.117, 0.224, warm)
      k.box(x, y + 0.928, 0.098, 1.237, 0.041, 0.263, cream)
    } else if (near(a, 1071, 251.6)) {
      // Estimate the return from the narrow service-range lights visible
      // over the boundary wall in the January 2012 site photographs.
      // https://democracy.cambridge.gov.uk/documents/s8904/Enfrcmnt%20Ntc%20Rep%20Land%20Rear%207-9%20Mill%20Rd_1a%20Willis%20Rd_lores.pdf#page=22
      quoin(k, -w / 2, h, 1)
      pipe(k, 0.47 - w / 2, h)
      panel(k, 0, 0.192, 0.009, w, 0.384, 'stock:#87725b')
      for (const [i, y] of [1.833, 4.734].entries()) hallLight(k, w / 2 - 1.955, y, 0.786, 1.65, i + 2, warm)
    } else {
      k.box(0, h - 0.073, 0.042, w, 0.129, 0.174, iron)
      for (let i = 0; i < 4; i++) {
        const x = w * ((i + 0.5) / 4 - 0.5)
        for (const [y, width, height] of [
          [1.79, 1.255, 1.812],
          [4.72, 1.044, 1.686],
        ]) {
          panel(k, x, y, 0.012, width + 0.096, height + 0.113, shadow)
          sash(k, x, y, 0.058, width, height, i)
          k.box(x, y - height / 2 - 0.064, 0.067, width + 0.22, 0.113, 0.184, warm)
          panel(k, x, y + height / 2 + 0.107, 0.034, width + 0.24, 0.165, cream)
        }
      }
    }
    return true
  },
}
export default model
