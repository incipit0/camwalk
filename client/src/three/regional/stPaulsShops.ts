import type { Feature, Vec2 } from '../../geo'
import { band, quoins } from '../blocks/w40964578'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import {
  arched,
  chimney,
  deck,
  flat,
  hipped,
  offset,
  onSite,
  opening,
  pipe,
  plate,
  rect,
  sash,
  wall,
  type Opening,
} from './hillsVillas'
import { glazed, pitched, sheet, walls, type P3 } from './placeParts'

// Shops and homes round St Paul's Church. Heights: Environment Agency 1 m lidar.
// Nos 17 and 19: Geograph 5593626 (10 June 2017), 6402341 (1 March 2020), 6800131 (7 April
// 2021) and 6911142 (26 July 2021). No. 17 stood empty in June 2025 and Poke Stop was at
// No. 19 in March 2025 (OpenStreetMap). Co-op: 6963994 (5 October 2020), open in July 2025.
// https://www.geograph.org.uk/photo/5593626
// https://www.geograph.org.uk/photo/6963994
// The house by the church was seen only at its west end, in a photograph of 10 October 2025
// by Hassocks5489. All rear walls, its road front and the shed are estimates.
const gault = 'stock:#fffbe0',
  dressing = 'portland:#dcd2be',
  slate = 'slate:#cbd2da',
  white = '#eeece5',
  green = 'enamel:#24382f',
  grey = 'matte:#44464d',
  cream = 'paintedStock:#e3d9bf',
  glass = 'glass:#48545b',
  mullion = 'matte:#2e3033'

type Step = (x: number) => number
/** Each wall from its left corner, with the height of the ground outside it. */
const sidesOf = (
  k: Kit,
  site: Feature,
  h: number,
  paint: (i: number, w: number, base: number, step: Step) => void
) => {
  const level = foundationLevel(site)
  walls(k, site, h, ({ w }, base, i) =>
    k.at(-w / 2, 0, 0, 0, () =>
      paint(i, w, base, (x) => (k.scope === 'building' ? 0 : k.ground(x, 0.35) - level + 0.02))
    )
  )
}

/** Goods on shelves behind a sheet of glass. X runs from l to r, Y from b to t. */
function display(k: Kit, l: number, r: number, b: number, t: number, seed: number) {
  const w = r - l,
    x = (l + r) / 2,
    back = -0.5
  flat(k, l, r, b, t, back, '#6d6a63')
  sheet(
    k,
    [
      [l, b, 0],
      [r, b, 0],
      [r, b, back],
      [l, b, back],
    ],
    '#625f58'
  )
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, (b + t) / 2, back / 2, 0.02, t - b, -back, '#625f58')
  const tones = ['#5f7048', '#94814f', '#7f4a3c', '#4c6476', '#9a958a', '#5f4c3d']
  for (let i = 0; i < 3; i++) {
    const y = b + 0.12 + i * 0.52
    k.box(x, y, back + 0.2, w - 0.12, 0.03, 0.34, '#8d8a83')
    const n = Math.max(3, Math.round(w / 0.36))
    for (let j = 0; j < n; j++) {
      const high = 0.2 + (((i * 5 + j * 3 + seed) * 7) % 5) * 0.045
      k.box(
        x + ((j + 0.5) / n - 0.5) * (w - 0.2),
        y + high / 2,
        back + 0.22,
        (w / n) * 0.72,
        high,
        0.2,
        tones[(i * 2 + j + seed) % 6]
      )
    }
  }
  k.box(x, t - 0.08, back + 0.25, w * 0.8, 0.03, 0.08, '!#f3efe0')
  flat(k, l, r, b, t, -0.03, 'plateGlass:#a1b7be')
}

