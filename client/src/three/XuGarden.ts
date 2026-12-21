import { rng } from '../art/pixel'
import { xuBench, xuFence, xuGardenSite, xuZhimo } from '../geo/xuZhimo'
import { type Kit, inSections, rigid, terrain } from './kit'

// Xu Zhimo Memorial Garden in the Grove, King's College, west of the Cam.
// Locations follow OSM footway w1053163073. Plant positions and dimensions
// are estimates from the designer's and potter's photographs.
// https://howardguest.co.uk/xu-zhimo-garden/
// https://matthewblakely.co.uk/commissions/
// https://matthewblakely.co.uk/wp-content/uploads/2018/08/garden-7.jpeg
// https://matthewblakely.co.uk/wp-content/uploads/2018/08/garden-1.jpeg
type V = [number, number, number]
type Random = ReturnType<typeof rng>
const tau = Math.PI * 2
const ivy = ['#7a99b2', '#7bada2', '#a1b7a5', '#70a29a', '#9baa95']
const sedge = ['#b3c9b5', '#dfe9be', '#f4edb8', '#cadba7', '#b6ce8a']
const bamboo = ['#9bbe89', '#c6d88d', '#82ad8f', '#c6d492', '#a3bd93']
const twig = '#564936'

// Project each plant once at its root. Cutting thousands of individual
// leaves at survey cell boundaries is expensive and bends the stems.
function rooted(k: Kit, x: number, z: number, paint: () => void) {
  rigid(k, k.ground(x, z), paint)
}

function quad(k: Kit, a: V, b: V, c: V, d: V, tint: string) {
  // The tapered ends of the two beds converge to a point.
  if (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2]) k.tri(a, b, c, tint)
  if (c[0] !== d[0] || c[1] !== d[1] || c[2] !== d[2]) k.tri(a, c, d, tint)
}

// The cutout of a real branch has its stem at u=0.33. Start every spray at
// that point and vary the lean of each frond so it has volume at eye level.
// All the leaves share a single alpha-tested Kit batch.
export function spray(
  k: Kit,
  r: Random,
  root: V,
  size: number,
  palette: string[],
  count: number,
  narrow = false
) {
  const [x, y, z] = root
  const phase = r(tau)
  for (let i = 0; i < count; i++) {
    const angle = phase + i * 2.39996
    const length = size * (0.61 + r(0.59))
    const u = length * Math.cos(angle),
      v = length * Math.sin(angle)
    const h = length * (0.29 + r(0.83) - (narrow ? 0.33 : 0))
    const spread = narrow ? 0.298 : 0.624
    const pitch = (r() - 0.5) * 0.55 * length
    const point = (along: number, across: number): V => [
      x + along * u - v * across * spread,
      y + h * along + pitch * across,
      z + along * v + u * across * spread,
    ]
    const a = point(0, -0.33),
      b = point(0, 0.67),
      c = point(1, 0.5),
      d = point(1, -0.5)
    const tint = 'xuLeaves:' + palette[Math.floor(r(palette.length))]
    k.tri(a, b, c, tint, [
      [0, 0],
      [1, 0],
      [1, 1],
    ])
    k.tri(a, c, d, tint, [
      [0, 0],
      [1, 1],
      [0, 1],
    ])
  }
}

function caneCluster(k: Kit, r: Random, x: number, z: number, height: number) {
  for (let i = 0; i < 6; i++) {
    const u = x + r(0.47) - 0.235,
      v = z + r(0.47) - 0.235
    const dx = r(0.94) - 0.47,
      dz = r(0.94) - 0.47
    const h = height * (0.72 + r(0.42))
    const tone = i % 3 ? '#6e763e' : '#9c924e'
    k.rod(u, -0.061, v, u + dx, h, v + dz, 0.017, tone, 6)
    for (let j = 2; j < 6; j++) {
      const t = j / 5
      const a = i * 2.91 + j * 2.39
      const bx = u + dx * t,
        bz = v + dz * t
      const top: V = [bx + 0.34 * Math.cos(a), h * t + 0.17, bz + 0.34 * Math.sin(a)]
      k.rod(bx, h * t - 0.061 * (1 - t), bz, ...top, 0.011, tone, 6)
      spray(k, r, top, 0.519, bamboo, 11, true)
    }
  }
}

