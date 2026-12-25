import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { dormer, from, lean, plain, quoins, red, wing, type Home } from './glissonVillas'
import { plate } from './hillsVillas'
import { sheet, type P3 } from './placeParts'
import {
  bay,
  chimney,
  course,
  face as wall,
  flight,
  gable,
  gault,
  iron,
  lid,
  offset,
  panel,
  pipe,
  rake,
  roof,
  slate,
  teeth,
  tile,
  upward,
  white,
  type Opening,
} from './stationVillaParts'

// Nos 27 to 33 Hills Road and 1 to 11 Glisson Road with the substation. The frame of
// each front is explained in ./glissonVillas.ts.
const orange = 'stone:#e6b993',
  rubbed = [orange, 'stone:#d6a67c'],
  yellow = 'stock:#fbf1cb',
  painted = 'paintedStock:#efece3',
  charcoal = '#3c4045',
  navy = '#1f2733',
  treads = 'pavement:#c6c1b5',
  pane = 'glass:#3b4752'

/** A wall whose doors have a stone threshold as deep as their recess. */
const face: typeof wall = (k, a, b, look, paint) =>
  wall(k, a, b, look, () => {
    paint?.()
    for (const { x, y, w, door } of look.holes ?? [])
      if (door) {
        // The slab outside a low door starts 4 cm behind the wall.
        const front = y < 0.32 ? -0.042 : -0.005
        k.box(x, y - 0.1, (front - 0.19) / 2, w, 0.2, front + 0.19, treads)
      }
  })

/** Two or three sashes between stone mullions, under one segmental arch. */
const lights = (x: number, y: number, n: 2 | 3): Opening => ({
  x,
  y,
  w: n > 2 ? 2.5 : 1.75,
  h: 1.95,
  head: 'segment',
  rise: 0.2,
  arch: [0.3, ...rubbed],
  sill: '#d6cebb',
})
function mullions(k: Kit, holes: Opening[]) {
  for (const { x, y, w, h } of holes) {
    const n = w > 2 ? 3 : w > 1.2 ? 2 : 1
    for (let i = 1; i < n; i++)
      k.box(x + (i / n - 0.5) * w, y + h / 2 - 0.06, -0.05, 0.16, h - 0.12, 0.1, '#d6cebb')
  }
}
const single = (x: number, y: number, w = 0.95, h = 1.75): Opening => ({
  x,
  y,
  w,
  h,
  head: 'segment',
  rise: 0.12,
  arch: [0.26, ...rubbed],
  sill: '#d6cebb',
})

/** Glazing between posts above a stall riser, on the current wall. */
function shopfront(
  k: Kit,
  [l, r]: Vec2,
  {
    low = 0.6,
    top,
    bays,
    frame,
    riser = frame,
    door,
    blank,
  }: {
    low?: number
    top: number
    bays: number
    frame: string
    riser?: string
    /** The bay that holds the door. */
    door?: number
    blank?: string
  }
) {
  const w = (r - l) / bays
  tile(k, (l + r) / 2, (low + top) / 2, 0.02, r - l, top - low, pane)
  k.box((l + r) / 2, low / 2 - 0.15, 0.04, r - l, low + 0.3, 0.12, riser)
  k.box((l + r) / 2, low + 0.03, 0.08, r - l, 0.08, 0.2, frame)
  k.box((l + r) / 2, top - 0.04, 0.06, r - l, 0.1, 0.12, frame)
  for (let i = 0; i <= bays; i++) k.box(l + i * w, (low + top) / 2, 0.06, 0.09, top - low, 0.12, frame)
  tile(k, (l + r) / 2, top - 0.62, 0.05, r - l, 0.05, frame)
  for (let i = 0; i < bays; i++) {
    const x = l + (i + 0.5) * w
    if (i === door) {
      k.box(x, 1.12, 0.09, w - 0.14, 2.3, 0.05, frame)
      tile(k, x, 1.36, 0.12, w - 0.38, 1.5, pane)
      k.box(x + w / 2 - 0.2, 1.1, 0.14, 0.03, 0.4, 0.04, 'metal:#b9b4a6')
    } else if (blank) tile(k, x, (low + top - 0.62) / 2, 0.035, w - 0.16, top - low - 0.72, blank)
    else {
      k.box(x, low / 2, 0.11, w - 0.3, low * 0.55, 0.03, riser)
      // Low displays stand behind the glass.
      tile(k, x, low + 0.42, 0.03, w - 0.3, 0.5, ['#5d5a52', '#6b5d4c', '#4c545a'][i % 3])
    }
  }
}

const slope = (low: Vec2[], high: Vec2[], eaves: number, ridge: number, out: number) => {
  const run = Math.hypot(low[1][0] - high[1][0], low[1][1] - high[1][1])
  return { outer: offset(low, out), y: eaves - ((ridge - eaves) / run) * out }
}
/** Roof planes from a line of eaves up to a line of ridges. A repeated ridge point makes a hip. */
function slopes(k: Kit, low: Vec2[], high: Vec2[], eaves: number, ridge: number, dentils = true) {
  const out = 0.28,
    { outer, y } = slope(low, high, eaves, ridge, out)
  const at = ([u, v]: Vec2, h: number): P3 => [u, h, v]
  for (let i = 1; i < low.length; i++) {
    const [a, b] = [outer[i - 1], outer[i]]
    upward(k, [at(a, y), at(b, y), at(high[i], ridge), at(high[i - 1], ridge)], slate)
    upward(k, [at(a, y - 0.02), at(b, y - 0.02), at(low[i], y - 0.02), at(low[i - 1], y - 0.02)], '#6b655a', -1)
    const w = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at((a[0] + b[0]) / 2, y - 0.02, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, 0, 0.03, w + 0.08, 0.14, 0.12, iron)
    )
    if (!dentils) continue
    const [p, q] = [low[i - 1], low[i]],
      d = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (d < 3) continue
    k.at(p[0], 0, p[1], Math.atan2(p[1] - q[1], q[0] - p[0]), () =>
      teeth(k, 0.1, d - 0.1, eaves - 0.34, 0.42, [0.2, 0.15, 0.1], gault)
    )
  }
  for (let i = 1; i < high.length; i++) {
    const [a, b] = [high[i - 1], high[i]]
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.2)
      k.rod(a[0], ridge, a[1], b[0], ridge, b[1], 0.11, 'brick:#8f6a5c', 6)
  }
}