/** Shopfront below a blank board. Panes are limits along the wall. */
function shopfront(
  k: Kit,
  w: number,
  base: number,
  step: number,
  shop: {
    paint: string
    frame?: string
    panes: Vec2[]
    door?: number
    riser?: number
    stock?: boolean
    board?: Vec2
  }
) {
  const { paint, frame = paint, panes, door, riser = 0.5, stock, board = [3.05, 3.75] } = shop
  const head = board[0] - 0.1
  const holes = panes.map(([l, r]) => rect((l + r) / 2, riser, r - l, head - riser))
  if (door !== undefined) holes.push(rect(door, step, 1, head - step))
  plate(k, rect(w / 2, base, w, board[0] - base), holes, 0, paint)
  panes.forEach(([l, r], i) => {
    if (stock) display(k, l, r, riser, head, i + 1)
    else flat(k, l, r, riser, head, -0.12, glass)
    const n = Math.max(1, Math.round((r - l) / 1.25))
    for (let j = 0; j <= n; j++)
      k.box(l + ((r - l) * j) / n, (riser + head) / 2, -0.02, 0.06, head - riser, 0.12, frame)
    for (const y of [riser, head]) k.box((l + r) / 2, y, 0, r - l + 0.06, 0.07, 0.16, frame)
    if (!stock) k.box((l + r) / 2, 2.35, -0.02, r - l, 0.05, 0.1, frame)
  })
  if (door !== undefined) {
    flat(k, door - 0.5, door + 0.5, step, head, -0.14, glass)
    k.box(door, step + 0.4, -0.1, 0.86, 0.72, 0.06, paint)
    for (const s of [-1, 1]) k.box(door + s * 0.45, (step + head) / 2, -0.08, 0.1, head - step, 0.1, paint)
    for (const y of [step + 2.12, head - 0.04]) k.box(door, y, -0.08, 1, 0.09, 0.1, paint)
    k.box(door + 0.33, step + 1.05, -0.03, 0.04, 0.24, 0.05, 'metal:#c2c4c2')
    k.box(door, step - 0.05, 0.04, 1.1, 0.1, 0.24, 'stone:#d5cfc2')
  }
  k.box(w / 2, (board[0] + board[1]) / 2, 0.06, w, board[1] - board[0], 0.12, paint)
}

/** Sash in a shallow round-headed recess with a stone key. */
function recess(k: Kit, x: number, front: Vec2[][]) {
  const w = 1.5,
    ring = arched(x, 4.45, w, 2.65),
    deep = 0.13
  front.push(ring)
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    sheet(
      k,
      [
        [...p, 0],
        [...q, 0],
        [...q, -deep],
        [...p, -deep],
      ],
      gault
    )
  })
  k.at(0, 0, -deep, 0, () =>
    wall(k, ring, gault, [
      {
        ...sash(x, 4.7, 1, 1.95, { panes: [2, 2] }),
        ring: arched(x, 4.7, 1, 1.95, 0.16, 4),
        frame: white,
        sill: '',
      },
    ])
  )
  k.box(x, 4.62, -0.02, 1.24, 0.12, 0.3, dressing)
  k.box(x, 7.1, 0.03, 0.26, 0.4, 0.1, dressing)
  band(
    k,
    arched(x, 6.35, w + 0.4, w / 2 + 0.2).slice(2),
    arched(x, 6.35, w, w / 2).slice(2),
    0.02,
    'stock:#e6ddc4'
  )
}
const plain = (x: number, y: number, w = 1, h = 1.5): Opening => ({
  ...sash(x, y, w, h, { panes: [2, 2] }),
  frame: white,
  sill: dressing,
})

const eaves = 9.8
/** Upper floors of the corner block above the shops, from the board to the cornice. */
function upper(k: Kit, w: number, xs: number[]) {
  const holes: Vec2[][] = []
  for (const x of xs) recess(k, x, holes)
  const sashes = xs.map((x) => plain(x, 7.75))
  plate(k, rect(w / 2, 3.75, w, eaves - 3.75), [...holes, ...sashes.map((o) => o.ring)], 0, gault)
  for (const o of sashes) {
    opening(k, o, gault)
    const [l, , r, t] = [o.ring[0][0], 0, o.ring[1][0], o.ring[2][1]]
    flat(k, l - 0.14, r + 0.14, t, t + 0.26, 0.013, 'stock:#e6ddc4')
  }
  // Springing course between the arches
  const ends = [-0.76, ...xs, w + 0.76]
  for (let i = 1; i < ends.length; i++) {
    const [l, r] = [ends[i - 1] + 0.76, ends[i] - 0.76]
    if (r > l) k.box((l + r) / 2, 6.35, 0.02, r - l, 0.12, 0.08, dressing)
  }
  k.box(w / 2, 3.86, 0.11, w + 0.12, 0.2, 0.3, dressing)
  k.box(w / 2, 9.36, 0.05, w + 0.06, 0.1, 0.12, dressing)
  k.box(w / 2, 9.7, 0.16, w + 0.2, 0.16, 0.34, dressing)
  for (let i = 0, n = Math.max(2, Math.round(w / 0.95)); i < n; i++)
    k.box(((i + 0.5) * w) / n, 9.52, 0.12, 0.2, 0.24, 0.26, dressing)
}

