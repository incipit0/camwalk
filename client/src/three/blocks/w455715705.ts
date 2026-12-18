import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { face, grocery, jamb, soffit } from '../regional/stationSquareFacades'
import { limestone, recessed } from '../regional/stationCourts'
import { stationArcade } from '../regional/stationSquare'
import { length, yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// One Station Square. The planning report (§§8.28–42) gives the setbacks
// and overall heights. The letting brochure shows the south wall on p.2,
// the eight shop bays on p.8 and the skewed corner on the p.9 floor plan.
// https://democracy.cambridge.gov.uk/documents/s20052/121608FUL%20-%20Committee%20Report.pdf
// https://s3-eu-west-1.amazonaws.com/agents-society-assets-files/7d369586fa13e4362fd1ad981868b833-1016138-one-station-square-brochure-v15.pdf#page=8
// https://assets.ctfassets.net/2u48p9m6vmwh/73820fee-a1f8-4f87-ad4d-1549b277ee03/188411117c456ba42493761be7f79261/BROCHURE_20018974.pdf#page=1
// https://www.geograph.org.uk/photo/6530414
// Precast finish and solar shading, plus the July lobby and October 2024 arcade.
// https://www.precastfloors.info/Precast/media/BPMediaLibrary/Publications/Offsite-Concrete-Construction.pdf?ext=.pdf#page=12
// https://www.google.com/maps/@?api=1&map_action=pano&pano=FaxNi8iRRWZlM_Fxx2q8_w&heading=13.55&pitch=16
// https://www.google.com/maps/@?api=1&map_action=pano&pano=RkRrkcF33lTAQkwl4W-9vQ&heading=282&pitch=11
// https://www.google.com/maps/@?api=1&map_action=pano&pano=AZ7gwGlUr-Q_Fs0-QJUBGg&heading=295&pitch=5
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia
const stone = 'portland:#e6d7c3',
  bronze = 'metal:#746558',
  frame = 'metal:#353534',
  glazing = 'glass:#7995ae'
const ledge = 18.9
const shops = [
  'CAFFÈ NERO',
  'CAFFÈ NERO',
  'GREGGS',
  'GREGGS',
  'wasabi',
  '★ PRET ★',
  '★ PRET ★',
  'Sainsbury’s Local',
]

// Acid-etched precast grid with aluminium blades matched to the concrete.
// Photographs show alternating dark strips and pale slab edges *behind*
// the brise-soleil. Each structural bay frames six lights on the square.
function office(k: Kit, x: number, w: number, louvres = false) {
  const base = 7.36,
    step = 3.57
  const count = louvres ? 2 * Math.max(1, Math.round(w / 2.88)) : 6
  const width = w / count
  face(k, x, 12.721, -0.53, w, 10.753, frame)
  for (let j = 0; j < count; j++) {
    const centre = x + width * (j + 0.5 - count / 2)
    for (let i = 0; i < 3; i++) {
      const y = base + i * step
      const shade = (j * 7 + i * 11 + Math.floor(Math.abs(centre))) % 13
      const tint = shade < 4 ? 'glass:#426479' : shade < 9 ? 'glass:#5b8096' : glazing
      face(k, centre, y + 1.388, -0.441, width - 0.032, 2.75, tint)
      face(k, centre, y + 2.976, -0.425, width - 0.032, 0.421, 'glass:#354e64')
      if (shade < 5)
        face(
          k,
          centre,
          y + 2.462 - shade * 0.131,
          -0.403,
          width - 0.053,
          0.557 + shade * 0.249,
          'metal:#b5b7ac'
        )
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = base + i * step
    face(k, x, y + 3.367, -0.382, w, 0.349, stone)
    face(k, x, y + 3.189, -0.362, w, 0.039, frame)
    face(k, x, y + 0.062, -0.37, w, 0.101, bronze)
  }
  for (let j = 1; j < count; j++) {
    const u = x + (j / count - 0.5) * w
    if (louvres && j % 2) {
      face(k, u, 12.722, -0.364, 0.057, 10.701, frame)
    } else {
      k.box(u, 12.72, -0.112, 0.155, 10.719, 0.684, stone)
      face(k, u - 0.064, 12.712, 0.236, 0.023, 10.683, 'portland:#a49686')
    }
  }
  if (louvres)
    for (let i = 0; i < 15; i++) {
      const y = 7.667 + i * 0.707
      // Light folded leading edge. The blade is supported by the verticals
      // above and below the dark shadow gap, including on the corner return.
      const l = x - w / 2,
        r = x + w / 2
      const tint = 'metal:#d2c2ab'
      k.tri([l, y + 0.064, -0.324], [r, y + 0.064, -0.324], [l, y, 0.33], tint)
      k.tri([r, y + 0.064, -0.324], [r, y, 0.33], [l, y, 0.33], tint)
      face(k, x, y - 0.044, 0.331, w, 0.091, 'metal:#e7d8bf')
      for (const s of [-1, 1]) jamb(k, x + (s * w) / 2, y - 0.013, 0.003, 0.655, 0.089, tint)
    }
}

function doors(k: Kit, x: number, z: number) {
  for (const s of [-1, 1]) {
    k.box(x + s * 0.946, 1.29, z, 0.082, 2.58, 0.134, frame)
    k.cyl(x + s * 0.143, 1.16, z + 0.111, 0.022, 0.022, 0.82, 'metal:#d0cabe', 8)
  }
  k.box(x, 2.58, z, 1.975, 0.127, 0.177, frame)
  k.box(x, 1.28, z, 0.047, 2.56, 0.1, frame)
  k.box(x, 0.132, z, 1.87, 0.19, 0.091, bronze)
  for (const s of [-1, 1]) {
    face(k, x + s * 0.923, 1.313, z + 0.076, 0.031, 2.507, 'metal:#a8acaa')
    for (const y of [0.814, 1.496]) jamb(k, x + s * 0.143, y, z + 0.075, 0.095, 0.047, 'metal:#c8b997')
    for (let i = 1; i < 5; i++) face(k, x + s * i * 0.184, 1.186, z + 0.086, 0.058, 0.066, 'metal:#e0e1d7')
  }
}

// Small round tables and bentwood chairs in the shelter of the first two
// bays. Keep the furniture behind the column line and away from the doors.
function cafeTable(k: Kit, x: number) {
  const cane = 'metal:#bb9964'
  k.cyl(x, 0.39, -1.25, 0.036, 0.056, 0.75, frame, 8)
  k.cyl(x, 0.048, -1.25, 0.23, 0.25, 0.068, frame, 12)
  k.cyl(x, 0.77, -1.25, 0.358, 0.358, 0.057, '#d9c9a7', 16)
  for (const s of [-1, 1]) {
    const seat = x + s * 0.64
    k.cyl(seat, 0.46, -1.25, 0.222, 0.213, 0.058, '#554238', 12)
    for (const j of [-1, 1]) {
      const z = -1.25 + j * 0.146
      k.rod(seat + s * 0.166, 0.02, z, seat + s * 0.2, 0.883, z, 0.019, cane)
      k.rod(seat - s * 0.166, 0.02, z, seat - s * 0.124, 0.465, z, 0.019, cane)
    }
    k.box(seat + s * 0.2, 0.789, -1.25, 0.052, 0.198, 0.329, '#715745')
  }
}

// Back bar, low display case and window counters are behind the glass,
// independent of the surveyed tables, seats and thresholds outside.
function counter(k: Kit, x: number, w: number, i: number) {
  const cafe = i < 2,
    greggs = i === 2 || i === 3,
    pret = i === 5 || i === 6
  const colour = cafe
    ? 'metal:#694738'
    : greggs
      ? 'metal:#315785'
      : pret
        ? 'metal:#8c3e46'
        : i === 4
          ? 'metal:#64a83a'
          : 'metal:#d56822'
  const oak = 'metal:#c79f71'
  const side = i % 2 ? 1 : -1
  const service = i === 2 || i === 4 || i === 7
  const centre = x + side * 2.018
  const width = 1.819
  if (service || cafe) {
    face(k, centre, 0.461, -2.732, width, 0.843, cafe ? bronze : colour)
    face(k, centre, 0.128, -2.692, width, 0.176, frame)
    const rows = i === 7 ? 5 : 3
    for (let j = 0; j < rows; j++) {
      const y = 0.849 + j * 0.233
      face(k, centre, y, -2.571, width, 0.051, oak)
      soffit(k, centre, y, -2.757, width, 0.369, oak)
      for (let n = 0; n < 8; n++) {
        const u = centre + width * ((n + 0.5) / 8 - 0.5)
        const seed = (i * 3 + j + Math.floor(n / 2)) % 5
        const pack = [oak, 'metal:#e8c276', 'metal:#d3d4ba', colour, 'metal:#c38851'][seed]
        const h = 0.116 + (seed % 4) * 0.018
        const z = -2.68 + 0.014 * (n % 3)
        face(k, u, y + h / 2 + 0.021, z, 0.189, h, pack)
        face(k, u, y + 0.087, z + 0.019, 0.134, 0.041, seed % 2 ? frame : stone)
      }
    }
    for (const s of [-1, 1]) {
      const h = 0.76 + 0.233 * rows
      jamb(k, centre + (s * width) / 2, h / 2, -2.728, 0.361, h, bronze)
      face(k, centre + (s * width) / 2, h / 2, -2.547, 0.035, h, frame)
    }
  }
  if (!service) {
    const span = pret ? 2.01 : 1.781,
      u = x - side * 2.119
    face(k, u, 0.982, -2.578, span, 0.078, pret ? colour : oak)
    soffit(k, u, 1.021, -2.721, span, 0.281, oak)
    for (const s of [-1, 1]) {
      const seat = u + s * span * 0.255
      face(k, u + s * span * 0.392, 0.499, -2.821, 0.072, 1, frame)
      face(k, seat, 0.681, -2.528, 0.408, 0.072, colour)
      soffit(k, seat, 0.719, -2.69, 0.411, 0.323, oak)
      for (const skew of [-1, 1]) {
        face(k, seat + skew * 0.157, 0.35, -2.549, 0.038, 0.697, bronze)
        jamb(k, seat + skew * 0.157, 0.643, -2.69, 0.296, 0.054, bronze)
      }
      face(k, seat, 0.249, -2.553, 0.337, 0.038, bronze)
    }
  }
  const bar = pret ? 0.997 : greggs ? 1.99 : 2.681
  if (!cafe)
    for (const s of [-1, 1]) face(k, x + s * (w / 4 + 0.516), bar, -2.481, w / 2 - 1.032, 0.053, colour)
  for (const s of [-1, 1]) {
    const u = x + s * 2.336
    if (greggs || i === 7 || i === 4) {
      const width = i === 7 ? 1.332 : 0.814
      face(k, u, 1.674, -2.52, width + 0.074, 1.249, stone)
      face(k, u, 1.674, -2.511, width, 1.172, colour)
      // Illustrative campaign graphics in hanging sleeves.
      const y = 1.802
      for (let n = 0; n < 10; n++) {
        const edge = (j: number): [number, number, number] => [
          u + width * 0.368 * Math.cos((j * Math.PI) / 5),
          y + 0.335 * Math.sin((j * Math.PI) / 5),
          -2.497,
        ]
        k.tri([u, y, -2.497], edge(n), edge(n + 1), greggs ? 'metal:#ffbb39' : 'metal:#e4dab2')
      }
      if (greggs) {
        face(k, u, y, -2.489, 0.332, 0.233, 'metal:#ac653a')
        for (const offset of [-1, 0, 1]) {
          const v = u + offset * 0.093
          k.tri(
            [v - 0.043, y - 0.086, -2.48],
            [v + 0.004, y + 0.082, -2.48],
            [v + 0.038, y + 0.051, -2.48],
            stone
          )
        }
      } else if (i === 4) {
        face(k, u, y, -2.488, 0.266, 0.291, frame)
        face(k, u, y, -2.479, 0.202, 0.236, 'metal:#fff4d9')
        face(k, u, y, -2.471, 0.126, 0.134, 'metal:#e68352')
      } else {
        face(k, u, y, -2.487, 0.489, 0.185, colour)
        face(k, u, y, -2.474, 0.373, 0.051, stone)
      }
      for (let j = 0; j < 2; j++)
        face(k, u, 1.243 + j * 0.095, -2.484, width * (j ? 0.62 : 0.433), 0.031, stone)
      for (const side of [-1, 1]) face(k, u + side * width * 0.351, 2.813, -2.536, 0.016, 1.064, bronze)
    } else {
      face(k, u, 2.836, -2.744, 0.024, 1.051, frame)
      k.tri([u - 0.188, 2.117, -2.713], [u + 0.188, 2.117, -2.713], [u, 2.402, -2.759], cafe ? bronze : colour)
      face(k, u, 2.098, -2.724, 0.338, 0.042, '!#ffe6bb')
    }
  }
}

function shop(k: Kit, x: number, w: number, i: number) {
  const name = shops[i]
  const display = i < 2 || i === 4 ? 'cafeWindow:#685647' : 'restaurantWindow:#524a43'
  const span = w - 1.381
  k.box(x, 2.48, -3.106, w, 5.06, 0.183, stone)
  face(k, x, 5.98, -3.086, w, 2.06, glazing)
  for (let j = -2; j <= 2; j++) face(k, x + (j * w) / 6, 5.98, -3.034, 0.063, 2.018, frame)
  face(k, x, 4.944, -3.007, w, 0.114, bronze)
  // Projecting glass vitrine on the recessed back wall. The opaque
  // signage rail is inside it, leaving a clear strip above the letters.
  if (i === 7) grocery(k, x, -2.993, span, 1, true, 'Sainsbury')
  else {
    const inset = [2.98, 2.98, 3.006, 2.976, 3.012, 2.935, 3.031][i]
    k.box(x, 1.612, -inset, span - 0.024, 3.259, 0.09, display)
  }
  k.box(x, 2.257, -2.448, span - 0.018, 4.474, 0.021, 'plateGlass:#9aafc0')
  face(k, x, 3.598, -2.766, span, 0.841, 'metal:#534f46')
  face(k, x, 4.23, -2.897, span, 0.526, 'glass:#627e88')
  for (const s of [-1, 1]) {
    const edge = x + (s * span) / 2
    jamb(k, edge, 2.275, -2.713, 0.581, 4.562, frame)
    face(k, edge, 2.264, -2.421, 0.074, 4.535, frame)
    face(k, x + (s * span) / 6, 2.242, -2.418, 0.039, 4.467, frame)
    face(k, x + (s * span) / 6, 3.465, -2.409, 0.017, 1.891, 'metal:#aaa597')
    for (let j = 1; j <= 5; j++)
      face(k, x + (s * (w + span)) / 4, j * 0.791, -3.006, (w - span) / 2, 0.018, bronze)
  }
  soffit(k, x, 4.513, -2.726, span, 0.613, frame)
  for (const y of [0.083, 4.499]) face(k, x, y, -2.422, span, 0.086, frame)
  counter(k, x, span, i)
  if (i !== 1 && i !== 3 && i !== 6) doors(k, x, -2.41)
  const colour = i === 4 ? '#a2dd45' : i === 7 ? '#ff9346' : '#fff8e6'
  const greggs = i === 2 || i === 3
  if (i === 6) {
    // The second Pret display carries only a star in the 2024 panorama.
    const point = (n: number): [number, number, number] => {
      const r = n % 2 ? 0.17 : 0.425,
        angle = (n * Math.PI) / 5
      return [x + r * Math.sin(angle), 3.536 + r * Math.cos(angle), -2.405]
    }
    for (let n = 0; n < 10; n++) k.tri([x, 3.536, -2.405], point(n), point(n + 1), 'portland:#ffebdd')
  } else
    k.sign(
      x,
      3.56,
      -2.403,
      i === 7 ? 5.617 : i === 4 ? 2.09 : 3.569,
      i === 7 ? 0.732 : 0.794,
      name,
      'transparent',
      colour,
      0,
      {
        font: i === 5 ? 'Georgia' : 'Arial',
        weight: i < 2 ? 800 : 700,
        tracking: 0.031,
        height: 0.857,
        raised: true,
      }
    )
  if (i < 2) for (const s of [-1, 1]) cafeTable(k, x + s * 2.32)
  if (greggs)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        face(k, x - 1.981 + a * 0.131, 3.56 + b * 0.131, -2.392, 0.217, 0.217, 'metal:#ffbe53')
  const blade = x - w / 2 + 0.43
  k.box(blade, 3.85, 0.234, 0.133, 0.61, 0.81, frame)
  for (const side of [-1, 1]) {
    const u = blade + side * 0.078
    if (greggs)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) jamb(k, u, 3.85 + 0.091 * a, 0.234 + 0.091 * b, 0.156, 0.156, 'metal:#f2ca7a')
    else if (i === 5 || i === 6) {
      const edge = (n: number): [number, number, number] => {
        const angle = (n * Math.PI) / 5,
          r = n % 2 ? 0.086 : 0.219
        return [u, 3.86 + r * Math.cos(angle), 0.234 + r * Math.sin(angle)]
      }
      for (let n = 0; n < 10; n++) k.tri([u, 3.86, 0.234], edge(n), edge(n + 1), 'metal:#fff1ce')
    } else {
      const tint = i === 7 ? 'metal:#ff9541' : i === 4 ? 'metal:#acae53' : limestone
      for (let j = 0; j < 2; j++) jamb(k, u, 3.89 - j * 0.126, 0.239, j ? 0.321 : 0.445, 0.059, tint)
    }
  }
}

function square(k: Kit, w: number) {
  const step = (w - 5.8) / 8
  stationArcade(k, step)
  // Short return between the recessed corner of the lobby and the café.
  face(k, 2.43, 3.45, -3.074, 2.81, 7.09, glazing)
  k.box(2.43, 2.173, -3.004, 2.733, 4.296, 0.097, 'cafeWindow:#665948')
  k.box(2.43, 2.174, -2.923, 2.733, 4.293, 0.013, 'plateGlass:#768e99')
  for (const u of [1.128, 2.413, 3.7]) face(k, u, 2.173, -2.9, 0.059, 4.335, frame)
  k.box(2.43, 4.29, -2.938, 2.81, 0.169, 0.12, frame)
  k.box(1.271, 3.45, -2.95, 0.108, 7.09, 0.124, bronze)
  office(k, 1.9, 3.8, true)
  office(k, w - 1, 2, true)
  for (let i = 0; i <= 8; i++) {
    const x = 3.8 + i * step
    k.box(x, 9, -0.276, 0.78, 18.18, 0.697, stone)
    k.box(x, 9, 0.078, 0.055, 18.18, 0.025, frame)
    if (i === 8) break
    office(k, x + step / 2, step - 0.76)
    shop(k, x + step / 2, step, i)
    for (let j = 0; j < 6; j++) soffit(k, x + (step * j) / 6, 6.972, -1.543, 0.016, 3.047, bronze)
    soffit(k, x + step / 2, 6.957, -1.386, 0.23, 0.23, bronze)
    soffit(k, x + step / 2, 6.939, -1.386, 0.148, 0.148, '!#ffedca')
  }
}

// Twin curved glass drums and stainless trim within the fixed entrance
// opening. They sit behind the existing threshold line, never astride it.
function lobby(k: Kit, x: number, w: number) {
  const satin = 'metal:#b4b8b5'
  const span = w - 2.326
  k.box(x, 2.357, -3.098, span, 4.698, 0.146, 'cafeWindow:#514b43')
  k.box(x, 2.347, -1.793, span - 0.018, 4.668, 0.023, 'plateGlass:#879ca2')
  // Timber screens and a small reception counter beyond the glazed returns.
  for (const side of [-1, 1]) {
    const end = x + (side * span) / 2
    const partition = x + side * 3.243
    face(k, partition, 2.014, -2.823, 1.824, 4.027, frame)
    for (let j = 0; j < 13; j++)
      face(k, partition + (j - 6) * 0.128, 2.026, -2.79, 0.077, 4.068, 'metal:#b38b62')
    face(k, partition, 1.074, -2.196, 2.029, 0.141, 'portland:#ffedc1')
    face(k, partition, 0.564, -2.209, 1.973, 0.936, bronze)
    soffit(k, partition, 1.137, -2.509, 2.049, 0.655, stone)
    jamb(k, end, 2.349, -2.361, 1.257, 4.69, stone)
    const u = end + side * 0.577
    face(k, u, 2.347, -1.814, 1.167, 4.7, stone)
    for (let i = 1; i < 6; i++) face(k, u, 0.787 * i, -1.8, 1.144, 0.016, bronze)
    face(k, u, 1.434, -1.788, 0.287, 0.461, satin)
    face(k, u, 1.462, -1.777, 0.219, 0.362, frame)
    for (let j = 0; j < 3; j++) face(k, u, 1.351 + 0.082 * j, -1.761, 0.137, 0.027, satin)
    const drum = x + side * 1.077
    for (let j = 0; j <= 8; j++) {
      const angle = (j / 8 - 0.5) * Math.PI
      const u = drum + Math.sin(angle),
        z = -2.816 + Math.cos(angle)
      if (j % 2 === 0) k.box(u, 1.361, z, 0.056, 2.664, 0.063, satin)
      if (j === 8) continue
      const a = angle + Math.PI / 16
      const cx = drum + 0.981 * Math.sin(a),
        cz = -2.816 + 0.981 * Math.cos(a)
      k.box(cx, 1.357, cz, 0.396, 2.572, 0.016, 'plateGlass:#93aaaf', 0, a)
      for (const y of [0.151, 2.701]) k.box(cx, y, cz, 0.402, 0.131, 0.062, satin, 0, a)
    }
    jamb(k, drum, 1.339, -2.404, 0.928, 2.628, satin)
    face(k, drum, 1.063, -2.163, 1.921, 0.041, satin)
    for (const dir of [-1, 1])
      k.box(drum + dir * 0.347, 1.33, -2.602, 0.91, 2.588, 0.022, 'plateGlass:#7f9b9c', 0, dir * 0.939)
    for (const u of [0.054, 2.059, 3.773, span / 2]) face(k, x + side * u, 2.354, -1.774, 0.054, 4.665, frame)
  }
  for (let n = -18; n <= 18; n++) face(k, x + n * 0.231, 1.021, -1.722, 0.069, 0.058, satin)
  doors(k, x, -1.668)
  face(k, x, 3.713, -2.926, span, 1.857, 'glass:#314d54')
  face(k, x, 2.884, -1.739, 4.214, 0.117, frame)
  k.sign(x, 3.967, -1.705, 3.469, 1.242, 'ONE', 'transparent', '#eee8da', 0, {
    font: 'Arial',
    weight: 550,
    height: 0.931,
    tracking: 0.091,
    raised: true,
  })
  k.sign(x, 3.239, -1.691, 3.693, 0.45, 'STATION SQUARE', 'transparent', '#eee9d8', 0, {
    font: 'Arial',
    weight: 600,
    tracking: 0.152,
    height: 0.768,
  })
}

// Three wide bays along Station Road. The glass wraps the short return
// beneath a panelled soffit, interrupted at the two stone columns.
function road(k: Kit, w: number) {
  const step = w / 3
  for (let i = 0; i < 3; i++) {
    const x = step * (i + 0.5)
    office(k, x, step - 0.13, true)
    const left = i === 0 ? 0.85 : 0,
      right = i === 2 ? 2.6 : 0
    const width = step - left - right,
      centre = x + (left - right) / 2
    face(k, centre, 5.821, -1.894, width, 2.361, 'glass:#557382')
    if (i === 1) lobby(k, x, width)
    else {
      k.box(
        centre,
        1.631,
        -2.536,
        width - 0.11,
        3.283,
        0.135,
        i === 2 ? 'cafeWindow:#65523f' : 'restaurantWindow:#494745'
      )
      face(k, centre, 3.967, -2.513, width - 0.092, 1.439, 'glass:#3e5966')
      k.box(centre, 2.334, -1.786, width - 0.092, 4.621, 0.016, 'plateGlass:#829fa9')
      for (const s of [-1, 1]) jamb(k, centre + s * (width / 2 - 0.037), 2.329, -2.123, 0.769, 4.664, bronze)
      for (let n = -3; n <= 3; n++) {
        const u = centre + (n * width) / 8
        face(k, u, 2.347, -1.744, 0.057, 4.697, frame)
        face(k, u, 1.976, -2.422, 0.027, 3.95, bronze)
        if (i === 2) face(k, u, 0.484, -2.389, 0.066, 0.946, bronze)
      }
      if (i === 2) {
        face(k, centre, 0.925, -2.047, width - 0.942, 0.083, bronze)
        soffit(k, centre, 0.968, -2.236, width - 0.938, 0.405, 'portland:#c99868')
      }
      for (const y of [0.093, 4.649]) face(k, centre, y, -1.731, width, 0.109, frame)
    }
    for (let n = -3; n <= 3; n++) face(k, centre + (n * width) / 8, 5.822, -1.746, 0.061, 2.343, frame)
    face(k, centre, 4.696, -1.728, width, 0.116, frame)
    for (let j = 0; j < 10; j++) soffit(k, x + (j / 10 - 0.5) * step, 6.971, -0.852, 0.014, 1.708, bronze)
    for (const s of [-1, 1]) {
      soffit(k, x + s * step * 0.219, 6.957, -0.84, 0.293, 0.223, frame)
      soffit(k, x + s * step * 0.219, 6.949, -0.84, 0.217, 0.156, '!#ffedca')
    }
    if (i) {
      k.box(x - step / 2, 9, -0.371, 0.69, 18.18, 0.89, stone)
      k.box(x - step / 2, 9, 0.085, 0.057, 18.18, 0.03, bronze)
    }
  }
}

function side(k: Kit, w: number, north: boolean) {
  const n = Math.round(w / 8.36),
    step = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * step
    office(k, x, step - 0.56, north || i === n - 1)
    // Shorten the overhanging side of the first west pier. A full half
    // width projects past the skewed north wall into the walking line.
    const trim = i === 0 && !north ? 0.078 : 0
    k.box(x - step / 2 + trim / 2, 9, -0.31, 0.58 - trim, 18.18, 0.72, stone)
    face(k, x, 3.47, -0.678, step, 7.064, stone)
    const service = !north && i === 1,
      span = step - 1.011
    if (service) {
      face(k, x, 2.184, -0.412, span, 4.399, frame)
      for (let j = 0; j < 19; j++) {
        const y = 0.191 + 0.219 * j
        face(k, x, y, -0.313, span, 0.064, bronze)
        soffit(k, x, y - 0.031, -0.359, span, 0.11, bronze)
      }
      for (const s of [-1, 1]) face(k, x + (s * span) / 3, 2.184, -0.282, 0.066, 4.317, frame)
    } else {
      if (north) {
        if (i === 0) grocery(k, x, -0.637, span, 2, false, 'Sainsbury')
        else {
          face(k, x, 1.597, -0.637, span, 3.212, 'glass:#495967')
          for (let j = 1; j < 9; j++) face(k, x, 0.258 + j * 0.303, -0.589, span, 0.107, 'metal:#737772')
        }
        face(k, x, 3.741, -0.621, span, 1.254, 'glass:#486373')
        k.box(x, 2.177, -0.343, span - 0.018, 4.372, 0.027, 'plateGlass:#92a7b3')
      } else face(k, x, 2.177, -0.409, span, 4.376, 'glass:#52667a')
      for (let j = -2; j <= 2; j++) face(k, x + (j * span) / 6, 2.18, -0.303, 0.058, 4.359, frame)
      for (const y of [0.157, 3.138, 4.276]) face(k, x, y, -0.29, span, 0.103, frame)
    }
    for (const s of [-1, 1]) jamb(k, x + s * (span / 2), 2.197, -0.486, 0.436, 4.419, stone)
    face(k, x, 5.955, -0.398, step - 0.631, 1.926, glazing)
    for (let j = -2; j <= 2; j++) face(k, x + (j * step) / 6, 5.937, -0.299, 0.063, 1.956, frame)
    face(k, x, 4.973, -0.284, step - 0.554, 0.085, bronze)
  }
}

