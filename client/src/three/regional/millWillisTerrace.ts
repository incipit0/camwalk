import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'
import { iron, red, slate } from './millNorth'
import { baySections, bevel, ellipse, face, largeSash, quad, stripe } from './millWillisJoinery'

// The April 2026 view of 11 and 13 and the June 2024 panorama from
// Spice Gate show new paint on several doors since the earlier photos.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=XQf8j2BM-MMGUK0t9V-NgA&heading=76&pitch=5&fov=75
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=46
// https://www.rightmove.co.uk/house-prices/details/d0a34504-9082-4632-9252-4130f7bf74aa
// https://www.rightmove.co.uk/house-prices/details/6857e65c-c48f-42c7-b910-587d9a4a7377
// https://www.rightmove.co.uk/house-prices/details/e814d464-7081-45be-ac4e-40c19778dc9b
// https://www.rightmove.co.uk/house-prices/details/65b89961-243f-4a6e-b208-79ecc0c60d19
// https://www.google.com/maps/@52.2014648,0.1335721,3a,47y,80h,99t/data=!3m5!1e1!3m3!1sCIHM0ogKEICAgICLxrnWMA!2e10!3e12
const white = 'portland:#fffcf3',
  ivory = 'portland:#f1e8d3',
  ochre = 'portland:#d9b683',
  frame = '#f5f2e9',
  ledge = '#58473d',
  shade = '#393431'

type House = {
  number: string
  trim: string
  paint: string
  hedge: number
  glazed?: boolean
}

const row: House[] = [
  { number: '11', trim: ivory, paint: '#77877c', hedge: 0 },
  { number: '13', trim: ivory, paint: '#a02126', hedge: 0.35 },
  { number: '15', trim: white, paint: '#1b2833', hedge: 0.787, glazed: true },
  { number: '17', trim: ochre, paint: '#b3d5d3', hedge: 1.544 },
  { number: '19', trim: white, paint: '#144956', hedge: 0.422 },
  { number: '19A/B', trim: ochre, paint: '#27282b', hedge: 0.227 },
  { number: '21', trim: 'portland:#e3c396', paint: '#244995', hedge: 0.65 },
  { number: '23', trim: white, paint: '#153883', hedge: 0.428 },
]

// Paired Romanesque doorways from No. 19 eastwards. The inner fanlight
// is round, with a raised hood sweeping up to a point outside it.
function archedDoorway(k: Kit, trim: string) {
  const y = 2.22
  const segments = 10
  const at = (i: number, r: number, z: number, tip = 0): Point => {
    const a = (i * Math.PI) / segments
    return [r * Math.cos(a), y + r * Math.sin(a) + tip * Math.pow(Math.sin(a), 12), z]
  }
  // Walk the profile once. The dark inside reveal runs directly from
  // the glass to the arris and the stone hood tapers back into the wall.
  const section = (i: number) => [
    at(i, 0.55, 0.065),
    at(i, 0.581, 0.177),
    at(i, 0.608, 0.212),
    at(i, 0.737, 0.203, 0.065),
    at(i, 0.805, 0.026, 0.144),
    at(i, 0.39, 0.079),
    at(i, 0.41, 0.079),
  ]
  let a = section(0)
  for (let i = 1; i <= segments; i++) {
    const b = section(i)
    k.tri([0, y, 0.065], a[0], b[0], 'glass:#49494b')
    quad(k, a[0], a[1], b[1], b[0], ledge)
    quad(k, a[1], a[2], b[2], b[1], ivory)
    quad(k, a[2], a[3], b[3], b[2], trim)
    quad(k, a[3], a[4], b[4], b[3], ivory)
    quad(k, a[5], a[6], b[6], b[5], '#8f8878')
    if (i % 2) {
      const [x, v] = b[0]
      stripe(k, x * 0.69, y + (v - y) * 0.69, x, v, 0.087, 0.018, '#9b998c')
    }
    a = b
  }
  for (const s of [-1, 1]) {
    const x = 0.655 * s
    k.box(x, y / 2, 0.081, 0.202, y, 0.19, trim)
    k.box(x, y, 0.123, 0.285, 0.099, 0.21, ivory)
    face(k, x - 0.063 * s, 1.19, 0.18, 0.014, 1.964, ledge)
    face(k, x, 1.214, 0.181, 0.045, 1.857, 'portland:#d2bf9a')
    k.box(x, 0.286, 0.124, 0.24, 0.175, 0.163, trim)
    stripe(k, s * 0.174, 3.019, s * 0.042, 3.179, 0.206, 0.056, trim)
    k.tri([s * 0.106, 3.125, 0.211], [s * 0.042, 3.217, 0.211], [0, 3.153, 0.211], trim)
  }
  face(k, 0, 3.172, 0.192, 0.064, 0.077, ledge)
}

