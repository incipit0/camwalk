import { city, type Vec2 } from '../geo'
import { nearest } from './streetPlan'
import { eastFurniture } from './EastPaving'
import type { Kit } from './kit'
import { bicycle } from './furniture'

// OSM divides the gently curving shopping street into five ways, directed
// from St Andrew’s towards Bridge Street. Use a common centreline for the
// paving, drainage channels and street furniture so corners meet exactly.
const ways = ['w760780336', 'w147493283', 'w3993033', 'w3993125', 'w24446571']
const axis = ways.flatMap((id, i) => city.roads.find((f) => f.id === id)!.points.slice(i ? 1 : 0))
// End at the footways rather than the far carriageway. Trimming the two
// ends leaves the surveyed knots and all intermediate fittings untouched.
axis[0] = [289.43, -145.97]
axis[axis.length - 1] = [129.09, -414.23]
export function onSidneyStreet({ x, z }: { x: number; z: number }) {
  return (
    x > 118 &&
    x < 300 &&
    z < -137 &&
    z > -422 &&
    axis.some((pt, i) => i > 0 && nearest(x, z, axis[i - 1], pt) < (z < -241 ? 36 : 98))
  )
}
const spans = axis.slice(1).map(([x, z], i) => {
  const dx = x - axis[i][0],
    dz = z - axis[i][1],
    l = Math.hypot(dx, dz)
  return { l, nx: -dz / l, nz: dx / l }
})
let chain = 0
const knots = axis.map(([x, z], i) => {
  const a = spans[i - 1] ?? spans[0],
    b = spans[i] ?? a
  const d = 1 + a.nx * b.nx + a.nz * b.nz
  if (i) chain += a.l
  // The outside corner beside the tree is a mitred return onto Hobson.
  // Pull the eastern edge back along the street before joining the bend.
  // Keep the same offsets for the pavement, slots and kerb joints.
  const trim = i === 0 ? 1.128 : i === 1 ? 0.568 : 0
  return {
    x,
    z,
    nx: (a.nx + b.nx) / d,
    nz: (a.nz + b.nz) / d,
    trimX: trim * b.nz,
    trimZ: -trim * b.nx,
    along: chain,
    half: z < -242 ? 1.844 : z < -185 ? 2.66 : 2.4,
  }
})
function edgePoint(j: (typeof knots)[number], r: number, h: number): P {
  return [j.x + j.nx * r + Math.max(0, r) * j.trimX, h, j.z + j.nz * r + Math.max(0, r) * j.trimZ]
}
function beside(i: number, f: number, side: number): Vec2 {
  const a = knots[i],
    b = knots[i + 1],
    w = spans[i]
  return [a.x + f * (b.x - a.x) + w.nx * side, a.z + f * (b.z - a.z) + w.nz * side]
}
export const sidneyLights: Vec2[] = [
  beside(5, 0.39, 3.42),
  beside(7, 0.39, -4.18),
  beside(11, 0.46, 2.63),
  beside(14, 0.67, 2.58),
  beside(15, 0.27, -2.47),
]
const posts: { pos: Vec2; yaw: number }[] = []
function post(i: number, f: number, side: number) {
  const { nx, nz } = spans[i]
  posts.push({ pos: beside(i, f, side), yaw: Math.atan2(-nz, nx) })
}
for (const [i, f] of [
  [5, 0.35],
  [8, 0.64],
  [10, 0.44],
  [11, 0.78],
  [13, 0.37],
  [14, 0.87],
  [15, 0.13],
  [15, 0.86],
]) {
  for (const sign of [-1, 1]) post(i, f, sign * (knots[i].half + 0.31))
}
// Paired, square-section bollards outside the Market Passage corner.
for (const f of [0.15, 0.26]) post(12, f, -2.25)
const stands: Vec2[] = []
for (let j = 0; j < 6; j++) stands.push([216.95 + j * 0.55, -209.8 + j * 1.26])
type Obstacle = { pos: Vec2; r: number; h: number }
// CB2 8 is a George V Type C, with the two slots facing the shops.
// https://postboxmap.co.uk/postbox/69b9d30a73cb8e809db514fb
// The bench and post box are surveyed nodes. The remaining fittings follow
// the street photographs (sidney-south/27, 63, 102 and 132).
const pillar = city.pois.find((p) => p.id === 'n343563259')!.point
const bench = city.pois.find((p) => p.id === 'n11690938578')!.point
const fittingsYaw = Math.atan2(spans[5].nx, spans[5].nz)
const facadeYaw = Math.atan2(29.88, -18.04)
const streetBenches: Vec2[] = [bench, [236.62, -182.51]]
const refuse: Vec2 = [237.87, -180.69]
const parked: Vec2 = [227.2, -194.05]
function along([x, z]: Vec2, distance: number, yaw = fittingsYaw): Vec2 {
  return [x + distance * Math.cos(yaw), z - distance * Math.sin(yaw)]
}