function bloom(k: Kit, r: Random, x: number, z: number, y: number) {
  const top: V = [x + r(0.17) - 0.085, y, z + r(0.17) - 0.085]
  k.rod(x, 0, z, ...top, 0.006, '#586939', 6)
  for (let j = 0; j < 11; j++) {
    const a = j * 2.4
    const u = top[0] + Math.cos(a) * (0.026 + r(0.063)),
      v = top[2] + Math.sin(a) * (0.025 + r(0.059))
    const h = y + r(0.112)
    k.tri(top, [u - 0.004, h, v], [u + 0.004, h, v + 0.005], '#83934b')
    k.tri([u - 0.024, h, v], [u, h - 0.031, v + 0.027], [u + 0.021, h + 0.01, v], j % 2 ? '#eadfbe' : '#ceb185')
    k.tri([u, h, v + 0.03], [u, h - 0.02, v - 0.026], [u - 0.019, h + 0.016, v], '#f5edda')
  }
}

function sapling(k: Kit, r: Random, x: number, z: number, h: number) {
  const base: V = [x + 0.066, h * 0.39, z + 0.066]
  k.rod(x, -0.021, z, ...base, 0.026, twig, 7)
  for (let i = 0; i < 7; i++) {
    const t = i * 2.396
    const dx = 0.307 * h * Math.cos(t),
      dz = 0.307 * h * Math.sin(t)
    const fork: V = [x + dx * 0.45, h * (0.504 + r(0.187)), z + dz * 0.45]
    k.rod(...base, ...fork, 0.013, twig, 6)
    for (const s of [-1, 1]) {
      const tip: V = [x + dx + s * dz * 0.37, h * (0.72 + r(0.31)), z + dz - s * dx * 0.37]
      k.rod(...fork, ...tip, 0.008, twig, 6)
      spray(k, r, tip, h * 0.209, bamboo, 13)
    }
  }
}

// Two lobes of a disk either side of the sinuous poetry path. Keep the
// cut edges in step with the path width of 0.94 m measured along world Z.
function* beds(k: Kit, r: Random) {
  const radius = 2.01
  const curve = (x: number) => 0.47 * Math.sin((Math.PI * x) / radius)
  for (const side of [-1, 1]) {
    const at = (x: number, t: number, y: number): V => {
      const edge = Math.sqrt(Math.max(0, radius * radius - x * x))
      const inner = Math.min(edge, 0.47 + side * curve(x))
      return [x, y, side * (inner + (edge - inner) * t)]
    }
    for (let i = 0; i < 52; i++) {
      const x = radius * (i / 26 - 1),
        u = x + radius / 26
      if (side === -1) {
        quad(k, at(x, 0, 0), at(x, 1, 0), at(u, 1, 0), at(u, 0, 0), 'grass:#624732')
        for (let j = 0; j < 4; j++) {
          const p = at(x + r(u - x), 0.071 + r(0.85), 0.014)
          if (Math.hypot(p[0], p[2]) < radius - 0.079)
            rooted(k, p[0], p[2], () => spray(k, r, p, 0.142, ivy, 8))
        }
      } else {
        // Staggered pale setts with fine dark moss joints in the second lobe.
        quad(k, at(x, 0, 0), at(x, 1, 0), at(u, 1, 0), at(u, 0, 0), 'grass:#7a8058')
        for (let j = 0; j < 9; j++) {
          const t = j / 9 + 0.004,
            v = (j + 1) / 9 - 0.004
          const from = Math.max(-radius, x - (j % 2) * 0.038 + 0.003)
          const to = Math.min(radius, u - (j % 2) * 0.038 - 0.003)
          const tone = ['#cabfae', '#c9c6bc', '#b9b9b1', '#e2d9c9'][Math.floor(r(4))]
          quad(
            k,
            at(from, t, 0.012),
            at(from, v, 0.012),
            at(to, v, 0.012),
            at(to, t, 0.012),
            'portland:' + tone
          )
        }
      }
      if (i % 4 === 3) yield
    }
  }
  rooted(k, -0.482, 0.882, () => {
    k.cyl(-0.482, 0.01, 0.882, 0.31, 0.31, 0.031, '#443d32', 16)
    for (let i = 0; i < 17; i++)
      spray(k, r, [-0.482 + r(0.38) - 0.19, 0.026, 0.882 + r(0.38) - 0.19], 0.15, ivy, 8)
    sapling(k, r, -0.482, 0.882, 1.038)
  })
  rooted(k, 0.678, -0.926, () => sapling(k, r, 0.678, -0.926, 0.837))
}

