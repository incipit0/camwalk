import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { millRoadShop } from './millRoad'

// The double oriels belong to the single parade at 92A–102A. KCG's August
// 2024 sheets P1-110/111 show the returns, split casements and bargeboards.
// Check against the actual surviving bays, not the proposed replacement.
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/k2xjkqgzfwq5y4el.pdf
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/4bwxn9s0z7x0uh94.pdf
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=68

type Point = [number, number, number]
const ivory = '#fbf8ef',
  zinc = '#7e8080',
  slate = 'slate:#797c86',
  stock = 'stock:#e2dccc'

export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Inset panels, shadows and glazing beads have only one visible face.
// Keep the deep reveals, projecting cills and glazing themselves in relief.
export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const a = x - w / 2,
    b = x + w / 2,
    u = y - h / 2,
    v = y + h / 2
  quad(k, [a, u, z], [b, u, z], [b, v, z], [a, v, z], tint)
}

export function strip(k: Kit, x: number, y: number, u: number, v: number, z: number, w: number, tint: string) {
  const d = w / (2 * Math.hypot(u - x, v - y))
  const a = (v - y) * d,
    b = (x - u) * d
  quad(k, [x + a, y + b, z], [u + a, v + b, z], [u - a, v - b, z], [x - a, y - b, z], tint)
}

// Only the face and both reveals show between the head and sill.
function mullion(k: Kit, x: number, y: number, h: number, tint: string) {
  panel(k, x, y, 0.715, 0.064, h, tint)
  const a = y - h / 2,
    b = y + h / 2
  for (const u of [x - 0.032, x + 0.032])
    quad(k, [u, a, 0.665], [u, a, 0.715], [u, b, 0.715], [u, b, 0.665], tint)
}

function gable(k: Kit, timber: string, plaster: string) {
  // The cross roof valleys run into the main pitch below its ridge. The
  // ornamental fascia hangs clear of the timber fan and glazed side lights.
  const cap = 9.18,
    edge = 8.019,
    z = 0.859
  k.tri([-1.193, 8.013, 0.591], [1.193, 8.013, 0.591], [0, cap, 0.591], plaster)
  panel(k, 0, 8.523, 0.602, 0.074, 1.013, timber)
  for (const s of [-1, 1]) {
    strip(k, 0, 8.066, s * 0.616, 8.618, 0.609, 0.068, timber)
    const x = s * 1.334
    quad(k, [0, cap, z], [x, edge, z], [x, edge, -2.94], [0, cap, -4.22], slate)
    quad(k, [x, edge, z], [x, edge - 0.101, z], [x, edge - 0.101, -2.94], [x, edge, -2.94], timber)
    const edgePoint = (t: number, drop = 0): Point => [x * t, cap + (edge - cap) * t - drop, z + 0.002]
    quad(k, edgePoint(0), edgePoint(1), edgePoint(1, 0.13), edgePoint(0, 0.13), timber)
    // The lower edge of each verge is cut into a run of shallow scallops.
    for (let i = 0; i < 5; i++) {
      const t = i / 5
      quad(
        k,
        edgePoint(t, 0.13),
        edgePoint(t + 0.2, 0.13),
        edgePoint(t + 0.123, 0.218),
        edgePoint(t + 0.047, 0.204),
        timber
      )
    }
    k.tri([0, cap - 0.017, z], [0.073 * s, cap + 0.088, z], [0, cap + 0.233, z], '#a1815d')
    k.tri([0, cap - 0.017, z], [0, cap + 0.088, z + 0.061 * s], [0, cap + 0.233, z], '#7c6147')
  }
  k.box(0, 9.182, -1.68, 0.095, 0.082, 5.13, '#595859')
}

type Bay = {
  timber: string
  plaster: string
  glass: string
  blinds?: boolean
  curtains?: boolean
}