/** The black pig in dark glasses between the windows of No. 27, in centimetres from its belly. */
function mural(k: Kit) {
  const ink = '#24282b',
    pale = '#ebe8df'
  const shape = (points: number[], finish = ink, z = 0.016) =>
    plate(
      k,
      Array.from({ length: points.length / 2 }, (_, i): Vec2 => [points[i * 2] / 100, points[i * 2 + 1] / 100]),
      [],
      z,
      finish
    )
  const oval = (x: number, y: number, w: number, h: number, n = 12) =>
    Array.from({ length: n }, (_, i) => (i * Math.PI * 2) / n).flatMap((t) => [
      x + w * Math.cos(t),
      y + h * Math.sin(t),
    ])
  k.at(2.4, 8.45, 0, 0, () => {
    // Head in a cap with one ear up, then pale cheeks, a snout and the rim of the glasses
    shape([
      -32, 74, -20, 60, -4, 52, 10, 60, 20, 80, 30, 98, 37, 110, 44, 126, 60, 136, 66, 148, 40, 152, 34, 140,
      12, 138, -12, 136, -24, 126, -34, 112, -30, 104, -39, 98, -40, 84,
    ])
    shape([-14, 80, 0, 90, 12, 86, 14, 72, 0, 60, -12, 66], pale, 0.022)
    shape(oval(-1, 75, 7, 8, 8), ink, 0.028)
    shape([-36, 101, 28, 110, 28, 106, -36, 97], pale, 0.022)
    // Scarf, arms, then the round belly over the body
    shape([-28, 52, -8, 45, 14, 54, 34, 72, 46, 92, 56, 84, 50, 68, 32, 48, 8, 34, -24, 38])
    shape([34, 18, 44, 30, 64, 40, 100, 38, 106, 26, 70, 26, 50, 16, 40, 4])
    shape([-34, 14, -64, 14, -98, 2, -104, 12, -76, 26, -44, 24])
    shape([-40, 4, 40, 8, 46, -20, 44, -66, 36, -68, 32, -48, 8, -52, -14, -56, -26, -62, -32, -84, -40, -84])
    shape(oval(0, 0, 37, 32), ink, 0.022)
    shape(oval(0, 0, 32, 27), pale, 0.028)
  })
}

const tall = 10.8,
  peak = 12.5,
  floors = [4.95, 8]
