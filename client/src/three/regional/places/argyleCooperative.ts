import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { spot } from '../eddingtonGround'
import { black, facade, joinery, leanTo, patch, tile, type Door, type Light } from '../geldartParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, hedge, pave, pitched, sheet, shrub, threshold, walls, type P3 } from '../placeParts'
import { cars, evergreens, fence, front, hedges, van } from './plans/argyleCooperative'
import { beyond } from './plans/geldartTerrace'

// Argyle Street Housing Co-operative, north of Fletcher's Terrace, and the bank of
// planes below the bridge. The co-operative was founded in 1981.
// Outlines and ways: OpenStreetMap. Eaves, ridges and crowns: Environment Agency lidar, December 2019.
// Brick, tiles, porches, hedges and cars: N Chadwick, 25 June 2021,
//   https://www.geograph.org.uk/photo/7142961, and 3 March 2023, /photo/7639984
// Planes in leaf and in winter: John Sutton, 29 June 2020, /photo/6522267, and
//   Hugh Venables, 17 January 2025, /photo/7960366
// Estimated: windows, porches and doors, the north, west and south sides, rooflights,
// The Hut, and the places of cars and shrubs. No photograph shows them.
const brick = 'stock:#ffe9bd',
  stain = '#4a3426',
  fascia = '#3b3633'
const doors = ['#7a3b2e', '#3d5a46', '#2f4668', '#8a6a3a', '#5a3c2a', '#7a3b2e']

const pane = (x: number, sill: number, w = 1.5, h = 1.1): Light => ({
  x,
  sill,
  w,
  h,
  head: '',
  casement: stain,
  lights: w > 1 ? 2 : 1,
})
/** The railway side and the ends are seen from afar. */
const afar = (light: Light): Light => ({ ...light, flat: true })
/** Frame of one wall of a rectangular outline: the front edge, then its depth. */
function framed(k: Kit, site: Feature, i: number, paint: (w: number, depth: number) => void) {
  const [a, b, c] = [0, 1, 2].map((j) => site.points[(i + j) % 4])
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b), length(b, c)))
}
const roofing = { finish: tile, wall: brick, trim: fascia, over: 0.25, verge: 0.12 }

/** Tiled lean-to on two posts over a door. */
function porch(k: Kit, x: number, base: number) {
  leanTo(k, [x - 0.85, x + 0.85], [0, 1.05], [3.05, 2.35], tile, fascia)
  for (const s of [-1, 1]) k.box(x + s * 0.76, (base + 2.3) / 2, 0.95, 0.1, 2.3 - base, 0.1, stain)
}

/** Seventeen metres in three storeys, then twelve in two. */
function longRange(k: Kit, site: Feature) {
  const step = 12,
    high = 7.25,
    low = 5.45
  walls(k, site, high, (face, base, i) => {
    const { w } = face,
      half = w / 2
    if (i === 1) {
      return facade(
        k,
        [-half, half],
        [base, high],
        brick,
        [0.95, 3.45, 5.8].flatMap((y) => [pane(-1.9, y, 0.9), pane(1.9, y)])
      )
    }
    if (i === 3) return facade(k, [-half, half], [base, low], brick)
    // The rear mirrors the front, so the low part lies at its other end.
    const s = i ? -1 : 1,
      from = (u: number) => s * (u - half)
    const range = (a: number, b: number, top: number, lights: Light[], entries: Door[] = []) =>
      facade(
        k,
        s > 0 ? [from(a), from(b)] : [from(b), from(a)],
        [base, top],
        brick,
        i ? lights.map(afar) : lights,
        entries,
        (x) => threshold(k, site, face, x)
      )
    const bay = (w - step) / 4
    const at = [3, 9].map((u, j) => ({ window: u + (j ? -1.9 : 1.6), door: u + (j ? 1.1 : -0.35) })),
      tall = [0, 1, 2, 3].map((j) => ({ window: step + (j + 0.32) * bay, door: step + (j + 0.76) * bay }))
    const door = (u: number, j: number): Door => ({
      x: from(u),
      w: 0.9,
      h: 2.15,
      paint: doors[j],
      glazed: true,
      head: '',
    })
    range(
      0,
      step,
      low,
      [
        ...at.map(({ window }) => pane(from(window), 0.95)),
        ...[1.4, 4.4, 7.4, 10.4].map((u) => pane(from(u), 3.4, 1.4)),
      ],
      i ? [] : at.map(({ door: u }, j) => door(u, j))
    )
    range(
      step,
      w,
      high,
      tall.flatMap(({ window, door: u }) => [
        pane(from(window), 0.95),
        ...[3.45, 5.8].flatMap((y) => [pane(from(window), y), pane(from(u), y, 0.8)]),
      ]),
      i ? [] : tall.map(({ door: u }, j) => door(u, j + 2))
    )
    if (!i) for (const { door: u } of [...at, ...tall]) porch(k, from(u), base)
    for (const u of [step + 0.12, w - 0.15]) k.box(from(u), high / 2, 0.06, 0.09, high, 0.09, black)
  })
  framed(k, site, 0, (w, d) => {
    k.at((step - w) / 2, 0, -d / 2, 0, () =>
      pitched(k, { ...roofing, w: step / 2, d: d / 2, eaves: low, ridge: 6.95, verge: 0 })
    )
    k.at(step / 2, 0, -d / 2, 0, () =>
      pitched(k, { ...roofing, w: (w - step) / 2, d: d / 2, eaves: high, ridge: 9.35, verge: 0.04 })
    )
    // Side of the high part over the lower roof
    k.at(step - w / 2, 0, -d / 2, -Math.PI / 2, () => patch(k, [-d / 2, d / 2], [low - 0.1, high], brick))
  })
}