function pillarBox(k: Kit) {
  const red = 'enamel:#df241e',
    shadow = 'enamel:#821d20',
    black = 'enamel:#302f33',
    lip = 'enamel:#de3026'
  // Each horizontal section is a short straight-sided oval, including the
  // stepped overhang and the black cast-iron foot.
  function rim(lo: number, hi: number, radius: number, finish: string) {
    const y = (lo + hi) / 2,
      h = hi - lo
    k.box(0, y, 0, 0.468, h, radius * 2, finish)
    for (const x of [-0.234, 0.234]) k.cyl(x, y, 0, radius, radius, h, finish, 32)
  }
  rim(0, 0.039, 0.287, '#141417')
  rim(0.039, 0.366, 0.278, black)
  rim(0.366, 0.388, 0.281, '#322d2e')
  rim(0.388, 1.315, 0.278, red)
  rim(1.315, 1.33, 0.288, shadow)
  rim(1.33, 1.355, 0.308, red)
  rim(1.355, 1.375, 0.333, '#a82224')
  rim(1.375, 1.41, 0.333, lip)
  rim(1.41, 1.436, 0.317, red)
  rim(1.436, 1.45, 0.277, lip)
  rim(1.45, 1.466, 0.23, red)
  for (const side of [-1, 1]) {
    k.box(0, 0.85, side * 0.278, 0.006, 0.914, 0.006, shadow)
    // Twin doors wrap just around the ends of the oval.
    const x = side * 0.176
    k.box(x, 0.842, 0.259, 0.342, 0.883, 0.047, shadow)
    k.box(x, 0.842, 0.262, 0.325, 0.87, 0.047, red)
    for (const y of [0.482, 1.199]) k.cyl(side * 0.339, y, 0.263, 0.014, 0.014, 0.092, '#ad2626', 8)
    k.box(x, 1.179, 0.289, 0.288, 0.069, 0.016, '#300f12')
    k.box(x, 1.178, 0.296, 0.264, 0.051, 0.008, '#140f11')
    k.box(x, 1.142, 0.292, 0.284, 0.012, 0.035, lip)
    k.box(x, 1.224, 0.306, 0.314, 0.029, 0.068, red, 0.13)
    k.box(x, 1.245, 0.294, 0.309, 0.016, 0.043, lip, 0.22)
    k.box(x, 0.987, 0.288, 0.178, 0.249, 0.014, shadow)
    k.box(x, 0.987, 0.296, 0.159, 0.231, 0.006, '#e1dfcf')
    k.box(x, 1.081, 0.301, 0.151, 0.029, 0.009, '#ac2121')
    for (let j = 0; j < 7; j++)
      k.box(x, 0.885 + j * 0.014, 0.301, j % 3 === 1 ? 0.118 : 0.132, 0.004, 0.004, '#554741')
    k.sign(x, 1.023, 0.302, 0.128, 0.062, side < 0 ? '9.00' : '7.00', '#f5f2e2', '#292324')
    k.box(side * 0.043, 0.852, 0.288, 0.033, 0.067, 0.014, shadow)
    k.cyl(side * 0.043, 0.856, 0.301, 0.011, 0.011, 0.014, 'metal:#938b65', 10, Math.PI / 2)
  }
  k.sign(-0.176, 0.74, 0.291, 0.132, 0.066, 'CB2 8', '#eae6d9', '#302e27')
  // Cast GR cypher and crown below the right-hand collection plate.
  k.at(0.176, 0.622, 0.291, 0, () => {
    const line = (a: number, b: number, c: number, d: number) => k.rod(a, b, 0, c, d, 0, 0.006, '#f14b38', 6)
    function arc(x: number, y: number, w: number, h: number, a: number, b: number) {
      for (let j = 0; j < 12; j++) {
        const u = a + ((b - a) * j) / 12,
          v = a + ((b - a) * (j + 1)) / 12
        line(x + w * Math.cos(u), y + h * Math.sin(u), x + w * Math.cos(v), y + h * Math.sin(v))
      }
    }
    arc(-0.048, 0, 0.039, 0.058, 0.52, Math.PI * 2)
    line(-0.009, 0, -0.009, -0.039)
    line(-0.03, 0, -0.002, 0)
    line(0.017, -0.057, 0.017, 0.057)
    arc(0.037, 0.028, 0.036, 0.029, -Math.PI / 2, Math.PI / 2)
    line(0.014, 0.057, 0.038, 0.057)
    line(0.014, 0, 0.038, 0)
    line(0.038, 0, 0.086, -0.056)
    line(-0.04, 0.077, 0.04, 0.077)
    for (const x of [-0.023, 0.023]) arc(x, 0.104, 0.022, 0.025, -0.81, Math.PI + 0.81)
    line(0, 0.081, 0, 0.155)
    line(-0.014, 0.144, 0.014, 0.144)
  })
}