/** Nos 27 to 31, with single-storey shops on the street and the older wall behind them. */
export const twentySeven = from(6, yellow, (k) => {
  const back = -2.2,
    rear = -9.4
  // The north wall leans a little away from the front.
  const north = (v: number): Vec2 => [v * 0.061, v]
  const blind = (x: number, y: number): Opening => ({ x, y, w: 1.25, h: 1.95 })
  const recess = (holes: Opening[]) => {
    for (const { x, y, w, h } of holes) {
      tile(k, x, y + h / 2, 0.012, w, h, 'paintedStock:#d9d6cd')
      k.box(x, y - 0.05, 0.04, w + 0.12, 0.09, 0.1, '#dedbd2')
      tile(k, x, y + h - 0.03, 0.016, w, 0.07, '#b9b6ad')
    }
  }
  // Upper front of No. 27, painted white, with its little black pig on a drum
  face(k, north(back), [4.6, back], { base: 4.4, top: tall, finish: painted }, () => {
    recess(floors.flatMap((y) => [blind(1.15, y), blind(3.75, y)]))
    mural(k)
  })
  const upper = [6.05, 8.35].flatMap((x) =>
    floors.map((y): Opening => ({ x: x - 4.6, y, w: 1.45, h: 1.85, lights: 2, lintel: white, sill: white }))
  )
  face(k, [4.6, back], [9.5, back], { base: 4.4, top: tall, holes: upper }, () =>
    pipe(k, 0.12, tall - 0.3, 4.6)
  )
  // No. 31 comes forward to the pavement.
  const front = floors.map((y) => lights(1.63, y, 3))
  face(k, [9.5, 0], [12.76, 0], { top: tall, holes: front }, () => mullions(k, front))
  face(k, [9.5, back], [9.5, 0], { base: 4.4, top: tall })
  const half = (rear + back) / 2,
    steep = (peak - tall) / -half
  // Its roof reaches further out below the same ridge, so a cheek shows beside the lower slope.
  for (const p of [
    [
      [back, tall],
      [0, tall],
      [back, tall - steep * back],
    ],
    [
      [half, peak],
      [back, tall],
      [back, tall - steep * back],
    ],
  ] as Vec2[][])
    k.at(9.5, 0, 0, -Math.PI / 2, () =>
      k.tri([p[0][0], p[0][1], 0], [p[1][0], p[1][1], 0], [p[2][0], p[2][1], 0], gault)
    )
  slopes(
    k,
    [north(rear), north(back), [9.5, back]],
    [
      [3.4, half],
      [3.4, half],
      [9.5, half],
    ],
    tall,
    peak
  )
  slopes(
    k,
    [
      [9.5, 0],
      [12.76, 0],
    ],
    [
      [9.5, half],
      [12.76, half],
    ],
    tall,
    peak
  )
  slopes(
    k,
    [[12.76, rear], north(rear)],
    [
      [12.76, half],
      [3.4, half],
    ],
    tall,
    peak,
    false
  )
  chimney(k, 9.2, half - 0.2, [0.8, 2.1], 10.6, 14, { brick: 'stock:#d8cba4', pots: 6, clay: '#a5503c' })
  chimney(k, 4.4, half - 0.6, [0.7, 1.5], 11, 13.8, { brick: 'stock:#d8cba4', pots: 4, clay: '#a5503c' })

  // Shops. The corner of No. 27 is open under its fascia and stands on a post.
  const ledge = 4.55
  k.at(0, 0, -0.3, 0, () =>
    shopfront(k, [0.95, 4.5], { top: 3.15, bays: 3, frame: charcoal, door: 2, low: 0.75 })
  )
  k.at(0.95, 0, 0, -Math.PI / 2, () =>
    shopfront(k, [-2.2, -0.3], { top: 3.15, bays: 2, frame: charcoal, low: 0.75 })
  )
  // The flank returns to the side of the shop behind the post.
  face(k, north(back), [1, back], { top: 4.4, finish: 'paintedStock:#6c6a68' })
  k.box(0.16, 1.45, -0.18, 0.13, 3.3, 0.13, charcoal)
  k.box(2.28, 3.52, -1, 4.62, 0.72, 2.36, '#e6e4de')
  k.box(2.24, 3.94, -0.96, 4.86, 0.14, 2.6, charcoal)
  k.box(2.28, 4.24, -1.06, 4.56, 0.5, 2.24, '#4a4f54')
  face(k, [4.6, 0], [9.5, 0], { base: 3.8, top: ledge, finish: 'stock:#b79a6d' })
  face(k, [9.5, 0], [9.5, back], { base: 3.8, top: ledge, finish: 'stock:#b79a6d' })
  upward(
    k,
    [
      [0, 4.5, 0],
      [9.5, 4.5, 0],
      [9.5, 4.5, back],
      [0, 4.5, back],
    ] as P3[],
    '#7c7b77'
  )
  k.box(7.05, ledge + 0.03, -0.1, 4.9, 0.08, 0.3, '#8f8a7c')
  for (const [x, w] of [
    [4.78, 0.36],
    [6.3, 0.3],
    [8.95, 0.3],
    [12.58, 0.36],
  ])
    k.box(x, 1.4, -0.08, w, 3.6, 0.2, 'stock:#b79a6d')
  shopfront(k, [4.96, 6.15], { top: 3, bays: 1, frame: '#8b9196', riser: 'stone:#cfc7b4', blank: '#a9b6b8' })
  k.box(7.62, 1.5, -0.04, 2.34, 3, 0.12, '#25304a')
  k.box(7.62, 1.35, 0.03, 0.92, 1.15, 0.06, 'metal:#a7abad')
  k.box(7.62, 1.5, 0.065, 0.6, 0.55, 0.03, '#3a5f8c')
  k.box(7.62, 1.02, 0.09, 0.66, 0.2, 0.1, 'metal:#8d9294')
  shopfront(k, [9.1, 12.4], { top: 3, bays: 3, frame: '#8b9196', riser: 'stone:#cfc7b4', door: 1 })
  k.box(8.68, 3.42, 0.06, 8.1, 0.86, 0.2, navy)
  k.sign(8.3, 3.42, 0.165, 3, 0.5, 'Tesco Express', navy, '#eceae4', 0, {
    font: 'Arial,sans-serif',
    weight: 600,
    height: 0.62,
    border: false,
  })
  // Thin iron railing round the flat roof of No. 27
  for (const y of [4.75, 5.4]) {
    k.rod(0.1, y, -0.12, 4.5, y, -0.12, 0.016, iron, 4)
    k.rod(0.1, y, -0.12, 0.1, y, back, 0.016, iron, 4)
  }
  for (let i = 0; i <= 20; i++) k.box(0.1 + i * 0.22, 5.05, -0.12, 0.018, 0.75, 0.018, iron)
  for (let i = 1; i < 9; i++) k.box(0.1, 5.05, -0.12 - i * 0.23, 0.018, 0.75, 0.018, iron)

  // Cambridge Place: white and dark grey paint, then brown brick under hung slates
  const [p, q] = [north(rear), north(back)]
  face(k, p, q, { base: 2.9, top: tall, finish: painted }, () => {
    recess(floors.flatMap((y) => [blind(1.7, y), blind(5, y)]))
    // Hooded figures in blue and ochre, left of the shop
  })
  const barred: Opening = { x: 5.3, y: 1.1, w: 0.95, h: 1.7, head: 'round' }
  face(k, p, q, { top: 2.9, finish: 'paintedStock:#6c6a68', holes: [barred] }, () => {
    for (let i = 1; i < 5; i++) tile(k, 5.3 - 0.475 + i * 0.19, 1.85, -0.03, 0.025, 1.4, iron)
    for (const [x, tint, h] of [
      [1.1, '#2c3a50', 2],
      [2, '#8d7042', 1.85],
      [2.9, '#3a4a62', 2.05],
      [3.75, '#75603f', 1.8],
    ] as [number, string, number][]) {
      panel(k, { x, y: 0.15, w: 0.85, h: h - 0.45, head: 'pointed', rise: 0.7 }, 0.012, tint)
      panel(k, { x, y: h - 0.75, w: 0.46, h: 0.6, head: 'pointed', rise: 0.36 }, 0.018, tint)
      panel(k, { x, y: h - 0.68, w: 0.28, h: 0.36, head: 'round' }, 0.024, '#171a20')
    }
  })
  const [far, turn] = [-27.89, -12.9]
  const a = north(far),
    b = north(turn)
  face(k, b, p, {
    top: [
      [0, 7],
      [3.5, 8.8],
    ],
    holes: [plain(1.7, 4, 0.9, 1.5), plain(1.7, 1, 1, 1.5)],
  })
  upward(
    k,
    [
      [p[0] - 0.12, 8.84, rear],
      [b[0] - 0.12, 7.04, turn],
      [4.4, 7.04, turn],
      [4.4, 8.84, rear],
    ] as P3[],
    slate
  )
  const hung = 'slate:#bcc4cf',
    brown = 'stock:#b39a75'
  const openings = [2.2, 5.2, 8.4, 12].map((x) => plain(x, 1, 1, 1.35, 2))
  face(k, a, b, {
    top: 3.3,
    finish: brown,
    holes: [
      ...openings,
      ...[3.8, 10.2].map((x): Opening => ({ x, y: 0.05, w: 0.95, h: 2.3, door: '#39424c', sill: false })),
    ],
  })
  face(
    k,
    a,
    b,
    { base: 3.3, top: 6.7, finish: hung, holes: [2.4, 6.6, 11.2].map((x) => plain(x, 4.2, 1.2, 1.3, 2)) },
    () => k.box(7.5, 3.3, 0.04, 15, 0.07, 0.12, '#6f7780')
  )
  const c: Vec2 = [4.7, -28.48],
    d: Vec2 = [5.44, -19.15]
  face(k, c, a, { top: 6.7, finish: brown, holes: [plain(3.2, 4, 1, 1.4)] })
  face(k, d, c, {
    top: 6.7,
    finish: brown,
    holes: [plain(3, 3.9, 1, 1.3), plain(6.5, 3.9, 1, 1.3), plain(4.6, 1, 1, 1.4)],
  })
  face(k, [5.4, turn], d, { base: 3, top: 6.7, finish: brown })
  upward(
    k,
    [
      [a[0] - 0.12, 6.74, far],
      [c[0] + 0.1, 6.9, c[1]],
      [5.5, 6.9, turn],
      [b[0] - 0.12, 6.74, turn],
    ] as P3[],
    'matte:#6c6d6b'
  )
  // Behind the shops: a two-storey block, then one flat storey
  face(k, [12.76, -5.08], [12.76, rear], {
    base: 2,
    top: gable(-rear * 2 + 2 * half, tall, peak)
      .slice(0, 2)
      .concat([[4.32, tall]]),
  })
  face(k, [12.76, rear], [4.4, rear], { base: 7, top: tall, holes: [2, 5.4].map((x) => plain(x, 8, 0.9, 1.4)) })
  lean(k, {
    u: [4.4, 12.5],
    v: [-13.3, rear],
    tops: [7.5, 7.5, 7.2, 7.2],
    hidden: ['front', 'left'],
    holes: { back: [2, 5.6].map((x) => plain(x, 4.2, 0.9, 1.4)) },
    slates: 'matte:#77766f',
  })
  lean(k, {
    u: [5.42, 12.15],
    v: [-19.2, -13.3],
    tops: [3.15, 3.15, 3.05, 3.05],
    hidden: ['front', 'left'],
    holes: { back: [plain(2, 0.9, 1, 1.3)], right: [plain(3, 0.9, 1.2, 1.3)] },
    slates: 'matte:#77766f',
  })
})