function entrance(k: Kit, house: House, east: boolean) {
  const { paint, trim, glazed, number } = house
  const top = east ? 2.22 : 2.62
  face(k, 0, top / 2, 0.039, 1.28, top, shade)
  face(k, 0, 1.136, 0.059, 1.023, 2.13, paint)
  for (const s of [-1, 1]) {
    const x = s * 0.226
    for (const [y, h] of [
      [0.552, 0.687],
      [1.578, 0.921],
    ]) {
      if (glazed && y > 1) continue
      face(k, x, y, 0.066, 0.38, h, number === '17' ? '#78898a' : '#403633')
      k.box(x, y, 0.073, 0.347, h - 0.037, 0.027, paint)
    }
    if (!east) {
      k.box(0.559 * s, 1.341, 0.063, 0.077, 2.622, 0.091, frame)
      face(k, 0.621 * s, 1.358, 0.055, 0.042, 2.479, '#8c8173')
    }
  }
  if (glazed) {
    bevel(k, 0, 1.586, 0.091, 0.804, 1.004, 0.034, 0.018, paint)
    face(k, 0, 1.586, 0.073, 0.742, 0.941, 'glass:#333f3f')
  }
  if (east && number !== '23') archedDoorway(k, trim)
  if (!east) {
    face(k, 0, 2.439, 0.059, 1.076, 0.335, 'glass:#483e38')
    // The stone head is cut back slightly at the soffit, with a darker
    // drip groove immediately over the raised central section.
    k.box(0, 2.799, 0.085, 1.819, 0.286, 0.176, trim)
    k.box(0, 2.631, 0.061, 1.227, 0.058, 0.117, frame)
    k.box(0, 2.673, 0.117, 1.121, 0.066, 0.173, ledge)
    for (const s of [-1, 1])
      k.tri([s * 0.56, 2.705, 0.179], [s * 0.56, 2.654, 0.179], [s * 0.689, 2.654, 0.179], ledge)
  }
  k.sign(0, east ? 2.344 : 2.429, 0.104, 0.61, 0.199, number, 'transparent', frame, 0, {
    font: 'Georgia,serif',
    height: 0.88,
  })
  face(k, 0, east ? 2.226 : 2.249, 0.093, 1.102, 0.073, east ? paint : frame)
  face(k, 0, 0.99, 0.079, 0.334, 0.083, '#b38954')
  face(k, 0, 0.987, 0.082, 0.281, 0.032, '#513921')
  k.box(0.387, 1.226, 0.105, 0.052, 0.108, 0.073, '#b29460')
  face(k, 0.387, 1.234, 0.147, 0.038, 0.064, shade)
  if (!glazed) {
    face(k, 0, 1.647, 0.09, 0.072, 0.121, '#bda272')
    ellipse(k, 0, 1.591, 0.107, 0.117, 0.139, 0.024, '#bda272', 7)
  }
  k.box(0, 0.049, 0.131, 1.319, 0.112, 0.335, 'portland:#b1a28d')
  if (number === '23') return
  // Distinct lintels and cills over the paired doorways.
  const width = east ? 1.056 : 1.116
  face(k, 0, 4.739, 0.043, width + 0.075, 1.89, shade)
  largeSash(
    k,
    0,
    4.753,
    0.05,
    width,
    1.831,
    frame,
    number === '15' ? 'clear' : number === '17' ? 'net' : 'blind'
  )
  k.box(0, 3.782, 0.086, width + 0.204, 0.113, 0.203, trim)
  if (!east) {
    k.box(0, 5.795, 0.065, width + 0.288, 0.196, 0.141, trim)
    for (const s of [-1, 1]) face(k, s * 0.49, 3.681, 0.166, 0.071, 0.103, trim)
  } else {
    face(k, 0, 5.82, 0.066, width + 0.192, 0.308, trim)
    eyebrow(k, 0, 5.66, 0.11, width - 0.1)
  }
}

