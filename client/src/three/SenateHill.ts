import type { Kit } from './kit'
import { length, yawOf } from './streetPlan'
import type { Vec2 } from '../geo'

// Elevations around the Senate House lawn. The projecting five-bay range
// and its returns are separate OSM buildings. Keep each on its own plane.
type Wall = [Vec2, Vec2]
type Crop = [number, number, number, number, number, number, number, number]
type Point = [number, number, number]
const limestone = 'portland:#dfdace'
const grey = 'stone:#aea393'
const trim = 'stone:#eadfc9'
const schools: Wall = [
  [-28.11, -132.22],
  [-29.52, -153.02],
]
const tower: Wall = [
  [5.82, -183.62],
  [24.1, -183.68],
]
const endA: Vec2 = [26.21, -184.32],
  endB: Vec2 = [28.13, -186.47]
function wall(k: Kit, [left, right]: Wall, build: (w: number) => void) {
  k.at(left[0], 0, left[1], yawOf(left, right), () => build(length(left, right)))
}
function patch(
  k: Kit,
  name: 'schools' | 'caius',
  left: number,
  right: number,
  base: number,
  top: number,
  cut: Crop,
  depth = 0.054
) {
  const size = name === 'schools' ? [1024, 710] : [640, 430]
  const point = (u: number, v: number): Point => [left + (right - left) * u, base + (top - base) * v, depth]
  const uv = (u: number, v: number): Vec2 => {
    const row = (i: number) =>
      (cut[6 + i] * (1 - u) + cut[4 + i] * u) * (1 - v) + (cut[i] * (1 - u) + cut[2 + i] * u) * v
    return [row(0) / size[0], 1 - row(1) / size[1]]
  }
  const cols = Math.ceil(right - left)
  const material = name + ':#ffffff'
  for (let j = 0; j < cols; j++) {
    const u = j / cols,
      v = (j + 1) / cols
    k.tri(point(u, 0), point(v, 0), point(v, 1), material, [uv(u, 0), uv(v, 0), uv(v, 1)])
    k.tri(point(u, 0), point(v, 1), point(u, 1), material, [uv(u, 0), uv(v, 1), uv(u, 1)])
  }
}
function balusters(k: Kit, w: number, count: number, y: number) {
  k.box(w * 0.5, y, 0.105, w + 0.18, 0.24, 0.58, limestone)
  k.box(w * 0.5, y + 0.98, 0.105, w + 0.16, 0.126, 0.365, limestone)
  for (let j = 0; j <= count; j++) {
    const x = 0.16 + ((w - 0.32) * j) / count
    k.box(x, y + 0.491, 0.068, 0.402, 0.984, 0.445, limestone)
    k.cyl(x, y + 1.15, 0.068, 0.109, 0.156, 0.298, grey, 10)
    k.cyl(x, y + 1.43, 0.068, 0.246, 0.119, 0.367, limestone, 12)
    k.cyl(x, y + 1.718, 0.068, 0.058, 0.245, 0.219, limestone, 12)
    if (j === count) break
    for (let l = 1; l < 7; l++) {
      const u = x + ((w - 0.32) * l) / (7 * count)
      k.cyl(u, y + 0.52, 0.09, 0.06, 0.079, 0.86, limestone, 7)
      k.cyl(u, y + 0.463, 0.09, 0.117, 0.073, 0.276, limestone, 7)
    }
  }
}

function eastRange(k: Kit) {
  wall(k, schools, (w) => {
    patch(k, 'schools', 0, w, 0, 13.78, [337, 309, 764, 268, 773, 543, 330, 535])
    for (const y of [4.94, 5.187, 6.05, 12.87]) k.box(w / 2, y, 0.131, w + 0.119, 0.106, 0.39, limestone)
    for (let i = 0; i < 5; i++) {
      const x = (w * (i + 0.5)) / 5
      k.box(x, 5.46, 0.124, 1.967, 0.128, 0.485, limestone)
      for (const s of [-1, 1]) k.box(x + s * 1.015, 5.701, 0.11, 0.159, 0.618, 0.312, limestone)
    }
    balusters(k, w, 6, 13.81)
  })
  for (const [a, b, h] of [
    [[-30.88, -122.94], [-31.83, -131.77], 14.4],
    [[-33.14, -152.76], [-33.75, -161.47], 10.4],
    [[-31.83, -131.77], [-28.11, -132.22], 13.8],
    [[-29.52, -153.02], [-33.14, -152.76], 13.8],
  ] as [Vec2, Vec2, number][])
    wall(k, [a, b], (w) => {
      patch(k, 'schools', 0, w, 0, h, [781, 293, 973, 282, 979, 543, 782, 541], 0.103)
      k.box(w / 2, 0.3, 0.102, w, 0.61, 0.3, grey)
      k.box(w / 2, h - 0.12, 0.102, w, 0.24, 0.48, limestone)
    })
  // Bronze urn on a square stone plinth.
  k.at(-10, 0, -145, 0.07, () => {
    k.box(0, 0.537, 0, 1.18, 1.126, 1.18, grey)
    for (const y of [0.095, 1.099]) k.box(0, y, 0, 1.37, 0.167, 1.37, limestone)
    const bronze = 'metal:#536057'
    k.cyl(0, 1.378, 0, 0.189, 0.365, 0.395, bronze, 18)
    k.cyl(0, 1.702, 0, 0.626, 0.216, 0.368, bronze, 24)
    k.cyl(0, 1.933, 0, 0.668, 0.612, 0.156, bronze, 24)
    k.cyl(0, 2.019, 0, 0.702, 0.679, 0.055, bronze, 24)
  })
}
const honey = 'portland:#e0c49d'
const dressed = 'portland:#f4dfbb'
const iron = 'metal:#45433f'