/** One half of the rounded corner block. Its sides run from the party wall round to the rear. */
function corner(k: Kit, site: Feature, south: boolean) {
  // Rounded corner, flank, second flank of No. 19, rear and front, by edge
  const [turn, flank, back, rear, front] = south ? [0, 1, 2, 3, 5] : [3, 2, -1, 1, 4]
  const paint = south ? green : 'enamel:#4a3f3c'
  sidesOf(k, site, eaves, (i, w, base, step) => {
    if (i === front) {
      const panes: Vec2[] = south
        ? [
            [0.35, 2.75],
            [3.05, w - 0.3],
          ]
        : [
            [0.3, 2.6],
            [2.9, w - 0.35],
          ]
      shopfront(k, w, base, step(1), { paint, panes })
      if (south)
        k.sign(w / 2, 3.4, 0.125, 2.4, 0.42, 'Poke Stop', '#24382f', '#efe9d6', 0, {
          border: false,
          height: 0.62,
          weight: 600,
          font: 'Arial,sans-serif',
        })
      upper(k, w, [w * 0.25, w * 0.75])
    } else if (i === turn) {
      shopfront(k, w, base, step(w / 2), { paint, panes: [], door: w / 2 })
      upper(k, w, [w / 2])
    } else if (i === flank) {
      // The shop turns the corner for one window. Brick follows.
      const near = south ? [0, 3.9] : [w - 3.4, w]
      k.at(near[0], 0, 0, 0, () =>
        shopfront(k, near[1] - near[0], base, 0, { paint, panes: [[0.3, near[1] - near[0] - 0.3]] })
      )
      const [l, r] = south ? [near[1], w] : [0, near[0]],
        door = south ? 6.4 : 5.4,
        y = step(door)
      wall(k, [l, r, base, 3.76], gault, [
        { ring: rect(door, y, 0.95, 2.1), frame: white, glass: 'matte:#2d3a44', deep: 0.12 },
        plain(south ? 8.3 : 2.4, 1.1, 1, 1.5),
      ])
      k.box(door, y - 0.04, 0.12, 1.15, 0.1, 0.34, dressing)
      upper(k, w, south ? [1.5, 4.6, 7.7] : [2.6, 6.4, 10.4])
      pipe(k, south ? w - 0.3 : 0.3, base, 9.3)
    } else if (i === rear || i === back) {
      wall(k, [0, w, base, eaves], gault, [
        ...(i === rear ? [4.7, 7.7].map((y) => plain(w * 0.55, y, 1, 1.6)) : []),
        ...(i === back ? [plain(2.2, 4.7), plain(2.2, 7.75)] : []),
      ])
      k.box(w / 2, 9.7, 0.08, w, 0.16, 0.2, dressing)
    }
  })
}
const roof: Vec2[] = [
  [807.2, 745.5],
  [812.9, 755.7],
  [814.8, 755.6],
  [825.7, 746.8],
  [817.8, 735.9],
  [807.4, 743.3],
]
const pitch = 2.3 / 3.3
/**
 * Upper slopes of the corner block. Its two short sides end in a point below the top, so only
 * the four long sides reach the flat.
 */