// Shallow V carved above the weathering line. Flower heads flank it
// on the wide middle panel, with a single chevron on each canted side.
function relief(k: Kit, centre: boolean, trim: string) {
  for (const s of [-1, 1]) {
    stripe(k, 0, 3.172, s * 0.144, 3.286, 0.025, 0.073, ledge)
    stripe(k, 0, 3.223, s * 0.144, 3.313, 0.035, 0.069, trim)
    if (!centre) continue
    const x = s * 0.375
    k.box(x, 3.24, 0.004, 0.256, 0.252, 0.018, trim)
    face(k, x, 3.24, 0.016, 0.204, 0.196, ledge)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        c = Math.cos(a),
        t = Math.sin(a)
      k.tri(
        [x + 0.027 * t, 3.24 - 0.027 * c, 0.034],
        [x + 0.092 * c, 3.24 + 0.092 * t, 0.048],
        [x - 0.027 * t, 3.24 + 0.027 * c, 0.034],
        trim
      )
    }
  }
}

// The blind arcades share the stone lintel. Trace the narrow recessed
// line on that face, doubling it over the wide middle sash.
function eyebrow(k: Kit, x: number, y: number, z: number, w: number) {
  const r = 0.39 * w
  let a = x + r,
    b = y
  for (let i = 1; i <= 5; i++) {
    const u = x + r * Math.cos((i * Math.PI) / 5)
    const v = y + 0.192 * Math.sin((i * Math.PI) / 5)
    stripe(k, a, b, u, v, z, 0.014, ledge)
    a = u
    b = v
  }
}