// Waterhouse Building, looking west from King's Parade. The photograph
// includes street furniture and pedestrians below the first string course.
// Model this part at street scale, including the barred basement lights.
// https://www.geograph.org.uk/photo/4290446
// https://commons.wikimedia.org/wiki/File:Cambridge_-_King%27s_Parade_-_View_West_into_Senate_House_Passage_-_On_the_Right-_Gonville_%26_Caius_College_1876_by_Alfred_Waterhouse.jpg
export function plinth(k: Kit, left: number, right: number) {
  const x = (left + right) / 2,
    w = right - left
  k.box(x, 0.39, 0.05, w, 0.86, 0.18, 'portland:#d2bda2')
  k.box(x, 0.83, 0.091, w + 0.02, 0.082, 0.211, dressed)
  k.box(x, 0.92, 0.077, w, 0.101, 0.174, honey)
  k.box(x, 1.318, 0.094, w + 0.066, 0.135, 0.281, dressed)
}

export function crossWindow(
  k: Kit,
  x: number,
  bottom: number,
  top: number,
  w: number,
  mullion: number,
  folds = 2
) {
  const y = (top + bottom) / 2,
    h = top - bottom,
    bar = bottom + h * 0.616
  const rebate = '#352f29',
    frame = '#d9d2bf'
  k.box(x, y, 0.059, w, h, 0.03, rebate)
  for (const s of [-1, 1]) {
    const pane = (w - mullion) / 2,
      centre = x + (s * (w - pane)) / 2
    // Pale sash inside the stone reveal. The upper light catches more sky,
    // while the lower one reflects the opposite wall through the folds.
    const lower = s < 0 ? 'glass:#52585b' : 'glass:#666564'
    k.box(centre, (bottom + bar) / 2, 0.085, pane - 0.078, bar - bottom - 0.079, 0.019, lower)
    k.box(centre, (top + bar) / 2, 0.085, pane - 0.078, top - bar - 0.084, 0.019, 'glass:#7a8892')
    for (let i = 0; i < folds + (s > 0 ? 1 : 0); i++) {
      const u = centre + s * (pane / 2 - 0.102 - 0.049 * i)
      k.box(u, y, 0.102, 0.052, h - 0.119, 0.018, i % 2 ? 'glass:#8b847b' : 'glass:#b7afa2', 0, s * 0.23)
    }
    for (const side of [-1, 1])
      k.box(centre + side * (pane / 2 - 0.052), y, 0.123, 0.049, h - 0.074, 0.067, frame)
    for (const rail of [bottom + 0.069, bar - 0.069, bar + 0.067, top - 0.066])
      k.box(centre, rail, 0.119, pane - 0.081, 0.045, 0.067, frame)
    k.box(x + s * (w / 2 + 0.073), y, 0.151, 0.159, h + 0.16, 0.296, dressed)
    k.box(x + s * (w / 2 - 0.008), y, 0.155, 0.045, h, 0.157, honey)
    if (bottom > 2) continue
    k.box(centre, 0.348, 0.146, pane, 0.506, 0.022, rebate)
    for (let i = 1; i <= 4; i++) k.box(centre + pane * (i / 5 - 0.5), 0.35, 0.17, 0.03, 0.53, 0.039, iron)
  }
  k.box(x, top + 0.065, 0.164, w + 0.336, 0.175, 0.311, dressed)
  k.box(x, bottom, 0.172, w + 0.32, 0.091, 0.343, dressed)
  k.box(x, y, 0.174, mullion, h, 0.207, dressed)
  k.box(x, bar, 0.175, w, 0.105, 0.197, dressed)
}