/** House between the two ranges. */
function link(k: Kit, site: Feature) {
  const eaves = 5.35
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face,
      sides: Light[][] = [
        [pane(2.6, 3.4, 1.1)],
        [pane(-1.7, 0.95), pane(-1.7, 3.4), pane(1.6, 3.4)],
        [],
        [pane(0, 0.95), pane(0, 3.4)],
      ]
    const entries: Door[] =
      i === 1 ? [{ x: 1.6, w: 0.9, h: 2.15, paint: '#2f4668', glazed: true, head: '' }] : []
    facade(k, [-w / 2, w / 2], [base, eaves], brick, sides[i], entries, (x) => threshold(k, site, face, x))
    if (i === 1) porch(k, 1.6, base)
  })
  framed(k, site, 1, (w, d) =>
    k.at(0, 0, -d / 2, 0, () => pitched(k, { ...roofing, w: w / 2, d: d / 2, eaves, ridge: 6.75 }))
  )
}

/** The big range whose north roof sweeps down to one storey. */
function catslide(k: Kit, site: Feature) {
  const low = 4.55,
    knee: Vec2 = [3.2, 8.05],
    ridge: Vec2 = [7.3, 8.95],
    back = 8.25
  walls(k, site, back, (face, base, i) => {
    const { w } = face,
      half = w / 2
    if (i === 1) {
      const xs = [-4.7, -1.6, 1.6, 4.7]
      facade(
        k,
        [-half, half],
        [base, low],
        brick,
        [...xs.map((x) => pane(x, 3, 1.3, 0.95)), pane(-4.7, 0.95), pane(4.7, 0.95)],
        [-1.6, 1.6].map(
          (x): Door => ({ x, w: 0.9, h: 2.1, paint: doors[x > 0 ? 1 : 3], glazed: true, head: '' })
        ),
        (x) => threshold(k, site, face, x)
      )
      return
    }
    if (i === 3)
      return facade(
        k,
        [-half, half],
        [base, back],
        brick,
        [0.95, 3.5, 6.1].flatMap((y) => [-4.6, -1.5, 1.5, 4.6].map((x) => afar(pane(x, y))))
      )
    // End walls follow the section. Distances run from the north wall.
    const s = i ? 1 : -1,
      from = (t: number) => s * (t - half)
    const [a, b] = [from(knee[0]), from(w)].sort((p, q) => p - q)
    const lower = i
      ? [pane(from(4.6), 0.95), pane(from(4.6), 3.2), pane(from(7.6), 3.2)]
      : [pane(from(1.2), 0.95, 0.8)]
    facade(k, [-half, half], [base, low], brick, lower)
    facade(k, [a, b], [low, knee[1]], brick, [pane(from(5), 6.2), pane(from(7.6), 6.2, 0.9)])
    const face3 = (...points: Vec2[]) => {
      const ring = points.map(([t, y]): P3 => [from(t), y, 0])
      if (s < 0) ring.reverse()
      for (let j = 2; j < ring.length; j++) k.tri(ring[0], ring[j - 1], ring[j], brick)
    }
    face3([0, low], [knee[0], low], knee)
    face3(knee, [w, knee[1]], [w, back], ridge)
  })
  framed(k, site, 1, (w, d) => {
    const r = w / 2 + 0.12,
      pitch = (knee[1] - low) / knee[0],
      eave: Vec2 = [-0.3, low - 0.3 * pitch],
      rear: Vec2 = [d + 0.25, back - (0.25 * (ridge[1] - back)) / (d - ridge[0])]
    const profile = [eave, knee, ridge, rear]
    profile.slice(1).forEach(([t, y], i) => {
      const [u, v] = profile[i]
      sheet(
        k,
        [
          [-r, v, -u],
          [r, v, -u],
          [r, y, -t],
          [-r, y, -t],
        ],
        tile
      )
      // Verge boards, and boarding that closes the roof from below
      const run = Math.hypot(t - u, y - v)
      for (const s of [-1, 1])
        k.at(s * (r - 0.02), (v + y) / 2 - 0.1, -(t + u) / 2, Math.PI / 2, () =>
          k.box(0, 0, 0, run, 0.2, 0.05, fascia, 0, 0, Math.atan2(y - v, t - u))
        )
    })
    for (const [z, y] of [
      [0.29, eave[1]],
      [-rear[0] + 0.01, rear[1]],
    ])
      k.box(0, y - 0.09, z, 2 * r, 0.18, 0.06, fascia)
    k.box(0, eave[1] - 0.16, 0.14, 2 * r, 0.03, 0.3, fascia)
    k.box(0, eave[1] - 0.02, 0.36, 2 * r, 0.09, 0.11, black)
    k.rod(-r, ridge[1] + 0.02, -ridge[0], r, ridge[1] + 0.02, -ridge[0], 0.09, tile, 5)
    for (const x of [-3.8, 0, 3.8]) {
      const t = 1.75,
        y = low + t * pitch
      k.box(x, y + 0.04, -t, 0.95, 0.12, 1.2, 'metal:#4e5356', Math.atan(pitch))
      k.box(x, y + 0.09, -t + 0.045, 0.79, 0.08, 1.04, 'glass:#4b5862', Math.atan(pitch))
    }
  })
}

