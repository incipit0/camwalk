import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import type { Kit } from '../kit'
import { pavementEdge } from '../pavementEdge'
import { collegeReturn, localFootway, roadSection } from './footways'
import { streetSections } from '../streetSections'

// https://greatercambridgeplanning.org/media/l5ffwrjg/st-andrew-s-street.pdf#page=2
// St Andrew's Street Historic Core Appraisal (2015), pp. 2–4 and the
// 5 Jan 2018 reverse view towards St Andrew's House. The unmapped kerb
// widths and paint are estimates. Keep the three mapped traffic axes and
// the w947874750 contraflow in the road, with no raised flags across them.
type P = [number, number, number]
const stone = 'stone:#aaa394'
const flags = 'pavement:#cbc5b9'
const asphalt = 'asphalt:#94928e'
const white = 'marking:#dbd8ca'
const height = (p: P, y: number): P => [p[0], y, p[2]]
const mix = (a: P, b: P, t: number): P => [
  a[0] + t * (b[0] - a[0]),
  a[1] + t * (b[1] - a[1]),
  a[2] + t * (b[2] - a[2]),
]
const section = (id: string) => roadSection(region.roads.find((f) => f.id === id)!, 0)
const emmanuel = section('w947874751')
const andrew = section('w43407810')
const south = section('w147495430')
// Local u goes up Emmanuel Street, v towards the bank (north-west).
const at = (u: number, v: number, y = 0): P => [
  379 + (17.2 * u - 17 * v) / emmanuel.d,
  y,
  -4.3 - (17 * u + 17.2 * v) / emmanuel.d,
]
const plan = ([x, , z]: P): Vec2 => [x, z]
const lip = (section: ReturnType<typeof roadSection>, s: number, off = 0, y = 0.03): P =>
  section.point(s / section.d, -section.half - off, y)
const back = (s: number) =>
  lip(s < andrew.d ? andrew : south, s < andrew.d ? s : s - andrew.d, localFootway, 0.066)