/** No. 33, with its long side on Glisson Road. */
const corner: Vec2[] = [
  [1.42, -15.41],
  [-1.15, -1.29],
  [0, 0],
  [16.52, 0],
  [16.67, -7.64],
  [8.77, -7.61],
  [9.4, -14.74],
]
const hub: Vec2 = [3.69, -3.8]
const thirtyThreeSide = from(1, yellow, (k) => {
  const [north, west, east, end, back, inner, rear] = corner
  // A shop window at the corner, a panelled door, then plain rooms under orange arches
  const windows = [2.1, 6.1].flatMap((x) => floors.map((y) => lights(x, y, 3))),
    wingWindows = [9.7, 12.4, 15.1].flatMap((x) => floors.map((y) => single(x, y + 0.1)))
  face(
    k,
    east,
    end,
    {
      top: tall,
      holes: [
        ...windows,
        ...wingWindows,
        { x: 5.4, y: 0.12, w: 1, h: 2.7, door: '#33383d', sill: false },
        single(7.4, 1.05, 1.05, 1.8),
        single(9.7, 1.05, 1.05, 1.8),
        { x: 12.4, y: 0.12, w: 1, h: 2.5, door: '#5a6268', sill: false, arch: [0.26, ...rubbed] },
        single(15.1, 1.05, 1.05, 1.8),
      ],
      bands: [[4.3, 0.16, '#c9bd9f']],
    },
    () => {
      mullions(k, windows)
      shopfront(k, [0.2, 4.5], { top: 3.1, bays: 4, frame: '#3a3e42', riser: '#d2cec2', blank: '#cfccc2' })
      k.box(2.35, 3.5, 0.08, 4.6, 0.7, 0.22, '#6d7379')
      k.box(2.35, 3.9, 0.12, 4.7, 0.1, 0.32, '#5f656a')
      for (const x of [4.75, 8.5]) pipe(k, x, tall - 0.3)
    }
  )
  // Gable towards No. 1, with a window beside the great stack
  const wide = Math.hypot(back[0] - end[0], back[1] - end[1])
  face(k, end, back, { top: gable(wide, tall, peak), holes: [plain(5.4, 8.2, 0.9, 1.4, 2)] }, () =>
    rake(k, [-0.1, wide / 2, wide + 0.1], [tall - 0.05, peak], [0, 0.14], 0.1, 'stone:#8f8a7c')
  )
  face(k, back, inner, {
    base: 2.5,
    top: tall,
    holes: [2, 5.4].flatMap((x) => floors.map((y) => plain(x, y, 0.9, 1.5))),
  })
  face(k, inner, rear, { base: 2.5, top: tall, holes: floors.map((y) => plain(3.4, y, 0.9, 1.5)) })
  const north8 = Math.hypot(north[0] - rear[0], north[1] - rear[1])
  face(k, rear, north, { top: gable(north8, tall, peak) })
  const ridges: Vec2[] = [[(north[0] + rear[0]) / 2, (north[1] + rear[1]) / 2], hub, [16.72, -3.82]]
  slopes(k, [north, west, east, end], [ridges[0], hub, hub, ridges[2]], tall, peak)
  slopes(k, [back, inner, rear], [ridges[2], hub, ridges[0]], tall, peak, false)
  const brick = 'stock:#d8cba4'
  chimney(k, 16.1, -4.3, [0.85, 2.2], 10.6, 14.3, { brick, pots: 6, clay: '#a5503c' })
  chimney(k, 5.6, -7.2, [2, 0.8], 10.6, 13.9, { brick, pots: 5, clay: '#a5503c' })
  // The cut corner holds the shop door.
  face(
    k,
    west,
    east,
    {
      top: tall,
      holes: [
        { x: 0.86, y: 0.1, w: 1.05, h: 2.9, door: '#3f464b', sill: false },
        ...floors.map((y) => single(0.86, y, 0.95, 1.85)),
      ],
    },
    () => k.box(0.86, 3.5, 0.08, 1.8, 0.7, 0.22, '#6d7379')
  )
})
const thirtyThreeFront = from(6, yellow, (k) => {
  const w = 14.36,
    windows = floors.flatMap((y) => [lights(2, y, 3), lights(5.2, y, 2), lights(9, y, 3), lights(12.2, y, 2)])
  face(k, [0, 0], [w, 0], { top: tall, holes: windows, bands: [[4.3, 0.16, '#c9bd9f']] }, () => {
    mullions(k, windows)
    const grey = '#8b9196'
    shopfront(k, [0.35, 6.9], { top: 3.1, bays: 5, frame: grey, door: 2, blank: '#8f9da1' })
    shopfront(k, [7.35, 14], { top: 3.1, bays: 5, frame: grey, door: 3, blank: '#8f9da1' })
    for (const x of [0.17, 7.12, w - 0.18]) {
      k.box(x, 1.6, 0.08, 0.34, 3.6, 0.2, '#7b8187')
      k.box(x, 3.32, 0.14, 0.42, 0.22, 0.3, '#7b8187')
    }
    k.box(w / 2, 3.58, 0.08, w, 0.6, 0.2, '#6d7379')
    k.box(w / 2, 3.93, 0.14, w + 0.1, 0.1, 0.34, '#5f656a')
    pipe(k, 7.12, tall - 0.3, 4)
  })
  chimney(k, 7.1, -4.1, [0.85, 2.1], 11.4, 14, { brick: 'stock:#d8cba4', pots: 6, clay: '#a5503c' })
})
export const thirtyThree: Home = (k, site) => {
  thirtyThreeSide(k, site)
  thirtyThreeFront(k, site)
}