function projectingBay(k: Kit, house: House, index: number) {
  const { trim } = house,
    east = index >= 4
  const half = 0.886,
    depth = 0.512,
    run = 0.762
  const bay = baySections(k, half, run, depth)
  // Nos. 15 and 19A have broad dressed corners and a narrow shadow
  // inside the stone heads. Continue the jambs through both storeys,
  // keeping the arrises on the original mitres of the canted bay.
  const h = east ? 1.979 : 2.039,
    bases = [0.741, 3.715],
    recess = 0.066,
    foot = -0.046,
    cap = 6.011
  const stone = (x: number, span: number, bottom = foot, top = cap) =>
    face(k, x, (bottom + top) / 2, 0, span, top - bottom, trim)
  bay.each((w, side) => {
    const centre = !side,
      jamb = centre ? 0.25 : 0.14,
      width = w - 2 * jamb,
      a = width / 2
    for (const s of [-1, 1]) {
      stone(s * (a + jamb / 2), jamb)
      // Turn the stone grain into the reveal at full scale.
      k.at(s * a, 0, -recess / 2, (s * Math.PI) / 2, () => stone(0, recess))
    }
    stone(0, width, foot, bases[0])
    stone(0, width, bases[0] + h, bases[1])
    stone(0, width, bases[1] + h, cap)
    for (const [level, base] of bases.entries()) {
      const y = base + h / 2,
        head = base + h
      quad(k, [-a, head, 0], [a, head, 0], [a, head, -recess], [-a, head, -recess], ledge)
      quad(k, [-a, base, 0], [a, base, 0], [a, base + 0.006, -recess], [-a, base + 0.006, -recess], trim)
      const curtain =
        index === 4
          ? 'shutters'
          : index === 2 && level && centre
            ? 'clear'
            : index === 5 || (index + level) % 2 === 0
              ? 'net'
              : 'curtains'
      largeSash(k, 0, y, -recess, width, h, frame, curtain, index === 3 ? -0.085 : 0.017, true)
      if (east) {
        const span = centre ? 2 : 1
        for (let i = 0; i < span; i++)
          eyebrow(k, ((i - (span - 1) / 2) * width) / span, head, 0.008, width / span)
      } else {
        face(k, 0, head + 0.035, 0.012, width + 0.141, 0.08, trim)
        face(k, 0, head + 0.006, 0.017, width - 0.057, 0.04, ledge)
      }
    }
    const widthP = w - 0.251
    if (east) {
      relief(k, centre, trim)
    } else {
      k.box(0, 3.275, 0.024, widthP, 0.3, 0.079, trim)
      face(k, 0, 3.275, 0.069, widthP - 0.08, 0.22, 'portland:#ddd5c3')
      for (const s of [-1, 1]) face(k, s * (w / 2 - 0.118), 3.486, 0.082, 0.092, 0.174, trim)
    }
  })
  // Continuous stone cills and weather courses wrap all three lights.
  for (const y of [0.715, 3.689]) bay.course(y - 0.043, 0.145, 0.103, trim)
  bay.course(2.969, 0.092, 0.059, trim)
  bay.sweep(5.977, 0, 6.042, 0.044, ledge)
  bay.sweep(6.042, 0.044, 6.175, 0.082, red)
  bay.sweep(6.175, 0.082, 6.242, 0.102, '#353335')
  if (!east) bay.close(6.242, 0.102, '#353335')
  if (east) {
    // Hipped slate caps with light lead ridges, visible below the shared
    // main roof. Their high point is against the wall, clear of the gutter.
    const apex: Point = [0, 7.173, -0.325]
    const corner = (s: number) => bay.corner(s, 6.242, 0.102)
    k.tri(corner(-1), corner(1), apex, slate, [
      [-0.917, 0],
      [0.917, 0],
      [0, 1.322],
    ])
    for (const s of [-1, 1]) {
      const edge = bay.edge(s, 6.242, 0.102)
      const a = corner(s)
      k.tri(a, edge, apex, slate, [
        [0, 0],
        [1.104, 0],
        [-0.235, 1.584],
      ])
      k.tri(edge, [0, 6.764, -0.738], apex, slate)
      quad(
        k,
        [a[0] - 0.045, a[1] + 0.01, a[2]],
        [a[0] + 0.045, a[1] + 0.01, a[2]],
        [0.045, apex[1] + 0.02, apex[2]],
        [-0.045, apex[1] + 0.02, apex[2]],
        '#aaa59a'
      )
    }
    k.box(0, apex[1] + 0.014, apex[2], 0.064, 0.178, 0.068, red)
  }
}

function crossGable(k: Kit, h: number, trim: string, wall: string) {
  const half = 1.953,
    rise = 2.585
  const apex: Point = [0, h + rise, 0.025],
    rear: Point = [0, h + rise, -3.83]
  k.tri([-half, h, 0.025], [half, h, 0.025], apex, wall)
  for (const s of [-1, 1]) {
    const x = s * half
    k.tri([x, h, 0.025], apex, rear, slate, [
      [0, 0],
      [0, Math.hypot(half, rise)],
      [3.855, Math.hypot(half, rise)],
    ])
    // Double red-brick verge and narrow contrasting flush courses.
    const angle = -s * Math.atan2(rise, half)
    k.box(x / 2, h + rise / 2, 0.045, Math.hypot(half, rise) + 0.075, 0.184, 0.18, red, 0, 0, angle)
    stripe(k, x, h + 0.055, 0, h + rise + 0.055, 0.142, 0.026, ledge)
    stripe(k, x, h - 0.108, 0, h + rise - 0.108, 0.136, 0.055, '#99563d')
    k.box(x, h - 0.069, 0.049, 0.201, 0.299, 0.193, red)
    largeSash(k, 0.344 * s, h + 0.788, 0.044, 0.676, 1.026, frame, 'curtains', null)
  }
  k.box(0, h + 1.408, 0.068, 1.634, 0.201, 0.151, trim)
  k.box(0, h + 0.233, 0.081, 1.535, 0.109, 0.211, trim)
  face(k, 0, h + 0.779, 0.113, 0.066, 1.045, frame)
  k.rod(...apex, ...rear, 0.065, '#8d523c')
}