export function emmanuelStreet(k: Kit, start: P, end: P, cap: P, wall: P) {
  function band(a: P, b: P, c: P, d: P, mat: string) {
    k.tri(a, b, c, mat)
    k.tri(a, c, d, mat)
  }
  function rim(a: P, b: P, low = -0.009) {
    const p = height(a, low),
      q = height(b, low)
    if (k.groundWall) k.groundWall(p, a, b, q, 'stone:#736d62')
    else band(p, a, b, q, 'stone:#736d62')
  }

  // Carry the bank-side flags around the corner, outside the curve of
  // the contraflow. Close the carriageway fan on the actual regional lip.
  const bank = (s: number, r = 0, y = 0.03) => emmanuel.point(s / emmanuel.d, emmanuel.half + r, y)
  const edge = [
    height(end, 0.029),
    at(8.09, 14.02, 0.046),
    at(8.69, 12.12, 0.008),
    at(10.15, 9.63, 0.008),
    at(12.55, 6.58, 0.046),
    at(15.61, 4.49, 0.046),
    bank(4.6),
    bank(0),
  ]
  const inner: P[] = [
    wall,
    [383.16, 0.036, -24.2],
    [385.14, 0.04, -23.44],
    at(18.28, 8.97, 0.043),
    at(19.02, 8.47, 0.044),
    at(20.92, 7.04, 0.049),
    at(22.71, 5.64, 0.056),
    bank(0, localFootway, 0.066),
  ]
  const kerbs = streetSections(edge.map(plan)).map((s, i) => s.point(-0.168, edge[i][1] - 0.002))
  kerbs[0] = cap
  kerbs[kerbs.length - 1] = bank(0, 0.17, 0.03414)
  const [x, , z] = bank(0)
  const [u, , v] = bank(emmanuel.d)
  const distance = ([a, , b]: P) => (a - x) * (v - z) - (b - z) * (u - x)
  const foot = mix(start, end, distance(start) / (distance(start) - distance(end)))
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1],
      b = edge[i],
      c = kerbs[i - 1],
      d = kerbs[i]
    if (i < edge.length - 1) k.tri(foot, height(a, -0.006), height(b, -0.006), asphalt)
    rim(a, b)
    band(a, b, d, c, stone)
    band(c, d, inner[i], inner[i - 1], 'flags:#ccbeaa')
    if (i >= 3) pavementEdge(k, inner[i - 1], inner[i])
  }

  // A single quadratic return carries the granite, gutter and both
  // yellow strokes. Lower the apron at the Emmanuel Street crossing.
  const east = (s: number, r = 0, y = 0.03) => lip(emmanuel, emmanuel.d - s, r, y)
  const front = (s: number, r = 0, y = 0.03) => lip(andrew, s, r, y)
  const curve = (t: number, r: number, y: number) =>
    mix(mix(east(3.4, r, y), east(0, r, y), t), mix(east(0, r, y), front(3.4, r, y), t), t)
  const grass: P[] = [
    [393.6, 0.068, -8.8],
    [389.2, 0.068, -4.6],
    [388.6, 0.068, -1.9],
    [389.3, 0.068, 1.9],
    [401.5, 0.068, 24.5],
    [414.8, 0.068, 47.4],
    [417.4, 0.068, 51.8],
    [436.2, 0.068, 84.6],
  ]
  // Negative stations measure back along Emmanuel Street. Inside the
  // bend, use curve fractions. Resume metres along St Andrew's Street.
  const turns: [number, number, P][] = [
    [-emmanuel.d, 0.03, east(emmanuel.d, localFootway, 0.066)],
    [-12, 0.052, grass[0]],
    [-8, 0.052, mix(grass[0], grass[1], 0.6)],
    [-6.9, 0.006, grass[1]],
    [-4.2, 0.006, mix(grass[1], grass[2], 0.4)],
    [-3.4, 0.05, mix(grass[1], grass[2], 0.55)],
    ...[0.2, 0.4, 0.6, 0.8].map((t): [number, number, P] => [
      t,
      0.05,
      mix(grass[1], grass[2], 0.55 + 0.45 * t),
    ]),
    [3.4, 0.05, grass[2]],
    [collegeReturn, 0.03, back(collegeReturn)],
  ]
  const point = (s: number, r: number, h: number) =>
    s < 0 ? east(-s, r, h) : s < 1 ? curve(s, r, h) : front(s, r, h)
  for (let i = 1; i < turns.length; i++) {
    const [s, h, p] = turns[i - 1],
      [t, H, q] = turns[i]
    const a = point(s, 0, h),
      b = point(t, 0, H),
      c = point(s, 0.17, h + 0.00414),
      d = point(t, 0.17, H + 0.00414)
    rim(a, b)
    band(a, c, d, b, stone)
    // Split the broad fan so its walking support follows the grade
    // behind the kerb where the lawn turns away.
    if (s >= -3.4 && t <= 3.4) {
      const m = mix(c, p, 0.5),
        n = mix(d, q, 0.5)
      band(c, m, n, d, flags)
      band(m, p, q, n, flags)
    } else band(c, p, q, d, flags)
    if (i < turns.length - 1) pavementEdge(k, p, q)
    if (s >= -3.4 && t <= 3.4) k.tri(east(0, 0, -0.006), height(a, -0.006), height(b, -0.006), asphalt)
    for (const [r, R, m, y] of [
      [-0.145, 0, 'asphalt:#7a7771', -0.003],
      [-0.231, -0.185, 'marking:#ccb15e', 0.001],
      [-0.347, -0.301, 'marking:#ccb15e', 0.001],
    ] as const)
      band(point(s, r, y), point(s, R, y), point(t, R, y), point(t, r, y), m)
  }
  // Back of the regional flags to the Front Slips railings. The opening
  // in the lawn follows the private w161131108 drive to the lodge wall.
  // Do not change the public approach or the grass on either side.
  const join = back(collegeReturn)
  k.tri(grass[2], grass[3], join, flags)
  pavementEdge(k, grass[2], grass[3])
  const stations = [collegeReturn, 34.52, andrew.d, andrew.d + 5.32, andrew.d + 43.12]
  for (let i = 1; i < stations.length; i++) {
    const a = grass[i + 2],
      b = grass[i + 3]
    band(back(stations[i - 1]), a, b, back(stations[i]), flags)
    if (i !== 3) pavementEdge(k, a, b)
  }
  pavementEdge(k, grass[7], back(stations[4]))
  const north: P = [420.7, 0.079, 43.9],
    southGate: P = [423.3, 0.079, 48.4]
  band(grass[5], north, southGate, grass[6], 'flags:#c7bba8')
  pavementEdge(k, grass[5], north)
  pavementEdge(k, southGate, grass[6])

  // Raised cheeks either side of a low paved crossing and the smaller
  // splitter between the through lane and the outbound cycle track.
  function island(outline: Vec2[]) {
    const centre = outline.reduce(
      ([u, v], [x, z]) => [u + x / outline.length, v + z / outline.length] as Vec2,
      [0, 0] as Vec2
    )
    const top = outline.map(([x, z]) => at(x, z, 0.06))
    const hub = at(...centre, 0.06)
    const inset = top.map((p) => mix(p, hub, 0.18))
    for (let i = 0; i < top.length; i++) {
      const j = (i + 1) % top.length
      rim(top[i], top[j], -0.006)
      band(top[i], top[j], inset[j], inset[i], stone)
      k.tri(inset[i], inset[j], hub, 'asphalt:#89867c')
    }
  }
  island([
    [7.05, 6.58],
    [7.09, 6.23],
    [7.97, 3.26],
    [8.25, 3.06],
    [8.56, 3.2],
    [8.64, 3.5],
    [7.75, 6.67],
    [7.45, 6.83],
  ])
  island([
    [9.94, 3.58],
    [10.85, 3.95],
    [10.63, 4.68],
    [9.68, 5.71],
    [9.41, 5.79],
  ])
  island([
    [6.14, 10.02],
    [6.57, 8.61],
    [6.83, 8.36],
    [7.18, 8.43],
    [7.34, 8.71],
    [6.89, 10.26],
    [6.63, 10.51],
    [6.26, 10.43],
  ])
  const near = at(8.64, 3.5, 0.013),
    far = at(7.75, 6.67, 0.013)
  const heel = at(9.94, 3.58, 0.013),
    tip = at(9.41, 5.79, 0.013)
  band(near, heel, tip, far, 'pavers:#bbab91')
  rim(near, heel, -0.006)
  rim(tip, far, -0.006)

  // Short broken give-way bars and an open triangle on the cycle fork.
  // The reverse view has a lane divider on the turn and no zebra stripes.
  function line(a: P, b: P, w = 0.09, mat = white, y = 0.001) {
    const [p, q] = streetSections([plan(a), plan(b)])
    band(p.point(-w / 2, y), p.point(w / 2, y), q.point(w / 2, y), q.point(-w / 2, y), mat)
  }
  for (let j = 0; j < 4; j++)
    for (const v of [3.02, 3.38]) {
      const u = 11.03 + j * 0.66
      line(at(u, v), at(u + 0.37, v), 0.12)
    }
  for (const s of [-1, 1]) line(at(11.9 + s * 0.57, 3.95), at(12.02, 5.29))
  line(at(11.29, 3.95), at(12.51, 3.95))
  line(at(10.98, 3.77), at(10.76, 4.8))
  line(at(10.76, 4.8), at(9.66, 5.97))
  line(at(6.99, 10.58), at(7.51, 8.63))
  line(at(7.51, 8.63), at(8.95, 6.43))
  for (const [a, b] of [
    [3.23, 5.34],
    [6.44, 8.76],
    [10.52, 13.42],
    [15.08, 17.89],
  ])
    line(at(a, 2.39), at(b, 2.39))
  for (const [a, b] of [
    [4.27, 6.24],
    [7.69, 10.26],
    [12, 15.48],
    [17.15, 20.62],
  ])
    line(east(a, -2.86), east(b, -2.86), 0.107)
  // Keep the line tangent to both arms on the bend.
  for (let i = 0; i < 8; i++) {
    if (i === 4 || i === 5) continue
    line(curve(i / 8, -2.86, 0), curve((i + 1) / 8, -2.86, 0), 0.107)
  }
  for (const s of [3.4, 8.1, 12.8]) line(front(s, -2.86), front(s + 2.77, -2.86), 0.107)
  for (const offset of [2.33, 2.71]) {
    const [a] = streetSections([
      plan(mix(start, end, offset / Math.hypot(end[0] - start[0], end[2] - start[2]))),
      plan(end),
    ])
    for (let i = 0; i < 4; i++) line(a.point(-0.71 - i * 0.58, 0), a.point(-1.02 - i * 0.58, 0), 0.105)
  }

  // Two slotted iron gullies just off the turn.
  for (const s of [5.8, 11.7]) {
    const a = front(s, -0.23),
      b = front(s + 0.48, -0.23)
    line(a, b, 0.315, 'metal:#4b4c48', 0.004)
    for (let j = 1; j < 11; j++) {
      const u = s + j * 0.043
      line(front(u, -0.113), front(u, -0.347), 0.021, 'metal:#252722', 0.006)
    }
  }
}
