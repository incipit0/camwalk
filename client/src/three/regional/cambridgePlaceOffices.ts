import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  dark,
  dormer,
  eave,
  gable,
  lead,
  leaf,
  mixed,
  rooflight,
  shade,
  slate,
  slopes,
  spout,
  wallLamp,
  yellows,
} from './cambridgePlaceHouses'
import {
  arched,
  deck,
  flat,
  gutter,
  hipped,
  onSite,
  plan,
  plate,
  rect,
  soffit,
  wall,
  white,
  type Opening,
} from './hillsVillas'
import { sheet, type P3 } from './placeParts'

// Workshops, offices and flats of Cambridge Place. Frames as in cambridgePlaceHouses.ts.
const gold = 'stock:#ffe2b0',
  brown = '#4b3a30',
  black = 'matte:#26292c',
  red = 'brick:#b5796a',
  zinc = 'metal:#9aa1a6',
  half = Math.PI / 2
const size = ({ points: p }: Feature, i: number) => {
  const a = p[i],
    b = p[(i + 1) % p.length]
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}
/** Window of plain lights in a dark or coloured frame. */
const lights = (
  x: number,
  y: number,
  w: number,
  h: number,
  n = 2,
  frame = brown,
  more: Partial<Opening> = {}
): Opening => ({
  ring: rect(x, y, w, h),
  cols: Array.from({ length: n - 1 }, (_, i) => (i + 1) / n),
  frame,
  glass: shade,
  rim: 0.06,
  bar: 0.055,
  sill: 'stone:#b8ab94',
  ...more,
})
/** Ribs of a garage door on a leaf in the plane z. */
function ribs(k: Kit, x: number, w: number, top: number, z: number, tint: string) {
  for (let y = 0.35; y < top - 0.1; y += 0.4) flat(k, x - w / 2 + 0.06, x + w / 2 - 0.06, y, y + 0.03, z, tint)
}
/** Flat band of bricks over a segmental head. */
function archBand(k: Kit, x: number, y: number, w: number, h: number, rise: number, tint: string) {
  const inner = arched(x, y, w, h, rise, 6).slice(2),
    outer = arched(x, y, w + 0.5, h + 0.24, rise + 0.07, 6).slice(2)
  plate(k, [...outer, ...inner.reverse()], [], 0.01, tint)
}

