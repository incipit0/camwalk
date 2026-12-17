import type { Vec2 } from '../geo'
import type { Kit } from './kit'

// Local X runs across the street towards the shops. Local Z increases
// southwards along w147493289, with zero near the opening into Lion Yard.
const angle = Math.atan2(23.16, 44.38)
const sin = Math.sin(angle),
  cos = Math.cos(angle)
export const andrewPoint = (x: number, z: number): Vec2 => [343.5 + x * cos + z * sin, -73 + z * cos - x * sin]

// Offsets measured from the mapped through line, not the centre of the bay.
// Keep the paint and both edges of the carriageway on the same profile.
export const andrewAxis = -1.395,
  andrewHalf = 3.41
// Each stand has its own clearway. The gaps are shallow kerb build-outs.
export const andrewBays = [
  { start: -7.1, end: 4.8, label: -3.325 },
  { start: 11.12, end: 23.8, label: 14.519 },
  { start: 30.12, end: 52.1, label: 33.121 },
] as const

// Local refs, NW bearing, lit shelters, benches and bins from OSM nodes
// 533791739, 533791743 and 300452938. Use the mapped platform points,
// as the old NaPTAN stop coordinates lie on the shop side of the walk.
// https://www.openstreetmap.org/node/533791739
// https://www.openstreetmap.org/node/533791743
// https://www.openstreetmap.org/node/300452938
export const andrewShelters = [
  { x: 337.44, z: -68.98, ref: 'S1' },
  { x: 346.83, z: -52.13, ref: 'S2' },
  { x: 355.08, z: -36.37, ref: 'S3' },
].map((s) => ({ ...s, yaw: angle + Math.PI / 2 }))

// Six glazed bays, recessed bench rail, lights and shallow canopy.
// Compare the November 2026 view with the earlier court photos.
// https://www.uniqlo.com/us/en/news/sp/topics/2026110901/
// https://www.geograph.org.uk/photo/6922992
// https://www.geograph.org.uk/photo/4926369
// https://www.geograph.org.uk/photo/4221126
const frame = 'metal:#5e6362',
  bright = 'metal:#b8b9b0',
  glass = 'plateGlass:#c1e0da',
  iron = 'metal:#232827'
export const andrewHalfRoof = 4.36
const posts = [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2]
const binOffset = -4.84

type Obstacle = { pos: Vec2; r: number; h: number }
function shelterWalls({ x, z }: (typeof andrewShelters)[number]): Obstacle[] {
  const at = (u: number, v: number, r: number, h: number): Obstacle => ({
    pos: [x - sin * u + cos * v, z - cos * u - sin * v],
    r,
    h,
  })
  const footprint = [at(binOffset, 0.456, 0.355, 1.128)]
  for (let n = -14; n <= 14; n++) footprint.push(at(n * 0.3, 0, 0.153, 2.45))
  for (const u of [-4.2, 4.2])
    for (const v of [0.313, 0.62, 0.927, 1.234]) footprint.push(at(u, v, 0.163, 2.446))
  for (let n = -9; n <= 9; n++) footprint.push(at(n * 0.406, 0.38, 0.239, 0.539))
  return footprint
}

// The two red-rimmed bins sit together at the HSBC / Milano boundary.
// Low iron bollards opposite the bank's north end and Santander.
// https://www.geograph.org.uk/photo/4243229
// https://www.geograph.org.uk/photo/7414775
const pair = [18.77, 19.56].map((t) => andrewPoint(2.65, t))
const bollards = [7.696, 30.38].map((t) => andrewPoint(2.512, t))
// OSM n595417855 marks the group of Sheffield stands. Correct lateral
// position to the pavement edge, as in the architect's opening photograph.
// https://panterhudspith.com/assets/media/designs/uploads/projects/project/1000x625/christs-lane-1-49167.jpg
export const andrewCycles: [number, number, number][] = Array.from({ length: 8 }, (_, i) => [
  ...andrewPoint(3.15 + (i % 3) * 0.046, -17.223 + i * 1.134),
  angle + Math.PI * 0.5 + ((i % 3) - 1) * 0.064,
])
const lamp = andrewPoint(2.432, -7.32)