/** The office shed, with one slope down to the west. */
function hut(k: Kit, site: Feature) {
  const boards = 'matte:#7d6b52',
    [high, low] = [3.5, 2.35]
  walls(k, site, low, (face, base, i) => {
    const { w } = face,
      half = w / 2
    facade(
      k,
      [-half, half],
      [base, i ? low : high],
      boards,
      i ? [] : [{ x: -1.3, sill: 1, w: 1.9, h: 1.2, casement: joinery, head: '' }],
      i ? [] : [{ x: 1.5, w: 0.95, h: 2.1, paint: '#3d5a46', glazed: true, head: '' }],
      (x) => threshold(k, site, face, x)
    )
    // The two ends rise to the east.
    if (i === 1 || i === 3) {
      const x = i === 1 ? -half : half
      k.tri([-half, low, 0], [half, low, 0], [x, high, 0], boards)
    }
    for (let y = 0.35; y < (i ? low : high) - 0.1; y += 0.3) {
      if (!i && y > 0.1 && y < 2.4) {
        const under: Vec2[] =
          y < 0.9
            ? [[-half, 0.95]]
            : [
                [-half, -2.35],
                [-0.25, 0.95],
              ]
        for (const [l, r] of [...under, [2.05, half]])
          k.box((l + r) / 2, y, 0.008, r - l, 0.025, 0.016, 'matte:#64553f')
      } else k.box(0, y, 0.008, w, 0.025, 0.016, 'matte:#64553f')
    }
  })
  framed(k, site, 0, (w, d) => {
    const [l, r, o] = [-w / 2 - 0.2, w / 2 + 0.2, 0.25],
      fall = (high - low) / d
    sheet(
      k,
      [
        [l, high + o * fall + 0.05, o],
        [r, high + o * fall + 0.05, o],
        [r, low - o * fall + 0.05, -d - o],
        [l, low - o * fall + 0.05, -d - o],
      ],
      'matte:#55585a'
    )
    for (const x of [l, r])
      k.at(x, (high + low) / 2 - 0.02, -d / 2, Math.PI / 2, () =>
        k.box(0, 0, 0, Math.hypot(d + 2 * o, high - low), 0.14, 0.05, joinery, 0, 0, -Math.atan(fall))
      )
    k.box(0, high + o * fall - 0.03, o, r - l, 0.16, 0.05, joinery)
  })
}

/** Plain white van. Its length runs along local X. */
function whiteVan(k: Kit) {
  const body = '#dededa',
    tyre = '#222426'
  k.box(-0.55, 1.18, 0, 3.6, 1.62, 1.86, body)
  k.box(1.78, 0.82, 0, 1.2, 0.86, 1.82, body)
  k.box(-0.1, 0.34, 0, 4.7, 0.2, 1.78, '#34373a')
  // Raked screen between the bonnet and the roof
  sheet(
    k,
    [
      [1.8, 1.24, 0.88],
      [1.8, 1.24, -0.88],
      [1.2, 1.96, -0.82],
      [1.2, 1.96, 0.82],
    ],
    'glass:#435462'
  )
  for (const s of [-1, 1]) {
    k.box(1, 1.5, s * 0.925, 0.75, 0.55, 0.03, 'glass:#435462')
    for (const x of [-1.6, 1.55]) k.cyl(x, 0.33, s * 0.84, 0.33, 0.33, 0.22, tyre, 12, Math.PI / 2)
    for (const x of [-1.6, 1.55]) k.cyl(x, 0.33, s * 0.955, 0.19, 0.19, 0.02, '#b7bfc3', 10, Math.PI / 2)
    k.box(2.38, 0.86, s * 0.68, 0.03, 0.2, 0.3, '#e9e8dc')
    k.box(-2.36, 1, s * 0.8, 0.03, 0.4, 0.14, '#8d2926')
    k.box(-2.36, 1.55, s * 0.43, 0.02, 0.5, 0.62, 'glass:#435462')
  }
}