function casements(k: Kit, bay: Bay, upper: boolean) {
  const y = upper ? 7.372 : 4.91,
    h = upper ? 1.292 : 1.958,
    pitch = 0.574
  const frame = bay.blinds ? '#fdfbf8' : '#f1f0ec'
  // A continuous backing gives an uninterrupted reflection across the
  // lights. Rebated white stiles and the meeting rail stand proud of it.
  panel(k, 0, y, 0.644, 2.386, h, frame)
  k.box(0, y, 0.635, 2.236, h - 0.146, 0.066, bay.glass)
  // Only the two ends show through the plaster cheeks. Use the same
  // instanced, non-shadow-casting glass as the front and the rear doors.
  k.box(0, y, 0.303, 2.45, h - 0.145, 0.439, 'glass:#798992')
  for (const i of [-1, 0, 1]) {
    const x = i * pitch
    panel(k, x, y, 0.674, 0.09, h - 0.109, '#998e81')
    mullion(k, x, y, h - 0.053, frame)
  }
  if (!upper) {
    panel(k, 0, 5.348, 0.677, 2.233, 0.109, '#938a7f')
    k.box(0, 5.36, 0.712, 2.272, 0.066, 0.049, frame)
  }
  const sill = y - h / 2
  for (const s of [-1, 1]) {
    k.at(s * 1.187, 0, 0.303, (s * Math.PI) / 2, () => {
      panel(k, -s * 0.023, y, 0.014, 0.681, h, frame)
      if (!upper) panel(k, 0, 5.36, 0.046, 0.463, 0.062, frame)
      // Exposed lacing along the cheeks of the attic, up the slope.
      if (upper) {
        panel(k, 1.13 * s, 7.23, 0.008, 1.58, 0.068, bay.timber)
        panel(k, 1.143 * s, 7.25, 0.014, 0.074, 1.49, bay.timber)
        strip(k, 0.32 * s, 6.707, 1.867 * s, 7.952, 0.022, 0.071, bay.timber)
        strip(k, 1.143 * s, 7.38, 1.94 * s, 7.748, 0.027, 0.06, bay.timber)
      }
    })
    panel(k, 1.148 * s, y, 0.695, 0.086, h, frame)
    panel(k, 0, y + s * (h / 2 - 0.038), 0.684, 2.283, 0.056, frame)
  }
  if (bay.blinds) {
    const x = upper ? 0 : -pitch,
      w = upper ? 2.195 : 1.044
    const top = upper ? 7.945 : 5.291
    panel(k, x, (sill + 0.09 + top) / 2, 0.67, w, top - sill - 0.09, '#b8b5aa')
    for (let v = sill + 0.133; v < top; v += 0.083) panel(k, x, v, 0.673, w, 0.043, '#e9e6de')
  }
  if (bay.curtains) {
    const count = upper ? 1 : 3
    for (let i = 0; i < count; i++) {
      const x = (i - 1.5) * pitch
      const top = upper ? 7.916 : 5.783
      const hem = sill + 0.107
      const width = upper ? 0.14 : 0.443
      quad(
        k,
        [x - 0.22, hem, 0.67],
        [x - 0.22 + width, hem + 0.019, 0.67],
        [x - 0.21 + width, top, 0.67],
        [x - 0.265, top, 0.67],
        '#c6c2b3'
      )
      for (let j = 0; j < 3; j++) {
        const u = x - 0.197 + (j * width) / 3
        k.tri([u, hem + 0.024, 0.672], [u + 0.041, hem + 0.025, 0.672], [u - 0.036, top, 0.672], '#a9a7a0')
      }
    }
  }
  k.box(0, sill, 0.349, 2.502, 0.082, 0.829, ivory)
  panel(k, 0, sill - 0.056, 0.682, 2.382, 0.03, zinc)
}

function oriel(k: Kit, bay: Bay) {
  const { timber, plaster } = bay
  // The underside projects beyond the shop cornice. Use the same mesh
  // for all the roughcast planes, including the cheeks above the gutter.
  panel(k, 0, 5.72, 0.59, 2.362, 4.575, plaster)
  quad(k, [-1.181, 3.433, 0.48], [-1.181, 3.433, 0.59], [1.181, 3.433, 0.59], [1.181, 3.433, 0.48], timber)
  for (const s of [-1, 1]) {
    k.at(s * 1.181, 0, 0, (s * Math.PI) / 2, () => {
      panel(k, -0.295 * s, 5.72, 0, 0.59, 4.575, plaster)
      panel(k, 1.2305 * s, 7.234, 0, 2.461, 1.578, plaster)
    })
  }
  for (const [y, h] of [
    [3.683, 0.43],
    [6.304, 0.834],
  ]) {
    for (const t of [-1, 1]) panel(k, 0, y + (t * h) / 2, 0.602, 2.385, 0.082, timber)
    for (const s of [-1, 1]) {
      k.at(s * 1.181, 0, 0.293, (s * Math.PI) / 2, () => {
        panel(k, 0, y, 0.01, 0.59, h, plaster)
        for (const t of [-1, 1]) panel(k, t * 0.25, y, 0.017, 0.077, h, timber)
      })
    }
  }
  for (let i = -2; i <= 2; i++) {
    panel(k, i * 0.573, 3.694, 0.608, 0.084, 0.454, timber)
    if (i % 2 === 0) panel(k, i * 0.574, 6.302, 0.607, 0.079, 0.832, timber)
  }
  for (const s of [-1, 1]) {
    strip(k, 0.018 * s, 5.917, s * 1.153, 6.689, 0.613, 0.075, timber)
    strip(k, 0.018 * s, 6.689, s * 1.153, 5.917, 0.617, 0.075, timber)
  }
  casements(k, bay, false)
  casements(k, bay, true)
  gable(k, timber, plaster)
}