export const andrewFurniture: Obstacle[] = [
  ...andrewShelters.flatMap(shelterWalls),
  ...pair.map((pos) => ({ pos, r: 0.359, h: 1.145 })),
  ...bollards.map((pos) => ({ pos, r: 0.106, h: 0.962 })),
  { pos: lamp, r: 0.105, h: 5.9 },
  // Round columns at the three Christ's Lane street elevations.
  ...(
    [
      [338.46, -103.924],
      [341.94, -97.541],
      [340.701, -94.23],
      [345.819, -83.793],
      [345.021, -80.788],
      [351.039, -68.956],
    ] as Vec2[]
  ).map((pos) => ({ pos, r: 0.276, h: 3.8 })),
]

function bin(k: Kit, red: boolean) {
  const rim = red ? '#9c3830' : 'metal:#938462'
  k.cyl(0, 0.473, 0, 0.343, 0.315, 0.932, iron, 16)
  k.cyl(0, 0.932, 0, 0.226, 0.225, 0.237, '#161917', 16)
  k.ball(0, 1.012, 0, 0.348, 0.128, 0.348, iron)
  for (const side of [-1, 1]) k.box(side * 0.276, 0.906, 0, 0.102, 0.207, 0.336, iron)
  for (const y of [0.091, 0.814, 1.015])
    k.cyl(0, y, 0, 0.35, 0.349, y > 0.3 ? 0.034 : 0.015, y > 0.3 ? rim : frame, 16)
  for (const yaw of [0, Math.PI])
    k.at(0, 0, 0, yaw, () => {
      k.box(0, 0.919, 0.299, 0.413, 0.146, 0.073, '#121411')
      k.box(0, 0.586, 0.336, 0.119, 0.132, 0.025, rim)
      k.box(0, 0.586, 0.351, 0.095, 0.106, 0.013, iron)
      for (const u of [-0.105, 0, 0.105]) k.box(u, 0.366, 0.33 - u * u * 1.56, 0.018, 0.596, 0.019, frame)
    })
}

