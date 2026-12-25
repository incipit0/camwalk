import type { Feature, Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { bench } from '../girtonGarden'
import { flat, inCollege, panel, roof, wall } from '../hughesHall'
import type { Place } from '../placePainters'
import { cycleStand, gardenWall, glazed, pave, pitched, shrub, walls, type P3 } from '../placeParts'
import { boundary, college } from './plans/hughesGarden'

// Grounds of Hughes Hall and the small buildings round them.
// Front border, forecourt, stands and notice: Cambridge 2000, photograph of 11 August
// 2000. The aerial photograph by Feilden Fowles shows the same border, the evergreens
// beside the drive and the planted east side of the rear lawn.
// https://www.cambridge2000.com/cambridge2000/html/0008/P8112038.html
// https://www.feildenfowles.co.uk/projects/hughes-hall/
// Tree crowns, roofs and ground levels: Environment Agency 1 m lidar.
// Estimated: species, each shrub, the garden wall and all sides of the small buildings.
// The mapped steps rise 4 to 8 cm over their length, so they lie flush here.
const gault = 'stock:#d9c79d',
  timber = 'matte:#8a7c6a',
  grey = 'matte:#8f8c84',
  post = 'matte:#6f5b45',
  felt = 'matte:#55575a',
  soil = 'aggregate:#6d5b48'

const dark = '#46602f',
  green = '#5f7f3c',
  silver = '#8f9c70',
  gold = '#a3a04a',
  rust = '#93793c'
/** Position in college metres, size and colour. */
const plants: [u: number, v: number, size: number, tint: string][] = [
  // West end of the front border
  [1.2, -1.15, 1.85, dark],
  [2.6, -0.9, 1.6, dark],
  [2.5, -2.15, 0.8, silver],
  [4, -1, 1.65, green],
  [3.9, -2.2, 0.6, gold],
  [5.4, -1.2, 1.45, dark],
  [5.5, -2.3, 0.7, green],
  [7.1, -0.2, 1.8, green],
  [6.9, -1.9, 0.9, green],
  [8.4, 0.7, 1.6, dark],
  [8.2, -1.6, 0.9, gold],
  [9.7, 0.4, 1.3, green],
  [9.5, -1.3, 0.8, silver],
  // From the first bay to the porch
  [16.7, -1.7, 1, silver],
  [17.4, 0.3, 1.5, green],
  [17.9, -1.7, 0.9, green],
  [18.7, -0.6, 1.25, gold],
  [19.1, 0.8, 1.3, dark],
  [19.6, -1.7, 0.8, green],
  [20.7, -0.9, 1, green],
  [21.6, -1.8, 0.8, silver],
  [22.4, -0.9, 1.05, dark],
  [23.4, -1.8, 0.85, rust],
  [24.2, -0.7, 1.15, green],
  [25.1, 0.8, 1.5, dark],
  [25.3, -1.6, 0.9, gold],
  [26.6, 0.4, 1.35, green],
  [26.7, -1.2, 0.95, dark],
  [27.9, -0.3, 1.25, green],
  [27.9, -1.5, 0.7, gold],
  // East of the porch
  [34.3, 0.8, 1.2, green],
  [35.6, 0.4, 1, gold],
  [36.9, 0.8, 1.35, dark],
  [38.1, 0.2, 0.9, silver],
  [39.1, 0.8, 1.15, green],
  // Evergreens beside the drive, and the front lawn
  [42.4, -4.7, 2.5, dark],
  [43.6, -6.6, 2.9, '#405a2c'],
  [42.3, -8.4, 2.3, dark],
  [49.6, -8.3, 2, green],
  [51.4, -9, 1.4, dark],
  [52.8, -9.4, 1, gold],
  [54.6, -9.5, 1.2, green],
  [46, -8.2, 1.4, green],
  [47.3, -9, 1.1, green],
  // Foot of the rear wall
  [18.4, 12.25, 0.5, green],
  [20.4, 12.25, 0.6, dark],
  [23.3, 12.25, 0.55, green],
  [26.1, 12.25, 0.5, green],
  [34.5, 12.3, 0.65, dark],
  [36.8, 12.25, 0.5, gold],
  [39.6, 12.3, 0.6, green],
  // Planted side of the rear lawn
  [39.4, 19.4, 1.3, green],
  [44.4, 19.2, 1.5, dark],
  [46.4, 21.6, 1.2, gold],
  [39.5, 24.4, 1.4, dark],
  [42.6, 28, 1.2, green],
  [46.4, 30.2, 1.6, green],
  [39.7, 29, 1, gold],
  [41.6, 34.8, 1.1, green],
  [47, 36, 1.3, dark],
  // Ends of the deck
  [20.7, 35, 1.1, green],
  [38.9, 35, 1.2, gold],
  // Between the path and the yards
  [40, 43.2, 1.5, dark],
  [44.5, 43.3, 1.3, green],
  [49, 43.1, 1.7, dark],
  [53, 43.3, 1.3, green],
  [60, 43.2, 1.6, dark],
  [63.5, 43.3, 1.2, green],
  [70.5, 43.2, 1.6, green],
  // Behind the library
  [74.6, 20.5, 0.9, green],
  [74.6, 25, 0.8, dark],
  [74.6, 29.6, 1, green],
  [74.6, 34.2, 0.8, dark],
]

const area = (k: Kit, y: number, finish: string, ...points: Vec2[]) =>
  pave(
    k,
    points.map(([u, v]) => college(u, v)),
    y,
    finish
  )

/** Long low cycle shelter, open towards the garden. */
function shelter(k: Kit) {
  const [u, U, near, far] = [0, 32.8, 42.72, 44.55],
    roofs = (v: number) => 2.4 - 0.16 * (v - near)
  inCollege(k, () => {
    const n = 11
    for (let i = 0; i <= n; i++) {
      const x = u + 0.06 + ((U - u - 0.12) * i) / n
      k.box(x, 0.9, -near - 0.08, 0.11, 2.9, 0.11, post)
    }
    k.box(U / 2, 2.27, -near - 0.08, U, 0.16, 0.09, post)
    // Grey slats show on both sides of the back.
    for (const [a, b] of [
      [U, u],
      [u, U],
    ]) {
      const z = a > b ? far : far - 0.05
      wall(k, [a, z], [b, z], (w) => {
        panel(k, 0, w, -0.55, 2.12, 0, grey)
        for (let y = 0.1; y < 2.1; y += 0.22) k.box(w / 2, y, 0.004, w, 0.02, 0.008, 'matte:#67645e')
      })
    }
    for (const [a, b] of [
      [
        [u, far],
        [u, near],
      ],
      [
        [U, near],
        [U, far],
      ],
    ] as [Vec2, Vec2][])
      wall(k, a, b, (w) => {
        panel(k, 0, w, -0.55, 2.1, 0, grey)
        panel(k, 0, w, 2.1, 2.2, 0, grey)
      })
    const at = (x: number, v: number, y = 0): P3 => [x, roofs(v) + y, v]
    const [l, r, f, b] = [u - 0.12, U + 0.12, near - 0.25, far + 0.12]
    roof(k, [at(l, f), at(r, f), at(r, b), at(l, b)], felt)
    roof(k, [at(l, b, -0.05), at(r, b, -0.05), at(r, f, -0.05), at(l, f, -0.05)], timber)
    k.box((l + r) / 2, roofs(f) - 0.05, -f, r - l, 0.16, 0.04, post)
    k.box((l + r) / 2, roofs(b) - 0.04, -b, r - l, 0.1, 0.04, post)
  })
}

/** Boarded shed with a felt roof. */
function shed(k: Kit, site: Feature) {
  walls(k, site, 2, ({ w }, base, i) => {
    panel(k, -w / 2, w / 2, base, 2.02, 0, timber)
    for (let x = -w / 2 + 0.2; x < w / 2; x += 0.3) k.box(x, 1, 0.006, 0.018, 1.95, 0.012, 'matte:#63584a')
    if (i !== 2) return
    k.box(0, 0.98, 0.03, 0.85, 1.92, 0.05, 'matte:#74664f')
    k.box(0.3, 1, 0.065, 0.05, 0.16, 0.03, 'metal:#5b5d5e')
  })
  const [a, b, c] = site.points
  const [x, z] = centre(site)
  k.at(x, 0, z, yawOf(a, b), () =>
    pitched(k, {
      w: length(a, b) / 2,
      d: length(b, c) / 2,
      eaves: 2,
      ridge: 2.4,
      finish: felt,
      wall: timber,
      over: 0.12,
      verge: 0.1,
      trim: 'matte:#74664f',
    })
  )
}
const centre = (site: Feature): Vec2 => [
  site.points.reduce((s, p) => s + p[0], 0) / site.points.length,
  site.points.reduce((s, p) => s + p[1], 0) / site.points.length,
]

/** Boarded double doors under a brick lintel. */
function doors(k: Kit, x: number, w: number, h: number, paint: string) {
  k.box(x, h / 2 + 0.05, 0.015, w + 0.14, h + 0.1, 0.03, '#d9d4c6')
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 4, h / 2, 0.04, w / 2 - 0.02, h, 0.04, paint)
    k.box(x + s * 0.1, 1.05, 0.07, 0.03, 0.2, 0.03, 'metal:#5b5d5e')
  }
  k.box(x, h + 0.21, 0.01, w + 0.4, 0.22, 0.03, 'brick:#b56a4e')
}

