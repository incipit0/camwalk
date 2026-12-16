import { city, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { length, yawOf } from './streetPlan'

// The north and south edges of the passage vary independently. In particular
// the cinema is angled away from the backs of the Sidney Street shops.
// https://theedkins.co.uk/jo/walks/lahobson2b.jpg (west)
// https://theedkins.co.uk/jo/walks/lahobson3b.jpg (east)
const outline = (id: string) => city.buildings.find((b) => b.id === id)!.points
const books = outline('w135595983').slice(1, 6)
const shop = outline('w1047150809')
const cinema = outline('w1047150810')
const south = [shop[2], shop[1], cinema[1], cinema[2]]
const iron = 'metal:#383839',
  zinc = 'metal:#797974',
  soot = 'metal:#222124'
// Deep enough to cover the generic projecting sills, architraves and drip edges.
const face = 0.336
function distancePoint(a: Vec2, b: Vec2, d: number, n: number): Vec2 {
  const yaw = yawOf(a, b)
  return [a[0] + d * Math.cos(yaw) + n * Math.sin(yaw), a[1] - d * Math.sin(yaw) + n * Math.cos(yaw)]
}

// Survey July 2024. The pair of bins is against the wall at the western
// end of the cinema, leaving the opposite side and the public route clear.
const bins = [0.16, 2.375].map((d, i) => ({
  pos: distancePoint(south[1], south[2], d, -face - 0.506),
  yaw: yawOf(south[2], south[1]) + (i ? 0.027 : -0.024),
  body: i ? '#a42d62' : '#b71d25',
  lid: i ? 'metal:#29272b' : 'metal:#565657',
}))
export const hobsonBins = bins.flatMap(({ pos: [x, z], yaw }) =>
  [-0.326, 0.326].map((d) => ({
    pos: [x + d * Math.cos(yaw), z - d * Math.sin(yaw)] as Vec2,
    r: 0.423,
    h: 1.313,
  }))
)

function refuse(k: Kit) {
  for (const {
    pos: [x, z],
    yaw,
    body,
    lid,
  } of bins)
    k.at(x, 0, z, yaw, () => {
      k.box(0, 0.637, 0, 1.093, 0.879, 0.754, body)
      k.box(0, 0.188, 0, 0.999, 0.083, 0.7, body)
      k.box(0, 1.077, 0, 1.222, 0.069, 0.85, body)
      k.box(0, 1.124, 0, 1.204, 0.052, 0.839, lid)
      k.box(0, 1.195, 0, 1.154, 0.132, 0.568, lid)
      for (const s of [-1, 1]) {
        k.box(0, 1.18, s * 0.343, 1.144, 0.052, 0.213, lid, s * 0.62)
        k.box(s * 0.563, 0.831, 0, 0.048, 0.124, 0.558, body)
        k.box(s * 0.569, 0.81, 0, 0.082, 0.082, 0.312, lid)
        k.box(s * 0.552, 0.984, 0, 0.024, 0.072, 0.223, '#cfab52')
        k.box(s * 0.549, 0.619, 0, 0.018, 0.178, 0.324, '#d2cabe')
        for (const t of [-1, 1]) {
          k.cyl(s * 0.437, 0.086, t * 0.287, 0.085, 0.085, 0.061, soot, 12, 0, 0, Math.PI / 2)
          k.cyl(s * 0.437, 0.086, t * 0.287, 0.044, 0.044, 0.082, zinc, 10, 0, 0, Math.PI / 2)
          k.box(s * 0.445, 0.525, t * 0.378, 0.05, 0.627, 0.034, body)
        }
      }
      k.box(0, 0.694, 0.38, 0.601, 0.24, 0.018, '#cec8be')
      for (let j = 0; j < 3; j++)
        k.box(-0.082, 0.752 - j * 0.056, 0.393, j === 0 ? 0.357 : 0.238, j === 0 ? 0.04 : 0.022, 0.013, iron)
    })
}

function paving(k: Kit) {
  type P = [number, number, number]
  const point = ([x, z]: Vec2): P => [x, 0, z]
  const uv = ([x, , z]: P): Vec2 => [x, -z]
  const tri = (a: P, b: P, c: P, col: string) => k.tri(a, b, c, col, [uv(a), uv(b), uv(c)])
  // Same height throughout. Each joint is a flush bitumen seam, not a kerb.
  const band = (a: P, b: P, c: P, d: P, col: string) => {
    tri(a, b, c, col)
    tri(a, c, d, col)
  }
  const ground = 'asphalt:#a5a39f',
    concrete = 'plaster:#a9a59b'
  // Offsets along the respective edges, meeting at the bisector of each bend.
  function edge(path: Vec2[], side: number) {
    const norm = path.slice(1).map((q, i) => {
      const angle = yawOf(path[i], q)
      return [Math.sin(angle) * side, Math.cos(angle) * side]
    })
    const lip = path.map(([x, z], i) => {
      const a = norm[i - 1] ?? norm[0],
        b = norm[i] ?? a
      const scale = 1 / (1 + a[0] * b[0] + a[1] * b[1])
      return (d: number): P => [x + scale * (a[0] + b[0]) * d, 0, z + scale * (a[1] + b[1]) * d]
    })
    const seam = face + (side > 0 ? 0.374 : 0.408)
    for (let i = 1; i < lip.length; i++) {
      const a = lip[i - 1],
        b = lip[i]
      band(a(0), a(seam), b(seam), b(0), concrete)
      band(a(seam), a(seam + 0.031), b(seam + 0.031), b(seam), '#433f3c')
    }
    return lip.map((p) => p(seam + 0.031))
  }
  const left = edge(books, 1),
    right = edge(south, -1)
  // Keep all thresholds and the crossing onto Hobson Street outside the
  // stock walls. Their ends are not square to the axis of the lane.
  const start: P = [216.04, 0.008, -256.586],
    opposite: P = [217.18, 0.008, -253.39],
    flags = 'flags:#c0b9ae'
  tri(start, point(books[0]), left[0], flags)
  band(start, left[0], right[0], opposite, flags)
  tri(opposite, right[0], point(south[0]), flags)
  tri(left[0], left[1], right[0], ground)
  tri(left[1], right[1], right[0], ground)
  tri(left[1], left[2], right[1], ground)
  tri(left[2], left[3], right[1], ground)
  tri(left[3], right[2], right[1], ground)
  tri(left[3], left[4], right[2], ground)
  tri(left[4], right[3], right[2], ground)
  const end: P = [273.41, 0, -275.07],
    other: P = [273.85, 0, -272.19]
  tri(point(books[4]), end, left[4], ground)
  band(left[4], end, other, right[3], ground)
  tri(right[3], other, point(south[3]), ground)
}

function rainPipe(k: Kit, u: number, h: number) {
  k.cyl(u, h / 2, 0.086, 0.059, 0.059, h, soot, 10)
  k.cyl(u, 0.277, 0.086, 0.079, 0.08, 0.548, iron, 10)
  for (let y = 0.56; y < h - 0.2; y += 2.286) {
    k.cyl(u, y, 0.086, 0.078, 0.073, 0.068, iron, 10)
    k.box(u, y, 0.028, 0.235, 0.057, 0.083, soot)
  }
}

function vent(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y, 0.024, w + 0.11, h + 0.08, 0.071, iron)
  k.box(x, y, 0.065, w, h, 0.027, soot)
  const n = Math.ceil(h / 0.078)
  for (let j = 0; j < n; j++)
    k.box(x, y - h / 2 + ((j + 0.5) * h) / n, 0.088, w, 0.032, 0.068, 'metal:#535251', 0.367)
}