function waterhouseGate(k: Kit) {
  // Concentric archivolts follow the springing of the wrought-iron gate.
  const spring = 2.08,
    radius = 1.49
  k.box(0, spring / 2, 0.086, 2 * radius, spring, 0.052, '#151719')
  k.cyl(0, spring, 0.085, radius, radius, 0.048, '#151719', 48, Math.PI / 2)
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.14,
      h = spring + Math.sqrt(radius ** 2 - x ** 2)
    k.box(x, h / 2, 0.146, i === 0 ? 0.067 : 0.025, h, 0.035, iron)
    k.cyl(x, h - 0.178, 0.176, 0.005, 0.038, 0.115, 'metal:#bc9b56', 5)
  }
  for (const y of [0.175, 1.082, 1.966, 2.182]) k.box(0, y, 0.163, 2 * radius, 0.049, 0.042, iron)
  let inner = radius
  for (const [width, depth, tint] of [
    [0.174, 0.21, grey],
    [0.087, 0.262, dressed],
    [0.26, 0.3, honey],
    [0.131, 0.382, dressed],
    [0.081, 0.339, trim],
  ] as const) {
    const r = inner + width / 2,
      step = Math.PI / 31
    for (const s of [-1, 1]) k.box(s * r, spring / 2, depth / 2, width, spring, depth, tint)
    for (let i = 0; i < 31; i++) {
      const angle = (i + 0.5) * step
      k.box(
        r * Math.cos(angle),
        spring + r * Math.sin(angle),
        depth / 2,
        width + 0.009,
        (r + width / 2) * step + 0.002,
        depth + (i % 2) * 0.007,
        tint,
        0,
        0,
        angle
      )
    }
    inner += width
  }
  for (const s of [-1, 1]) {
    k.box(s * 1.935, 0.57, 0.196, 0.854, 1.162, 0.409, honey)
    k.box(s * 1.935, 1.19, 0.204, 0.914, 0.127, 0.459, dressed)
  }
}