// No. 20, a former warehouse with three gables to the street.
const outline: Vec2[] = [
  [0, 5.9],
  [4, 8.4],
  [7.3, 6.3],
  [10.5, 8.1],
  [14.2, 6.2],
  [18, 8.3],
  [22.8, 5.7],
]
export function warehouse(k: Kit, site: Feature) {
  const w = size(site, 0),
    d = size(site, 1),
    base = -0.35,
    cream = 'paintedStock:#dccd9f',
    tiles = 'slate:#b79f95'
  const [a, b] = site.points,
    hoists = [4, 10.5, 18]
  onSite(k, a, b, () => {
    // Loading windows under hoist beams.
    const windows: Opening[] = [
      ...hoists.map((x) => ({
        ...lights(x, 3.35, 1.5, 2.65, 2, dark, { rows: [0.36, 0.7], deep: 0.2 }),
        ring: arched(x, 3.35, 1.5, 2.65, 0.28, 6),
      })),
      ...[1.7, 12.7, 20.6].map((x) => lights(x, 3.6, 0.8, 1.25, 1, dark, { rows: [0.5] })),
    ]
    wall(k, [[0, 3.1], [w, 3.1], ...outline.slice().reverse()], cream, windows)
    mixed(k, [0, w, 3.2, 5.7], windows, yellows, 1.6)
    for (const x of hoists) {
      archBand(k, x, 3.35, 1.5, 2.65, 0.28, 'brick:#cf8f6e')
      k.box(x, 7, 0.42, 0.16, 0.22, 1.16, black)
      k.box(x, 6.8, 0.86, 0.09, 0.2, 0.12, 'metal:#5b5f62')
    }
    // Garages behind the dark beam and white columns.
    k.box(w / 2, 3.02, -0.1, w, 0.3, 0.36, black)
    k.at(0, 0, -0.32, 0, () => {
      const garages = [1.75, 4.15, 8.75, 11.2, 15.85, 18.25]
      wall(k, [0, w, base, 3.1], 'brick:#8f8078', [
        ...garages.map((x) =>
          leaf(rect(x, base, 2.1, 2.55 - base), '#e7e5dc', { frame: '#cfccc2', deep: 0.06 })
        ),
        leaf(rect(6.5, base, 0.95, 2.2 - base), shade, { frame: dark, cols: [0.5] }),
        leaf(rect(13.4, base, 0.95, 2.2 - base), '#3a4a55', { frame: white }),
        lights(20.4, 1, 1.4, 1.3, 2, dark),
        leaf(rect(22, base, 0.95, 2.2 - base), '#26292c', { frame: dark }),
      ])
      for (const x of garages) {
        ribs(k, x, 2.1, 2.5, -0.05, '#b9b6ac')
        for (const u of [-0.5, 0.5]) flat(k, x + u - 0.32, x + u + 0.32, 1.62, 1.92, -0.045, shade)
      }
    })
    for (const x of [0.62, 2.95, 5.32, 7.6, 9.98, 12.38, 14.7, 17.05, 19.42])
      k.cyl(x, 1.36, -0.12, 0.09, 0.09, 3.1, '#e9e7df', 8)
    for (const x of [0.21, w - 0.21]) k.box(x, 1.35, -0.16, 0.44, 3.4, 0.33, 'brick:#857a75')
    for (const x of [7.3, 14.2]) spout(k, x, 0, 6.2, 0.1)
    // Sides and rear.
    k.at(0, 0, -d, -half, () => {
      wall(k, [0, d, base, 5.9], '#ddd6c4')
      k.box(d / 2, 3.05, 0.01, d, 0.07, 0.05, '#c9c1ac')
      spout(k, d - 0.12, 0, 5.7)
      k.box(d - 0.42, 3.9, 0.08, 0.24, 0.4, 0.16, 'metal:#6a5648')
    })
    k.at(0.1, 0, 0, 0, () => wallLamp(k, 0, 4.9))
    k.at(w, 0, 0, half, () =>
      wall(k, [0, d, base, 5.7], cream, [
        lights(3, 3.6, 0.9, 1.2, 1, dark),
        lights(7.4, 3.6, 0.9, 1.2, 1, dark),
      ])
    )
    k.at(w, 0, -d, Math.PI, () =>
      wall(
        k,
        [[0, base], [w, base], ...outline.map(([x, y]): Vec2 => [w - x, y])],
        cream,
        [3, 7, 12.2, 15, 19].flatMap((x) => [0.95, 3.8].map((y) => lights(x, y, 1.2, 1.25, 2, white)))
      )
    )
    k.at(0, 0, 0, half, () => {
      const [p, q, r, s, t, u, v] = outline
      const look = { finish: tiles, trim: 'matte:#3a3633', inset: 0.25 }
      slopes(k, [0, d], [r, q, [p[0] - 0.25, p[1] - 0.16]], { ...look, eaves: [false, true] })
      slopes(k, [0, d], [t, s, r], { ...look, eaves: [false, false] })
      slopes(k, [0, d], [[v[0] + 0.25, v[1] - 0.14], u, t], { ...look, eaves: [true, false] })
      for (const x of [2.6, 5.6]) for (const y of [0.3, 0.68]) rooflight(k, x, p, q, y, 1, 0.9)
    })
  })
}