function crown(k: Kit) {
  const meet = ([a, b]: Vec2[], [c, d]: Vec2[]): Vec2 => {
    const [u, w, m, n] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]],
      t = ((c[0] - a[0]) * n - (c[1] - a[1]) * m) / (u * n - w * m)
    return [a[0] + u * t, a[1] + w * t]
  }
  const [front, turn, flank, , north, end] = roof.map((a, i) => [a, roof[(i + 1) % roof.length]])
  const four = [meet(north, front), meet(front, flank), roof[3], roof[4]],
    top = offset(four, -3.3),
    low = offset(roof, -1.9)
  const at = ([x, z]: Vec2, run: number): P3 => [x, eaves + run * pitch, z]
  /** Where a short side comes to its point, on the hip between its long neighbours. */
  const point = (i: number, [a, b]: Vec2[]) => {
    const past = ([x, z]: Vec2) => ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / length(a, b)
    const from = past(four[i]),
      run = -from / ((past(top[i]) - from) / 3.3 + 1),
      t = run / 3.3
    return at([four[i][0] + (top[i][0] - four[i][0]) * t, four[i][1] + (top[i][1] - four[i][1]) * t], run)
  }
  const [p, q] = [point(1, turn), point(0, end)],
    [a, b, c, d, e, f] = low.map((v) => at(v, 1.9)),
    [w, x, y, z] = top.map((v) => at(v, 3.3))
  for (const side of [
    [a, b, p, x, w, q],
    [b, c, p],
    [c, d, y, x, p],
    [d, e, z, y],
    [e, f, q, w, z],
    [f, a, q],
  ])
    sheet(k, side, slate)
  deck(k, top, eaves + 3.3 * pitch, 'matte:#7c8184')
}
function number17(k: Kit, site: Feature) {
  corner(k, site, false)
  // One roof covers both halves.
  hipped(k, roof, {
    eaves,
    top: eaves + 1.9 * pitch,
    run: 1.9,
    over: 0.45,
    finish: slate,
    trim: '#d9d3c5',
    lead: slate,
  })
  crown(k)
  chimney(k, [815.6, 746.2], [1, 2.2], [10.4, 14], gault, { pots: 6, yaw: 0.65 })
  chimney(k, [821.6, 744.2], [1, 2.2], [10.2, 14], gault, { pots: 5, yaw: 0.65 })
  // Low store between the rear wall and the walk
  const store: Vec2[] = [
    [818, 735.7],
    [821.6, 740.6],
    [826.8, 736.7],
    [823.6, 732.3],
  ]
  store.forEach((a, i) => {
    const b = store[(i + 1) % 4],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (!i) return // Against the rear wall
    onSite(k, a, b, () => {
      wall(k, [0, w, -0.4, 2.7], 'stock:#e4d9c0')
      k.box(w / 2, 2.73, -0.1, w, 0.08, 0.32, dressing)
    })
  })
  deck(k, store, 2.62, 'matte:#6c6f6e')
}