/** No. 1: one storey beside the gable of No. 33. */
export const one = from(0, 'stock:#faf0cd', (k) => {
  wing(k, {
    u: [0, 8.56],
    v: [-5.68, 0],
    along: 'u',
    eaves: 3.2,
    ridge: 5,
    hidden: ['left'],
    slates: 'slate:#868a90',
    holes: {
      front: [
        single(1.7, 0.95, 1.05, 1.5),
        { x: 4.3, y: 0.1, w: 1.02, h: 2.35, door: '#8a1f2c', sill: false, arch: [0.26, ...rubbed] },
        single(6.7, 0.95, 1.1, 1.5),
      ],
      right: [plain(2.8, 1, 0.8, 1.1)],
      back: [plain(2, 1, 0.9, 1.1)],
    },
  })
  lean(k, {
    u: [0, 6.05],
    v: [-7.6, -5.68],
    tops: [3, 3, 2.5, 2.5],
    hidden: ['front', 'left'],
    holes: { back: [plain(3, 0.9, 1, 1.2)] },
  })
})

/** No. 3: a painted gable with shop windows. */
export const three = from(0, 'stock:#e0d4b4', (k) => {
  const w = 7.62,
    deep = -16.2,
    eaves = 5.7,
    ridge = 7.95
  const low = 'paintedStock:#efece4',
    high = 'paintedStock:#efe2bd',
    split = 3
  const shell = { u: [0, w], v: [deep, 0] } as { u: Vec2; v: Vec2 }
  face(
    k,
    [0, 0],
    [w, 0],
    {
      top: split,
      finish: low,
      holes: [
        { x: 1.45, y: 0.06, w: 1.15, h: 2.5, door: '#1f2123', sill: false },
        { x: 3.75, y: 0.2, w: 1.05, h: 2.36, lights: 1, sill: false, blind: 0.7 },
        { x: 6.1, y: 0.2, w: 1.05, h: 2.36, lights: 1, sill: false, blind: 0.7 },
      ],
    },
    () => {
      for (const x of [3.75, 6.1])
        for (const s of [-1, 1]) k.box(x + s * 0.53, 1.38, 0.01, 0.1, 2.4, 0.08, '#1f2123')
      for (const x of [3.75, 6.1])
        for (const y of [0.24, 0.85, 2.56]) k.box(x, y, 0.01, 1.1, 0.1, 0.08, '#1f2123')
    }
  )
  face(
    k,
    [0, 0],
    [w, 0],
    {
      base: split,
      top: gable(w, eaves, ridge),
      finish: high,
      holes: [1.5, 3.85, 6.15].map(
        (x): Opening => ({
          x,
          y: 3.75,
          w: 1.02,
          h: 1.55,
          head: 'segment',
          rise: 0.12,
          lights: 2,
          sill: '#dcd2b6',
        })
      ),
    },
    () => k.box(w / 2, split, 0.01, w, 0.05, 0.06, '#d8cfb4')
  )
  for (const [a, b, holes] of [
    [
      [w, 0],
      [w, deep],
      [2, 5, 8, 11, 14],
    ],
    [
      [0, deep],
      [0, 0],
      [4, 11],
    ],
  ] as [Vec2, Vec2, number[]][]) {
    face(k, a, b, { top: split, finish: low, holes: holes.slice(1).map((x) => plain(x, 1, 1.1, 1.3, 2)) })
    face(k, a, b, { base: split, top: eaves, finish: high, holes: holes.map((x) => plain(x, 3.75, 1, 1.4, 2)) })
  }
  wing(k, {
    ...shell,
    along: 'v',
    eaves,
    ridge,
    hidden: ['front', 'right', 'back', 'left'],
    crest: true,
  })
  face(k, [w, deep], [0, deep], { top: split, finish: low })
  face(k, [w, deep], [0, deep], {
    base: split,
    top: gable(w, eaves, ridge),
    finish: high,
    holes: [plain(3.8, 3.7, 1.1, 1.4, 2)],
  })
  rake(k, [-0.15, w / 2, w + 0.15], [eaves - 0.05, ridge], [0, 0.1], 0.16, '#5c5a55')
})

