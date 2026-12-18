import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { arcadeEnd, archProfile, archSegments, bracket, oldTicketOffice } from '../regional/stationArcade'
import { roundel, westArms } from '../regional/stationArms'
import { gault, hip, horizontal, panel, stroke } from '../regional/stationJoinery'
import { stationPlatforms } from '../regional/stationPlatforms'
import { deck, stationWings } from '../regional/stationWings'
import { stationThreshold } from '../regional/stationSquare'
import { ivory, pale, recess, iron, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// https://www.oldticketoffice.com/
// https://historicengland.org.uk/listing/the-list/list-entry/1343683
// https://docs.planning.org.uk/20260427/179/TDSF9IDXG8F00/lumdt9f9hkoo9917.pdf#page=8
// https://www.greateranglia.co.uk/about-us/news-desk/news-articles/greater-anglia-refurbish-college-roundels-cambridge-railway
// Station Square, facing east. Count the bays from the taxi rank (north).
// The brochure, pp. 3–4, shows the four open portals and the stepped apron.
// https://s3-eu-west-1.amazonaws.com/agents-society-assets-files/7d369586fa13e4362fd1ad981868b833-1016138-one-station-square-brochure-v15.pdf#page=3
// https://www.geograph.org.uk/photo/7651182
// https://www.geograph.org.uk/photo/7915163
// https://www.greateranglia.co.uk/about-us/news-desk/news-articles/cambridge-station-175-years-old
// https://www.cambridge.gov.uk/media/2781/station-area-development-framework.pdf#page=45
// https://www.29architecture.co.uk/projects/72-cambridge-station-cambridge
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia
const north: Vec2 = [1366.1, 1060],
  south: Vec2 = [1342.3, 1113.4]
const depth = 3.6
const yaw = Math.atan2(north[1] - south[1], south[0] - north[0])
const behind = ([x, z]: Vec2): Vec2 => [x - Math.sin(yaw) * depth, z - Math.cos(yaw) * depth]
const brick = gault,
  wood = '#764447',
  trim = '#412d2c'
const spring = 4.68

// Continuous spandrels between the arches. The upper wall is backed off
// the reveal, so the fanlight and rectangular panes share one glass line.
function arch(k: Kit, x: number, r: number, step: number, open: boolean) {
  type Point = [number, number, number]
  const point = archProfile(x, spring)
  const corner = (s: number): Point => [x + (s * step) / 2, 8.242, 0.164]
  const finish = r + 0.179
  const back = open ? -1.632 : -0.225
  const profile = [
    [r - 0.047, -0.199, r + 0.019, -0.199, trim],
    [r, back - 0.009, r, 0.213, 'stock:#eed5a9'],
    [r, 0.213, r + 0.076, 0.213, ivory],
    [r + 0.076, 0.213, finish, 0.164, pale],
  ] as const
  for (let i = 0; i < archSegments; i++) {
    const s = i < archSegments / 2 ? 1 : -1
    k.tri([x, spring, back], point(i, r, back), point(i + 1, r, back), open ? '#303237' : 'glass:#86949f')
    // Timber glazing bead, brick soffit, moulded arch and outer bevel.
    // Flat annuli replace the former string of short cylindrical rods.
    for (const [a, z, b, d, tint] of profile) {
      if (open && tint === trim) continue
      const p = point(i, a, z),
        q = point(i + 1, a, z),
        u = point(i, b, d),
        v = point(i + 1, b, d)
      if (a === b) {
        // Unroll the vault so brick courses turn around the opening
        // without shearing or collapsing at either springing.
        const t = (i * r * Math.PI) / archSegments,
          next = ((i + 1) * r * Math.PI) / archSegments
        k.tri(p, u, q, tint, [
          [t, z],
          [t, d],
          [next, z],
        ])
        k.tri(q, u, v, tint, [
          [next, z],
          [t, d],
          [next, d],
        ])
      } else {
        k.tri(p, u, q, tint)
        k.tri(q, u, v, tint)
      }
    }
    k.tri(point(i, finish, 0.164), corner(s), point(i + 1, finish, 0.164), brick)
  }
  k.tri(corner(-1), point(archSegments / 2, finish, 0.164), corner(1), brick)
  for (const s of [-1, 1])
    k.tri(corner(s), [x + s * finish, spring, 0.164], [x + (s * step) / 2, spring, 0.164], brick)
  if (open) {
    k.box(x, 4.698, -0.919, 2 * r + 0.024, 0.134, 1.538, '#514e46')
    // The air plant is set well back, in shadow behind the open head.
    k.box(x + 0.407, 5.128, -1.393, 0.764, 0.746, 0.502, 'metal:#434643')
    for (let n = -2; n <= 2; n++) panel(k, x + 0.407, 5.108 + n * 0.094, -1.132, 0.61, 0.049, '#303235')
  } else k.box(x, spring + r / 2, -0.184, 0.084, r, 0.085, wood)
}

// The tour shows a tall, coffered booking hall with tiled skirting and
// a bank of blue screens above the gates. Compress this behind the same
// four open portals. The mapped wall is still the limit of travel.
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia#scene_pano_cms_786wg2xrwhan
function bookingHall(k: Kit, step: number) {
  const x = step / 2
  panel(k, x, 2.221, -depth + 0.122, step * 4, 4.526, '#aea895')
  // The stone hall floor and thresholds stop inside the public wall.
  horizontal(k, x, 0.01, -depth / 2 - 0.002, step * 4, depth - 0.004, 'portland:#4e4946')
  const pitch = step * 1.28
  for (const i of [-1, 0, 1]) platformView(k, x + i * pitch, i)
  for (const [y, h, tint] of [
    [0.174, 0.145, '#7d4a41'],
    [1.132, 0.158, '#894f45'],
    [2.774, 0.081, '#cdc6b4'],
  ] as const)
    panel(k, x, y, -3.46, step * 4, h, tint)
  horizontal(k, x, 4.42, -(depth + 0.275) / 2, step * 4 + 0.048, depth - 0.275, '#dfd6c7')
  for (let j = -2; j <= 2; j++) {
    k.box(x + j * step, 4.371, -depth / 2, 0.174, 0.158, depth - 0.078, '#9e7661')
    if (j < 2) {
      const u = x + (j + 0.5) * step
      horizontal(k, u, 4.412, -2.551, 2.391, 1.437, '!#ccd5dc')
      for (const s of [-1, 1]) horizontal(k, u + s * 0.396, 4.403, -2.551, 0.045, 1.454, '#887767')
      horizontal(k, u, 4.401, -2.551, 2.416, 0.046, '#887767')
      k.box(u, 4.354, -1.362, step + 0.021, 0.155, 0.142, '#946751')
    }
  }
  k.box(x, 3.497, -3.247, 9.254, 1.304, 0.531, iron)
  for (let j = -4; j <= 4; j++) {
    const u = x + j * 1.012
    panel(k, u, 3.505, -2.966, 0.964, 1.196, j === -4 ? '!#183679' : '!#121e4a')
    for (let n = 0; n < 7; n++) {
      const len = 0.311 + ((j * j + 3 * n) % 5) * 0.08
      panel(
        k,
        u - 0.401 + len / 2,
        3.916 - n * 0.151,
        -2.956,
        len,
        0.042,
        n === 0 || n === 5 ? '!#d9c561' : '!#879ace'
      )
    }
    for (const n of [1, 2, 3, 4]) panel(k, u + 0.342, 3.916 - n * 0.151, -2.949, 0.128, 0.044, '!#ecddc3')
    panel(k, u, 3.021, -2.952, 0.943, 0.072, '!#e2c258')
  }
  for (const side of [-1, 1]) {
    // Framed travel posters fill the piers between the three openings.
    const pier = x + (side * pitch) / 2
    panel(k, pier, 1.629, -3.421, 0.779, 1.315, '#353530')
    panel(k, pier, 1.629, -3.41, 0.708, 1.241, '#e9debe')
    panel(k, pier, 1.737, -3.397, 0.647, 0.958, side < 0 ? '#754748' : '#384d60')
    panel(k, pier, 2.132, -3.381, 0.463, 0.079, '#e3d3ae')
    k.tri(
      [pier - 0.323, 1.26, -3.375],
      [pier + 0.323, 1.26, -3.375],
      [pier + side * 0.25, 1.871, -3.375],
      '#a98051'
    )
    disc(k, pier - side * 0.118, 1.836, -3.369, 0.115, '#e2b774', 8)
    panel(k, pier, 1.139, -3.379, 0.499, 0.04, '#594c38')
    const u = x + side * (step * 2 - 0.432)
    k.box(u, 2.215, -2.034, 0.141, 4.47, 3.054, '#b6b09e')
    k.at(u - side * 0.071, 0, -2.034, (-side * Math.PI) / 2, () => {
      for (const y of [0.163, 1.122]) panel(k, 0, y, 0.016, 3.053, 0.156, '#712f31')
      panel(k, 0, 1.814, 0.022, 1.265, 0.937, '#494443')
      panel(k, 0, 1.814, 0.031, 1.202, 0.869, '#eae5d8')
      panel(k, 0, 2.176, 0.042, 1.16, 0.106, '#2f455b')
      for (const i of [-1, 0, 1]) {
        panel(k, i * 0.378, 1.764, 0.044, 0.327, 0.598, i ? '#c2c5bf' : '#ccbe92')
        panel(k, i * 0.378, 1.994, 0.053, 0.264, 0.035, '#67665f')
      }
    })
  }
}

function disc(k: Kit, x: number, y: number, z: number, r: number, tint: string, n: number) {
  const edge = (i: number): [number, number, number] => [
    x + r * Math.cos((i * Math.PI * 2) / n),
    y + r * Math.sin((i * Math.PI * 2) / n),
    z,
  ]
  for (let i = 0; i < n; i++) k.tri([x, y, z], edge(i), edge(i + 1), tint)
}

// The three openings opposite the hall pick up daylight all the way to
// the floor. Stand the lintels and jambs clear of the distant platform
// so its canopy uprights move behind the gates as the player walks past.
function platformView(k: Kit, x: number, bay: number) {
  panel(k, x, 1.317, -3.442, 3.984, 2.642, '#343434')
  panel(k, x, 1.21, -3.431, 3.851, 2.422, '!#dedbd1')
  // Compress the tiled platform into the lower part of the opening,
  // narrowing the paving joints towards the sunlit edge.
  const left = x - 1.924,
    right = x + 1.924
  const z = -3.422
  k.tri([left, 0, z], [right, 0, z], [right, 1.156, z], 'portland:#8f8879', [
    [0, 0],
    [3.848, 0],
    [3.848, 3.641],
  ])
  k.tri([left, 0, z], [right, 1.156, z], [left, 1.156, z], 'portland:#8f8879', [
    [0, 0],
    [3.848, 3.641],
    [0, 3.641],
  ])
  panel(k, x, 1.041, -3.412, 3.849, 0.219, '!#c2c0b4')
  panel(k, x, 0.85, -3.404, 3.847, 0.171, 'portland:#c2b8a5')
  for (const s of [-1, 1]) stroke(k, x + s * 1.529, 0.01, x + s * 0.492, 0.976, -3.396, 0.013, '#807973')
  panel(k, x, 1.618, -3.416, 3.844, 0.584, '!#bbcfd3')
  panel(k, x, 1.963, -3.403, 3.851, 0.098, '#817e73')
  for (const i of [-1, 0, 1]) {
    const u = x + i * 1.097 + 0.179 * bay
    panel(k, u, 1.676, -3.384, 0.843, 0.434, '#65717a')
    panel(k, u + 0.037, 1.697, -3.372, 0.657, 0.375, '!#c3cbd0')
    panel(k, u + 0.04, 1.689, -3.361, 0.05, 0.401, '#56616a')
  }
  panel(k, x, 1.213, -3.352, 3.838, 0.148, '!#da994b')
  panel(k, x, 1.322, -3.343, 3.836, 0.037, '!#ffda8b')
  panel(k, x + bay * 0.371, 1.68, -3.293, 0.135, 1.264, '#997c60')
  panel(k, x, 2.213, -3.239, 3.868, 0.105, '#36383a')
  for (const s of [-1, 1]) {
    k.box(x + s * 1.963, 1.307, -3.247, 0.124, 2.645, 0.417, '#433e35')
    panel(k, x + s * 1.039, 1.074, -3.183, 0.054, 2.15, '#494745')
  }
  k.box(x, 2.519, -3.278, 3.879, 0.197, 0.36, '#403f39')
  panel(k, x, 2.532, -3.087, 0.561, 0.148, '#3c695a')
  panel(k, x, 2.534, -3.078, 0.282, 0.043, '!#e6f2d9')
}

function portal(k: Kit, x: number, step: number, r: number, bay: number) {
  const entrance = bay > 0
  horizontal(k, x, 0.019, -0.692, 2 * r - 0.864, 1.367, 'portland:#969699')
  if (bay === 0) {
    const u = x + step / 2
    k.box(u, 2.179, -2.518, 0.263, 4.374, 0.263, '#eae4d8')
    k.box(u, 0.422, -2.518, 0.375, 0.862, 0.375, '#9d8074')
    k.box(u, 0.874, -2.518, 0.402, 0.089, 0.402, '#724946')
  }
  for (const s of [-1, 1]) {
    k.box(x + s * (r - 0.06), 1.295, -0.278, 0.12, 2.671, 0.586, '#efe4cd')
    k.box(x + s * (r - 0.2), 1.29, 0.051, 0.39, 2.664, 0.131, wood)
    panel(k, x + s * (r - 0.2), 1.642, 0.128, 0.249, 1.689, 'glass:#444747')
    k.box(x + s * (r - 0.43), 1.29, 0.017, 0.096, 2.681, 0.224, trim)
    panel(k, x + s * (r - 0.191), 0.421, 0.137, 0.237, 0.508, '#492735')
    k.box(x + s * (r - 0.399), 1.033, 0.142, 0.027, 0.416, 0.047, 'metal:#ceb58d')
  }
  for (const i of [-1, 0, 1]) {
    const u = x + i * 0.94
    k.box(u, 0.405, -2.51, 0.206, 0.819, 0.898, 'metal:#b0b0a9')
    k.box(u, 0.931, -2.51, 0.238, 0.278, 0.928, iron)
    horizontal(k, u, 1.077, -2.24, 0.158, 0.195, '#e2b44b')
    horizontal(k, u, 1.082, -2.24, 0.082, 0.103, '#373437')
    panel(k, u, 0.628, -2.046, 0.158, 0.047, '#74777a')
    panel(k, u, 1.009, -2.036, 0.183, 0.029, '#bec0b7')
    if (entrance) k.tri([u - 0.048, 0.876, -2.027], [u + 0.048, 0.876, -2.027], [u, 0.956, -2.027], '!#53cf8e')
    else panel(k, u, 0.917, -2.027, 0.074, 0.047, '!#ec6844')
    if (i < 1) {
      panel(k, u + 0.47, 0.534, -2.502, 0.745, 0.512, 'glass:#667c82')
      panel(k, u + 0.47, 0.711, -2.481, 0.743, 0.045, '#b9b5a5')
    }
  }
  k.box(x, 2.88, 0.088, 2 * r + 0.024, 0.55, 0.17, wood)
  k.box(x, 3.121, -0.112, 2 * r + 0.048, 0.078, 0.462, trim)
  if (entrance) {
    k.box(x, 2.88, 0.19, 2.12, 0.323, 0.04, '#ebe9e2')
    k.box(x - 0.894, 2.88, 0.218, 0.346, 0.326, 0.023, '#d93643')
    const u = x - 0.894
    for (const s of [-1, 1]) {
      panel(k, u, 2.88 + s * 0.044, 0.234, 0.284, 0.023, '#fffafa')
      stroke(k, u - s * 0.067, 2.88 + s * 0.106, u + s * 0.064, 2.88 + s * 0.044, 0.237, 0.024, '#fffafa')
    }
    stroke(k, u - 0.064, 2.836, u + 0.064, 2.924, 0.239, 0.024, '#fffafa')
    k.sign(x - 0.08, 2.88, 0.216, 1.24, 0.312, 'Cambridge', '#e4e0da', '#202a33', 0, {
      font: 'Arial',
      weight: 600,
      height: 0.8,
    })
  } else {
    disc(k, x, 2.88, 0.186, 0.268, '#e6323a', 24)
    panel(k, x, 2.88, 0.204, 0.427, 0.093, '#faf7f0')
  }
}

// Oversized cut fruit on the grocery window vinyl. The artwork is
// illustrative. Keep it in the same colour batch as the shelf fittings.
function citrus(k: Kit, x: number, y: number, r: number, pink: boolean) {
  disc(k, x, y, -0.341, r, pink ? '#b94834' : '#ed9135', 16)
  disc(k, x, y, -0.327, r * 0.917, '#f3e0ae', 16)
  for (let i = 0; i < 8; i++) {
    const angle = (i + 0.28) * (Math.PI / 4)
    const p = (a: number, radius: number): [number, number, number] => [
      x + radius * r * Math.cos(a),
      y + radius * r * Math.sin(a),
      -0.318,
    ]
    const tint = pink ? (i % 2 ? '#df5848' : '#c93144') : i % 2 ? '#f6b346' : '#e3851a'
    const tip = p(angle, 0.081)
    const middle = p(angle, 0.844)
    for (const s of [-1, 1]) k.tri(tip, middle, p(angle + s * 0.359, 0.825), tint)
  }
}

// Recess the stock behind the glass and step the upper shelves back.
// Neighbouring packs share a facing, with small tickets on the shelf edge.
function groceries(k: Kit, x: number, j: number, r: number) {
  const w = 2 * r - 0.111
  panel(k, x, 3.719, -1.428, w, 0.055, '!#e7d8af')
  panel(k, x, 3.267, -1.411, w, 0.428, '#315346')
  if (j === -5) {
    panel(k, x, 2.212, -0.35, w, 2.726, '#294834')
    citrus(k, x - 0.732, 2.692, 0.754, false)
    citrus(k, x + 0.713, 1.812, 0.793, true)
    for (const side of [-1, 1]) {
      const u = x + side * 0.436
      const y = 2.251 + side * 0.601
      k.tri(
        [u, y, -0.312],
        [u + side * 0.97, y + side * 0.554, -0.312],
        [u + side * 0.321, y + side * 0.545, -0.312],
        '#a8b04b'
      )
      k.tri(
        [u, y, -0.312],
        [u + side * 0.97, y + side * 0.554, -0.312],
        [u + side * 0.648, y, -0.312],
        '#53814b'
      )
    }
    return
  }
  const colours = ['#cb9c6a', '#edba48', '#6b994b', '#ab5144', '#e6d199', '#743c48', '#a2bc78']
  const pitch = w / 12
  panel(k, x, 1.619, -1.293, w, 1.531, '#1d2e28')
  panel(k, x, 1.015, -0.659, w, 0.288, '#385747')
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 1.149 + shelf * 0.41 + (j === -6 ? 0.094 : 0)
    const z = -0.646 - shelf * 0.112
    horizontal(k, x, y, (z - 1.325) / 2, w, z + 1.325, '#726a52')
    panel(k, x, y, z, w, 0.076, '#b1a780')
    for (let group = 0; group < 4; group++) {
      const u = x + (group - 1.5) * 3 * pitch
      const index = (group * 2 + shelf * 3 - j) % colours.length
      const h = 0.203 + (index % 3) * 0.047
      for (const n of [-1, 0, 1])
        panel(k, u + n * pitch, y + h / 2, z - 0.096, pitch - 0.025, h, colours[index])
      panel(k, u, y, z + 0.009, 0.143, 0.069, '#efe3ba')
    }
  }
  // The logo and food posters sit on the glazing, in front of the stock.
  if (j === -3) {
    panel(k, x + 0.774, 2.694, -0.257, 1.381, 1.356, '#28403a')
    k.sign(x + 0.774, 2.781, -0.249, 1.142, 0.411, 'M&S', '#253b35', '#f4f1df', 0, {
      font: 'Arial',
      weight: 600,
      height: 0.861,
    })
  } else if (j === -6) {
    panel(k, x - 0.761, 2.661, -0.361, 1.259, 1.538, '#783932')
    citrus(k, x - 0.765, 2.697, 0.537, true)
  }
}