// Red ornamental string courses and a toothed frieze below the gutter.
// Only the pieces between projecting bays are visible.
function masonry(k: Kit, w: number, centres: number[], pipe: string) {
  const clay = '#a95943',
    gutter = '#454748'
  const limits = [-w / 2, ...centres.flatMap((c) => [c - 1.15, c + 1.15]), w / 2]
  for (let j = 0; j < limits.length; j += 2) {
    const a = limits[j],
      b = limits[j + 1]
    // At the splayed corner of 92A the return projects 46 mm past the
    // wall face. Carry each course clear of that corner, with a soffit.
    for (const y of [3.856, 5.425, 6.175]) {
      panel(k, (a + b) / 2, y, 0.051, b - a, 0.136, clay)
      const h = y - 0.068
      quad(k, [a, h, 0], [a, h, 0.051], [b, h, 0.051], [b, h, 0], '#824636')
    }
    for (let x = a + 0.112; x < b - 0.066; x += 0.225) {
      panel(k, x, 6.167, 0.058, 0.083, 0.125, '#6d382c')
      for (const y of [3.856, 5.425]) {
        quad(
          k,
          [x - 0.067, y, 0.058],
          [x, y - 0.058, 0.058],
          [x + 0.067, y, 0.058],
          [x, y + 0.058, 0.058],
          '#7c4635'
        )
      }
    }
    // Open gutter with the inner ends concealed behind the bay cheeks.
    panel(k, (a + b) / 2, 6.315, 0.154, b - a, 0.132, gutter)
    quad(k, [a, 6.249, 0], [a, 6.249, 0.154], [b, 6.249, 0.154], [b, 6.249, 0], gutter)
    for (const x of [a, b]) {
      if (Math.abs(x) === w / 2)
        quad(k, [x, 6.249, 0], [x, 6.249, 0.154], [x, 6.381, 0.154], [x, 6.381, 0], gutter)
    }
  }
  for (let j = 0; j < centres.length; j++) {
    const x = -w / 2 + 0.107 + (j * w) / centres.length
    k.cyl(x, 4.878, 0.106, 0.045, 0.045, 2.886, pipe, 8)
    for (const y of [3.72, 5.87, 6.228]) panel(k, x, y, 0.155, 0.133, 0.076, '#646263')
  }
}

function rearDormer(k: Kit, x: number) {
  k.at(x, 0, -7.31, Math.PI, () => {
    panel(k, 0, 7.616, 0.027, 1.255, 1.396, slate)
    panel(k, 0, 7.693, 0.041, 1.2, 1.301, ivory)
    k.box(0, 7.677, 0.056, 1.039, 1.088, 0.026, 'glass:#7c888d')
    panel(k, 0, 7.682, 0.073, 0.052, 1.143, ivory)
    k.tri([-0.638, 8.304, 0.045], [0.638, 8.304, 0.045], [0, 8.906, 0.045], ivory)
    for (const s of [-1, 1]) {
      k.at(s * 0.6275, 0, -0.828, (s * Math.PI) / 2, () => panel(k, 0, 7.632, 0, 1.71, 1.428, slate))
      quad(
        k,
        [0, 8.915, 0.143],
        [s * 0.703, 8.265, 0.143],
        [s * 0.703, 8.265, -1.737],
        [0, 8.915, -2.691],
        slate
      )
      strip(k, 0, 8.913, s * 0.704, 8.262, 0.149, 0.075, ivory)
    }
  })
}