function door(k: Kit, x: number, w: number, h: number) {
  k.box(x, h / 2, 0.018, w + 0.129, h + 0.063, 0.079, soot)
  k.box(x, h / 2, 0.061, w - 0.07, h - 0.067, 0.027, 'metal:#363537')
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 2, h / 2, 0.067, 0.079, h, 0.113, iron)
    if (w > 1.8) k.box(x + s * 0.019, h / 2, 0.083, 0.026, h, 0.053, soot)
    for (const y of [0.297, 1.261, h - 0.236])
      k.cyl(x + s * (w / 2 - 0.047), y, 0.094, 0.017, 0.017, 0.157, zinc)
  }
  k.box(x, h, 0.072, w + 0.141, 0.081, 0.136, iron)
  k.box(x + 0.09, 1.09, 0.092, 0.052, 0.175, 0.024, zinc)
  k.rod(x + 0.09, 1.137, 0.142, x + 0.226, 1.137, 0.142, 0.022, zinc)
}

// Shallow steel escape platforms, including the curved masonry over each door.
function balcony(k: Kit, x: number, y: number, w: number) {
  k.at(x, y, 0, 0, () => {
    k.box(0, 1.047, 0.018, w - 0.242, 2.155, 0.059, 'glass:#718289')
    const half = (w - 0.246) / 2
    for (let i = 0; i < 12; i++) {
      const theta = ((i + 0.5) * Math.PI) / 12
      k.box(
        half * Math.cos(theta),
        2.102 + half * Math.sin(theta),
        0.022,
        0.074,
        half * 0.277,
        0.052,
        'brick:#e7cab3',
        0,
        0,
        theta
      )
      k.box(
        0,
        2.103 + ((i + 0.5) * half) / 12,
        0.016,
        2 * half * Math.sqrt(1 - ((i + 0.5) / 12) ** 2),
        half / 12 + 0.002,
        0.052,
        'glass:#718289'
      )
    }
    k.box(0, 1.152, 0.065, 0.052, 2.32, 0.067, iron)
    for (const h of [1.337, 2.104]) k.box(0, h, 0.069, w - 0.201, 0.067, 0.066, iron)
    k.box(0, 0, 0.376, w, 0.104, 0.752, soot)
    for (const s of [-1, 1]) {
      k.rod(s * (w / 2 - 0.065), -0.427, 0.008, s * (w / 2 - 0.065), -0.054, 0.621, 0.036, iron)
      for (const h of [0.11, 0.936]) k.box((s * w) / 2, h, 0.382, 0.028, 0.037, 0.774, iron)
      for (let i = 0; i <= 4; i++) k.box((s * w) / 2, 0.493, i * 0.19, 0.027, 0.923, 0.026, iron)
    }
    for (const h of [0.104, 0.834, 0.946]) k.box(0, h, 0.76, w, 0.033, 0.034, iron)
    for (let i = -3; i <= 3; i++) k.box((w * i) / 8, 0.489, 0.76, 0.022, 0.918, 0.022, iron)
    for (const s of [-1, 1]) k.rod(-s * 0.289, 0.128, 0.76, s * 0.289, 0.827, 0.76, 0.015, iron)
  })
}