/** Flat-roofed store behind the shops. */
function store(k: Kit, site: Feature) {
  walls(k, site, 3.2, ({ w }, base, i) => {
    panel(k, -w / 2, w / 2, base, 3.2, 0, gault)
    k.box(0, 3.2, -0.08, w + 0.04, 0.12, 0.24, 'stone:#b9b2a2')
    if (i === 0)
      for (const [x, paint] of [
        [-3, '#46584f'],
        [2.6, '#5a4a3c'],
      ] as const)
        doors(k, x, 1.7, 2.1, paint)
    if (i === 2) for (const x of [-3.6, 0, 3.6]) glazed(k, x, 1.5, 1.2, 0.9)
  })
  const top = site.points.map(([x, z]): P3 => [x, 3.12, z])
  for (const [p, q] of [
    [1, 2],
    [2, 3],
  ])
    k.tri(top[0], top[p], top[q], felt)
}

/** Gabled brick workshop. */
function workshop(k: Kit, site: Feature) {
  const eaves = 4.4
  walls(k, site, eaves, ({ w }, base, i) => {
    panel(k, -w / 2, w / 2, base, eaves, 0, gault)
    if (i === 0) {
      doors(k, 0, 2.2, 2.3, '#3f4f5a')
      glazed(k, 0, 3.2, 1, 1.1, { lintel: 'brick:#b56a4e' })
    }
    if (i === 1 || i === 3)
      for (const x of [-2.6, 2.2])
        glazed(k, x, 1.1, 1.4, 1.3, { lights: 3, transom: 0.7, lintel: 'brick:#b56a4e' })
    if (i === 2) glazed(k, 0, 1.2, 1.4, 1.2, { lintel: 'brick:#b56a4e' })
  })
  const [, b, c, d] = site.points
  const [x, z] = centre(site)
  k.at(x, 0, z, yawOf(b, c), () =>
    pitched(k, {
      w: length(b, c) / 2,
      d: length(c, d) / 2,
      eaves,
      ridge: 6.5,
      finish: 'slate:#8b929b',
      wall: gault,
      over: 0.2,
      verge: 0.08,
      trim: '#d8d3c6',
    })
  )
}