// Seven ribbed jars by Matthew Blakely. The pale glaze incorporates ash
// from the old willow, with a black interior behind a flared porcelain rim.
function jar(k: Kit, x: number, z: number, h: number) {
  const rings: [number, number, string][] = [[-0.047, 0.146, '#787369']]
  for (let i = 0; i < 9; i++) {
    const y = i * 0.089 + 0.121
    const radius = 0.307 - 0.668 * (y - 0.538) ** 2
    rings.push([y - 0.014, radius, '#d1d7d1'], [y, radius + 0.009, '#b0b9ac'], [y + 0.014, radius, '#ecf1de'])
  }
  rings.push(
    [0.925, 0.145, '#dce3dc'],
    [0.95, 0.121, '#ebeadc'],
    [0.992, 0.156, '#d3d6c6'],
    [1, 0.147, '#f8f2e6'],
    [1, 0.119, '#dadac9'],
    [0.9, 0.104, '#242623']
  )
  const point = (index: number, a: number): V => {
    const [y, radius] = rings[index]
    return [x + Math.sin(a) * radius * h, h * y, z + Math.cos(a) * radius * h]
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      b = ((i + 1) * tau) / 16
    for (let j = 1; j < rings.length; j++)
      quad(k, point(j - 1, a), point(j - 1, b), point(j, b), point(j, a), 'enamel:' + rings[j][2])
    k.tri(point(rings.length - 1, a), point(rings.length - 1, b), [x, h * 0.878, z], '#1a211f')
  }
}

// The Crescent Moon bench faces the approach from the stone. Its verdigris
// seat, sandstone blocks and pebble fan are modelled in bench-local space.
function* crescent(k: Kit, r: Random) {
  const fan = (a: number): V => [Math.sin(a) * 1.13, -0.012, Math.cos(a) * 1.034 - 0.194]
  for (let i = 0; i < 24; i++)
    k.tri(
      [0, -0.012, -0.194],
      fan(((i - 12) * Math.PI) / 24),
      fan(((i - 11) * Math.PI) / 24),
      'aggregate:#d4b995'
    )
  const arc = (a: number, depth: number, y: number): V => [
    Math.sin(a) * (1.81 - depth),
    y,
    1.81 - Math.cos(a) * (1.81 - depth),
  ]
  const patina = 'enamel:#72aba2'
  for (let i = 0; i < 24; i++) {
    const a = (i - 12) * 0.046,
      b = a + 0.046
    quad(k, arc(a, -0.222, 0.481), arc(b, -0.222, 0.481), arc(b, 0.222, 0.481), arc(a, 0.222, 0.481), patina)
    for (const d of [-0.222, 0.222])
      quad(k, arc(a, d, 0.378), arc(b, d, 0.378), arc(b, d, 0.481), arc(a, d, 0.481), 'enamel:#527d74')
    const off = Math.sin(a * 12) * 0.105
    const mid = arc(a + 0.017, off + 0.018, 0.486)
    quad(
      k,
      arc(a - 0.035, off + 0.054, 0.483),
      mid,
      arc(b + 0.027, off - 0.056, 0.483),
      arc(a + 0.022, off - 0.025, 0.483),
      'metal:#4d887e'
    )
  }
  for (const side of [-1, 1]) {
    const [x, , z] = arc(side * 0.538, 0, 0)
    k.at(x, 0, z, -side * 0.538, () => {
      k.box(0, 0.178, 0, 0.38, 0.399, 0.464, 'portland:#c69e79')
      k.box(0, 0.406, 0, 0.377, 0.072, 0.464, 'portland:#d4b790')
      k.box(0, 0.459, 0, 0.377, 0.033, 0.464, 'portland:#d9bd92')
    })
  }
  for (let row = 0; row < 10; row++) {
    const radius = 0.11 + row * 0.076,
      n = Math.ceil(radius * 41)
    for (let j = 0; j < n; j++) {
      const a = ((j + 0.5) / n - 0.5) * Math.PI
      const x = radius * Math.sin(a),
        z = radius * Math.cos(a) - 0.068
      const tint = row % 3 === 2 ? '#525452' : r() < 0.5 ? '#d4c3ad' : '#ae967b'
      const high: V = [x, 0.01 + 0.004 * Math.sin(7 * a + row), z]
      for (let i = 0; i < 6; i++) {
        const p = (theta: number): V => [x + 0.04 * Math.cos(theta), -0.009, z + 0.039 * Math.sin(theta)]
        k.tri(high, p((i * tau) / 6), p(((i + 1) * tau) / 6), tint)
      }
    }
    yield
  }
}