// Arena House, and the flats that fill the unmapped plot beside it.
export function arenaHouse(k: Kit, site: Feature) {
  const w = size(site, 0),
    d = size(site, 1),
    base = -0.35,
    eaves = 8.5,
    ridge = 10.8,
    m = (ridge - eaves) / (d / 2),
    foot = eaves - 0.3 * m
  const at = (y: number) => -(y - eaves) / m,
    peaks = [5, 11.5]
  const grid = (x: number, y: number, wide: number, h: number) =>
    lights(x, y, wide, h, 3, '#e4e2db', { rows: [0.2, 0.4, 0.6, 0.8], bar: 0.035, rim: 0.07 })
  const [a, b] = site.points
  onSite(k, a, b, () => {
    wall(k, [0, w, 3, eaves], gold, [
      ...[1.7, 5, 8.25, 11.5].map((x) => grid(x, 3.75, 1.35, 2)),
      ...[1.7, 8.25].map((x) => grid(x, 6.55, 1.35, 1.4)),
      ...[3.75, 6.5].map((y) => leaf(rect(14, y, 1.5, 1.95), shade, { frame: white, cols: [0.5] })),
    ])
    for (const x of peaks)
      dormer(k, { x, w: 2.3, z: 0.05, from: 6.1, eaves: 8.75, peak: 9.95, at }, { face: gold }, [
        grid(x, 6.6, 1.4, 1.6),
      ])
    // Garages under the deep zinc fascia.
    k.box(w / 2, 3.02, -0.16, w, 0.56, 0.42, zinc)
    k.sign(12, 3.02, 0.062, 2.5, 0.34, 'ARENA HOUSE', 'transparent', '#2c3033', 0, {
      border: false,
      height: 0.62,
      font: 'Arial,sans-serif',
      tracking: 0.06,
    })
    soffit(k, 0, w, -0.85, 0, 2.76, '#8d9091')
    k.at(0, 0, -0.85, 0, () => {
      const garages = [2, 5.75, 9.5, 13.1]
      wall(
        k,
        [0, w, base, 2.8],
        'stock:#d9c199',
        garages.map((x) => leaf(rect(x, base, 2.6, 2.3 - base), '#6d5847', { frame: '#54453a', deep: 0.06 }))
      )
      for (const x of garages) ribs(k, x, 2.6, 2.3, -0.05, '#54453a')
    })
    for (const x of [0.14, 3.85, 7.6, 11.3, w - 0.14]) {
      k.box(x, 1.25, -0.1, 0.13, 3, 0.13, '#dedcd4')
      k.box(x + 0.16, 1.25, -0.16, 0.09, 3, 0.09, black)
    }
    for (const y of [3.62, 6.38]) balcony(k, 14, y, 2.1, 0.75)
    for (const x of [3.35, 12.9]) spout(k, x, 3.3, foot)
    k.at(w, 0, -d, Math.PI, () =>
      wall(
        k,
        [0, w, base, 7.3],
        gold,
        [2.5, 6, 9.5, 13].flatMap((x) => [0.95, 3.5].map((y) => lights(x, y, 1.2, 1.3, 2, white)))
      )
    )
    const rear = 7.3 - 0.3 * ((ridge - 7.3) / (d / 2))
    for (const [x, z, yaw, l, r] of [
      [w, 0, half, eaves, 7.3],
      [0, -d, -half, 7.3, eaves],
    ])
      k.at(x, 0, z, yaw, () =>
        wall(
          k,
          [
            [0, 5],
            [d, 5],
            [d, r],
            [d / 2, ridge],
            [0, l],
          ],
          gold
        )
      )
    slopes(
      k,
      [0, w],
      [
        [0.3, foot],
        [-d / 2, ridge],
        [-d - 0.3, rear],
      ],
      { eaves: [false, true], inset: 0.3, ridge: 'brick:#c77a5e' }
    )
    for (const [l, r] of [
      [0, 3.7],
      [6.3, 10.2],
      [12.8, w],
    ])
      eave(k, l, r, [0.3, foot], 0.3, white)
    k.at(-7.9, 0, 0.2, 0, () => flats(k))
  })
}
/** Slab and glass guard on the current wall. */
function balcony(k: Kit, x: number, y: number, w: number, deep: number) {
  k.box(x, y, deep / 2, w, 0.13, deep, '#5b6064')
  flat(k, x - w / 2, x + w / 2, y + 0.1, y + 1.02, deep - 0.03, 'plateGlass:#a9bcbf')
  k.box(x, y + 1.05, deep - 0.03, w, 0.05, 0.05, '#4b5054')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.02), y + 0.56, deep - 0.03, 0.05, 1, 0.05, '#4b5054')
    k.box(x + s * (w / 2 - 0.02), y + 1.05, deep / 2, 0.05, 0.05, deep, '#4b5054')
  }
}
function flats(k: Kit) {
  const w = 7.9,
    d = 10.5,
    mid = 5.3,
    base = -0.35,
    top = 10.6,
    metal = 'metal:#5e666c',
    brick = 'stock:#d2b48a'
  wall(k, [0, w, base, 3.1], brick, [
    leaf(rect(1.1, base, 1, 2.2 - base), '#3a4247', { frame: dark }),
    leaf(rect(3.6, base, 2.5, 2.3 - base), '#6a6f72', { frame: dark }),
    lights(6.5, 0.9, 1.7, 1.4, 2, dark),
  ])
  ribs(k, 3.6, 2.5, 2.3, -0.09, '#4e5356')
  k.box(w / 2, 3.06, 0.3, w, 0.24, 0.9, zinc)
  // Two glazed floors that step, then a recessed one under a wide roof edge.
  wall(k, [0, w, 3.1, 8.6], metal, [
    ...[3.5, 6.2].map((y) => lights(6.35, y, 2.5, 2.1, 3, dark, { sill: '', rows: [0.3] })),
  ])
  k.at(0.35, 0, 0.45, 0, () => {
    const deep = 0.45,
      wide = 4.1
    wall(k, [0, wide, 3.3, 8.4], metal, [
      ...[3.55, 6.2].map((y) => lights(wide / 2, y, 3.7, 2.05, 4, dark, { sill: '', rows: [0.3] })),
    ])
    k.at(0, 0, -deep, -half, () => wall(k, [0, deep, 3.3, 8.4], metal))
    k.at(wide, 0, 0, half, () => wall(k, [0, deep, 3.3, 8.4], metal))
    k.box(wide / 2, 8.42, -deep / 2, wide + 0.1, 0.08, deep + 0.1, zinc)
    soffit(k, 0, wide, -deep, 0, 3.3, zinc)
  })
  for (const y of [3.42, 6.12]) balcony(k, 6.35, y, 2.7, 0.6)
  deck(k, plan([0, w], [-1.1, 0]), 8.6, '#8b8f91')
  k.at(0, 0, -1, 0, () =>
    wall(k, [0, w, 8.6, top], metal, [lights(w / 2, 8.7, 7.2, 1.7, 6, dark, { sill: '' })])
  )
  k.box(w / 2, top + 0.09, -mid / 2 + 0.55, w + 0.5, 0.2, mid + 1.1, zinc)
  k.box(w / 2, top + 0.2, -mid / 2 + 0.55, w + 0.56, 0.06, mid + 1.16, '#5e666c')
  const side = (from: number) => (l: number, r: number) => wall(k, [l, r, from, top], from > 0 ? metal : brick)
  k.at(0, 0, -d, -half, () => {
    wall(k, [0, d - mid, base, 7.4], brick, [lights(2.4, 3.6, 1, 1.3, 1, dark)])
    side(base)(d - mid, d - 1)
    wall(k, [d - 1, d, base, 8.6], brick)
  })
  k.at(w, 0, 0, half, () => side(7)(1, mid))
  k.at(w, 0, -mid, Math.PI, () => wall(k, [0, w, 7.4, top], metal))
  k.at(w, 0, -d, Math.PI, () =>
    wall(
      k,
      [0, w, base, 7.4],
      brick,
      [2, 5.8].flatMap((x) => [0.9, 3.6].map((y) => lights(x, y, 1.6, 1.4, 2, dark)))
    )
  )
  deck(k, plan([0, w], [-d, -mid]), 7.4, 'matte:#83868a')
}