function stack(k: Kit, x: number, z: number) {
  k.box(x, 8.113, z, 0.764, 2.466, 1.204, stock)
  for (const h of [8.875, 9.285]) k.box(x, h, z, 0.841, 0.12, 1.301, 'stock:#d1bda2')
  // Open flues in two rows, with the taller pot on the back course.
  for (const d of [-1, 0, 1]) {
    const u = x + d * 0.163,
      v = z + (d ? 0.287 : -0.274)
    const rim = (i: number, r: number, h: number): Point => [
      u + r * Math.cos((i * Math.PI) / 3),
      h,
      v + r * Math.sin((i * Math.PI) / 3),
    ]
    const top = d ? 9.586 : 9.673
    for (let j = 0; j < 6; j++)
      quad(
        k,
        rim(j, 0.127, 9.339),
        rim(j + 1, 0.127, 9.339),
        rim(j + 1, 0.103, top),
        rim(j, 0.103, top),
        '#a4654d'
      )
  }
}

type Wing = 'optician' | 'damaged' | 'bistro' | 'office' | 'grocer'

// Rear yards photographed in the March 2024 sale particulars and on pp.16
// and 18 of the March 2025 statement. Keep each existing service door on
// its original axis. The wings stop at the mapped ends, including the jog
// between the optician's longer return and its neighbour's fire-damaged one.
// https://www.cheffins.co.uk/ugc-1/1/11/0/march_2024.pdf#page=7
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=18
function wingRoof(k: Kit, wing: Wing, points: Vec2[]) {
  const a = points.at(-1)!,
    b = points[0]
  const towards = ([x, z]: Vec2, [u, v]: Vec2, d: number): Vec2 => {
    const t = d / Math.hypot(u - x, v - z)
    return [x + (u - x) * t, z + (v - z) * t]
  }
  const eave = ([x, z]: Vec2): Point => [x, 6.36, z]
  // Mono-pitch over the extension at 92A. The eaves bend at the corner
  // of 94A. Both ends of the pitch stop on the mapped wall lines.
  if (wing === 'optician') {
    const c = towards(a, points.at(-2)!, 9.88)
    const r: Point = [a[0], 7.561, a[1]],
      end: Point = [c[0], 7.561, c[1]]
    k.tri(eave(a), eave(b), r, stock)
    k.tri(eave(c), eave(points[2]), end, stock)
    quad(k, eave(a), r, end, eave(c), stock)
    quad(k, eave(b), r, end, eave(points[1]), slate)
    k.tri(eave(points[1]), end, eave(points[2]), slate)
    return
  }
  // The two shared gables cross the 94A/96A and 98A/100A boundaries.
  // Both halves use exactly the same ridge points along the party wall.
  const west = wing === 'damaged' || wing === 'office'
  const tall = wing === 'damaged' || wing === 'bistro'
  const p = west ? b : a,
    q = wing === 'grocer' ? towards(a, b, 4.082) : west ? a : b
  const t = towards(p, west ? points[1] : points.at(-2)!, tall ? 6.07 : 5.76)
  const v: Vec2 = west
    ? points.at(-2)!
    : wing === 'grocer'
      ? [q[0] + t[0] - p[0], q[1] + t[1] - p[1]]
      : towards(b, points[1], 5.86)
  const h = tall ? 7.835 : 7.432
  const r: Point = [p[0], h, p[1]],
    end: Point = [t[0], h, t[1]]
  k.tri(eave(p), eave(q), r, stock)
  k.tri(eave(t), eave(v), end, stock)
  quad(k, eave(q), r, end, eave(v), wing === 'damaged' ? '#49403a' : slate)
  // Surviving small stack on the gable behind the temporary cover.
  if (wing === 'bistro') {
    const [x, z] = towards(p, t, 4.447)
    k.at(x, -0.761, z, Math.atan2(t[0] - p[0], t[1] - p[1]), () => stack(k, 0, 0))
  }
}