function metalSeat(k: Kit) {
  const rim = 'metal:#353736'
  for (const end of [-1, 1]) {
    const x = end * 0.817
    k.box(x, 0.021, 0, 0.091, 0.042, 0.354, rim)
    k.box(x, 0.229, 0, 0.062, 0.423, 0.18, iron)
    k.box(x, 0.417, 0, 0.085, 0.035, 0.448, rim)
    for (const side of [-1, 1]) {
      k.box(end * 1.18, 0.445, side * 0.171, 0.032, 0.063, 0.094, rim)
      k.rod(x, 0.269, 0, x + end * 0.231, 0.423, side * 0.145, 0.016, rim)
    }
  }
  for (let i = 0; i < 12; i++)
    k.box(0, 0.456, -0.207 + i * 0.0375, 2.383, 0.035, 0.028, i % 3 ? 'metal:#79776d' : 'metal:#635f55')
  for (const z of [-0.174, 0.174]) k.box(0, 0.422, z, 2.38, 0.053, 0.036, iron)
}

function streetBins(k: Kit) {
  for (const sign of [-1, 1]) {
    const x = 0.289 * sign
    k.box(x, 0.427, 0, 0.551, 0.846, 0.498, 'metal:#383b38')
    k.box(x, 0.056, 0, 0.562, 0.107, 0.505, '#20211f')
    k.box(x, 0.868, 0, 0.567, 0.066, 0.511, '#41423d')
    k.box(x, 0.916, 0, 0.51, 0.041, 0.46, iron)
    for (const z of [-1, 1]) {
      k.box(x, 0.724, 0.25 * z, 0.391, 0.126, 0.017, '#111412')
      k.box(x, 0.795, 0.26 * z, 0.408, 0.017, 0.035, 'metal:#92896f')
      k.box(x, 0.592, 0.256 * z, 0.127, 0.082, 0.016, sign < 0 ? '#a2a18d' : '#478161')
      for (let j = 0; j < 10; j++) k.box(x - 0.225 + j * 0.05, 0.319, 0.249 * z, 0.013, 0.424, 0.013, iron)
    }
  }
}

export const sidneyFurniture: Obstacle[] = [
  ...eastFurniture,
  ...[-0.234, 0.234].map((d) => ({ pos: along(pillar, d), r: 0.302, h: 1.47 })),
  ...streetBenches.flatMap((b) =>
    [-0.9, -0.45, 0, 0.45, 0.9].map((d) => ({ pos: along(b, d), r: 0.283, h: 0.48 }))
  ),
  ...[-0.289, 0.289].map((d) => ({ pos: along(refuse, d), r: 0.336, h: 0.94 })),
  ...[-0.619, 0, 0.619].map((d) => ({ pos: along(parked, d, facadeYaw), r: 0.283, h: 1.09 })),
  ...posts.map(({ pos }) => ({ pos, r: 0.084, h: 1 })),
  ...sidneyLights.map((pos) => ({ pos, r: 0.126, h: 3.7 })),
  ...stands.map((pos) => ({ pos, r: 0.55, h: 1 })),
  { pos: [198.25, -282.72], r: 0.33, h: 1.1 },
  { pos: [212.5, -215.9], r: 0.63, h: 2.4 },
  { pos: [212.75, -214.7], r: 0.63, h: 2.4 },
]