const model: BuildingDetail = {
  id: 'w455715705',
  name: 'One Station Square',
  aliases: ['1 Station Square', '1 The Square'],
  view: [1285.2, 1077.6, 1290.2, 1056.85, 6.8],
  eaves: 22.5,
  roofRise: 0,
  roof: 'metal:#797e7f',
  wall: stone,
  shell(f) {
    return { ...f, points: recessed(f, 3.2) }
  },
  // The fifth floor and louvred roof enclosure follow the inset shell.
  facade(k, { w }) {
    face(k, 0, 20.52, 0.071, w, 3.365, glazing)
    face(k, 0, 19.09, 0.092, w, 0.412, 'glass:#577186')
    const panels = Math.round(w / 1.42)
    for (let j = 0; j < panels; j++) face(k, w * (j / panels - 0.5), 20.53, 0.145, 0.083, 3.437, frame)
    k.box(0, 22.2, 0.191, w + 0.274, 0.176, 0.539, frame)
    // The light mask over the fifth-floor terrace is open between its ribs.
    for (let i = 0; i < 6; i++) soffit(k, 0, 22.301, 0.59 + i * 0.212, w + 0.078, 0.139, bronze)
    for (let i = 1; i < panels; i += 2) jamb(k, w * (i / panels - 0.5), 22.24, 0.919, 1.705, 0.181, frame)
    face(k, 0, 22.279, 1.749, w + 0.139, 0.129, bronze)
    k.box(0, 23.505, -2.98, w - 4.73, 2.08, 0.18, frame)
    for (let j = 0; j < 9; j++) face(k, 0, 22.61 + 0.226 * j, -2.788, w - 4.72, 0.073, 'metal:#989c9c')
    return true
  },
  extra(k, f) {
    const inner = recessed(f, 3.2)
    f.points.forEach((a, i) => {
      const j = (i + 1) % f.points.length,
        b = f.points[j],
        w = length(a, b)
      // The sill, soffit and terrace bridge the two skewed rings without
      // overlapping the paving at the street corner.
      for (const y of [0.009, 6.984, ledge]) {
        const point = ([x, z]: Vec2): [number, number, number] => [x, y, z]
        k.tri(point(a), point(b), point(inner[i]), stone)
        k.tri(point(b), point(inner[j]), point(inner[i]), stone)
      }
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        k.box(w / 2, 7.174, -0.18, w + 0.03, 0.398, 0.51, stone)
        k.box(w / 2, 18.486, -0.16, w + 0.13, 0.828, 0.64, stone)
        if (near(a, 1307.3, 1060.5)) square(k, w)
        else if (near(a, 1273.1, 1053.2)) road(k, w)
        else side(k, w, near(a, 1336.7, 996.6))
      })
    })
  },
}
export default model