function rearLight(k: Kit, x: number, optician: boolean) {
  const y = optician ? 5.174 : 4.837
  if (optician) {
    panel(k, x, y, 0.033, 1.012, 1.198, '#313338')
    k.box(x, y, 0.038, 0.813, 1.003, 0.012, 'glass:#768698')
    for (const s of [-1, 1]) {
      const u = x + 0.394 * s
      quad(
        k,
        [u, y - 0.466, 0.051],
        [u, y + 0.489, 0.051],
        [x + s * 0.014, y + 0.489, 0.051],
        [x + s * 0.184, y - 0.087, 0.051],
        ivory
      )
      k.tri([u, y - 0.466, 0.051], [x + s * 0.184, y - 0.087, 0.051], [x + s * 0.152, y - 0.461, 0.051], ivory)
      k.tri(
        [u, y - 0.466, 0.056],
        [u - s * 0.167, y + 0.489, 0.056],
        [u - s * 0.113, y + 0.489, 0.056],
        '#bcbeb6'
      )
    }
    return
  }
  panel(k, x, y, 0.018, 1.143, 1.502, '#433d39')
  k.box(x, y, 0.039, 1.013, 1.331, 0.06, 'sash:#ddd7c9')
  panel(k, x, y + 0.773, 0.033, 1.343, 0.162, '#a77962')
  k.box(x, y - 0.746, 0.061, 1.209, 0.092, 0.183, '#61534b')
}

function service(k: Kit, wing: Wing, w: number) {
  const boarded = wing === 'damaged'
  const dark = wing === 'optician' ? '#424244' : '#61534b'
  const half = w / 2
  if (wing === 'optician') {
    strip(k, -half, 7.561, half, 6.36, 0.018, 0.097, dark)
    panel(k, -1.621, 5.835, 0.023, 0.141, 0.168, dark)
    for (const x of [-0.649, 0.666]) rearLight(k, x, true)
    strip(k, 1.532, 6.461, 1.532, 3.92, 0.072, 0.108, zinc)
    strip(k, 1.532, 3.946, 1.29, 3.573, 0.072, 0.108, zinc)
    strip(k, 1.29, 3.606, 1.29, 0, 0.072, 0.108, zinc)
  } else if (boarded) {
    // Scorching below the empty, barred opening in the auction photo.
    panel(k, -0.311, 4.851, 0.017, 1.137, 1.603, 'plaster:#92867c')
    panel(k, -0.311, 4.978, 0.031, 0.975, 1.304, '#241f20')
    for (const y of [4.714, 5.162]) panel(k, -0.311, y, 0.054, 0.981, 0.047, zinc)
    strip(k, -0.436, 4.34, -0.377, 5.621, 0.057, 0.032, dark)
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.216 - 0.311,
        y = 3.624 + 0.076 * Math.sin(i * 3.793)
      quad(
        k,
        [x - 0.108, 4.051, 0.012],
        [x + 0.108, 4.051, 0.012],
        [x + 0.108, y, 0.012],
        [x - 0.108, y + 0.067, 0.012],
        'plaster:#baa997'
      )
      panel(k, x - 0.05, y - 0.035, 0.018, 0.039, 0.197, '#9d8f7e')
    }
    // Satellite dish to the left of the service entrance.
    for (let j = 0; j < 8; j++) {
      const rim = (i: number): Point => [
        -1.129 + 0.27 * Math.cos((i * Math.PI) / 4),
        3.042 + 0.266 * Math.sin((i * Math.PI) / 4),
        0.192,
      ]
      k.tri(rim(j), rim(j + 1), [-1.129, 3.042, 0.051], dark)
    }
  } else if (wing === 'grocer') {
    k.box(2.041, 6.371, 0.028, w - 4.082, 0.112, 0.196, dark)
    for (const s of [-1, 1]) rearLight(k, s * w * 0.229, false)
    k.cyl(0.122 - half, 3.176, 0.078, 0.042, 0.042, 6.34, dark, 8)
  } else {
    rearLight(k, wing === 'office' ? 0.066 : -0.582, false)
    panel(k, 0.193 - half, 3.208, 0.065, 0.088, 6.431, dark)
    panel(k, 0.217 - half, 3.208, 0.07, 0.018, 6.431, zinc)
  }
  panel(k, 0, 1.064, 0.038, 1.143, 2.228, dark)
  panel(k, 0, 1.081, 0.049, 0.957, 2.073, boarded ? '#413834' : '#766e61')
  if (boarded) {
    for (let i = -2; i <= 2; i++) panel(k, i * 0.187, 1.078, 0.063, 0.025, 2.057, '#685641')
  } else {
    k.box(0, 1.491, 0.066, 0.789, 0.991, 0.022, 'glass:#7e8580')
    panel(k, 0, 1.491, 0.081, 0.038, 1.021, '#71685d')
    panel(k, 0, 1.701, 0.085, 0.801, 0.046, '#71685d')
    panel(k, 0, 0.517, 0.065, 0.817, 0.686, dark)
    panel(k, 0, 0.517, 0.069, 0.763, 0.627, '#746b5c')
    panel(k, 0.406, 0.93, 0.083, 0.119, 0.043, '#c4b494')
  }
}