// Split chestnut pales on the river side of the memorial. Irregular tops,
// two strands of dark wire and a looser hedge stand clear of the apron.
function palings(k: Kit, r: Random) {
  const [[x, z], [u, v]] = xuFence
  for (const y of [0.245, 1.018]) k.rod(x, y, z, u, y, v, 0.008, 'metal:#4f5048', 6)
  for (let i = 0; i <= 43; i++) {
    const t = i / 43,
      px = x + (u - x) * t,
      pz = z + (v - z) * t
    const h = 1.104 + r(0.183),
      w = 0.033 + r(0.027)
    const tint = ['#b3a897', '#9c9987', '#817c71', '#c3bca9'][i % 4]
    k.at(px, 0, pz, r(0.41) - 0.42, () => {
      const lean = r(0.077) - 0.038
      k.box(0, h / 2 - 0.016, 0, 0.041, h + 0.047, w, tint, lean)
      k.box(-0.021, h / 2 - 0.016, -0.006, 0.005, h * 0.945, 0.006, '#6d695e', lean)
    })
    if (i % 3 === 0) {
      rooted(k, px, pz, () => {
        for (let j = 0; j < 6; j++) spray(k, r, [px + 0.25 + r(0.27), j * 0.259 + r(0.182), pz], 0.387, ivy, 13)
        spray(k, r, [px - 0.127, 0, pz], 0.241, ivy, 13)
      })
    }
  }
}

// Resume each slice in its original terrain or local frame. Restore the
// Kit between slices, even when travel cancels a partially planted garden.
function* placed(work: Iterator<void>, place: (advance: () => void) => void) {
  let done = false
  const advance = () => {
    done = !!work.next().done
  }
  while (!done) {
    place(advance)
    if (!done) yield
  }
}

function* circle(k: Kit, r: Random) {
  yield* beds(k, r)
  for (const [x, z, h] of [
    [-4.025, -0.991, 0.661],
    [-3.821, -1.438, 0.505],
    [-4.076, 0.754, 0.523],
    [-3.853, 1.182, 0.728],
    [-2.936, 2.86, 0.573],
    [-0.783, 3.74, 0.555],
    [0.953, -3.799, 0.688],
  ]) {
    rooted(k, x, z, () => jar(k, x, z, h))
    yield
  }
  // The woodland edge opens at the two paths. Keep sight lines across
  // both planting beds, including the view through to the crescent seat.
  for (let i = 0; i < 108; i++) {
    const a = (i * tau) / 108
    if (a < 0.068 || a > 5.705 || (a > 4.05 && a < 4.747) || Math.abs(a - Math.PI) < 0.344) continue
    const x = Math.cos(a),
      z = Math.sin(a)
    const radius = 3.57 + r(0.168)
    rooted(k, radius * x, radius * z, () => {
      spray(k, r, [radius * x, 0, radius * z], 0.316, i % 4 ? ivy : sedge, 14, i % 4 === 0)
      if (i % 5 === 0) bloom(k, r, radius * x, radius * z, 0.43 + r(0.27))
    })
    for (let j = 0; j < 4; j++) {
      const d = 4.042 + r(0.479)
      rooted(k, d * x, d * z, () => spray(k, r, [d * x, 0.172 * j, d * z], 0.407 + r(0.174), ivy, 13))
    }
    yield
  }
  for (const [x, z, h] of [
    [-4.73, -1.5, 3.6],
    [-4.57, 0.297, 3.8],
    [-4.193, 2.991, 2.86],
    [-2.524, 4.352, 3.32],
    [2.987, 3.285, 2.918],
    [2.863, -3.788, 3.492],
  ]) {
    rooted(k, x, z, () => caneCluster(k, r, x, z, h))
    yield
  }
}