function shelter(k: Kit, ref: string) {
  // The same extents define the overhead collision and side returns.
  k.box(0, 2.486, 0.675, 2 * andrewHalfRoof, 0.095, 1.71, iron)
  k.box(0, 2.544, 0.675, 2 * andrewHalfRoof - 0.02, 0.049, 1.675, frame)
  for (const v of [-0.163, 1.514]) k.box(0, 2.49, v, 2 * andrewHalfRoof, 0.137, 0.041, frame)
  for (const u of posts) {
    k.box(u, 1.232, 0, 0.083, 2.464, 0.094, frame)
    k.box(u, 0.099, 0, 0.143, 0.196, 0.136, bright)
    k.box(u, 2.394, 0.664, 0.069, 0.081, 1.519, iron)
    k.rod(u, 2.057, 0.035, u, 2.394, 0.71, 0.022, frame)
  }
  for (const u of [-3.5, -2.1, -0.7, 0.7, 2.1, 3.5]) {
    k.box(u, 1.261, 0, 1.327, 2.199, 0.014, glass)
    k.box(u, 2.412, 0.762, 1.218, 0.022, 0.073, '!#e7ddba')
    for (const y of [0.167, 1.033, 2.349]) k.box(u, y, 0, 1.326, 0.063, 0.048, frame)
    k.box(u, 1.011, 0, 1.339, 0.019, 0.061, bright)
    for (let i = -4; i <= 4; i++) k.box(u + i * 0.143, 2.206, 0.004, 0.042, 0.042, 0.022, '#e2e0ca')
  }
  for (const s of [-1, 1]) {
    const u = s * 4.2
    k.box(u, 1.224, 1.313, 0.086, 2.448, 0.088, frame)
    k.box(u, 0.096, 1.313, 0.131, 0.177, 0.143, bright)
    k.box(u, 1.301, 0.658, 0.011, 2.207, 1.237, glass)
    for (const y of [0.222, 1.136, 2.35]) k.box(u, y, 0.652, 0.067, 0.056, 1.327, bright)
    k.box(u, 0.343, 0.657, 0.04, 0.236, 1.207, frame)
    for (let i = -4; i <= 4; i++) k.box(u, 1.58, 0.657 + i * 0.119, 0.024, 0.041, 0.041, '#e1ddc9')
    k.box(u, 2.249, 0.657, 0.087, 0.171, 1.239, '#263030')
    k.sign(
      u + s * 0.045,
      2.249,
      0.657,
      1.205,
      0.164,
      'St Andrew’s Street',
      '#263030',
      '#fff8e5',
      (s * Math.PI) / 2,
      { font: 'Arial', height: 0.67, weight: 500 }
    )
  }
  // Split bench leaves the curb-side opening clear.
  for (let n = -2; n <= 2; n++) k.box(0, 0.503, 0.398 + n * 0.079, 7.68, 0.054, 0.071, frame)
  for (const u of [-3.8, -1.4, 0, 1.4, 3.8]) {
    k.box(u, 0.24, 0.313, 0.091, 0.485, 0.137, iron)
    k.rod(u, 0.485, 0.588, u, 0.707, 0.481, 0.021, bright)
    k.rod(u, 0.707, 0.481, u, 0.707, 0.113, 0.021, bright)
    k.rod(u, 0.707, 0.113, u, 0.49, 0.148, 0.021, bright)
  }
  // Route diagram, display case and identification flag. No live times.
  const board = 0.7
  k.box(board, 1.51, 0.06, 0.697, 1.02, 0.069, frame)
  k.box(board, 1.51, 0.096, 0.644, 0.95, 0.015, '#ece9d8')
  k.sign(board, 1.913, 0.11, 0.61, 0.095, 'St Andrew’s Street', '#284457', '#ffffff', 0, {
    font: 'Arial',
    weight: 500,
  })
  for (let i = 0; i < 11; i++) {
    const y = 1.811 - i * 0.067
    k.box(board - 0.236, y, 0.112, 0.09, 0.029, 0.005, i % 2 ? '#7592ae' : '#a05f4b')
    k.box(board - 0.144, y, 0.113, 0.015, 0.069, 0.004, '#6f7e87')
    k.box(board + 0.064, y, 0.112, 0.302 + (i % 3) * 0.039, 0.012, 0.005, '#767d79')
  }
  k.cyl(-3.46, 2.738, 0.023, 0.027, 0.027, 0.514, frame)
  k.box(-3.46, 2.958, 0.25, 0.071, 0.721, 0.502, '#f5f0d9')
  k.box(-3.46, 3.195, 0.25, 0.084, 0.236, 0.502, '#a72f27')
  for (const s of [-1, 1]) {
    const yaw = (s * Math.PI) / 2
    k.sign(-3.46 + s * 0.045, 3.196, 0.25, 0.45, 0.139, 'BUS STOP', '#a72f27', '#fff7e7', yaw, {
      font: 'Arial',
      height: 0.83,
    })
    k.sign(-3.46 + s * 0.042, 2.841, 0.25, 0.405, 0.364, ref, '#f5f0d9', '#252c30', yaw, {
      font: 'Arial',
      height: 0.75,
    })
  }
  k.at(binOffset, 0, 0.456, 0, () => bin(k, false))
}

// Road lettering is drawn with the same chipped thermoplastic as the kerb
// markings. The condensed strokes face the northbound driver. Paint tone
// and spacing estimated from the court, bank and St Andrew's House photos.
// https://www.geograph.org.uk/photo/7414775
// https://www.geograph.org.uk/photo/4243229
const letters = {
  B: [
    [0, 1, 0, 0, 0.69, 0, 1, 0.13, 1, 0.36, 0.69, 0.49, 0, 0.49],
    [0.69, 0.49, 1, 0.62, 1, 0.86, 0.69, 1, 0, 1],
  ],
  U: [[0, 0, 0, 0.844, 0.224, 1, 0.776, 1, 1, 0.844, 1, 0]],
  S: [
    [
      1, 0.13, 0.77, 0, 0.228, 0, 0, 0.126, 0, 0.31, 0.22, 0.45, 0.78, 0.555, 1, 0.689, 1, 0.878, 0.766, 1,
      0.216, 1, 0, 0.867,
    ],
  ],
  T: [
    [0, 0, 1, 0],
    [0.5, 0, 0.5, 1],
  ],
  O: [[0, 0.143, 0.251, 0, 0.749, 0, 1, 0.143, 1, 0.857, 0.749, 1, 0.251, 1, 0, 0.857, 0, 0.143]],
  P: [[0, 1, 0, 0, 0.749, 0, 1, 0.139, 1, 0.398, 0.749, 0.539, 0, 0.539]],
}
const wornYellow = 'marking:#c5a967'
function roadWord(k: Kit, word: 'BUS' | 'STOP', x: number, z: number) {
  const spacing = word === 'BUS' ? 0.61 : 0.516
  for (const [index, char] of [...word].entries()) {
    const left = x + (index - (word.length - 1) / 2) * spacing - 0.173
    for (const line of letters[char as keyof typeof letters]) {
      for (let j = 2; j < line.length; j += 2) {
        const dx = (line[j] - line[j - 2]) * 0.346,
          dz = (line[j + 1] - line[j - 1]) * 1.448
        k.box(
          left + 0.346 * line[j - 2] + dx / 2,
          -0.0018,
          z + 1.448 * line[j - 1] + dz / 2,
          Math.hypot(dx, dz) + 0.061,
          0.003,
          0.089,
          wornYellow,
          0,
          Math.atan2(-dz, dx)
        )
      }
    }
  }
}