type Shop = (k: Kit, w: number) => void
type Parade = {
  front: Vec2
  wing: Wing
  bays: Bay[]
  dormers: number[]
  downpipe: string
  stackAt?: number
  shop: Shop
}

export function millGables({
  front,
  wing,
  bays,
  dormers,
  downpipe,
  stackAt,
  shop,
}: Parade): Pick<BuildingDetail, 'wall' | 'roof' | 'roofRise' | 'eaves' | 'extra' | 'facade'> {
  // Retain the survey-based roof, party-line joins and apron unchanged.
  const range = millRoadShop(front, shop, 0)
  return {
    ...range,
    wall: 'stock:#fffef5',
    extra(k, building, h) {
      range.extra!(k, building, h)
      wingRoof(k, wing, building.points)
    },
    facade(k, { a, b, w }) {
      if (!near(a, ...front)) {
        if (b[0] > a[0] && b[1] > a[1] && w > 3) service(k, wing, w)
        return true
      }
      const centres = bays.map((_, i) => w * ((i + 0.5) / bays.length - 0.5))
      masonry(k, w, centres.length ? centres : [0], downpipe)
      bays.forEach((bay, i) => k.at(centres[i], 0, 0, 0, () => oriel(k, bay)))
      if (stackAt !== undefined) {
        stack(k, stackAt, -2.12)
        stack(k, stackAt, -6.32)
      }
      for (const x of dormers) rearDormer(k, x)
      shop(k, w)
      return true
    },
  }
}

export type Paint = { body: string; shade: string; edge: string }

// The projecting cornice, console heads and vertical plinths survive on
// the two blue shopfronts and the green double front. Fancett's has a
// plainer, deeper blind over its transoms.
export function fascia(k: Kit, w: number, { body, shade, edge }: Paint, consoles = true) {
  panel(k, 0, 1.646, 0.016, w - 0.031, 3.409, shade)
  k.box(0, 3.064, 0.188, w - 0.067, 0.676, 0.364, body)
  k.box(0, 3.413, 0.241, w - 0.028, 0.098, 0.494, shade)
  panel(k, 0, 3.394, 0.492, w - 0.03, 0.024, edge)
  panel(k, 0, 2.765, 0.375, w - 0.091, 0.054, shade)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.123)
    k.box(x, 1.413, 0.153, 0.204, 2.935, 0.304, body)
    panel(k, x, 1.626, 0.311, 0.139, 2.097, shade)
    panel(k, x + s * 0.044, 1.626, 0.315, 0.018, 2.088, edge)
    k.box(x, 0.257, 0.192, 0.213, 0.615, 0.363, shade)
    panel(k, x, 0.517, 0.379, 0.207, 0.035, edge)
    if (consoles) {
      k.box(x, 3.093, 0.374, 0.211, 0.741, 0.224, body)
      k.tri([x - 0.106, 3.462, 0.488], [x + 0.106, 3.462, 0.488], [x, 3.61, 0.488], edge)
      for (const d of [-1, 1]) {
        strip(k, x + d * 0.101, 3.434, x, 3.546, 0.495, 0.034, shade)
        panel(k, x + d * 0.082, 3.115, 0.497, 0.037, 0.714, edge)
      }
      panel(k, x, 3.032, 0.492, 0.086, 0.451, shade)
    }
  }
}

export function field(k: Kit, x: number, y: number, z: number, w: number, h: number, paint: Paint) {
  panel(k, x, y, z, w, h, paint.shade)
  panel(k, x, y, z + 0.004, w - 0.039, h - 0.039, paint.body)
  panel(k, x, y + h / 2 - 0.007, z + 0.006, w, 0.014, paint.edge)
}
