import { city, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { coursing, surfaceCover } from './Stonework'
import { bicycle } from './furniture'
import { trinityBin } from './TrinityFurniture'
import { spray } from './blocks/planting'

// The pale York stone, narrow granite kerb, slot drain and brindle blocks
// continue through the change in street name beside Trinity College Chapel.
// https://www.greatercambridgeplanning.org/media/vfldahyb/st-john-s-street.pdf pp.1,4
// https://www.greatercambridgeplanning.org/media/vw2pqmb1/trinity-street.pdf pp.3,5
// https://panoramax.ign.fr/api/pictures/c23f6241-000f-4cf8-8306-d2e9f1b7b97f/sd.jpg
// Widths are estimated between the mapped edges, not surveyed cross-sections.
const chain = ['w169496345', 'w5094873', 'w1039414781', 'w1039414782', 'w64528328']
const lanes = ['w3993027', 'w34878880', 'w43045543']
const passages = ['w3993016', 'w3993017', 'w1025473838']
const hill = ['w4615503', 'w28344987', 'w674008069', 'w674008070']
export const northWays = new Set([...chain, ...lanes, ...passages, ...hill, 'w196727484'])
const way = (id: string) => city.roads.find((r) => r.id === id)!.points
const join = (ids: string[]) => ids.flatMap((id, i) => way(id).slice(i ? 1 : 0))
const axis = join(chain)
const granite = 'cobble:#b9b7b3'
const york = 'york:#cbc9bf'
const edge = 'stone:#8e817c'
const iron = 'metal:#383633'

// Project the loading bays back only where there is room for them.
// south coordinate, west/east loading width, west/east pavement limit.
const survey = [
  // Keep the flags continuous across the Chapel Court driveway.
  [-477, 0, 0, 6.2, 5.4],
  // Fit the four mitres of w169496345 to the low wall w158932507.
  // Leave 35 mm beyond its centreline under the coping. The old edge
  // ran up to 2.32 m into the chapel lawn. Keep the eastern interpolation.
  [-473.01, 0, 0, 5.908, 5.446],
  [-466.4, 0, 0, 5.556, 5.522],
  [-452.55, 0, 0, 4.381, 5.682],
  [-437.63, 0, 0, 6.358, 5.854],
  // A shallow border of small setts separates the slot from the
  // worn flags on the market side of the Great Gate (June 2018).
  [-425, 0, 0, 7.4, 6],
  [-421, 0, 0.45, 7.8, 6.2],
  [-410, 0, 0.43, 9, 5],
  [-396, 0, 0.32, 8.32, 4.74],
  [-392, 0, 0, 7.6, 4.6],
  [-386, 0, 0, 6.36, 4.68],
  [-380, 0, 0, 6.5, 5.18],
  [-370, 0, 0, 7.81, 5.35],
  [-360, 0, 0, 7.95, 6.56],
  [-357.4, 0, 0, 10.99, 6.56],
  [-356.32, 0, 2.01, 12.45, 6.56],
  [-355.6, 0, 1.98, 14.1, 6.87],
  [-354.2, 2.18, 1.92, 15.52, 6.87],
  [-352.8, 2.2, 0, 15.92, 6.87],
  [-348, 2.23, 0, 16.38, 6.27],
  // The pale sett strip runs past the three stone posts at Angel Court.
  [-342, 2.48, 0, 11.9, 6.27],
  [-339, 2.48, 0.8, 9.65, 6.24],
  [-336, 0, 1.46, 8.07, 6.2],
  [-324, 0, 1.48, 4.24, 5.58],
  [-312, 0, 0, 4.32, 3.84],
  [-302, 0, 0, 4.13, 3.49],
  [-290, 0.44, 0, 3.95, 3.21],
  [-280, 0.64, 0, 3.72, 3.48],
  [-273, 0.32, 0, 3.72, 5.18],
  [-257, 0.11, 0.27, 3.84, 6.28],
  [-250, 0, 0.28, 4.9, 6.92],
  [-239, 0.21, 0.47, 4.51, 7.08],
  [-211, 0.21, 0.41, 4.64, 8.1],
  [-208, 0, 1.127, 4.57, 6.2],
  [-194, 0, 1.012, 4.62, 5.62],
  [-188, 0, 1.047, 4.62, 5.16],
  [-182, 0, 0, 4.73, 3.21],
]
function surveyAt(z: number, col: number) {
  const hi = survey.findIndex((p) => p[0] > z)
  if (hi === -1) return survey.at(-1)![col]
  if (!hi) return survey[0][col]
  const a = survey[hi - 1],
    b = survey[hi]
  return a[col] + ((b[col] - a[col]) * (z - a[0])) / (b[0] - a[0])
}
function collegeStreet(k: Kit) {
  // Insert the actual bay ends as stations, independent of way splits.
  const pts = axis.flatMap(([x, z], i) => {
    if (!i) return [[x, z] as Vec2]
    const [u, v] = axis[i - 1]
    return [
      ...survey
        .filter(([t]) => v + 0.14 < t && t < z - 0.14)
        .map(([t]): Vec2 => [u + ((x - u) * (t - v)) / (z - v), t]),
      [x, z] as Vec2,
    ]
  })
  // The axis runs within two metres of nos. 3–6. The road surface sits
  // towards the college here, leaving a sett bay on the shop side.
  const taper = (z: number) => Math.max(0, Math.min(1, (-z - 182.93) / 5, (z + 235) / 20))
  const fitted = pts.map(([x, z]): Vec2 => [x - 1.213 * taper(z), z])
  coursing(k, fitted, (a, b, strip) => {
    // A very slight crown drains to the slot, rather than a pair of deep ditches.
    const z = a.centre[1],
      Z = b.centre[1]
    const run = 1.59 - 0.439 * taper(z),
      next = 1.59 - 0.439 * taper(Z)
    for (const s of [-1, 1]) {
      const t = s > 0 ? 1 : 2,
        bay = surveyAt(z, t),
        end = surveyAt(Z, t)
      const side = surveyAt(z, t + 2),
        other = surveyAt(Z, t + 2)
      const corner = s === 1 ? z >= -255.41 && z < -249.9 : z >= -279.66 && z < -249.9
      strip(0, s * run, 0.023, 'brindle:#a3aeb3', 0.012, 0, s * next)
      strip(s * run, s * (run + 0.083), 0.012, 'grate:#594e4a', 0.012, s * next, s * (next + 0.083))
      if (corner) {
        // The brick spur at Green Street stops short of the posts. It does
        // not turn the corner and carry on towards St Michael's.
        strip(s * 1.673, s * side, 0.012, york, 0.012, s * 1.673, s * other, 0.79)
        continue
      }
      const at = (x: number) => s * (run + x),
        to = (x: number) => s * (next + x)
      strip(at(0.083), at(0.121), 0.012, 'stone:#9e8c83', 0.037, to(0.083), to(0.121))
      strip(at(0.121), at(0.316), 0.037, edge, 0.041, to(0.121), to(0.316))
      // End both sett courses square across the mouth of the forecourt.
      // Keep the crossfall through the last triangle of York stone.
      const angelDoor = s === 1 && z >= -339 && z < -336
      if (bay || end)
        strip(
          at(0.316),
          at(0.316 + bay),
          0.041,
          angelDoor ? york : s < 0 && z >= -357.4 && z < -352.8 ? 'cobble:#c3b9ad' : granite,
          0.039,
          to(0.316),
          to(0.316 + end),
          angelDoor ? 0.79 : 1.28
        )
      strip(
        at(0.316 + bay),
        s * side,
        0.039,
        s === 1 && z >= -355.6 && z < -339
          ? 'cobble:#857b6a'
          : (z >= -377.5 && z < -348) || (s < 0 && z >= -425 && z < -392)
            ? 'wornFlags:#bbbbae'
            : york,
        0.035,
        to(0.316 + end),
        s * other,
        0.79
      )
      // Bed joints of the pink granite kerb stones.
      const p = a.point(at(0.216), 0.042),
        q = b.point(to(0.216), 0.042)
      const yaw = Math.atan2(p[2] - q[2], q[0] - p[0])
      for (let j = Math.ceil(a.along / 0.936) * 0.936; j < b.along; j += 0.936) {
        const u = (j - a.along) / (b.along - a.along)
        k.box(p[0] + u * (q[0] - p[0]), 0.041, p[2] + u * (q[2] - p[2]), 0.009, 0.005, 0.188, '#564b44', 0, yaw)
      }
    }
  })
  for (const [x, z, yaw] of [
    [31.82, -401, 0.02],
    [33.37, -375, -0.151],
    [38.8, -352, -0.26],
    [47.32, -321.6, -0.28],
    [52.11, -293, 0.067],
    [45.9, -254.1, 0.22],
    [38.5, -220, 0.18],
  ])
    surfaceCover(k, x, z, 0.023, yaw, 0.482, 0.382)
  // Tapered iron inspection plates at the Rose Crescent return. The
  // straight edge follows the slot, the nose projects into the brick.
  for (const z of [-260.45, -259.52]) {
    const x = 49.48 - ((z + 273.08) * 4.11) / 17.68 + 1.592
    k.at(x, 0.017, z, -0.2284, () => {
      const plate = (inset: number, y: number, mat: string) => {
        const a: [number, number, number] = [-inset, y, -0.298 + inset]
        const b: [number, number, number] = [-inset, y, 0.298 - inset]
        const c: [number, number, number] = [-0.414 + inset, y, 0.11 - inset]
        const d: [number, number, number] = [-0.414 + inset, y, -0.11 + inset]
        const uv = ([x, , z]: [number, number, number]): Vec2 => [x, -z]
        k.tri(a, d, c, mat, [uv(a), uv(d), uv(c)])
        k.tri(a, c, b, mat, [uv(a), uv(c), uv(b)])
      }
      plate(0, 0, iron)
      plate(0.02, 0.002, 'perforated:#807870')
      for (const s of [-1, 1]) k.cyl(-0.051, 0.002, s * 0.197, 0.012, 0.012, 0.006, '#353233', 6)
    })
  }
}

function minorWays(k: Kit) {
  // St John's entrance and the two flanks of All Saints' Garden.
  for (const id of [...passages, 'w196727484']) {
    const path = way(id).slice()
    // All Saints' Passage reaches the centreline for routing. Start its
    // raised sett edges under the flags east of Trinity Street's drain.
    if (id === 'w1025473838') path.splice(0, 2, [37.5, -371.106])
    // Tuck both sett edges under the footway at the Bridge Street end.
    if (id === 'w3993016') path.splice(-2, 2, [113.67, -427.2])
    const w = id === 'w3993016' ? 1.52 : id === 'w196727484' ? 1.84 : 1.94
    coursing(k, path, (_a, _b, strip) => {
      // The historic path dishes towards its worn, damp centre. The
      // garden rail sits on a separate stone plinth along the inside.
      const old = id !== 'w196727484'
      for (const s of [-1, 1]) {
        strip(0, s * w, old ? -0.007 : 0.006, old ? 'wornFlags:#bfbcb0' : york, 0.018, 0, s * w, 0.77)
        strip(s * w, s * (w + 0.126), 0.018, 'cobble:#c6bfb2', 0.025)
      }
    })
  }
  // The 2014 street images show dark repaired bitumen continuing round
  // the bend to the Schools, despite the way being labelled as setts.
  // https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf
  const lane = join(lanes)
  lane[0] = [42.32, -250.53]
  coursing(k, lane, (a, b, strip) => {
    const south = a.centre[1] >= -176.29 && a.centre[0] < -80
    const width = (x: number, z: number) => (x > -78 ? 1.84 : z < -177 ? 1.93 : 1.58)
    const r = width(...a.centre),
      R = width(...b.centre)
    strip(-r, r, 0.009, 'asphalt:#a3a19d', 0.009, -R, R)
    for (const s of [-1, 1]) {
      if (!south && a.centre[0] < -78) {
        const inner = (along: number) => s * (0.804 + 0.063 * Math.sin(along * 0.37 + s))
        const outer = (along: number) => inner(along) + s * (s === 1 ? 0.26 : 0.407)
        strip(inner(a.along), outer(a.along), 0.012, 'asphalt:#888786', 0.012, inner(b.along), outer(b.along))
      }
      if (south && s === -1)
        for (const u of [0.061, 0.161])
          strip(
            s * (r - u),
            s * (r - u - 0.043),
            0.011,
            'marking:#aea581',
            0.011,
            s * (R - u),
            s * (R - u - 0.043)
          )
      strip(s * r, s * (r + 0.17), 0.009, 'stone:#6f6860', 0.012, s * R, s * (R + 0.17))
      strip(s * (r + 0.17), s * (r + 0.202), 0.012, edge, 0.052, s * (R + 0.17), s * (R + 0.202))
      strip(s * (r + 0.202), s * (r + 0.33), 0.052, 'stone:#b8b2a3', 0.052, s * (R + 0.202), s * (R + 0.33))
      const w = south ? 3.36 : 3.92
      strip(s * (r + 0.33), s * w, 0.051, 'york:#dbd8c7', 0.041, s * (R + 0.33), s * w, 0.878)
    }
  })
  for (const [x, z, angle] of [
    [-81, -204, 0.08],
    [-78.84, -248, 0.056],
    [-83.4, -182, 0.1],
    [-54.6, -266.28, 0.027],
    [15.12, -257.87, -0.26],
  ])
    surfaceCover(k, x, z, 0.01, angle)
}

function senateHill(k: Kit) {
  // Hand-set radial granite fans at the north of King's Parade, with a
  // pale strip along the railings. The short church spur joins flush.
  const spine = [...way('w674008070'), ...way('w4615503').slice(1, -1).reverse()]
  type Point = [number, number, number]
  function groundFace(a: Point, b: Point, c: Point, material: string) {
    k.tri(
      a,
      b,
      c,
      material,
      [a, b, c].map(([x, , z]): Vec2 => [x, -z])
    )
  }
  const fan = 'graniteFan:#c1aba2'
  const stone = 'cobble:#dfc9b7'
  const tip = way('w4615503')[0]
  // At the Parade the setts die into a narrow apron of granite, between
  // the footways. Keep the fan UVs fixed to the ground through both turns.
  spine.push([20.78, -125.12], tip)
  coursing(k, spine, (a, b, strip) => {
    const w = (z: number) => (z < -175 ? 2.86 : z < -137 ? 4.1 : z < -125.3 ? 3.29 : 2.94)
    const r = w(a.centre[1]),
      R = w(b.centre[1])
    const p = a.point(-r, 0.018),
      q = a.point(r, 0.018),
      s = b.point(R, 0.018),
      t = b.point(-R, 0.018)
    groundFace(p, q, s, fan)
    groundFace(p, s, t, fan)
    if (b.centre === tip) {
      const y = 0.018
      // The transition follows the crown into the resin-bonded aggregate.
      // Do not carry the footway across the street's two drainage strips.
      const course = (u: number, rim: number): [number, number, number] => {
        const lip = 0.47 * (1 - u * u) + rim
        const v = b.point(R * u, y)
        return [v[0] - 0.154 * lip, y - 0.048 * rim, v[2] + 0.988 * lip]
      }
      for (let i = 0; i < 24; i++) {
        const u = i / 12 - 1,
          v = (i + 1) / 12 - 1
        groundFace(b.point(0, y), course(u, 0), course(v, 0), fan)
        groundFace(course(u, 0), course(v, 0), course(v, 0.24), stone)
        groundFace(course(u, 0), course(v, 0.24), course(u, 0.24), stone)
      }
    }
    for (const s of [-1, 1]) {
      strip(s * r, s * (r + 0.24), 0.018, stone, 0.021, s * R, s * (R + 0.24))
      const bound = (z: number) => (s > 0 ? (z < -170 ? 7.61 : 7.29) : z < -170 ? 3.65 : 7.12)
      strip(s * (r + 0.24), s * bound(a.centre[1]), 0.021, york, 0.021, s * (R + 0.24), s * bound(b.centre[1]))
    }
  })
  // At the entrance to Tree Court the two axes describe one paved fan.
  // Fill the apron to the railings, rather than stopping two independent
  // road strips mid-square. Shared global UVs keep the courses continuous.
  const court: Vec2[] = [
    [16.39, -183.64],
    [24.1, -183.68],
    [26.21, -184.32],
    [28.13, -186.47],
    [30.11, -183.21],
    [31.54, -180.94],
    [32.13, -176.15],
    [31.28, -173.35],
    [30.41, -171.76],
    [29.75, -170.28],
    [28.93, -169.09],
    [28.14, -168.76],
    [27.47, -168.24],
    [26.96, -167.52],
    [26.63, -166.47],
    [26.41, -165.4],
    [22.25, -166.27],
    [18.28, -166.68],
    [17.66, -170.1],
    [16.39, -178.98],
  ]
  for (const [i, [x, z]] of court.entries()) {
    const [u, v] = court[(i + 1) % court.length]
    groundFace([23, 0.035, -177], [x, 0.035, z], [u, 0.035, v], fan)
  }
  for (const s of [-1, 1]) {
    k.at(20.75 + s * 1.974, 0, -127.36 + s * 0.34, 0, () => {
      k.cyl(0, 0.475, 0, 0.158, 0.166, 0.999, 'portland:#e7e3d8', 28)
      k.cyl(0, 0.983, 0, 0.149, 0.158, 0.021, 'portland:#e7e3d8', 28)
      k.cyl(0, 0.034, 0, 0.168, 0.193, 0.028, 'stone:#8c806e', 24)
      const text = 'SENATE HOUSE HILL '
      for (let j = 0; j < text.length; j++) {
        if (text[j] !== ' ')
          k.at(0, 0.854, 0, (2 * Math.PI * j) / text.length, () => {
            k.sign(0, 0, 0.16, 0.054, 0.083, text[j], 'transparent', '#62574a', 0, {
              font: 'Georgia, serif',
              weight: 600,
              height: 1.16,
              border: false,
              pixelsPerMetre: 850,
            })
          })
      }
    })
  }
}

const rails: Vec2[] = [
  [34.96, -392.9],
  [35.12, -390.3],
  [35.42, -387.7],
  [35.77, -385.1],
  [36.27, -382.5],
  [36.66, -379.9],
  [36.99, -377.41],
  [37.36, -374.98],
]
// North of No. 26, on the darker cobbles west of the shared footway.
// See public/trinity/angel.jpg (23 May 2026) and reiss.jpg from the other
// angle. Estimate their spacing from the corner pier and the sett joint.
const angelPosts = (
  [
    [38.11, -338.01],
    [37.77, -339.22],
    [37.42, -340.43],
  ] satisfies Vec2[]
).map((pos) => ({ pos, r: 0.166, h: 0.638 }))
const bollards: Vec2[] = [
  [29.07, -393.55],
  [29.25, -390.91],
  [29.66, -387.69],
  [30.29, -384.26],
  [30.78, -381.16],
  [31.29, -377.34],
  [32.1, -373.31],
  [34.9, -399.32],
  [34.44, -394.87],
  [35.89, -404.26],
  [34.74, -407.03],
  [34.59, -410.61],
  [35.2, -413.8],
  [36.04, -417.08],
  [29.17, -403.5],
  [29.61, -408.22],
  [30.25, -412.56],
  [33.54, -366.53],
  [34.1, -362.15],
  [34.58, -358.18],
  [33.12, -356.09],
  [48.73, -258.95],
  [48.5, -256.98],
  [47.86, -254.76],
  [47.64, -252.4],
  [47.18, -249.76],
  [50.36, -258.61],
  [43.79, -255.22],
  // From the 2017 view towards King's Parade. The line of low
  // posts follows the granite margin to the south of the lamp.
  [24.63, -123.58],
  [16.31, -117.56],
  [15.59, -112.83],
  [14.87, -108.11],
  [14.12, -103.39],
  [13.4, -98.66],
]
// Stand positions along Whewell's Court, interrupted by the post box.
const racks: Vec2[] = Array.from({ length: 8 }, (_, i) => [37.67 + i * 0.258, -367.89 + i * 1.127])
const bins: Vec2[] = [
  [40.06, -358.46],
  [39.89, -359.18],
  [29.69, -358.62],
  [135.7, -409.4],
]
const restriction: Vec2[] = [
  [126.7, -412.6],
  [131.75, -414.9],
]
// The area outline doesn't include a closing line between these two
// vertices. Leave the garden entrance open west of the notice rail.
const gardenStart: Vec2 = [59.83, -398.48]
// Parked parallel to the east garden rail, with a clear way against
// Whewell's Court. Cambridge Historic Core Appraisal, All Saints' Passage p.1.
const passageBikes: Vec2[] = [
  [68.78, -388.42],
  [67.34, -386.98],
  [65.91, -385.56],
  [62.97, -382.63],
]
const gardenAngle = Math.atan2(7.42, -23.19)
const gardenRail = Array.from(
  { length: 26 },
  (_, i): Vec2 => [
    gardenStart[0] + Math.cos(gardenAngle) * 0.452 * i,
    gardenStart[1] - Math.sin(gardenAngle) * 0.452 * i,
  ]
)
export const northFurniture = [
  ...angelPosts,
  ...passageBikes.flatMap(([x, z]) =>
    [-0.435, 0, 0.435].map((t) => ({ pos: [x + t, z - t] as Vec2, r: 0.265, h: 1.015 }))
  ),
  ...gardenRail.map((pos) => ({ pos, r: 0.087, h: 1.48 })),
  ...restriction.map((pos) => ({ pos, r: 0.084, h: 3.15 })),
  ...racks.map((pos) => ({ pos, r: 0.56, h: 1.05 })),
  ...bins.map((pos) => ({ pos, r: 0.38, h: 1.12 })),
  ...bollards.map((pos) => ({ pos, r: 0.089, h: 0.88 })),
  ...rails.map((pos) => ({ pos, r: 0.42, h: 1.15 })),
  ...[-1, 1].map((s) => ({ pos: [20.75 + s * 1.974, -127.36 + s * 0.34] as Vec2, r: 0.165, h: 1.03 })),
]
function chapelEdge(k: Kit) {
  const green = city.grass.find((f) => f.id === 'w166156208')!.points
  // Stone plinth follows the surveyed curve of the chapel lawn.
  for (let i = 0; i < 5; i++) {
    const [x, z] = green[i],
      [u, v] = green[i + 1]
    const d = Math.hypot(u - x, v - z),
      n = Math.ceil(d / 1.31)
    k.at(x, 0, z, Math.atan2(z - v, u - x), () => {
      k.box(d / 2, 0.057, 0, d + 0.04, 0.243, 0.214, 'stone:#888379')
      for (let j = 0; j < n; j++)
        k.box(((j + 0.5) * d) / n, 0.203, 0, d / n - 0.008, 0.068, 0.265, 'stone:#b5b0a1')
    })
  }
  for (const [i, [x, z]] of rails.entries()) {
    const u = x - 0.467
    k.at(u, 0.04, z + 0.571, -1.112 + 0.092 * Math.sin(i), () =>
      bicycle(k, ['#8c7162', '#2c3338', '#563f40', '#a49d87'][i % 4], i % 3 === 1)
    )
  }
  // Folded paper notices along the All Saints' Garden railings.
  k.at(gardenStart[0], 0, gardenStart[1], gardenAngle, () => {
    k.box(5.65, 0.096, 0, 11.3, 0.245, 0.162, 'stone:#b6aa98')
    for (const y of [0.291, 1.372]) k.box(5.65, y, 0, 11.3, 0.044, 0.057, iron)
    for (let i = 0; i <= 80; i++) {
      const post = i % 16 === 0
      k.box((11.3 * i) / 80, 0.825, 0, post ? 0.069 : 0.028, post ? 1.41 : 1.236, 0.04, iron)
      if (post) k.ball((11.3 * i) / 80, 1.557, 0, 0.058, 0.077, 0.058, iron)
    }
  })
  for (const [px, pz, yaw, amount] of [
    [36.55, -404.65, -1.591, 39],
    [36.253, -387.22, -1.417, 31],
    [61.67, -381.72, 0.784, 22],
    [57.68, -399.22, gardenAngle, 20],
  ])
    k.at(px, 0, pz, yaw, () => {
      const stock = ['#dee5da', '#9bc7d2', '#6c94ad', '#e4b87f', '#b85358', '#f5e3da', '#8179a4', '#adc49a']
      for (let j = 0; j < amount; j++) {
        if (j % 11 === 4 || Math.cos(j * 11) < -0.89) continue
        const y = 1.043 + 0.137 * Math.cos(j * 1.82),
          x = j * 0.4
        k.box(x, y, 0, 0.365, 0.435, 0.013, stock[(j * 5 + 3) % 8], 0, 0, Math.sin(j) * 0.06)
        k.box(x, y + 0.069, 0.009, 0.292, 0.154, 0.006, stock[j % 7])
        k.box(x, y + 0.168, 0.01, 0.264, 0.023, 0.006, '#4a4340')
        for (let i = 0; i < 3; i++)
          k.box(x, y - 0.062 - i * 0.038, 0.01, 0.259 - 0.033 * i, 0.019, 0.006, '#534d45')
      }
    })
  for (const [x, z] of bins)
    k.at(x, 0, z, x < 45 ? 0.239 : -0.23, () => {
      if (x < 45) return trinityBin(k)
      k.box(0, 0.47, 0, 0.641, 0.936, 0.657, iron)
      k.box(0, 0.85, 0, 0.674, 0.233, 0.681, '#1c1b19')
      k.box(0, 1.016, 0, 0.69, 0.113, 0.692, iron)
      for (const s of [-1, 1])
        for (const t of [-1, 1]) k.box(0.306 * s, 0.66, 0.314 * t, 0.057, 0.725, 0.055, iron)
      for (const y of [0.159, 0.676]) k.box(0, y, 0, 0.646, 0.012, 0.66, '#a6834e')
    })
  racks.forEach(([x, z], i) => {
    k.at(x, 0.035, z, -1.02 + Math.sin(i) * 0.083, () => {
      for (const d of [-0.32, 0.32]) k.cyl(0, 0.384, d, 0.023, 0.023, 0.776, iron, 8)
      k.rod(0, 0.76, -0.32, 0, 0.76, 0.32, 0.025, iron)
      k.at(
        0.162,
        0,
        0.027 + 0.127 * Math.sin(i * 1.85),
        (i % 2 === 0 ? 3.14 : 0) + Math.cos(i * 2.29) * 0.136,
        () =>
          bicycle(
            k,
            ['#685e5d', '#29282b', '#a8a891', '#393c4a', '#7d3e3e', '#384849', '#1d2328', '#5f6274'][i],
            i === 5
          )
      )
      if (i % 3 === 1) k.at(-0.237, 0, -0.02, 0.093, () => bicycle(k, '#325660', false))
    })
  })
  for (const { pos, r, h } of angelPosts) {
    const [x, z] = pos
    // The joint is 39 mm above grade. Seat the shaft below the setts.
    const shoulder = 0.039 + h - 0.066
    k.cyl(x, shoulder / 2, z, r, r, shoulder, 'stone:#a39c91')
    k.ball(x, shoulder, z, r, 0.066, r, 'stone:#bab6aa')
  }
  for (const [x, z] of bollards) {
    // Ribbed, slightly tapered cast posts with a rounded crown. The
    // ones at the lane mouth are lower than the posts on the Parade.
    const h = z > -160 ? 0.781 : 0.714
    k.cyl(x, h / 2, z, 0.069, 0.094, h, iron, 12)
    for (let i = 0; i < 15; i++) {
      const t = (i + 1) / 17
      const r = 0.098 - 0.025 * t
      k.cyl(x, h * t, z, r, r, 0.009, 'metal:#474544', 10)
    }
    k.cyl(x, h - 0.014, z, 0.071, 0.078, 0.048, 'metal:#53524e', 12)
    k.ball(x, h + 0.007, z, 0.069, 0.036, 0.069, iron)
  }
  rails.forEach(([x, z], i) => {
    k.at(x, 0.015, z, -0.15, () => {
      for (const d of [-0.34, 0.34]) k.cyl(0, 0.387, d, 0.025, 0.025, 0.781, iron, 8)
      k.rod(0, 0.769, -0.34, 0, 0.769, 0.34, 0.026, iron)
      k.at(-0.21, 0, 0, 0.092 * ((i % 3) - 1), () =>
        bicycle(k, ['#485665', '#384139', '#783a31', '#30404a'][i % 4], i === 1)
      )
      if (i % 2 === 0) k.at(0.23, 0, 0, 3.11, () => bicycle(k, '#484646', false))
    })
  })
}
function bridgeStreet(k: Kit) {
  // Paired signs and the stop at the north mouth of pedestrian Sidney
  // Street. A grey inset crosses the carriageway between the two posts.
  for (const [i, [x, z]] of restriction.entries())
    k.at(x, 0, z, i === 0 ? -2.66 : 2.24, () => {
      k.cyl(0, 1.467, 0, 0.044, 0.061, 2.947, iron)
      k.cyl(0, 0.377, 0, 0.088, 0.113, 0.766, iron)
      k.cyl(0, 2.717, 0, 0.371, 0.371, 0.075, 'metal:#87847a', 32, Math.PI / 2)
      k.cyl(0, 2.717, 0.041, 0.342, 0.342, 0.014, '#cc302b', 32, Math.PI / 2)
      k.box(0, 2.717, 0.053, 0.541, 0.126, 0.014, '#f0ebe0')
      if (!i) k.box(0, 2.046, 0.068, 0.565, 0.316, 0.055, '#eeede4')
    })
  k.at(128.11, 0, -416.34, -0.422, () => {
    k.box(0, 0.015, 0, 5.16, 0.009, 0.114, 'stone:#bab5a7')
    k.box(0, 0.014, 0.113, 5.19, 0.011, 0.063, 'metal:#393b3b')
  })
  // The edge of this frame crosses the yellow restriction line.
  surfaceCover(k, 119.55, -424.32, -0.003, 0.597, 0.706, 0.718)
  surfaceCover(k, 125.18, -418.54, -0.007, 0.428, 0.48, 0.547)
  k.at(136.38, 0, -412.86, -1.603, () => {
    k.box(0, 1.18, 0, 1.019, 2.404, 0.188, iron)
    for (const s of [-1, 1]) k.box(0.47 * s, 1.13, 0.105, 0.079, 2.34, 0.151, '#8d382d')
    k.box(0, 1.3, 0.197, 0.79, 1.261, 0.019, '#938d81')
    k.box(0, 1.277, 0.274, 0.546, 0.374, 0.143, '#273035')
    k.box(0, 2.187, 0.124, 1.05, 0.189, 0.212, '#b54432')
  })
}
export function northPaving(k: Kit) {
  for (const [i, [x, z]] of passageBikes.entries()) {
    k.at(x, 0, z, (i % 2 === 0 ? -0.77 : 2.37) + 0.043 * Math.cos(17 * i), () =>
      bicycle(k, ['#696b68', '#633531', '#313f49', '#445c49'][i], i === 1)
    )
  }
  // Whewell's Court wall, as seen from All Saints' Passage in June 2018.
  // The face towards the rail is the negative Z side in this local frame.
  k.at(67.26, 0, -381.17, Math.atan2(8.74, 7.35), () => {
    const width = Math.hypot(8.74, 7.35)
    k.box(width / 2, 2.037, 0, width, 4.185, 0.318, 'stone:#a49e90')
    k.box(width / 2, 0.27, -0.161, width, 0.583, 0.109, 'rubble:#8f8c71')
    k.box(width / 2, 0.582, -0.157, width, 0.089, 0.168, 'stone:#9d9781')
    k.box(width / 2, 4.046, 0, width, 0.112, 0.414, 'stone:#908774')
    k.cyl(4.23, 2.029, -0.257, 0.056, 0.056, 4.12, iron, 12)
    for (const y of [0.33, 1.67, 3.82]) k.cyl(4.23, y, -0.257, 0.075, 0.075, 0.101, iron, 12)
    for (let i = 0; i < 15; i++) {
      const x = ((i + 0.5) * width) / 15
      k.box(x, 4.163, 0, width / 15 - 0.01, 0.128, 0.469, 'portland:#b3ad9b')
      k.box(x, 1.391, -0.164, width / 15 - 0.007, 0.132, 0.035, 'portland:#ada28f')
    }
    k.at(8.17, 4.21, -0.182, Math.PI, () => {
      for (let i = 0; i < 21; i++) {
        const len = 1 + Math.floor(7 + 5 * Math.sin(i * 2.47) + 3 * Math.cos(i * 0.76))
        for (let j = 0; j < len; j++)
          spray(
            k,
            -2.45 + i * 0.218 + Math.cos(j + 1.18 * i) * 0.06,
            -j * 0.136,
            0.067,
            0.155 + 0.041 * Math.cos(i)
          )
      }
    })
  })
  bridgeStreet(k)
  collegeStreet(k)
  minorWays(k)
  senateHill(k)
  chapelEdge(k)
}