const cherry = '#7f302c'
/** No. 5: a former warehouse with a double gable. */
export const five = from(0, painted, (k, step) => {
  const w = 11.88,
    deep = -12.38,
    eaves = 10.2,
    ridge = 12.1,
    quarter = w / 4
  const crown: Vec2[] = [
    [0, eaves],
    [quarter, ridge],
    [2 * quarter, eaves],
    [3 * quarter, ridge],
    [w, eaves],
  ]
  const grey = (x: number, y: number, h: number): Opening => ({
    x,
    y,
    w: 1.15,
    h,
    sill: '#cfcbc1',
    blind: 0.45,
  })
  const verge = () => {
    for (const l of [0, 2 * quarter]) {
      const line: P3 = [l - (l ? 0 : 0.14), l + quarter, l + 2 * quarter + (l ? 0.14 : 0)]
      rake(k, line, [eaves, ridge], [0, 0.2], 0.2, cherry)
      rake(k, line, [eaves, ridge], [0.2, 0.36], 0.1, cherry)
    }
    for (const x of [0.12, 2 * quarter, w - 0.12]) k.box(x, eaves - 0.18, 0.08, 0.42, 0.36, 0.2, cherry)
  }
  face(
    k,
    [0, 0],
    [w, 0],
    {
      finish: painted,
      top: crown,
      holes: [
        ...[2.5, 5.5, 8.7].map((x) => grey(x, 4.95, 1.85)),
        ...[2.5, 8.7].map((x) => grey(x, 8, 1.75)),
        { x: 10.55, y: 0.75, w: 1.15, h: 2.45, door: '#191b1d', sill: false },
      ],
    },
    () => {
      verge()
      const ring = Array.from(
        { length: 12 },
        (_, i): Vec2 => [
          2 * quarter + 0.45 * Math.cos((i * Math.PI) / 6),
          9.2 + 0.45 * Math.sin((i * Math.PI) / 6),
        ]
      )
      for (const [r, z, tint] of [
        [1.2, 0.014, '#b9b5aa'],
        [0.86, 0.022, '#47535b'],
      ] as [number, number, string][])
        for (let i = 1; i < 11; i++) {
          const at = ([x, y]: Vec2): P3 => [2 * quarter + (x - 2 * quarter) * r, 9.2 + (y - 9.2) * r, z]
          k.tri(at(ring[0]), at(ring[i]), at(ring[i + 1]), tint)
        }
      k.box(9.75, 3.7, 0.12, 0.5, 0.35, 0.2, '#26292b')
    }
  )
  for (const [a, b] of [
    [
      [w, 0],
      [w, deep],
    ],
  ] as [Vec2, Vec2][])
    face(k, a, b, { finish: painted, base: 7, top: eaves })
  face(k, [w, deep], [0, deep], { finish: painted, top: [...crown] }, verge)
  // Yard side: arched iron windows in two rows, doors below and a fire escape
  const arched = (x: number, y: number, h: number): Opening => ({
    x,
    y,
    w: 1.05,
    h,
    head: 'round',
    lights: 4,
    blind: 0,
    sill: '#d6d2c7',
  })
  face(
    k,
    [0, deep],
    [0, 0],
    {
      finish: painted,
      top: eaves,
      holes: [
        ...[2.2, 5.4, 9.9].map((x) => arched(x, 7.6, 2)),
        ...[2.2, 5.4, 9.9].map((x) => arched(x, 4.5, 2)),
        ...[1.8, 4.4, 10.2].map((x) => arched(x, 1.1, 1.9)),
        { x: 7.7, y: 0.25, w: 1, h: 2.2, door: '#26292b', sill: false },
        { x: 7.7, y: 4.2, w: 0.95, h: 2.1, door: '#c9c6bc', sill: false },
        { x: 7.7, y: 7.3, w: 0.95, h: 2.1, door: '#c9c6bc', sill: false },
      ],
    },
    () => {
      for (const x of [2.2, 5.4, 9.9])
        for (const y of [4.5, 7.6]) for (const t of [0.5, 1.5]) tile(k, x, y + t, -0.115, 0.95, 0.03, white)
      const black = 'metal:#1b1d1f'
      for (const y of [4.1, 7.2]) {
        k.box(7.9, y, 0.55, 1.9, 0.07, 1, black)
        for (const x of [7, 7.9, 8.8]) k.box(x, y + 0.55, 1.03, 0.04, 1.1, 0.04, black)
        for (const h of [0.55, 1.08]) k.box(7.9, y + h, 1.03, 1.9, 0.04, 0.04, black)
        k.box(6.97, y + 1.08, 0.55, 0.04, 0.04, 1, black)
        for (const x of [7.05, 8.75]) k.rod(x, y - 0.75, 0.03, x, y - 0.05, 0.95, 0.03, black, 4)
      }
      // Two flights, down from the upper landing and on to the yard
      for (const [x, y, X, Y] of [
        [7, 7.2, 4.4, 4.1],
        [7, 4.1, 3.9, 0.35],
      ]) {
        for (const z of [0.3, 0.95]) {
          k.rod(x, y, z, X, Y, z, 0.045, black, 4)
          k.rod(x, y + 0.95, z, X, Y + 0.95, z, 0.025, black, 4)
        }
        const n = Math.round((y - Y) / 0.24)
        for (let i = 1; i < n; i++)
          k.box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, 0.62, 0.24, 0.03, 0.66, black)
        for (const t of [0.05, 0.35, 0.65, 0.95])
          k.box(x + (X - x) * t, y + (Y - y) * t + 0.48, 0.95, 0.03, 0.95, 0.03, black)
      }
      k.box(5.3, 4.07, 0.62, 1.9, 0.05, 0.7, black)
      k.box(4.2, 2.05, 0.62, 0.05, 4.1, 0.05, black)
      // Sloping hatch over the cellar steps
      const hatch: P3[] = [
        [10.9, 0.3, 1.25],
        [12.1, 0.3, 1.25],
        [12.1, 1.15, 0.02],
        [10.9, 1.15, 0.02],
      ]
      sheet(k, hatch, '#6f7375')
      k.box(11.5, 0.12, 0.6, 1.26, 0.5, 1.2, 'stock:#c9b48c')
    }
  )
  for (const l of [0, 2 * quarter])
    roof(k, {
      axis: 'v',
      across: [l, l + 2 * quarter],
      eaves,
      ridge,
      ends: [deep - 0.18, 0.18],
      out: l ? [0, 0.14] : [0.14, 0],
      gutter: l ? [false, true] : [true, false],
      crest: '#6d6a66',
    })
  // Steps with a rail to the side door. The street lies above the foundation here.
  flight(k, 10.55, 0, 1.3, 0.75, 4, { going: 0.28, land: 0.5, finish: treads, cheek: false, rail: true })
  // Shopfront that stands out from the wall under a lead roof
  const base = Math.max(0.1, step(4, 0.9)),
    line: Vec2[] = [
      [0.75, 0],
      [0.95, 0.9],
      [7.6, 0.9],
      [8.4, 0],
    ]
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at(a[0], base, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      shopfront(k, [0.03, d - 0.03], {
        top: 3,
        low: 0.62,
        bays: i === 1 ? 5 : 1,
        door: i === 1 ? 3 : undefined,
        frame: '#1f2224',
        riser: 'stock:#a08a6a',
        blank: '#cfd3cf',
      })
    )
  })
  course(k, line, base + 2.98, 0.62, 0.1, '#ebe8e0')
  lid(k, line, base + 3.6, 0.42, 'matte:#8c9092', 0.12)
})