/** Co-op on the corner of Russell Street, cream over a dark shopfront. */
function coop(k: Kit, site: Feature) {
  const top = 9.7,
    ridge = 11.5,
    // Where the main block ends along the side street, from the rear
    joint = 7.05
  const segment = (x: number, y: number, h: number): Opening => ({
    ...sash(x, y, 1.1, h, { panes: [2, 2] }),
    ring: arched(x, y, 1.1, h, 0.14, 4),
    frame: white,
    sill: '',
  })
  const ledge = (x: number, y: number) => {
    k.box(x, y - 0.05, 0.08, 1.4, 0.1, 0.22, cream)
    for (const s of [-1, 1]) k.box(x + s * 0.5, y - 0.17, 0.05, 0.14, 0.16, 0.12, cream)
  }
  sidesOf(k, site, top, (i, w, base, step) => {
    if (i === 1) {
      shopfront(k, w, base, step(6.6), {
        paint: grey,
        frame: mullion,
        riser: 0.35,
        board: [3, 3.85],
        stock: true,
        panes: [
          [0.5, 3],
          [3.3, 5.75],
          [7.5, 9.3],
          [9.6, 11.2],
        ],
      })
      // Sliding doors
      const y = step(6.6)
      k.box(6.62, (y + 2.9) / 2, 0.01, 1.6, 2.9 - y, 0.04, mullion)
      for (const s of [-1, 1]) k.box(6.62 + s * 0.38, y + 1.15, 0.035, 0.68, 2.1, 0.02, glass)
      k.box(w / 2, 3.16, 0.13, w - 0.2, 0.07, 0.02, '#2f97a8')
      k.box(9.4, 3.55, 0.125, 1.8, 0.4, 0.02, '#565962')
      wall(k, [0, w, 3.85, top], cream, [
        ...[4.75, 7.6].flatMap((y) => [1.8, 3.8].map((x) => segment(x, y, y > 5 ? 1.7 : 1.95))),
        ...[5.05, 7.75].flatMap((y) =>
          [6, 8.3, 10.5].map(
            (x): Opening => ({
              ring: rect(x, y, 1.2, 1.3),
              cols: [0.5],
              rows: [0.72],
              frame: white,
              bar: 0.07,
              deep: 0.1,
              sill: cream,
            })
          )
        ),
      ])
      for (const y of [4.75, 7.6]) for (const x of [1.8, 3.8]) ledge(x, y)
      quoins(k, 0, 1, [3.9, 9.6], 'paintedStock:#d2c7ab')
      pipe(k, 4.85, 3.85, 9.5)
      k.box(w / 2, 3.9, 0.08, w, 0.08, 0.24, grey)
      k.box(w / 2, 9.72, 0.14, w + 0.1, 0.12, 0.14, 'metal:#33363a')
      return
    }
    if (i === 0) {
      const door = 2.4,
        y = step(door)
      wall(
        k,
        [
          [0, base],
          [w, base],
          [w, top],
          [(joint + w) / 2, ridge],
          [joint, top],
          [joint, 6.2],
          [0, 6.2],
        ],
        cream,
        [
          { ring: rect(door, y, 1, 2.1), frame: white, glass: 'matte:#3d4247', deep: 0.12 },
          plain(4.8, 1, 1.1, 1.5),
          ...[1.2, 3.4, 5.6].map((x) => plain(x, 4, 1, 1.5)),
          ...[4.75, 7.6].flatMap((v) => [9.3, 13].map((x) => segment(x, v, v > 5 ? 1.7 : 1.95))),
        ]
      )
      for (const v of [4.75, 7.6]) for (const x of [9.3, 13]) ledge(x, v)
      // The shopfront turns the corner.
      k.box(w - 1.6, 3.42, 0.06, 3.2, 0.85, 0.12, grey)
      k.box(w - 1.6, (base + 3) / 2, 0.02, 3.2, 3 - base, 0.05, grey)
      flat(k, w - 2.7, w - 0.5, 0.6, 2.8, 0.05, glass)
      quoins(k, w, -1, [3.9, 9.6], 'paintedStock:#d2c7ab')
      k.box(joint - 0.1, 3, 0.06, 0.09, 6, 0.09, 'metal:#33363a')
      return
    }
    if (i === 2)
      return wall(
        k,
        [
          [0, base],
          [w, base],
          [w, top],
          [w / 2, ridge],
          [0, top],
        ],
        cream
      )
    if (i === 5)
      return wall(
        k,
        [
          [0, base],
          [w, base],
          [w, 6.2],
          [w / 2, 7.2],
          [0, 6.2],
        ],
        cream,
        [plain(w / 2, 4, 1, 1.4)]
      )
    wall(k, [0, w, base, i === 3 ? top : 6.2], cream, [plain(w / 2, 4.2, 1, 1.5), plain(w / 2, 1, 1, 1.5)])
  })
  onSite(k, [821.9, 804.8], [816.3, 794.6], () => {
    const low = 0.16
    const front: P3[] = [
      [-0.15, top - low, 0.3],
      [11.75, top - low, 0.3],
      [12.4, ridge, -4.5],
      [0.7, ridge, -4.5],
    ]
    const back: P3[] = [
      [13.05, top, -9.05],
      [1.55, top, -9.05],
      [0.7, ridge, -4.5],
      [12.4, ridge, -4.5],
    ]
    for (const p of [front, back]) sheet(k, p, slate)
    k.rod(0.7, ridge + 0.02, -4.5, 12.4, ridge + 0.02, -4.5, 0.09, slate, 6)
    k.at(4.4, 0, -9.3, Math.PI, () => wall(k, [-2.8, 2.9, 6, top], cream))
    // Two-storey wing
    const [a, b, c, d, p, q]: P3[] = [
      [1.5, 6.12, -9],
      [2.85, 6.12, -16.1],
      [8.25, 6.12, -15.3],
      [7.2, 6.12, -9.6],
      [4.35, 7.25, -9.2],
      [5.55, 7.25, -15.7],
    ]
    sheet(k, [b, a, p, q], slate)
    sheet(k, [d, c, q, p], slate)
    chimney(k, [11.9, -4.4], [0.7, 1.8], [10.6, 13.2], cream, { pots: 4 })
  })
}