// The northern bays have dark, open heads above the shop soffit. The
// opposite end has part-drawn roller blinds in front of the ticket machines.
// https://www.marksandspencer.com/stores/cambridge-rail-sf-7605
// https://www.accessable.co.uk/marks-and-spencer/marks-and-spencer/access-guides/marks-and-spencer-cambridge-rail-simply-food
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia#scene_pano_cms_786ecogchfgn
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia#scene_pano_cms_786867swk8dj
function display(k: Kit, x: number, j: number, r: number) {
  const north = j < -2
  panel(k, x, 2.748, -1.457, 2 * r + 0.05, 3.962, north ? '#1e2924' : '#a09d92')
  horizontal(k, x, 0.895, -0.816, 2 * r + 0.021, 1.378, '#65574d')
  if (north) groceries(k, x, j, r)
  for (const s of [-1, 1]) {
    const edge = x + s * (r - 0.005)
    const side = north ? '#3d493e' : '#78746c'
    k.tri([edge, 0.849, -0.121], [edge, 4.658, -0.121], [edge, 4.658, -1.498], side)
    k.tri([edge, 0.849, -0.121], [edge, 4.658, -1.498], [edge, 0.849, -1.498], side)
    if (north) continue
    const u = x + (s * r) / 2
    if (j > 2) {
      const low = 1.52 + 0.153 * ((j + (s > 0 ? 1 : 0)) % 3)
      panel(k, u, (low + 4.124) / 2, -0.33, r - 0.036, 4.124 - low, j % 2 ? '#aca794' : '#989788')
      panel(k, u, low, -0.306, r - 0.047, 0.047, '#a9a59e')
      // Controls face the hall. Only the rear service covers and vents
      // are visible below the blinds from Station Square.
      k.box(u, 1.377, -0.957, 0.786, 1.186, 0.408, '#47484a')
      panel(k, u, 1.297, -0.741, 0.713, 0.738, '#535557')
      for (const y of [1.36, 1.396, 1.432]) panel(k, u, y, -0.732, 0.482, 0.017, '#292c2c')
    } else {
      panel(k, u, 2.292, -1.392, r - 0.212, 2.462, 'glass:#6b7a79')
      panel(k, u, 2.484, -1.35, r - 0.261, 0.648, '#847e70')
      panel(k, u, 1.271, -1.337, r - 0.155, 0.526, '#424544')
    }
  }
}