// Nos 35 to 40: golden brick over a red plinth, black rafter ends and red ridges.
export function goldenRange(k: Kit, site: Feature) {
  const w = size(site, 2),
    d = size(site, 1),
    base = -0.35,
    eaves = 7,
    ridge = 10.2,
    deep = 7.6,
    [low, high] = [6.9, 32.9],
    m = (ridge - eaves) / deep,
    foot = eaves - 0.35 * m,
    grey = 'slate:#b8b0a8',
    clay = 'brick:#e08a68',
    timber = '#3a2c25'
  const at = (y: number) => -(y - eaves) / m
  const win = (x: number, y: number, wide: number, h: number, n: number) =>
    lights(x, y, wide, h, n, timber, { sill: 'brick:#8f7a6c' })
  const door = (x: number, wide: number, h = 2.3, more: Partial<Opening> = {}) =>
    leaf(rect(x, base, wide, h - base), shade, {
      frame: timber,
      cols: wide > 1.2 ? [0.5] : [],
      rows: [0.62],
      deep: 0.18,
      rim: 0.09,
      bar: 0.09,
      ...more,
    })
  const [, , a, b] = site.points
  onSite(k, a, b, () => {
    const bay = 12.1,
      main = [
        win(7.6, 3.9, 0.4, 1.5, 1),
        win(9.3, 3.75, 1.4, 1.75, 3),
        ...[16.3, 20.7, 25, 29.4].map((x) => win(x, 3.9, 2.4, 1.65, 4)),
        door(9.3, 1, 2.2),
        door(bay, 2.6, 2.55, { deep: 1.2, cols: [0.3, 0.7], rows: [0.8] }),
        door(16.1, 1.55, 2.35),
        win(20.7, 1.05, 1.7, 1.25, 3),
        door(25, 1.5, 2.3, { deep: 0.6 }),
        win(29.4, 1.05, 1.7, 1.25, 3),
      ],
      end = [
        win(5, 3.6, 0.95, 1.65, 2),
        win(1.8, 3.6, 0.95, 1.65, 2),
        door(4.6, 1.4, 2.2),
        win(6.2, 0.95, 0.4, 1.45, 1),
        win(1.8, 1.05, 1.2, 1.2, 2),
      ],
      flats = [
        door(35.3, 0.95, 2.15),
        door(41.3, 0.95, 2.15),
        win(37.8, 1, 1.5, 1.2, 2),
        win(44.2, 1, 1.4, 1.2, 2),
        win(35.6, 3.6, 1.3, 1.25, 2),
        win(38.9, 3.9, 1.6, 1.35, 3),
      ]
    wall(k, [low, high, base, eaves], gold, main)
    wall(k, [0, low, base, 6.3], gold, end)
    const uneven: Vec2[] = [
      [w, 3.9],
      [37.4, 7.2],
      [high, 6.2],
    ]
    wall(k, [[high, base], [w, base], ...uneven], gold, flats)
    // Flat brick lintels, stepped at their ends, and the red plinth between the doors.
    const all = [...end, ...main, ...flats]
    for (const { ring } of all) {
      const [[l], [r], [, t]] = ring
      k.box((l + r) / 2, t + 0.13, 0.015, r - l + 0.36, 0.24, 0.07, 'stock:#fff1cf')
      for (const x of [l - 0.13, r + 0.13]) k.box(x, t - 0.04, 0.015, 0.22, 0.1, 0.07, 'stock:#fff1cf')
    }
    let from = 0
    for (const [l, r] of [
      ...all.filter((o) => o.ring[0][1] < 0).map((o) => [o.ring[0][0], o.ring[1][0]]),
      [w, w],
    ].sort((p, q) => p[0] - q[0])) {
      if (l > from) k.box((from + l) / 2, 0.45 + base / 2, 0.01, l - from, 0.9 - base, 0.06, red)
      from = r
    }
    // Two-storey glass bay on brackets above the recessed entrance.
    dormer(
      k,
      { x: bay, w: 2.3, z: 0.42, from: 2.95, eaves: 6.8, peak: 7.95, at: (y) => Math.min(0, at(y)) },
      { face: timber, roof: grey, trim: timber, over: 0.14 },
      [
        lights(bay, 3.05, 2.1, 3.65, 5, timber, { rows: [0.22, 0.46, 0.74], deep: 0.05, sill: '' }),
        {
          ring: [
            [bay - 0.92, 6.82],
            [bay + 0.92, 6.82],
            [bay, 7.72],
          ],
          frame: timber,
          glass: shade,
          deep: 0.05,
          rim: 0.04,
          cols: [0.33, 0.5, 0.67],
        },
      ]
    )
    k.box(bay, 2.9, 0.24, 2.46, 0.13, 0.56, timber)
    for (const x of [-1.2, 1.2]) k.box(bay + x, 1.2, 0.02, 0.16, 3.1, 0.16, timber)
    k.rod(bay, 8, 0.56, bay, 8, at(7.95), 0.09, clay, 5)
    for (const [x, z] of [
      [8.4, -0.55],
      [bay, -2.3],
      [18, -0.55],
      [24, -0.55],
      [30, -0.55],
    ]) {
      const y = eaves - z * m
      dormer(
        k,
        { x, w: 1.75, z, from: y - 0.05, eaves: y + 1.1, peak: y + 1.85, at },
        { face: timber, roof: grey, trim: timber },
        [lights(x, y + 0.1, 1.5, 0.95, 3, timber, { sill: '', deep: 0.05 })]
      )
      k.rod(x, y + 1.9, z + 0.14, x, y + 1.9, at(y + 1.85), 0.09, clay, 5)
    }
    for (let x = 0.3; x < high; x += 0.68) {
      if (Math.abs(x - bay) < 1.35) continue
      k.box(x, (x < low ? 6.3 : eaves) - 0.17, 0.2, 0.1, 0.14, 0.44, '#1f2022')
    }
    // Roofs: the main slope, the lower hipped end, and the uneven gable of No. 40.
    const rear = 7.2,
      back = -d - 0.35,
      behind = rear - 0.35 * ((ridge - rear) / (d - deep))
    slopes(
      k,
      [low, high],
      [
        [0.35, foot],
        [-deep, ridge],
        [back, behind],
      ],
      { finish: grey, trim: timber, verge: [0.08, 0.08], inset: 0, ridge: clay }
    )
    const lift = 6.3 - 0.16,
      e = 0.35,
      apex: P3 = [5.2, 8.82, -d / 2],
      join: P3 = [low, 8.82, -d / 2]
    const hip: P3[][] = [
      [[-e, lift, e], [low, lift, e], join, apex],
      [[-e, lift, back], [-e, lift, e], apex],
      [[low, lift, back], [-e, lift, back], apex, join],
    ]
    for (const face of hip) sheet(k, face, grey)
    eave(k, -e, low, [e, lift], 0, timber)
    k.at(-e, 0, 0, -half, () => eave(k, back, e, [0, lift], e, timber))
    k.rod(apex[0], 8.84, apex[2], low, 8.84, apex[2], 0.09, clay, 5)
    k.at(high, 0, 0, half, () =>
      wall(
        k,
        [
          [0, 5.5],
          [d, 5.5],
          [d, rear],
          [deep, ridge],
          [0, eaves],
        ],
        gold
      )
    )
    k.at(low, 0, -d, -half, () =>
      wall(
        k,
        [
          [0, 5.5],
          [d, 5.5],
          [d, eaves],
          [d - deep, ridge],
          [0, rear],
        ],
        gold
      )
    )
    k.at(0, 0, 0, half, () =>
      slopes(
        k,
        [0, d],
        [
          [w + 0.3, 3.8],
          [37.4, 7.25],
          [high, 6.25],
        ],
        { finish: grey, trim: timber, verge: [0.14, 0.14], eaves: [true, false], inset: 0.3, ridge: clay }
      )
    )
    // Sides and rear.
    k.at(w, 0, 0, half, () =>
      wall(k, [0, d, base, 3.9], gold, [win(3.4, 1.1, 1.3, 1.2, 2), win(8, 1.1, 1.3, 1.2, 2)])
    )
    k.at(0, 0, -d, -half, () =>
      wall(k, [0, d, base, 6.3], gold, [
        win(3, 3.6, 1.2, 1.3, 2),
        win(8, 3.6, 1.2, 1.3, 2),
        win(8, 1, 1.2, 1.3, 2),
      ])
    )
    k.at(w, 0, -d, Math.PI, () =>
      wall(
        k,
        [
          [0, base],
          [w, base],
          [w, 6.3],
          [w - low, 6.3],
          [w - low, rear],
          [w - high, rear],
          [w - high, 6.2],
          [9.5, 7.2],
          [0, 3.9],
        ],
        gold,
        [4, 9.5, 17, 22, 27, 32, 37, 43].flatMap((x, i) =>
          [1, ...(i ? [3.8] : [])].map((y) => win(x, y, 1.5, 1.3, 2))
        )
      )
    )
    for (const x of [7.15, 22.8, high]) spout(k, x, 0.1, x < 8 ? 6 : 6.7, 0.07)
    wallLamp(k, 18.6, 4.6)
  })
}