/** Two-storey house of about 1970 between the vicarage and the church. */
function sideHouse(k: Kit, site: Feature) {
  const brick = 'brick:#b9acb4',
    top = 5.2
  sidesOf(k, site, top, (i, w, base, step) => {
    wall(k, [0, w, base, top], brick)
    if (i === 2) {
      for (const x of [2, 5.6, 9.2, 12.8]) glazed(k, x, 3.35, 2, 1.2, { lights: 3, sill: '' })
      // Flat-roofed strip behind a deep white board
      const deep = 1.2,
        head = 2.4
      k.at(w / 2, 0, deep, 0, () => {
        const half = w / 2,
          y = step(half)
        wall(k, [-half, half, base, head], brick)
        for (const x of [-5.4, -1.6, 2.2]) glazed(k, x, 0.95, 2, 1.2, { lights: 3 })
        for (const x of [5.2, 6.5]) {
          k.box(x, y + 1.02, 0.03, 1.1, 2.04, 0.06, 'matte:#6b4a36')
          for (let j = -2; j < 3; j++) k.box(x + j * 0.2, y + 1.02, 0.065, 0.015, 2, 0.01, 'matte:#4b3427')
        }
        k.box(-3.5, y + 1.05, 0.03, 0.95, 2.1, 0.06, white)
        k.box(-3.5, y + 1.45, 0.065, 0.5, 0.9, 0.012, glass)
      })
      for (const [x, yaw] of [
        [0, -Math.PI / 2],
        [w, Math.PI / 2],
      ])
        k.at(x, 0, deep / 2, yaw, () => wall(k, [-deep / 2, deep / 2, base, head], brick))
      k.box(w / 2, head + 0.12, deep / 2 + 0.08, w + 0.3, 0.42, deep + 0.3, white)
      k.box(w / 2, head + 0.34, deep / 2, w, 0.03, deep, 'matte:#6c6f6e')
    }
    if (i === 0)
      for (const y of [0.95, 3.35]) for (const x of [2.4, 7.4, 12.2]) glazed(k, x, y, 1.8, 1.2, { lights: 3 })
    if (i === 1) glazed(k, w / 2, 3.35, 1.2, 1.2)
  })
  onSite(k, [846.1, 685], [833.2, 692.3], () =>
    k.at(7.41, 0, -3.785, 0, () => {
      pitched(k, {
        w: 7.41,
        d: 3.785,
        eaves: top,
        ridge: 7.45,
        finish: 'slate:#c9c9cc',
        wall: brick,
        trim: white,
        over: 0.35,
      })
      k.box(2.6, 7.6, -0.7, 0.9, 1.5, 0.6, brick)
      k.cyl(2.6, 8.5, -0.7, 0.11, 0.13, 0.35, '#a5644a', 8)
    })
  )
}

function shed(k: Kit, site: Feature) {
  const boards = 'matte:#4a3c32'
  sidesOf(k, site, 2.8, (i, w, base, step) => {
    k.box(w / 2, (2.8 + base) / 2, -0.03, w, 2.8 - base, 0.06, boards)
    for (let y = 0.25; y < 2.8; y += 0.3) k.box(w / 2, y, 0.004, w, 0.02, 0.012, 'matte:#33291f')
    k.box(w / 2, 2.84, 0.04, w + 0.2, 0.14, 0.1, 'matte:#3a3028')
    if (i !== 0) return
    k.box(2, step(2) + 1, 0.03, 1.6, 2, 0.05, 'matte:#5a4a3d')
    k.box(5.6, 1.6, 0.03, 1.2, 0.7, 0.05, white)
    k.box(5.6, 1.6, 0.06, 1.06, 0.56, 0.01, glass)
  })
  deck(k, site.points, 2.86, 'matte:#55585a')
}

export const shops: Record<string, (k: Kit, site: Feature) => void> = {
  w134805842: number17,
  w134805841: (k, site) => corner(k, site, true),
  w225443054: coop,
  w171233691: sideHouse,
  w1495917003: shed,
}