type P = [number, number, number]
const iron = 'metal:#373733'

// Flush access panels in the flagstones. Match the service covers in the
// Clulow and Market Passage photographs, including the narrow lifting slots.
function accessCover(k: Kit, x: number, z: number, yaw: number, width: number, depth: number) {
  k.at(x, 0.032, z, yaw, () => {
    k.box(0, 0, 0, width, 0.01, depth, '#403c35')
    k.box(0, 0.004, 0, width - 0.028, 0.007, depth - 0.028, 'metal:#827a6f')
    k.box(0, 0.008, 0, width - 0.075, 0.006, depth - 0.075, 'stone:#90877a')
    for (const side of [-1, 1]) {
      const u = side * (width / 2 - 0.09)
      k.box(u, 0.01, 0, 0.06, 0.008, 0.12, iron)
      k.box(u, 0.013, 0, 0.022, 0.006, 0.082, '#171715')
    }
  })
}
export function sidneyPaving(k: Kit) {
  for (const [i, a] of knots.slice(0, -1).entries()) {
    const b = knots[i + 1],
      l = spans[i].l
    function band(
      side: number,
      left: number,
      right: number,
      y: number,
      finish: string,
      high = y,
      centre = false
    ) {
      const point = (j: typeof a, d: number, h: number): P => {
        const r = side * (j.half + d)
        return edgePoint(j, r, h)
      }
      const u = point(a, centre ? -2 * a.half - right : left, y),
        v = point(a, right, high)
      const w = point(b, right, high),
        s = point(b, centre ? -2 * b.half - right : left, y)
      const width = Math.hypot(right - left, high - y)
      const uv: Vec2[] = [
        [centre ? -a.half - right : 0, a.along],
        [centre ? a.half + right : width, a.along],
        [centre ? b.half + right : width, b.along],
        [centre ? -b.half - right : 0, b.along],
      ]
      k.tri(u, v, w, finish, [uv[0], uv[1], uv[2]])
      k.tri(u, w, s, finish, [uv[0], uv[2], uv[3]])
    }
    const north = a.z <= -240
    const trinity = i === 4 || i === 5
    band(1, 0, -0.127, 0.003, north ? 'pavers:#d4bdba' : 'cobble:#d1c7c2', 0.003, true)
    for (const side of [-1, 1]) {
      // One continuous cross section: flush channel, bevelled granite edge
      // and warm sandstone flags. No daylight below the kerb at grazing angles.
      const crossing = i < 3 ? (side === 1 ? 1.9 : 5.4) : north ? 3.95 : 7.64
      band(side, 0.13, crossing + 0.2, -0.028, 'pavement:#d3c4aa')
      band(side, -0.127, 0.018, 0.003, 'grate:#4d4841')
      band(side, 0.018, 0.018, 0.003, 'stone:#625c54', 0.028)
      band(side, 0.018, 0.031, 0.028, 'stone:#c5bca8', 0.038)
      band(side, 0.031, 0.195, 0.038, 'stone:#aca495', 0.033)
      band(side, 0.195, crossing, 0.033, north ? 'flags:#e7cfaf' : trinity ? 'flags:#eed6b0' : 'flags:#d4c6b1')
      // The grate shader filters the slot pattern in the distance.
      const n = Math.ceil(l / 0.853)
      for (let j = 0; j < n; j++) {
        const t = j / n
        const r = side * (a.half + (b.half - a.half) * t + 0.103)
        const [ax, , az] = edgePoint(a, r, 0),
          [bx, , bz] = edgePoint(b, r, 0)
        const x = ax + (bx - ax) * t,
          z = az + (bz - az) * t
        const yaw = Math.atan2(-spans[i].nz, spans[i].nx)
        k.box(x, 0.036, z, 0.184, 0.006, 0.009, '#696256', 0, yaw)
      }
    }
    if (l > 12) {
      const [x, z] = beside(i, 0.64, 0.71)
      k.cyl(x, 0.005, z, 0.308, 0.308, 0.013, iron, 24)
      for (let j = -4; j <= 4; j++)
        k.box(x + 0.054 * j, 0.014, z, 0.02, 0.01, 0.495 - Math.abs(j) * 0.03, '#55514b')
    }
  }
  // The front of the oval pillar box faces Boots. The datums are pavement
  // level here, rather than the lower level of the cobbled centre.
  k.at(pillar[0], 0.033, pillar[1], fittingsYaw + Math.PI, () => pillarBox(k))
  for (const [x, z] of streetBenches) k.at(x, 0.033, z, fittingsYaw, () => metalSeat(k))
  k.at(refuse[0], 0.033, refuse[1], fittingsYaw, () => streetBins(k))
  k.at(parked[0], 0.039, parked[1], facadeYaw + Math.PI / 2, () => {
    bicycle(k, '#212621', false)
    // The bicycle in 63.jpg has a pink saddle cover and an empty wire basket.
    k.at(0, 0.834, 0.585, 0, () => {
      const wire = 'metal:#5e5751'
      k.box(0, 0, 0, 0.317, 0.012, 0.231, wire)
      for (const side of [-1, 1]) {
        k.rod(side * 0.124, 0, 0, side * 0.024, -0.382, -0.049, 0.007, iron)
        for (const y of [0.05, 0.119, 0.177, 0.211]) {
          const x = 0.158 + y * 0.22,
            z = 0.116 + y * 0.17
          k.rod(-x, y, side * z, x, y, side * z, 0.004, wire, 5)
          k.rod(side * x, y, -z, side * x, y, z, 0.004, wire, 5)
        }
        for (let i = -6; i <= 6; i++) {
          k.rod(i * 0.026, 0, side * 0.116, i * 0.034, 0.211, side * 0.152, 0.003, wire, 5)
          k.rod(side * 0.158, 0, i * 0.019, side * 0.204, 0.211, i * 0.025, 0.003, wire, 5)
        }
      }
    })
    k.ball(0, 0.997, -0.243, 0.101, 0.033, 0.157, '#cf446d')
    k.rod(-0.037, 0.338, -0.086, -0.203, 0, -0.173, 0.009, iron)
  })
  accessCover(k, 231.59, -189.14, facadeYaw, 0.48, 0.38)
  accessCover(k, 230.54, -192.62, facadeYaw, 0.61, 0.54)
  accessCover(k, 226.16, -197.74, 1.865, 0.72, 0.578)
  accessCover(k, 227.01, -198.93, 1.865, 0.48, 0.48)
  // Recessed inspection covers outside 59 Sidney Street and Real Eating Co.
  accessCover(k, 201.93, -273.56, 1.866, 0.65, 0.56)
  accessCover(k, 199.01, -284.66, 1.89, 0.87, 0.64)
  for (const {
    pos: [x, z],
    yaw,
  } of posts) {
    if (z < -240) {
      // Ribbed cast posts in the northern pedestrian precinct.
      k.at(x, 0.033, z, yaw, () => {
        k.box(0, 0.183, 0, 0.144, 0.366, 0.144, iron)
        k.box(0, 0.635, 0, 0.112, 0.552, 0.112, 'metal:#1b1a18')
        for (let j = 0; j < 21; j++) {
          const w = 0.145 - 0.001 * j
          k.box(0, 0.364 + j * 0.026, 0, w, 0.019, w, iron)
        }
        k.box(0, 0.915, 0, 0.13, 0.024, 0.13, 'metal:#45423d')
      })
      continue
    }
    k.cyl(x, 0.431, z, 0.063, 0.089, 0.922, iron, 12)
    k.cyl(x, 0.162, z, 0.095, 0.115, 0.33, iron, 12)
    for (const y of [0.295, 0.34, 0.739, 0.84, 0.878]) k.cyl(x, y, z, 0.094, 0.094, 0.032, iron, 12)
    k.cyl(x, 0.773, z, 0.076, 0.076, 0.035, '#e4d5b3', 12)
    k.ball(x, 0.933, z, 0.08, 0.112, 0.08, iron)
  }
  for (const [j, [x, z]] of stands.entries())
    k.at(x, 0.018, z, 1.105, () => {
      for (const f of [-1, 1]) k.rod(0, 0, f * 0.379, 0, 0.792, f * 0.379, 0.026, iron)
      k.rod(0, 0.79, -0.38, 0, 0.79, 0.38, 0.028, iron)
      k.at(-0.153, 0, 0, 0.055 * (j % 3), () =>
        bicycle(k, ['#6b2c28', '#23282d', '#304e64', '#36413d', '#957963', '#393437'][j], j === 1 || j === 5)
      )
    })
}