function caius(k: Kit) {
  wall(k, tower, (w) => {
    const gate = w * 0.618
    // Register each wing independently to keep the arch, statues and oriel aligned.
    // Stop on the stone string above the arch crown at photo row 287.
    patch(k, 'caius', 0, gate - 2.79, 4.5, 14.62, [68, 126, 262, 129, 251, 280, 50, 273])
    patch(k, 'caius', gate - 2.79, gate + 2.79, 4.5, 14.62, [262, 129, 379, 133, 376, 284, 251, 280])
    patch(k, 'caius', gate + 2.79, w, 4.5, 14.62, [379, 133, 436, 136, 431, 287, 376, 284])
    k.box(w / 2, 2.249, 0.008, w, 4.54, 0.083, honey)
    plinth(k, 0, gate - 2.27)
    plinth(k, gate + 2.27, w)
    for (const [x, width, pier, folds] of [
      [1.46, 1.61, 0.116, 2],
      [4.22, 2.09, 0.528, 0],
      [6.94, 1.61, 0.116, 5],
      [16.38, 1.61, 0.116, 3],
    ])
      crossWindow(k, x, 1.384, 3.942, width, pier, folds)
    k.at(gate, 0, 0, 0, () => waterhouseGate(k))
    for (const y of [4.509, 8.867, 14.554]) k.box(w * 0.5, y, 0.118, w, 0.103, 0.294, trim)
    for (const x of [2.726, 5.695, 14.842]) {
      k.cyl(x, 7.29, 0.23, 0.05, 0.056, 14.54, 'metal:#afa99e', 8)
      k.cyl(x, 0.43, 0.23, 0.086, 0.086, 0.86, trim, 10)
      for (let i = 1; i < 7; i++) k.cyl(x, i * 2, 0.23, 0.075, 0.075, 0.062, iron, 8)
    }
    // The gatehouse breaks forward of the range, with an oriel over its arch.
    k.box(gate, 17.69, -2.118, 5.605, 8.381, 4.223, trim)
    patch(k, 'caius', gate - 2.79, gate + 2.79, 14.55, 21.84, [268, 3, 382, 3, 379, 133, 262, 128], 0.088)
    for (const s of [-1, 1]) {
      k.cyl(gate + s * 2.655, 18.451, 0.08, 0.272, 0.296, 8.61, trim, 10)
      k.cyl(gate + s * 2.655, 23.259, 0.08, 0.031, 0.287, 1.196, grey, 10)
    }
    for (const y of [21.702, 22.011]) k.box(gate, y, -2.139, 5.99, 0.145, 4.79, limestone)
    const peak: Point = [gate, 27.345, -2.14]
    const slate = 'slate:#8e918d'
    const corners: Point[] = [
      [gate - 2.873, 22.07, 0.036],
      [gate + 2.873, 22.07, 0.036],
      [gate + 2.873, 22.07, -4.31],
      [gate - 2.873, 22.07, -4.31],
    ]
    for (let i = 0; i < 4; i++) {
      const a = corners[i],
        b = corners[(i + 1) % 4]
      k.tri(a, b, peak, slate, [
        [0, 0],
        [5.75, 0],
        [2.875, 5.94],
      ])
      k.rod(...a, ...peak, 0.054, 'metal:#756f64')
    }
    k.cyl(gate, 27.608, -2.14, 0.022, 0.084, 0.686, grey)
    k.ball(gate, 27.984, -2.14, 0.081, 0.081, 0.081, 'metal:#bf9b4b')
    for (let j = 0; j < 10; j++) k.box(gate - 2.548 + 0.566 * j, 22.294, 0.031, 0.323, 0.556, 0.396, trim)
    k.box(gate, 12.245, 0.257, 2.48, 5.21, 0.591, trim)
    patch(
      k,
      'caius',
      gate - 1.231,
      gate + 1.231,
      9.617,
      14.758,
      [291, 127, 347, 127, 348, 222, 286, 223],
      0.562
    )
    for (const y of [9.531, 9.714, 14.816]) k.box(gate, y, 0.34, 2.721, 0.12, 0.89, trim)
    for (const x of [4.22, 6.94, 16.38]) {
      k.box(x, 15.54, -0.46, 1.953, 2.352, 1.033, trim)
      patch(k, 'caius', x - 0.975, x + 0.975, 14.41, 16.77, [208, 84, 248, 85, 249, 133, 204, 130], 0.078)
      k.tri([x - 1.084, 16.7, 0.112], [x + 1.084, 16.7, 0.112], [x, 18.38, 0.112], trim)
      k.cyl(x, 18.403, 0.102, 0.055, 0.127, 0.675, grey, 8)
    }
  })
  for (const edge of [
    [tower[1], endA],
    [endA, endB],
  ] as Wall[])
    wall(k, edge, (w) => {
      // The corner oriel is carried on a stepped corbel above a blind base.
      const x = w / 2
      k.box(x, 7.28, 0.014, w + 0.025, 14.56, 0.089, honey)
      plinth(k, 0, w)
      for (let i = 0; i < 5; i++) {
        const depth = 0.165 + 0.092 * i
        k.box(x, 3.019 + i * 0.257, depth / 2, w + depth * 0.53, 0.26, depth, i % 2 ? trim : honey)
      }
      k.box(x, 7.028, 0.3, w + 0.34, 5.563, 0.61, dressed)
      k.at(x, 0, 0.56, 0, () => {
        crossWindow(k, 0, 5.237, 8.217, w - 0.674, 0.115)
        for (const y of [4.366, 5.135, 8.416, 9.298, 9.829])
          k.box(0, y, -0.218, w + 0.513, 0.116, 0.925, dressed)
        for (const y of [4.76, 8.875]) {
          k.box(0, y, 0.066, w - 0.26, 0.49, 0.086, grey)
          const pitch = (w - 0.32) / 5
          for (let i = -2; i <= 2; i++)
            for (const s of [-1, 1])
              k.rod((i - 0.5) * pitch, y - s * 0.2, 0.13, (i + 0.5) * pitch, y + s * 0.2, 0.13, 0.034, dressed)
        }
      })
      k.box(x, 10.332, 0.32, w + 0.275, 0.106, 1.077, honey, 0.925)
      k.box(x, 14.554, 0.136, w + 0.142, 0.109, 0.297, trim)
    })
}

// Only the two ends of w137017535 are boundary walls. The central
// way segments are coincident with the Gate of Honour itself.
// https://www.geograph.org.uk/photo/5141985
function courtWalls(k: Kit) {
  const runs: Wall[] = [
    [
      [-44.46, -180.79],
      [-37.02, -181.19],
    ],
    [
      [-31.95, -181.45],
      [-17.21, -182.36],
    ],
  ]
  runs.forEach((edge, i) =>
    wall(k, edge, (w) => {
      const x = w / 2
      k.box(x, 1.52, 0, w + 0.024, 3.12, 0.31, i ? 'stock:#d7c6a2' : 'brick:#deb49f')
      k.box(x, 0.176, 0.013, w, 0.392, 0.336, i ? 'stock:#b8a987' : 'stone:#a29888')
      k.box(x, 3.078, 0, w + 0.039, 0.091, 0.391, 'stone:#8b7c68')
      const n = Math.ceil(w / 0.87)
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * w) / n
        for (const side of [-1, 1])
          k.box(
            u,
            3.181,
            0.107 * side,
            w / n - 0.006,
            0.124,
            0.266,
            j % 3 ? 'stone:#9b8e78' : 'stone:#8f836d',
            side * 0.376
          )
      }
    })
  )
}