function stationFront(k: Kit, w: number) {
  const step = w / 15,
    r = step * 0.406
  // The higher entrance range steps up from the flanking wings. Heights
  // are scaled from the bay pitch, with no regional LiDAR for this site.
  k.box(0, 6.476, -2.643, w - 0.078, 3.77, 1.966, brick)
  k.box(0, 6.317, -9.453, w - 0.073, 4.087, 11.821, brick)
  k.box(0, 8.376, -7.351, w + 0.32, 0.16, 15.987, '#766f69')
  k.at(0, 0, -7.501, 0, () => hip(k, w - 0.26, 14.56, 8.445, 0.764, 2.456))
  for (const i of [-5, -2, 1, 4]) {
    k.box(i * step, 9.092, -5.819, 3.824, 0.221, 1.446, '#776f66')
    k.box(i * step, 9.212, -5.819, 3.944, 0.111, 1.544, '#a8b7b8')
  }
  // Close both returns of the recessed shell, including the short rise
  // between the wing roof and the higher ticket hall.
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - 0.112)
    k.box(x, 4.102, -depth / 2, 0.224, 8.41, depth + 0.24, brick)
    const end = side < 0 ? 9.716 : 6.321
    k.at((side * w) / 2, 0, -end / 2, (side * Math.PI) / 2, () => arcadeEnd(k, end, side < 0))
  }
  k.box(0, 7.636, 0.141, w + 0.086, 1.414, 0.111, 'portland:#b6a686')
  k.box(0, 8.214, 0.27, w + 0.35, 0.194, 0.83, pale)
  k.box(0, 8.316, 0.694, w + 0.43, 0.13, 0.122, iron)
  k.box(0, 7.486, 0.173, w + 0.234, 0.145, 0.238, pale)
  k.box(0, 7.33, 0.164, w + 0.147, 0.066, 0.19, ivory)
  k.box(0, 6.937, 0.181, w + 0.152, 0.077, 0.145, pale)
  k.rod(0, 8.387, -0.71, 0, 11.634, -0.71, 0.036, 'metal:#c2c0b9')
  k.ball(0, 11.63, -0.71, 0.063, 0.072, 0.063, 'metal:#c1b6a5')
  bookingHall(k, step)
  for (let j = -7; j <= 7; j++) {
    const x = j * step
    const door = j >= -1 && j <= 2
    arch(k, x, r, step, j < -2)
    k.box(x, 4.548, -0.159, 2 * r, 0.312, 0.168, wood)
    k.box(x, 4.085, -0.141, 2 * r, 0.084, 0.126, trim)
    const sill = door ? 3.13 : 0.852
    if (door) panel(k, x, (sill + spring) / 2, -0.224, 2 * r, spring - sill, 'glass:#93a1a7')
    else k.box(x, (sill + spring) / 2, -0.228, 2 * r - 0.05, spring - sill - 0.06, 0.013, 'plateGlass:#b1c5cc')
    k.box(x, (sill + spring) / 2, -0.172, 0.097, spring - sill, 0.121, wood)
    for (const s of [-1, 1]) {
      k.box(x + s * (r - 0.038), (sill + spring) / 2, -0.151, 0.074, spring - sill, 0.176, trim)
    }
    if (door) portal(k, x, step, r, j)
    else {
      k.box(x, 0.378, -0.076, 2 * r, 0.883, 0.446, brick)
      k.box(x, 0.817, -0.024, 2 * r + 0.035, 0.139, 0.492, recess)
      k.box(x, 0.918, -0.152, 2 * r, 0.069, 0.184, trim)
      display(k, x, j, r)
    }
    for (let i = -3; i <= 3; i++) bracket(k, x + (i * step) / 7)
  }
  // One brick pier between adjacent openings. The roundels use simplified
  // colour and shield motifs in place of the individual coats of arms.
  for (let i = 0; i <= 15; i++) {
    const end = i === 0 || i === 15,
      span = (step - 2 * r) * (end ? 0.5 : 1)
    const x = (i - 7.5) * step + (i === 0 ? span / 2 : i === 15 ? -span / 2 : 0)
    k.box(x, 2.28, -0.15, span, 4.71, 0.632, brick)
    k.box(x, 0.063, 0.106, span + 0.043, 0.196, 0.269, recess)
    k.box(x, 0.822, 0.137, span + 0.015, 0.192, 0.163, pale)
    k.box(x, spring - 0.156, 0.121, span + 0.066, 0.143, 0.256, pale)
    k.box(x, spring - 0.057, 0.15, span + 0.15, 0.062, 0.293, ivory)
    k.box(x, spring + 0.02, 0.16, span + 0.207, 0.094, 0.331, pale)
    const centre = end ? x + (i === 0 ? 0.191 : -0.191) : x
    roundel(k, centre, 6.499, 0.164, westArms[i])
    if (i >= 6 && i <= 10) {
      k.box(x, 1.584, 0.192, 0.195, 0.286, 0.061, '#f9f3e9')
      disc(k, x, 1.627, 0.231, 0.068, '#b93b40', 12)
      disc(k, x, 1.627, 0.237, 0.046, '#f7f1e7', 10)
      k.tri([x - 0.053, 1.655, 0.239], [x - 0.033, 1.677, 0.239], [x + 0.041, 1.576, 0.239], '#b93b40')
      panel(k, x, 1.492, 0.232, 0.167, 0.051, '#b93b40')
      if (i % 2 === 0) {
        panel(k, x, 0.815, 0.228, 0.287, 0.132, '#bb414b')
        for (const y of [0.784, 0.821, 0.857]) panel(k, x, y, 0.232, 0.217, 0.014, '#fffafa')
      }
    }
  }
  stationThreshold(k, w)
}

const model: BuildingDetail = {
  id: 'w5639400',
  name: 'Cambridge Railway Station',
  // Keep the established landing and face the first signed entrance (bay 9).
  view: [1334, 1076, 1352.61, 1090.26, 2.88],
  eaves: deck,
  roofRise: 0,
  wall: gault,
  // Set back only the render shell, leaving the surveyed outer wall and
  // the existing camera, collision ring and ticket-hall endpoints intact.
  shell(f) {
    return { ...f, points: f.points.map((p) => (near(p, ...north) || near(p, ...south) ? behind(p) : p)) }
  },
  facade(k, face) {
    const { a, b, w } = face
    if (near(a, 1386.9, 1029.8) && near(b, 1376, 1054.3)) {
      oldTicketOffice(k, w)
    } else if (near(a, ...behind(north)) && near(b, ...behind(south))) {
      k.at(0, 0, depth, 0, () => stationFront(k, w))
    } else {
      stationWings(k, face)
      stationPlatforms(k, face)
    }
    return true
  },
}
export default model