function* planting(k: Kit) {
  const r = rng(192808)
  palings(k, r)
  yield
  yield* placed(crescent(k, r), (paint) => k.at(xuBench[0], 0, xuBench[1], Math.PI / 2, paint))
  yield* placed(circle(k, r), (paint) => k.at(xuGardenSite.view[0], 0, xuGardenSite.view[1], 0, paint))
  // Low planting along the connectors, with gaps around the board and
  // the paving. The existing tree layer supplies the canopy overhead.
  for (const [x, z, u, v] of [
    [-266.14, 32.105, -265.297, 35.908],
    [-263.743, 32.435, -262.998, 35.787],
    [-259.398, 37.827, -257.831, 37.081],
    [-258.35, 39.915, -255.569, 38.809],
    [-255.317, 37.732, -253.385, 37.085],
    [-251.825, 37.409, -253.02, 38.719],
    [-256.93, 36.273, -255.946, 34.47],
    [-254.159, 33.754, -253.66, 32.295],
  ]) {
    const count = Math.ceil(Math.hypot(u - x, v - z) / 0.191)
    for (let i = 0; i < count; i++) {
      const t = i / count,
        a = x + t * (u - x),
        b = z + t * (v - z)
      rooted(k, a, b, () => {
        spray(k, r, [a, 0, b], 0.224 + r(0.197), i % 5 ? ivy : sedge, 13, i % 5 === 0)
        if (i % 4 === 1) spray(k, r, [a, 0.122, b], 0.363, ivy, 11)
        if (i % 7 === 0 && b > 34.4) bloom(k, r, a, b, 0.317 + r(0.14))
      })
    }
    yield
  }
  for (const [x, z, h] of [
    [-252.393, 37.81, 2.903],
    [-257.822, 35.913, 2.729],
    [-256.849, 39.507, 2.557],
  ])
    rooted(k, x, z, () => sapling(k, r, x, z, h))
  for (const [x, z, h] of [
    [-257.19, 34.836, 2.754],
    [-260.129, 34.516, 2.63],
    [-250.548, 35.985, 3.287],
  ])
    rooted(k, x, z, () => caneCluster(k, r, x, z, h))
  yield
  yield* woodlandEdge(k, r)
}

// Broad-leaved understorey between the paths and the mature trees. The
// two lines of sight from the entrance to the stone and bench stay open.
function* woodlandEdge(k: Kit, r: Random) {
  for (const [x, z, u, v, height] of [
    [-250.87, 36.28, -251.47, 40.023, 1.971],
    [-251.717, 40.05, -256.03, 41.811, 2.344],
    [-256.13, 41.718, -261.53, 44.258, 1.928],
    [-261.77, 44.433, -266.04, 44.021, 2.424],
    [-266.634, 43.042, -268.027, 38.627, 2.382],
    [-268.09, 38.433, -266.52, 34.61, 1.873],
    [-261.31, 34.526, -256.715, 34.556, 1.623],
  ]) {
    const count = Math.ceil(Math.hypot(u - x, v - z) / 0.583)
    for (let i = 0; i < count; i++) {
      const t = (i + 0.43) / count
      const a = x + t * (u - x) + r(0.28) - 0.14,
        b = z + t * (v - z) + r(0.28) - 0.14
      const h = height * (0.72 + r(0.44))
      rooted(k, a, b, () => {
        const top: V = [a + r(0.36) - 0.18, h, b + r(0.36) - 0.18]
        k.rod(a, -0.037, b, ...top, 0.019, twig, 6)
        for (let j = 0; j < 5; j++) {
          const f = (j + 1) / 5
          const angle = i * 2.39996 + j * 2.39996
          const side: V = [a + (top[0] - a) * f, h * f, b + (top[2] - b) * f]
          const tip: V = [side[0] + Math.cos(angle) * 0.331, side[1] + 0.128, side[2] + Math.sin(angle) * 0.331]
          k.rod(...side, ...tip, 0.011, twig, 6)
          spray(k, r, tip, 0.538, ivy, 9)
        }
        spray(k, r, [a, 0, b], 0.571, ivy, 13)
      })
      if (i % 4 === 3) yield
    }
  }
  // Irregular low tufts up to the grass pocket left for the plaque.
  for (let i = 0; i < 38; i++) {
    const x = -253.926 + r(2.132),
      z = 36.726 + r(0.821)
    rooted(k, x, z, () => spray(k, r, [x, 0, z], 0.187 + r(0.159), i % 3 === 0 ? sedge : ivy, 11, i % 3 === 0))
  }
  for (let i = 0; i < 32; i++) {
    const x = -254.744 + 1.148 * r(),
      z = 35.591 + 0.724 * r()
    rooted(k, x, z, () => spray(k, r, [x, -0.019, z], 0.059 + r(0.043), i % 4 === 0 ? sedge : ivy, 8))
  }
  yield
  for (const [x, z, u, v, height] of [
    [-253.587, 32.011, -255.742, 33.608, 0.25],
    [-254.312, 31.877, -257.215, 33.59, 0.29],
    [-250.16, 31.71, -250.821, 34.847, 0.189],
    [-254.346, 36.293, -255.487, 38.046, 0.171],
    [-266.5, 38.153, -266.601, 40.686, 0.21],
  ]) {
    for (let i = 0; i < 22; i++) {
      const t = i / 22
      const a = x + (u - x) * t + r(0.27) - 0.135
      const b = z + (v - z) * t + r(0.28) - 0.14
      rooted(k, a, b, () => spray(k, r, [a, -0.021, b], height * (0.565 + r(0.68)), i % 4 ? ivy : sedge, 11))
    }
    yield
  }
  // Fine arching blades of the lighter clumps at the foot of the jars.
  for (const [x, z] of [
    [-265.875, 38.17],
    [-265.692, 37.943],
    [-265.882, 40.691],
    [-265.692, 40.936],
    [-266.736, 39.762],
  ]) {
    rooted(k, x, z, () => {
      for (let i = 0; i < 32; i++) {
        const a = i * 2.399963,
          span = 0.131 + r(0.131),
          h = 0.118 + r(0.09)
        const u = Math.cos(a),
          v = Math.sin(a)
        const at = (t: number, side: number): V => [
          x + u * t * span - v * side,
          h * (3.86 * t - 3.533 * t * t),
          z + v * t * span + u * side,
        ]
        const shade = i % 3 === 0 ? '#b6ba78' : '#80954b'
        quad(k, at(0, -0.007), at(0, 0.007), at(0.366, 0.007), at(0.366, -0.007), shade)
        quad(k, at(0.366, -0.007), at(0.366, 0.007), at(0.672, 0.006), at(0.672, -0.006), shade)
        k.tri(at(0.672, -0.006), at(0.672, 0.006), at(1, 0), shade)
      }
    })
  }
  for (const [x, z, u, v] of [
    [-251.057, 34.641, -252.129, 39.156],
    [-254.751, 36.062, -252.024, 36.933],
    [-256.831, 39.066, -260.118, 40.034],
    [-265.536, 38.011, -265.087, 36.436],
  ]) {
    const d = Math.hypot(u - x, v - z),
      n = (v - z) / d,
      m = (x - u) / d
    const a: V = [x, -0.009, z],
      b: V = [x + n, -0.009, z + m]
    const c: V = [u + n, -0.009, v + m],
      e: V = [u, -0.009, v]
    k.tri(a, b, c, 'litter:#cdb793', [
      [0, 0],
      [0, 1],
      [d / 8, 1],
    ])
    k.tri(a, c, e, 'litter:#cdb793', [
      [0, 0],
      [d / 8, 1],
      [d / 8, 0],
    ])
  }
}