// Keep the existing wall, gate clearance and vegetation exactly as placed
// by millNorth. Its house builder also draws eight cross gables, so the
// unexported garden routine is repeated here to keep this change local.
function foregarden(k: Kit, w: number, side: number, depth: number, hedge: number) {
  const span = w - 2.408,
    x = -side * 1.204,
    z = depth - 0.145
  k.box(x, 0.324, z, span, 0.728, 0.169, 'stock:#b69476')
  k.box(x, 0.695, z, span + 0.007, 0.117, 0.218, 'brick:#ae8064')
  const end = side * (w / 2 - 0.095)
  k.box(end, 0.313, z / 2, 0.171, 0.702, z + 0.205, 'stock:#b99d7a')
  k.box(end, 0.683, z / 2, 0.182, 0.104, z + 0.225, 'brick:#b38269')
  if (!hedge) return
  k.box(x, 0.686 + hedge / 2, z - 0.074, span - 0.07, hedge, 0.303, 'grass:#56703d')
  for (let j = 0; j < 12; j++) {
    const y = 0.683 + hedge + 0.033 * Math.sin(j * 2.3 + hedge * 5)
    k.ball(
      x + span * ((j + 0.5) / 12 - 0.5),
      y - 0.086,
      z - 0.072,
      span / 14,
      0.126,
      0.171,
      j % 3 ? 'grass:#58703f' : 'grass:#617a41'
    )
  }
}