// The four offices without a photograph. Sizes are from the survey and openings are estimates.
export function atlasHouse(k: Kit, site: Feature) {
  const w = size(site, 0),
    d = size(site, 4),
    base = -0.35,
    eaves = 4.8,
    ridge = 6.85,
    buff = 'stock:#fff0d2',
    m = (ridge - eaves) / (w / 2)
  const [a, b] = site.points
  const end = gable(w, base, eaves, ridge)
  const band = (l: number, r: number) =>
    lights((l + r) / 2, 2.9, r - l, 1.15, Math.round((r - l) / 1.2), '#3c4346', { sill: '', rim: 0.05 })
  onSite(k, a, b, () => {
    wall(k, end, buff, [
      leaf(rect(2.9, base, 2.6, 2.5 - base), shade, {
        frame: '#3c4346',
        cols: [0.33, 0.67],
        rows: [0.8],
        deep: 0.25,
      }),
      leaf(rect(8.7, base, 3, 2.95 - base), '#8c9295', { frame: '#5c6164', deep: 0.16 }),
      band(1.6, 6.2),
    ])
    ribs(k, 8.7, 3, 2.9, -0.15, '#6d7376')
    k.box(2.9, 2.66, 0.4, 3, 0.1, 0.8, '#5c6164')
    k.at(w, 0, 0, half, () => wall(k, [0, d, base, eaves], buff, [band(6.2, d - 1)]))
    k.at(0, 0, -d, -half, () =>
      wall(k, [0, d, base, eaves], buff, [
        band(1, 8.2),
        band(8.8, d - 1),
        leaf(rect(8.5, base, 1, 2.2 - base), '#3f5566', { frame: white }),
      ])
    )
    k.at(w, 0, -d, Math.PI, () =>
      wall(k, end, buff, [
        band(1.4, w - 1.4),
        lights(4, 0.9, 1.8, 1.2, 2, '#3c4346'),
        leaf(rect(8.4, base, 1, 2.2 - base), '#3f5566', { frame: white }),
      ])
    )
    k.at(0, 0, 0, half, () => {
      slopes(
        k,
        [0, d],
        [
          [w + 0.25, eaves - 0.25 * m],
          [w / 2, ridge],
          [-0.25, eaves - 0.25 * m],
        ],
        { finish: 'matte:#7d8387', trim: '#5c6164', verge: [0.15, 0.15], inset: 0.25 }
      )
      for (let x = 0.4; x < d; x += 1.15)
        for (const s of [-1, 1])
          k.rod(
            x,
            eaves - 0.2 * m + 0.02,
            w / 2 + s * (w / 2 + 0.2),
            x,
            ridge + 0.02,
            w / 2,
            0.03,
            'matte:#6c7275',
            3
          )
    })
  })
}
export function normanHouse(k: Kit, site: Feature) {
  const w = size(site, 2),
    d = size(site, 3),
    base = -0.35,
    eaves = 5.2,
    side = 6.2,
    step = 2.4,
    buff = 'stock:#f3e4c8'
  const [, , a, b] = site.points
  const pairs = (xs: number[]) => xs.flatMap((x) => [0.95, 3.35].map((y) => lights(x, y, 1.2, 1.2, 2, white)))
  onSite(k, a, b, () => {
    wall(k, [0, w, base, eaves], buff, [
      ...pairs([1.5]),
      lights(5, 3.35, 1.2, 1.2, 2, white),
      leaf(rect(4.6, base, 1, 2.25 - base), '#34557c', { frame: white, deep: 0.14 }),
      lights(5.75, 0.95, 0.7, 1.2, 1, white),
    ])
    k.box(4.6, 2.42, 0.3, 1.5, 0.09, 0.6, white)
    k.at(w, 0, 0, half, () => wall(k, [0, d, base, eaves], buff, pairs([1.8, 4.6, 7.4, 10.3])))
    k.at(w, 0, -d, Math.PI, () => wall(k, [0, w + step, base, eaves], buff, pairs([1.8, 4.7, 7.6])))
    k.at(0, 0, -side, -half, () => wall(k, [0, side, base, eaves], buff, pairs([1.7, 4.4])))
    k.at(-step, 0, -side, 0, () => wall(k, [0, step, base, eaves], buff, pairs([1.1])))
    // Atlas House hides the lower wall, except beside its corner.
    k.at(-step, 0, -d, -half, () => {
      wall(k, [0, d - side, 4.4, eaves], buff)
      wall(k, [d - side - 0.8, d - side, base, 4.4], buff)
    })
    deck(k, plan([-step, 0.2], [-d, -side]), eaves, lead)
    k.box(-step / 2, eaves + 0.02, -side + 0.06, step + 0.1, 0.14, 0.2, white)
    hipped(k, plan([0, w], [-d, 0]), {
      eaves,
      top: 7.1,
      run: w / 2 - 0.02,
      over: 0.35,
      finish: slate,
      lead: slate,
    })
  })
}
export function yardOffices(k: Kit, site: Feature) {
  const w = size(site, 2),
    d = size(site, 1),
    base = -0.35,
    eaves = 5.3,
    brick = 'stock:#e2caa6'
  const [, , a, b] = site.points
  const row = (l: number, n: number, skip: number[] = []) =>
    Array.from({ length: n }, (_, i) => (l * (i + 0.5)) / n).flatMap((x, i) => [
      lights(x, 3.35, 1.7, 1.25, 3, brown),
      ...(skip.includes(i) ? [] : [lights(x, 0.95, 1.7, 1.25, 3, brown)]),
    ])
  const entry = (x: number) =>
    leaf(rect(x, base, 1.3, 2.25 - base), shade, { frame: brown, cols: [0.7], deep: 0.2 })
  onSite(k, a, b, () => {
    const unit = w / 6
    wall(k, [0, w, base, eaves], brick, [...row(w, 6, [1, 4]), entry(unit * 1.5), entry(unit * 4.5)])
    for (const x of [1.5, 4.5]) k.box(unit * x, 2.42, 0.32, 1.9, 0.1, 0.64, brown)
    k.at(w, 0, 0, half, () => wall(k, [0, d, base, eaves], brick, row(d, 3)))
    k.at(w, 0, -d, Math.PI, () => wall(k, [0, w, base, eaves], brick, row(w, 5)))
    k.at(0, 0, -d, -half, () => wall(k, [0, d, base, eaves], brick, row(d, 3)))
    for (const [x, z, yaw, wide] of [
      [0, 0, 0, w],
      [w, 0, half, d],
      [w, -d, Math.PI, w],
      [0, -d, -half, d],
    ])
      k.at(x, 0, z, yaw, () => k.box(wide / 2, 2.85, 0.01, wide, 0.16, 0.04, 'stock:#c9a98a'))
    hipped(k, plan([0, w], [-d, 0]), {
      eaves,
      top: 6,
      run: 4.3,
      over: 0.4,
      finish: 'matte:#6f7477',
      trim: brown,
      lead: 'matte:#6f7477',
    })
    k.box(w / 2, 6.27, -d / 2, w - 9.4, 0.56, 1.7, 'glass:#5a6b75')
    k.box(w / 2, 6.6, -d / 2, w - 9, 0.12, 2.1, 'matte:#6f7477')
  })
}
export function surgery(k: Kit, site: Feature) {
  const w = size(site, 0),
    d = size(site, 1),
    base = -0.35,
    eaves = 5.4,
    ridge = 8,
    brick = 'brick:#c9aa9a',
    m = (ridge - eaves) / (d / 2),
    foot = eaves - 0.3 * m
  const [a, b] = site.points
  const pair = (xs: number[]) => xs.flatMap((x) => [0.95, 3.4].map((y) => lights(x, y, 1.2, 1.2, 2, white)))
  onSite(k, a, b, () => {
    wall(k, [0, w, base, eaves], brick, [
      ...pair([1.7]),
      lights(3.8, 3.4, 1.5, 1.25, 3, white),
      lights(3.8, 0.95, 1.5, 1.25, 3, white),
      lights(6.2, 3.4, 0.9, 1.2, 1, white),
      leaf(rect(6.2, base, 1, 2.2 - base), '#33475a', { frame: white, deep: 0.14 }),
    ])
    // A cross gable to the lane.
    dormer(
      k,
      {
        x: 3.8,
        w: 3.8,
        z: 0.02,
        from: eaves - 0.02,
        eaves: eaves + 0.02,
        peak: 7.7,
        at: (y) => -(y - eaves) / m,
      },
      { face: brick },
      []
    )
    k.box(6.2, 2.42, 0.3, 1.5, 0.1, 0.6, white)
    k.at(w, 0, -d, Math.PI, () => wall(k, [0, w, base, eaves], brick, pair([2, 5.6])))
    for (const [x, z, yaw] of [
      [w, 0, half],
      [0, -d, -half],
    ])
      k.at(x, 0, z, yaw, () => wall(k, gable(d, base, eaves, ridge), brick, pair([d / 2])))
    slopes(
      k,
      [0, w],
      [
        [0.3, foot],
        [-d / 2, ridge],
        [-d - 0.3, foot],
      ],
      { eaves: [false, true], inset: 0.3 }
    )
    eave(k, -0.1, 1.8, [0.3, foot], 0.3, white)
    eave(k, 5.8, w + 0.1, [0.3, foot], 0.3, white)
    spout(k, 0.12, 0, foot)
    k.box(w - 0.12, 2.6, 0.06, 0.08, 5.2, 0.08, gutter)
  })
}