// The low black board is on the right of the stone when approaching from
// King's Bridge. The text is a short account of the original garden notice.
function notice(k: Kit) {
  const { view, yaw, board } = xuZhimo
  // Keep the notice and its lettering in a single rigid frame.
  k.at(view[0], 0, view[1], yaw, () => {
    k.at(board.x, k.ground(board.x, board.z), board.z, -0.13, () => {
      const h = board.height - 0.107
      const metal = 'metal:#282c30'
      for (const side of [-1, 1]) {
        const x = side * board.width * 0.36
        k.box(x, 0.221, -0.018, 0.021, 0.46, 0.022, metal)
        for (const y of [h - 0.071, h + 0.071])
          k.cyl(x, y, 0.015, 0.006, 0.006, 0.009, 'metal:#c5c6c2', 10, Math.PI / 2)
      }
      k.box(0, h, 0, board.width, 0.214, 0.019, '#262a32')
      const lines = [
        'In memory of Chinese poet Xu Zhimo (1897–1931)',
        'who studied at King’s in 1921–1922. Lines from',
        '“A Second Farewell to Cambridge”.',
      ]
      for (const [j, text] of lines.entries()) {
        const w = j === 2 ? 0.422 : 0.627
        k.sign((w - 0.627) / 2, h + (1 - j) * 0.041, 0.012, w, 0.04, text, '#262a32', '#eeefe6', 0, {
          font: 'Georgia,serif',
          weight: 600,
          height: 0.84,
          pixelsPerMetre: 1750,
        })
      }
    })
  })
}

const [x, z] = xuZhimo.view
export const xuDistrict = {
  x,
  z,
  radius: 208,
  distance: (u: number, v: number) => Math.hypot(u - x, v - z),
  ...inSections(function* (k: Kit) {
    yield* placed(planting(k), (paint) => terrain(k, paint))
    notice(k)
  }),
}