// Laurel Villa is the pale partner to Palm Villa. The street photographs
// show one shallow dormer with two sets of lights, a flat upper window
// over a ground-floor bay and a round-headed entrance with a central key.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=9
// https://www.google.com/maps/@?api=1&map_action=pano&pano=t56uDGukQREpenGRq4Nqzg&heading=315&pitch=14&fov=90
function laurel(k: Kit, w: number, h: number, door: number, bay: number) {
  const stone = '#e0ddd6',
    putty = '#e2dfd3',
    metal = '#444347'
  face(k, 0, h / 2, 0.014, w, h, putty)
  for (let y = 0.39; y < h - 0.12; y += 0.0777) face(k, 0, y, 0.018, w, 0.006, '#c4beb5')
  // The tarred plinth passes behind the door reveal at z = 0.039.
  k.box(0, 0.147, 0.002, w, 0.357, 0.057, iron)
  k.box(0, 3.41, 0.063, w, 0.107, 0.163, frame)
  face(k, 0, 3.34, 0.022, w, 0.031, '#989990')
  k.box(0, h, 0.047, w, 0.123, 0.175, iron)
  k.cyl(w / 2 - 0.083, h / 2 - 0.038, 0.118, 0.054, 0.054, h, iron, 8)
  for (const level of [1.477, 3.411, 5.864]) face(k, w / 2 - 0.083, level, 0.177, 0.151, 0.053, metal)
  // Preserve the original threshold and centre line through the garden.
  // This fixes the doorway to the west and the bay to its east in game.
  k.at(door, 0, 0, 0, () => {
    const point = (i: number, r: number, z: number): Point => [
      r * Math.cos((i * Math.PI) / 12),
      2.22 + r * Math.sin((i * Math.PI) / 12),
      z,
    ]
    for (let i = 0; i < 12; i++) {
      k.tri([0, 2.22, 0.064], point(i, 0.548, 0.064), point(i + 1, 0.548, 0.064), 'glass:#454b52')
      quad(
        k,
        point(i, 0.548, 0.064),
        point(i, 0.592, 0.151),
        point(i + 1, 0.592, 0.151),
        point(i + 1, 0.548, 0.064),
        '#716c66'
      )
      quad(
        k,
        point(i, 0.592, 0.151),
        point(i, 0.793, 0.151),
        point(i + 1, 0.793, 0.151),
        point(i + 1, 0.592, 0.151),
        frame
      )
      quad(
        k,
        point(i, 0.793, 0.151),
        point(i, 0.803, 0.018),
        point(i + 1, 0.803, 0.018),
        point(i + 1, 0.793, 0.151),
        '#b8b4a8'
      )
    }
    for (const s of [-1, 1]) {
      k.box(s * 0.664, 1.093, 0.064, 0.237, 2.258, 0.158, frame)
      k.box(s * 0.671, 2.224, 0.095, 0.317, 0.122, 0.187, stone)
      k.box(s * 0.664, 0.205, 0.095, 0.263, 0.289, 0.168, stone)
    }
    quad(k, [-0.089, 2.767, 0.184], [0.089, 2.767, 0.184], [0.166, 3.084, 0.184], [-0.166, 3.084, 0.184], white)
    largeSash(k, 0, 4.831, 0.039, 1.084, 1.814, frame, 'curtains')
    k.box(0, 3.878, 0.076, 1.287, 0.1, 0.219, stone)
  })
  k.at(bay, 0, 0, 0, () => {
    const front = baySections(k, 0.839, 0.578, 0.543)
    front.sweep(-0.022, 0, 0.292, 0, iron)
    front.sweep(0.292, 0, 0.702, 0, frame)
    front.sweep(0.702, 0, 0.718, 0.078, stone)
    front.sweep(0.718, 0.078, 0.812, 0.078, stone)
    front.sweep(0.812, 0.078, 0.821, 0, stone)
    front.sweep(0.821, 0, 2.756, 0, frame)
    front.sweep(2.756, 0, 2.831, 0.072, frame)
    front.sweep(2.831, 0.072, 3.241, 0.034, stone)
    front.sweep(3.241, 0.034, 3.316, 0.093, frame)
    front.sweep(3.316, 0.093, 3.404, 0.103, metal)
    front.close(3.404, 0.103, metal)
    front.each((width, side) =>
      largeSash(k, 0, 1.788, 0.009, width - 0.164, 1.861, frame, side ? 'curtains' : 'blind')
    )
    face(k, 0, 4.848, 0.033, 2.57, 1.77, frame)
    for (const s of [-1, 0, 1])
      largeSash(k, s * 0.876, 4.848, 0.036, s ? 0.691 : 1.02, 1.74, frame, s ? 'curtains' : 'clear', 0.173)
    k.box(0, 3.941, 0.096, 2.674, 0.116, 0.253, frame)
  })
  // Keep the cheek ends under the main Mill Road roof plane.
  const height = h + 1.647
  face(k, 0, h + 1.025, -0.713, 4.898, 1.244, metal)
  for (const s of [-1, 1]) {
    const x = s * 2.449
    k.tri([x, h + 0.403, -0.713], [x, height, -0.713], [x, height, -2.61], slate, [
      [0, 0],
      [0, 1.244],
      [1.897, 1.244],
    ])
    for (const u of [-1, 1])
      largeSash(k, s * 1.266 + u * 0.388, h + 1.057, -0.706, 0.761, 1.013, frame, 'clear', null)
    face(k, s * 1.266, h + 1.057, -0.632, 0.066, 1.01, frame)
  }
  k.box(0, height + 0.037, -1.613, 5.069, 0.107, 2.087, metal)
  face(k, 0, height + 0.037, -0.563, 5.02, 0.046, '#a49f94')
}