/** Nos 7, 9 and 11: tall houses over basements. Their ground lies in a hollow below the street. */
export const seven = from(0, 'stock:#bcc2ca', (k) => {
  const w = 20.42,
    deep = -9.46,
    eaves = 10.2,
    ridge = 12.35,
    unit = w / 3,
    floor = 0.9,
    pitch = (2 * (ridge - eaves)) / -deep
  const looks = [
    { brick: 'paintedStock:#d9cfb0', door: '#6d7350', head: '#cbc2a8', bay: 'matte:#dcd3bb' },
    { brick: gault, door: '#1f2226', head: 'stone:#d8ac82', bay: white },
    { brick: gault, door: '#4c6a85', head: white, bay: 'matte:#e6ddc6' },
  ]
  looks.forEach(({ brick, door, head, bay: trim }, i) => {
    const l = i * unit,
      columns = [1.45, 3.35, 5.65]
    face(
      k,
      [l, 0],
      [l + unit, 0],
      {
        finish: brick,
        top: eaves,
        holes: [
          ...columns.map(
            (x): Opening => ({
              x,
              y: 4.95,
              w: 1,
              h: 1.85,
              lights: 2,
              lintel: head,
              sill: i ? white : '#c9bfa6',
            })
          ),
          ...columns.map(
            (x): Opening => ({
              x,
              y: 7.95,
              w: 0.98,
              h: 1.5,
              lights: 2,
              lintel: head,
              sill: i ? white : '#c9bfa6',
            })
          ),
          { x: 5.65, y: floor, w: 1.12, h: 2.72, door, sill: false, lintel: i === 2 ? white : head },
        ],
        bands: [[4.35, 0.1, '#c2b89f']],
      },
      () => {
        teeth(k, 0.05, unit - 0.05, eaves - 0.36, 0.3, [0.14, 0.14, 0.1], brick)
        k.box(unit / 2, eaves - 0.14, 0.05, unit, 0.12, 0.14, '#8d8674')
        pipe(k, unit - 0.12, eaves - 0.3)
        // Grilles over the basement windows. The ground is not cut away.
        for (const x of [1.5, 3.2]) {
          tile(k, x, 0.35, 0.02, 0.9, 0.5, '#1d2022')
          for (let j = 0; j < 5; j++) tile(k, x - 0.36 + j * 0.18, 0.35, 0.03, 0.03, 0.5, '#54585a')
        }
      }
    )
    const line = bay(k, l + 2.35, 0, 2.5, 0.72, {
      top: 3.92,
      finish: trim,
      front: [{ x: 0, y: 1.75, w: 0.86, h: 1.75, lights: 2 }],
      side: [{ x: 0, y: 1.75, w: 0.6, h: 1.75, plain: true }],
      strings: [
        [1.5, 0.12, 0.08],
        [3.6, 0.1, 0.05],
        [3.84, 0.14, 0.14],
      ],
    })
    lid(k, line, 4, 0, 'matte:#83868a', 0.14)
    flight(k, l + 5.65, 0, 1.2, floor, 5, { going: 0.27, land: 0.5, finish: treads, cheek: false, rail: true })
    k.box(l + 5.65, floor / 2 - 0.3, 0.24, 1.18, floor - 0.02, 0.46, treads)
    dormer(k, l + 2.4, -0.7, {
      w: 1.5,
      base: 10.45,
      eaves: 11.7,
      ridge: 12.45,
      pitch,
      foot: eaves + 0.7 * pitch,
      finish: '#dcd9d0',
      window: { x: 0.75, y: 10.7, w: 0.95, h: 1.15, lights: 2, sill: false },
    })
  })
  const back = [1.5, 4.6, 8.4, 11.4, 15.2, 18.4].flatMap((x) => [
    plain(x, 4.7, 0.95, 1.6),
    plain(x, 7.8, 0.95, 1.4),
  ])
  face(k, [w, deep], [0, deep], {
    top: eaves,
    holes: [...back, ...[3, 10, 16.8].map((x) => plain(x, 1.4, 1.2, 1.8))],
  })
  const flank = gable(-deep, eaves, ridge)
  face(k, [0, deep], [0, 0], { base: 9, top: flank })
  face(
    k,
    [w, 0],
    [w, deep],
    { top: flank, holes: [plain(6.6, 9.4, 0.75, 0.8), plain(3.4, 5.2, 0.8, 1.3)] },
    () => pipe(k, 7.6, eaves - 0.4)
  )
  roof(k, {
    axis: 'u',
    across: [deep, 0],
    eaves,
    ridge,
    ends: [0, w + 0.1],
    out: [0.2, 0.24],
  })
  for (const [u, pots] of [
    [0.45, 3],
    [unit, 6],
    [2 * unit, 6],
    [w - 0.4, 3],
  ])
    chimney(k, u, -4.7, [0.75, pots > 3 ? 2.1 : 1.3], 11, 13.9, {
      brick: u > 1 ? gault : 'stock:#dccfa4',
      pots,
      clay: '#a5503c',
    })
})