// The Fellows' bicycle shed backs onto the brick boundary wall.
// https://www.cai.cam.ac.uk/sites/default/files/hero-images/Senate%20House%20Passage.JPG
function bicycleShed(k: Kit) {
  wall(k, [[-9.37, -182.95], tower[0]], (w) => {
    k.box(w / 2, 1.78, 0.032, w, 3.64, 0.122, 'brick:#aba7ad')
    k.box(w / 2, 3.411, 0.064, w, 0.252, 0.128, 'brick:#cbb9a9')
    k.box(w / 2, 3.626, -0.037, w, 0.193, 0.445, 'stone:#887e71')
    k.box(w / 2, 3.76, -0.061, w, 0.135, 0.389, 'stone:#676953', 0.21)
    const vent = w - 2.29
    k.box(vent, 1.295, 0.1, 1.04, 0.833, 0.051, '#3c352e')
    for (let i = -5; i <= 5; i++)
      k.box(vent + i * 0.091, 1.295, 0.14, 0.079, 0.8, 0.04, i % 2 ? '#857064' : '#927f72')
    for (const s of [-1, 1]) {
      k.box(vent + s * 0.518, 1.295, 0.143, 0.055, 0.88, 0.072, '#79635a')
      k.box(vent, 1.295 + s * 0.412, 0.143, 1.04, 0.056, 0.072, '#79635a')
    }
    k.cyl(vent - 1.04, 0.36, 0.16, 0.053, 0.053, 0.72, 'metal:#928f88')
    k.rod(vent - 1.04, 0.72, 0.16, vent - 1.04, 0.8, 0.066, 0.056, 'metal:#928f88')
  })
}

function wallLantern(k: Kit, edge: Wall, offset: number) {
  const black = 'metal:#2b2c30'
  wall(k, edge, () =>
    k.at(offset, 2.98, 0.087, 0, () => {
      k.box(0, -0.057, 0, 0.147, 0.352, 0.21, black)
      k.rod(0, -0.06, 0, 0, 0, 0.701, 0.029, black)
      k.rod(0, -0.17, 0, 0, -0.031, 0.38, 0.017, black)
      k.cyl(0, 0.15, 0.701, 0.015, 0.043, 0.33, black)
      k.box(0, 0.31, 0.701, 0.258, 0.041, 0.258, black)
      k.cyl(0, 0.552, 0.701, 0.293, 0.164, 0.45, '!#ede3d1', 4, 0, Math.PI / 4)
      for (const x of [-1, 1])
        for (const z of [-1, 1])
          k.rod(x * 0.116, 0.32, 0.701 + z * 0.116, x * 0.21, 0.78, 0.701 + z * 0.21, 0.014, black)
      k.box(0, 0.787, 0.701, 0.461, 0.054, 0.461, black)
      k.cyl(0, 0.883, 0.701, 0.071, 0.31, 0.149, black, 4, 0, Math.PI / 4)
      k.cyl(0, 1.012, 0.701, 0.008, 0.077, 0.126, black, 8)
    })
  )
}

// Called once from each district's OSM shell, separate from its survey roof.
export function hillDetail(k: Kit, id: string) {
  if (id === 'w137017447') courtWalls(k)
  if (id === 'w135762298') eastRange(k)
  if (id === 'w13864058') caius(k)
  if (id === 'w137017437') bicycleShed(k)
  if (id === 'w137017439')
    wallLantern(
      k,
      [
        [-17.21, -182.36],
        [-9.37, -182.95],
      ],
      5.22
    )
  if (id === 'w137017426')
    wallLantern(
      k,
      [
        [-78.8, -179.64],
        [-51.72, -180.48],
      ],
      13.8
    )
}
export function replacesHillWall(id: string, x: number, z: number, yaw: number) {
  if (id === 'w135762298' || id === 'w137017437') return true
  if (id === 'w135762296' || id === 'w135762301') return x > -34.5 && Math.sin(yaw) > 0.75
  return id === 'w13864058' && z > -186.14 && x >= 5.82
}