export function willisFront(k: Kit, w: number, h: number, wall: string) {
  const width = w / row.length
  k.box(-width / 2, h - 0.184, 0.048, w - width, 0.218, 0.154, red)
  k.box(-width / 2, h - 0.02, 0.081, w - width, 0.11, 0.232, iron)
  face(k, -width / 2, h - 0.23, 0.129, w - width, 0.029, ledge)
  face(k, -width / 2, h - 0.133, 0.129, w - width, 0.023, ledge)
  for (const [i, house] of row.entries()) {
    const x = width * (i + 0.5) - w / 2,
      side = i % 2 ? -1 : 1,
      east = i >= 4
    const door = side * (width / 2 - 1.216),
      bay = -side * 1.058
    const facing = i === 1 || i === 4 ? 'stock:#fffadf' : east ? 'stock:#d0c6b0' : wall
    k.at(x, 0, 0, 0, () => {
      k.at(door, 0, 0, 0, () => entrance(k, house, east))
      if (house.number === '23') laurel(k, width, h, door, bay)
      else {
        if (facing !== wall) face(k, 0, h / 2, 0.013, width, h, facing)
        if (east) {
          for (const y of [0.507, 3.595, 5.796]) face(k, 0, y, 0.021, width, 0.123, red)
        }
        k.at(bay, 0, 0, 0, () => {
          projectingBay(k, house, i)
          if (!east) crossGable(k, h, house.trim, facing)
        })
      }
      foregarden(k, width, side, 0.84 + 0.023 * i, house.hedge)
    })
    if ([0, 2, 3, 5, 6].includes(i)) {
      const pipe = x + width / 2
      k.cyl(pipe, h / 2 - 0.031, 0.091, 0.05, 0.05, h, iron, 8)
      for (const level of [1.872, 3.239, 5.785]) face(k, pipe, level, 0.146, 0.159, 0.052, '#52493e')
    }
  }
  k.box(0.116 - w / 2, (h - 0.075) / 2, 0.017, 0.232, h - 0.075, 0.08, red)
  k.box(-w / 8 + 2.424, 0.792, 0.116, 0.494, 0.671, 0.169, '#d6d2c3')
}

// The back of No. 15 shows a long, shallow dormer above the garden light.
// Keep the surveyed rear wall line. The garden wings extend beyond this ID.
export function willisRear(k: Kit, w: number, h: number) {
  const width = w / row.length
  k.box(0, h - 0.075, 0.048, w, 0.141, 0.19, iron)
  for (let i = 0; i < row.length; i++) {
    const x = w / 2 - width * (i + 0.5),
      side = i % 2 ? -1 : 1
    if (i === 7) face(k, x, h / 2, 0.008, width, h, '#dfd9cc')
    for (const y of [1.805, 4.727]) {
      const centre = x + side * 0.815
      // The rear openings have no visible canted cheeks. The shared
      // sash finish supplies the frames, curtains and night illumination.
      const span = y < 2 ? 1.32 : 1.115
      k.box(centre, y, 0.035, span, 1.69, 0.079, 'sash:#e5e1d9')
      k.box(centre, y, 0.08, span - 0.038, 0.053, 0.024, frame)
      k.box(centre, y - 0.889, 0.054, y < 2 ? 1.477 : 1.335, 0.099, 0.183, ivory)
      face(k, centre, y + 0.898, 0.036, 1.332, 0.094, i === 7 ? ivory : red)
    }
    if (i % 2 === 0) k.cyl(x - width / 2, h / 2 - 0.048, 0.092, 0.043, 0.043, h, iron, 8)
    if (i === 2 || i === 3) {
      k.box(x, h + 1.337, -2.03, 4.339, 1.307, 1.948, iron)
      k.box(x, h + 2.022, -2.26, 4.462, 0.122, 2.639, iron)
      for (const s of [-1, 1])
        k.at(x + s * 1.179, h + 1.454, -1.041, 0, () => {
          largeSash(k, 0, 0, 0, 1.46, 0.927, frame, 'clear', null)
          face(k, 0, 0, 0.08, 0.066, 0.912, frame)
        })
    }
    if (i >= 4) k.box(x, h + 1.576, -2.221, 1.204, 0.087, 0.818, iron, 0.604)
  }
}