const loop = 'w4196773',
  ramp = 'w819481581'
const place: Place = {
  *paint(k) {
    // Tarmac from the back of the footway to the buildings
    const apron = 'asphalt:#a09b93',
      edge = (from: number, to: number, step = 3): Vec2[] =>
        Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => spot(loop, from + i * step, -4.4))
    pave(
      k,
      [front(12.6, 0), front(12.6, 4.15), front(27.2, 4.15), front(29.62, 1.4), front(29.62, 0)],
      -0.006,
      apron
    )
    yield
    pave(
      k,
      [
        [1651.5, 645.9],
        [1659.7, 649],
        ...edge(8, 29),
        [1644.2, 635.6],
        [1647.3, 637.5],
        [1646.5, 639.5],
        [1653.1, 642.1],
      ],
      -0.006,
      apron
    )
    yield
    // Paths through the front gardens
    for (const s of [2.65, 8.75])
      pave(
        k,
        [front(s - 0.55, 0), front(s - 0.55, 4.15), front(s + 0.55, 4.15), front(s + 0.55, 0)],
        -0.004,
        'flags:#cfc6b5'
      )
    // Path along the north side of the big range to its two doors
    const north = beyond([1647.3, 637.5], [1635.2, 633])
    pave(k, [north(0.3, 0), north(0.3, 1.3), north(9, 1.3), north(9, 0)], -0.004, 'flags:#cfc6b5')
    // Bare ground in the shade of the planes
    pave(
      k,
      [
        spot(ramp, 12, 5.35),
        spot(ramp, 41, 5.35),
        [1670.4, 632.3],
        [1667, 641],
        ...[8, 13, 18, 23, 27.5, 31].map((s) => spot(loop, s, 3.05)),
      ],
      -0.03,
      'aggregate:#8a7a5e'
    )
    yield
    // Bays of the forecourt and the give-way line on Argyle Street
    terrain(k, () => {
      for (const s of [13, 18.25, 23.55, 28.8]) {
        const [a, b] = [front(s, 1.1), front(s, 3.2)]
        k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
          k.box(0, -0.003, 0, 2.1, 0.004, 0.08, 'marking:#dedcd2')
        )
      }
      const [a, b] = region.roads.find((f) => f.id === loop)!.points,
        lane = beyond(a, b)
      for (const s of [3.15, 3.5])
        for (let r = 0.35; r < 2.6; r += 0.9) {
          const [x, z] = lane(s, r + 0.3)
          k.at(x, 0, z, yawOf(a, b) + Math.PI / 2, () =>
            k.box(0, -0.006, 0, 0.6, 0.004, 0.2, 'marking:#e4e3da')
          )
        }
    })
    yield
    for (const line of hedges) {
      hedge(k, line, 1.1, 0.6)
      yield
    }
    for (const [i, s] of [4.4, 6.6, 10.6].entries())
      shrub(k, ...front(s, 1.1), 1 + i * 0.15, ['#5f7f45', '#7b8a4c', '#4f6f43'][i])
    yield
    for (const [centre, [u, v], paint] of cars) {
      parkedCar(k, {
        way: loop,
        segment: 0,
        centre,
        yaw: Math.atan2(u, v),
        paint,
        scale: paint % 3 ? 0.96 : 1,
        height: paint % 2 ? 1.05 : 0.98,
      })
      yield
    }
    const [[x, z], [u, v]] = van
    rigid(k, k.ground(x, z), () => k.at(x, 0, z, Math.atan2(-v, u), () => whiteVan(k)))
    yield
    // Boards on low posts along the street
    along(k, fence, 1.9, (size, _, last) => {
      for (const e of last ? [-1, 1] : [-1]) k.box((e * size) / 2, 0.5, 0, 0.1, 1.2, 0.1, 'matte:#6f6150')
      for (const y of [0.3, 0.66, 1]) k.box(0, y, 0.06, size, 0.16, 0.03, 'matte:#7f7060')
    })
    for (const [i, [x, z, size]] of evergreens.entries()) {
      shrub(k, x, z, size, ['#3f5a38', '#4a6540', '#38523a'][i % 3])
      yield
    }
  },
  homes: {
    w133172076: longRange,
    w133172080: catslide,
    w133172086: link,
    w133172077: hut,
  },
}
export default place