export function hobsonsPassage(k: Kit) {
  paving(k)
  refuse(k)
  function wall(a: Vec2, b: Vec2, height: number, tint: string, paint: (w: number) => void) {
    const w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(w / 2, height / 2, face / 2 - 0.007, w + 0.045, height + 0.06, face + 0.014, tint)
      k.box(w / 2, height - 0.061, 0.305, w, 0.128, 0.218, iron)
      k.at(0, 0, face, 0, () => paint(w))
    })
  }
  wall(books[0], books[1], 11.024, 'stock:#c0b398', () => {
    door(k, 3.78, 2.17, 2.82)
    rainPipe(k, 5.49, 11)
    for (const x of [1.652, 4.506, 7.389]) balcony(k, x, 3.97, 1.419)
  })
  wall(books[1], books[2], 11.045, 'stock:#aaa08f', () => vent(k, 0.964, 2.061, 0.653, 0.862))
  wall(books[2], books[3], 11.044, 'stock:#cbbca6', (w) => {
    k.box(w * 0.646, 2.01, 0.009, w * 0.708, 4.052, 0.029, 'brick:#cca892')
    for (let row = 1; row < 51; row += 2) {
      const d = row % 9 === 1 ? 0.189 : 0.102
      k.box(w * 0.292 - d / 2, (row + 0.5) / 13, 0.011, d, 0.073, 0.024, 'brick:#bd9b84')
    }
    k.box(w * 0.756, 3.546, 0.072, w * 0.485, 0.641, 0.102, iron)
    door(k, 5.858, 2.39, 3.042)
    door(k, 8.491, 1.205, 2.445)
    rainPipe(k, 7.44, 11)
    for (const y of [4.002, 7.469]) for (const x of [2.266, 5.718, 9.184]) balcony(k, x, y, 1.687)
  })
  wall(books[3], books[4], 11.027, 'brick:#c59e8a', (w) => {
    for (const x of [1.558, 4.718, 8.051, 11.35, 14.623, 17.921, 21.154, 24.438]) {
      balcony(k, x, 3.856, 1.415)
      if (x < 15) balcony(k, x, 7.342, 1.42)
    }
    for (const x of [1.534, 8.154, 12.339, 18.541, 24.362]) door(k, x, 1.834, 2.758)
    for (const x of [3.674, 9.553, 16.105, 22.802, w - 0.289]) rainPipe(k, x, 11)
    vent(k, 5.341, 1.419, 1.716, 2.538)
    k.box(w - 0.647, 1.84, 0.028, 1.284, 3.68, 0.147, 'plaster:#ddd6c9')
    for (const x of [2.913, 16.453]) {
      k.rod(x, 5.358, 0.01, x, 5.358, 1.327, 0.029, iron)
      k.rod(x, 5.026, 0.022, x, 5.358, 0.764, 0.023, iron)
      k.box(x, 5.364, 1.426, 0.318, 0.153, 0.493, zinc)
      k.box(x, 5.277, 1.43, 0.279, 0.028, 0.421, '#e6e5d0')
    }
  })
  wall(south[1], south[0], 11.994, 'stock:#ad9a84', (w) => {
    k.box(5.613, 1.713, 0.024, 10.591, 3.47, 0.084, 'plaster:#aaa494')
    k.box(w / 2, 0.163, 0.062, w, 0.331, 0.031, 'stone:#77756d')
    for (const x of [2.026, 4.227, 6.14, 8.046]) vent(k, x, 1.847, 1.419, 0.914)
    for (const x of [0.2, 9.357, 14.72]) rainPipe(k, x, 11.95)
    door(k, 11.834, 1.18, 2.54)
  })
  for (let i = 2; i < south.length; i++) {
    wall(south[i], south[i - 1], 11.994, 'stock:#c9baa2', (w) => {
      k.box(w / 2, 0.532, 0.017, w, 1.097, 0.049, 'stock:#433f3b')
      k.box(w / 2, 3.92, 0.052, w, 0.067, 0.108, iron)
      for (let x = 1.446; x < w - 0.5; x += 5.784) {
        rainPipe(k, x, 11.944)
        if (x < w - 2.72) vent(k, x + 1.684, 2.621, 1.38, 0.731)
        k.box(x + 0.341, 3.228, 0.174, 0.462, 0.21, 0.291, zinc)
      }
      for (let x = 1.934; x < w - 0.55; x += 2.661) k.box(x, 5.635, 0.012, 0.813, 1.348, 0.042, 'glass:#656561')
    })
  }
}