export const substation = from(0, 'stock:#f6ecca', (k) => {
  const w = 5.14,
    eaves = 3.5,
    ridge = 4.85,
    shell = { u: [0, w] as Vec2, v: [-10.2, 0] as Vec2 }
  face(k, [0, 0], [w, 0], { top: gable(w, eaves, ridge), bands: [[3.15, 0.14]] }, () => {
    for (const s of [0, 1]) quoins(k, s * w, s ? -1 : 1, [-0.3, eaves - 0.1])
    k.box(w / 2, 1.25, 0.02, 2.7, 2.6, 0.08, '#d9d4c4')
    for (const s of [-1, 1]) {
      k.box(w / 2 + s * 0.64, 1.2, 0.07, 1.24, 2.4, 0.05, '#2c4a3a')
      for (let i = 0; i < 8; i++) k.box(w / 2 + s * 0.64, 0.4 + i * 0.13, 0.1, 1, 0.05, 0.03, '#23392d', 0.5)
    }
    k.box(w / 2 + 0.64, 1.75, 0.11, 0.26, 0.3, 0.01, '#e0b52b')
    k.cyl(w / 2 + 0.64, 1.76, 0.118, 0.09, 0.09, 0.008, '#26282a', 3, -Math.PI / 2)
    rake(k, [-0.1, w / 2, w + 0.1], [eaves - 0.05, ridge], [0, 0.18], 0.12, red)
  })
  wing(k, { ...shell, along: 'v', eaves, ridge, hidden: ['front'], crest: true })
})