function busBay(k: Kit) {
  const edge = andrewAxis - andrewHalf
  const bay = 2.83
  const middle = edge + bay / 2
  for (const { start, end, label } of andrewBays) {
    const count = Math.round((end - start) / 2)
    const pitch = (end - start) / (count - 0.5)
    for (const z of [start, end]) k.box(middle, -0.002, z, bay - 0.185, 0.003, 0.136, wornYellow)
    for (let n = 0; n < count; n++)
      k.box(edge + bay, -0.002, start + (n + 0.25) * pitch, 0.117, 0.003, pitch * 0.5, wornYellow)
    roadWord(k, 'BUS', middle, label)
    roadWord(k, 'STOP', middle, label + 2.069)
  }
  // Use metre-scale UVs for the wheel-path repairs, even on narrow patches.
  for (const [offset, z, run, w] of [
    [0.51, 17.4, 12.2, 0.275],
    [0.483, 38.6, 16.45, 0.237],
    [2.39, 28.37, 36.51, 0.331],
    [4.87, 23.366, 19.22, 0.116],
  ]) {
    const point = (i: number, j: number): [number, number, number] => [
      edge + offset + (i * w) / 2,
      -0.0048,
      z + (j * run) / 2,
    ]
    k.tri(point(-1, -1), point(-1, 1), point(1, 1), 'asphalt:#817e7b')
    k.tri(point(-1, -1), point(1, 1), point(1, -1), 'asphalt:#817e7b')
  }
  for (const z of [1.436, 9.246, 15.467, 25.048, 33.763, 47.142]) {
    for (const x of [-0.092, 0.092])
      k.box(andrewAxis + andrewHalf + 0.08, 0.029, z + x, 0.159, 0.003, 0.05, wornYellow)
  }
  for (const [x, z] of [
    [-3.192, 8.335],
    [0.462, 11.145],
    [-0.173, 20.671],
    [-3.263, 30.82],
    [-0.363, 43.818],
  ]) {
    k.box(x, -0.0042, z, 0.56, 0.002, 0.756, iron)
    k.box(x, -0.003, z, 0.512, 0.002, 0.712, frame)
    for (let j = -8; j <= 8; j++)
      k.box(x, -0.0014, z + 0.039 * j, 0.464, 0.002, 0.013, 'metal:#4f4c43', 0, 0.021)
  }
}

export function andrewStops(k: Kit) {
  k.at(343.5, 0, -73, angle, () => busBay(k))
  for (const { x, z, yaw, ref } of andrewShelters) k.at(x, 0, z, yaw, () => shelter(k, ref))
  for (const [x, z] of pair) k.at(x, 0.026, z, angle - Math.PI / 2, () => bin(k, true))
  for (const [x, z] of bollards) {
    k.cyl(x, 0.465, z, 0.078, 0.101, 0.904, iron)
    for (const y of [0.078, 0.712, 0.794]) k.cyl(x, y, z, 0.106, 0.106, 0.035, frame)
    k.ball(x, 0.88, z, 0.094, 0.121, 0.094, iron)
  }
  k.at(lamp[0], 0, lamp[1], angle, () => {
    k.cyl(0, 3.071, 0, 0.041, 0.083, 6.142, 'metal:#989c99')
    k.cyl(0, 0.3, 0, 0.099, 0.101, 0.59, frame)
    k.rod(0.28, 6.03, 0, -0.303, 6.148, 0, 0.025, frame)
    k.rod(-0.303, 6.148, 0, -1.067, 6.154, 0, 0.025, frame)
    k.cyl(-1.104, 6.138, 0, 0.127, 0.221, 0.121, frame)
    k.ball(-1.104, 6.057, 0, 0.196, 0.051, 0.196, '!#e4ded0')
  })
}