const place: Place = {
  *paint(k) {
    // Gravel from the road to the walls. The road and the paths lie on top of it.
    area(
      k,
      -0.034,
      'aggregate:#cdb99a',
      [-2.2, -11.6],
      [15, -10.95],
      [15, 1.8],
      [6.3, 1.8],
      [6.3, -0.02],
      [-0.02, -0.02],
      [-0.02, 9.8],
      [-2.2, 9.8]
    )
    yield
    area(k, -0.034, 'aggregate:#cdb99a', [15, -10.95], [40.4, -9.85], [40.4, 1.8], [15, 1.8])
    yield
    // The end of Wollaston Road in front of the college has the same gravel.
    area(k, -0.003, 'aggregate:#cdb99a', [-2.2, -14.9], [40.4, -13.3], [40.4, -9.65], [-2.2, -11.28])
    yield
    area(
      k,
      -0.022,
      soil,
      [-0.25, -2],
      [2.5, -2.6],
      [7, -2.6],
      [10.4, -2.1],
      [10.7, 1.8],
      [6.3, 1.8],
      [6.3, 0],
      [-0.25, 0]
    )
    yield
    area(
      k,
      -0.022,
      soil,
      [15.8, -2.3],
      [19, -2.7],
      [25, -2.5],
      [28.6, -1.9],
      [28.8, 1.8],
      [24.8, 1.8],
      [23.8, 0.2],
      [20.2, 0.2],
      [19.5, 1.8],
      [16.4, 1.8],
      [15.4, 0.6]
    )
    area(k, -0.022, soil, [33.2, -0.7], [39.7, -0.7], [40, 1.8], [33.2, 1.8])
    yield
    // Paving at the pavilion doors, the college entrance and the shelter.
    area(
      k,
      -0.034,
      'herringbone:#b98d73',
      [63.4, -13],
      [73.6, -13],
      [73.2, -12.3],
      [71.9, -10.7],
      [65.4, -10.7],
      [63.6, -11.9]
    )
    area(k, -0.034, 'pavement:#c9c5bb', [57.6, 1.8], [60.6, -2.3], [62.2, -1.75], [58.58, 1.8])
    area(k, -0.03, 'pavement:#bcb8ae', [-0.1, 42.6], [32.9, 42.6], [32.9, 44.6], [-0.1, 44.6])
    yield
    area(k, -0.03, soil, [17.6, 11.8], [28.6, 11.8], [28.6, 12.62], [17.6, 12.62])
    area(k, -0.03, soil, [33.4, 11.8], [41.4, 11.8], [41.4, 12.62], [33.4, 12.62])
    yield
    for (const [u, v, size, tint] of plants) {
      shrub(k, ...college(u, v), size, tint)
      yield
    }
    gardenWall(k, boundary, 1.8, gault, 'brick:#b58f6a')
    // A pier closes the open end of the wall.
    terrain(k, () =>
      inCollege(k, () => {
        const [u, v] = [78.4, -13.6]
        k.box(u, 0.85, -v, 0.42, 2.3, 0.42, gault)
        k.box(u, 2.05, -v, 0.52, 0.1, 0.52, 'stone:#b9b2a2')
      })
    )
    yield
    terrain(k, () =>
      inCollege(k, () => {
        for (const v of [1.5, 3.2, 4.9, 6.5]) cycleStand(k, -1.05, -v)
        for (const u of [13.6, 15.2, 16.8, 18.4, 20]) cycleStand(k, u, -43.7)
      })
    )
    yield
    for (const [v, tint] of [
      [2.1, '#7b2c34'],
      [5.6, '#33475d'],
    ] as const) {
      terrain(k, () => inCollege(k, () => k.at(-1.3, 0, -v, 0.04, () => bicycle(k, tint, false))))
      yield
    }
    terrain(k, () =>
      inCollege(k, () => {
        // White notice on two legs.
        k.at(15.15, 0, 3.2, -0.25, () => {
          for (const x of [-0.32, 0.32]) k.box(x, 0.45, 0, 0.05, 1, 0.05, '#e9e7e0')
          k.box(0, 0.95, 0.03, 0.84, 0.52, 0.03, '#f0eee7')
          k.sign(0, 0.98, 0.048, 0.76, 0.2, 'NO PARKING', '#f0eee7', '#25282a', 0, {
            height: 0.6,
            weight: 500,
            border: false,
          })
        })
        k.at(69.75, 0, 11.4, 0, () => bench(k, 'matte:#8a6a4b'))
        k.at(28, 0, -27, 0, () => bench(k, 'matte:#8a6a4b'))
      })
    )
  },
  // Flush York stone treads. The two gaps read as the edges of shallow steps.
  ribbon(k, f, index, { d, point }) {
    if (index) return
    const half = 0.8,
      n = 3
    const strip = (a: number, b: number, y: number, finish: string) => {
      const [p, q, r, s] = [point(a, -half, y), point(b, -half, y), point(b, half, y), point(a, half, y)]
      k.tri(p, r, q, finish)
      k.tri(p, s, r, finish)
    }
    strip(0, 1, -0.012, 'flags:#d3cbb9')
    for (let i = 1; i < n; i++) strip(i / n - 0.03 / d, i / n + 0.03 / d, -0.004, 'flags:#8f8878')
  },
  homes: { w135921527: shelter, w136176029: shed, w913228193: store, w913228194: workshop },
}
export default place
