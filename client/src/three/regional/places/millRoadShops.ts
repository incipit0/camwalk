import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { spray } from '../../blocks/planting'
import { face as upward } from '../eddingtonGround'
import { awning, canted, facade } from '../gwydirShopParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, gardenWall, hedge, pave, sheet, shrub, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import {
  chimney,
  door,
  dormer,
  flat,
  grade,
  joinery,
  lead,
  masonry,
  pane,
  poly,
  red,
  rim,
  roof,
  sash,
  shade,
  side,
  slates,
  stone,
  type Look,
  type Opening,
  type Ring,
} from '../stockwellParts'
import {
  argyle,
  benches,
  bins,
  bridge,
  cabinets,
  campbell,
  car,
  deadEnd,
  island,
  lamps,
  litter,
  no162,
  no164,
  no166,
  no170,
  no172,
  noEntry,
  planter,
  pots,
  stockwell,
  walls as boundaries,
} from './plans/millRoadShops'
import { camp as onward, stock } from './plans/stockwellStreet'

// Nos 152 to 176 Mill Road, the south side from the bridge foot to the Baptist church, with
// the mouths of Campbell Street and Stockwell Street and two houses in Argyle Street.
// Outlines: OpenStreetMap. Eaves and ridges: Environment Agency 1 m lidar, December 2019.
// Fronts, colours, shop names and pavements: Geograph photographs by Hugh Venables,
// 8157693 and 8157695 (28 August 2025) and 7960366 (17 January 2025), by John Sutton,
// 7974368 (12 February 2025), and by N Chadwick, 7142964 (25 June 2021), 7639984,
// 7639987 and 7639988 (3 March 2023), 7836112 and 7836115 (16 July 2023).
// https://www.geograph.org.uk/photo/8157693
// Nos 158 and 166 are also named by the Food Standards Agency, November 2026 and August 2025.
// Estimated: the front of the house east of No. 156, the ground floors of Nos 162 and 164,
// all rear wings and yard fences, the height of No. 176, the goods in the windows, and the
// place of each sign, bin, bench and car.

const footing = -0.3,
  black = '#26282a',
  white = 'paintedStock:#f1eee6',
  cream = 'paintedStock:#e6dcc4',
  // The stock scan is a warm yellow, so cool tints stand for soot.
  sooty = 'stock:#b3babb',
  dark = 'stock:#c2ccc8',
  brown = 'stock:#d3dad4',
  grey = 'stock:#eef1f4',
  yellow = 'stock:#fffcf0',
  clear = 'plateGlass:#a1b7be',
  sans = 'Arial,sans-serif'

/** The part of a plot between two stations and two distances, from its front backwards. */
const plot = (x: number, X: number, front: number, back: number): Ring => [
  [x, front],
  [X, front],
  [X, back],
  [x, back],
]
/** Work along one mapped wall of a building: X from its left end, Z out of doors. */
function frontage(k: Kit, site: Feature, i: number, draw: (w: number) => void) {
  const a = site.points[i],
    b = site.points[(i + 1) % site.points.length]
  k.at(a[0], 0, a[1], yawOf(a, b), () => draw(length(a, b)))
}
const plain = (k: Kit, ring: Ring, i: number, levels: Vec2, finish: string, openings: Opening[] = []) =>
  side(k, ring, i, (w) => masonry(k, [0, w], levels, finish, openings))
const letters = (
  k: Kit,
  [x, y, z]: P3,
  [w, h]: Vec2,
  text: string,
  back: string,
  ink: string,
  style: { font?: string; weight?: number; height?: number; tracking?: number } = {}
) =>
  k.sign(x, y, z, w, h, text, back, ink, 0, { font: sans, weight: 700, height: 0.7, border: false, ...style })

/** Fixed glass in a painted frame, with bars at any share of its width and height. */
function light(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  {
    cols = [],
    rows = [],
    frame = joinery,
    sill = '',
    deep = 0.1,
    glass = 'glass:#3d4854',
    bar = 0.05,
  }: {
    cols?: number[]
    rows?: number[]
    frame?: string
    sill?: string
    deep?: number
    glass?: string
    bar?: number
  } = {}
): Opening {
  return {
    x,
    y,
    w,
    h,
    deep,
    lining: frame,
    fill(z) {
      const l = x - w / 2
      pane(k, [l, l + w], [y, y + h], z + 0.004, glass)
      rim(k, [l, l + w], [y, y + h], 0.05, z + 0.04, frame)
      for (const t of cols) pane(k, [l + t * w - bar / 2, l + t * w + bar / 2], [y, y + h], z + 0.034, frame)
      for (const t of rows) pane(k, [l, l + w], [y + t * h - bar / 2, y + t * h + bar / 2], z + 0.028, frame)
      if (sill) k.box(x, y - 0.045, (0.07 - deep) / 2, w + 0.16, 0.09, deep + 0.07, sill)
    },
  }
}

type Goods = 'cards' | 'shelves' | 'flowers' | 'cakes' | 'cafe'
type Bay = { at: Vec2; sill?: number; door?: boolean; recess?: number; cols?: number; goods?: Goods }
type Front = {
  span: Vec2
  floor: number
  top: number
  paint: string
  bays: Bay[]
  riser?: string
  /** Height of a rail across every bay. */
  transom?: number
  back?: string
  seed?: number
}
const wares = ['#a3594c', '#c2a566', '#6a8268', '#5f7690', '#e2dbc9', '#84687a', '#b58763', '#87979a']

/** Flush shopfront: a shallow lit room behind clear glass, in one opening of the wall. */
function glassfront(
  k: Kit,
  { span: [l, r], floor, top, paint, bays, riser = paint, transom, back = '#a99c86', seed = 0 }: Front
): Opening {
  const deep = 0.1,
    room = -1.7
  return {
    x: (l + r) / 2,
    y: footing,
    w: r - l,
    h: top - footing,
    deep,
    lining: paint,
    fill(z) {
      pane(k, [l, r], [floor, top], room, back)
      const across = (x: number, turn: number) =>
        k.at(x, 0, (z + room) / 2, (turn * Math.PI) / 2, () =>
          pane(k, [room / 2 - z / 2, z / 2 - room / 2], [floor, top], 0, shade(back, 0.9))
        )
      across(l, 1)
      across(r, -1)
      const level = (y: number, finish: string, up: boolean) => {
        const p: P3[] = [
          [l, y, z],
          [r, y, z],
          [r, y, room],
          [l, y, room],
        ]
        sheet(k, up ? p : p.reverse(), finish)
      }
      level(floor + 0.01, '#7b6a56', true)
      level(top - 0.01, '#ddd7ca', false)
      k.box((l + r) / 2, top - 0.05, -0.95, (r - l) * 0.8, 0.04, 0.1, '!#fff0cf')
      for (const [i, bay] of bays.entries()) {
        const [a, b] = bay.at,
          x = (a + b) / 2,
          n = b - a
        if (bay.door) {
          const d = z - (bay.recess ?? 0.05),
            [u, v] = [a + 0.1, b - 0.1]
          k.box(x, (footing + floor) / 2 + 0.02, (d + 0.06) / 2, n, floor - footing, 0.06 - d, 'stone:#a39b8d')
          if (bay.recess)
            for (const [e, turn] of [
              [a, 1],
              [b, -1],
            ])
              k.at(e, 0, (z + d) / 2, (turn * Math.PI) / 2, () =>
                pane(k, [d / 2 - z / 2, z / 2 - d / 2], [floor, top], 0, joinery)
              )
          const head = Math.min(top - 0.04, floor + 2.15)
          pane(k, [u, v], [floor + 0.32, head], d + 0.02, clear)
          rim(k, [a, b], [floor + 0.03, head], 0.1, d + 0.04, paint)
          pane(k, [u, v], [floor + 0.12, floor + 0.34], d + 0.04, shade(paint, 0.8))
          if (top - head > 0.15) pane(k, [a, b], [head, top], d + 0.03, 'glass:#52616a')
          k.box(b - 0.16, floor + 1.05, d + 0.08, 0.03, 0.32, 0.04, 'metal:#b9b4a6')
          continue
        }
        const sill = floor + (bay.sill ?? 0.5),
          cols = bay.cols ?? Math.max(1, Math.round(n / 1.4))
        k.box(x, (footing + sill) / 2, z + 0.03, n, sill - footing, 0.1, riser)
        k.box(x, sill + 0.02, z + 0.05, n + 0.04, 0.05, 0.16, paint)
        stockWindow(k, bay.goods ?? 'shelves', [a, b], sill, top, seed + i)
        pane(k, [a, b], [sill, top], z + 0.02, clear)
        for (let j = 1; j < cols; j++)
          k.box(a + (n * j) / cols, (sill + top) / 2, z + 0.035, 0.05, top - sill, 0.06, paint)
        if (transom) k.box(x, floor + transom, z + 0.034, n, 0.05, 0.05, paint)
      }
      // Posts between the bays and at both ends
      const edges = [l, ...bays.flatMap(({ at }) => at), r]
      for (let i = 0; i < edges.length; i += 2)
        k.box(
          (edges[i] + edges[i + 1]) / 2,
          (footing + top) / 2,
          z + 0.05,
          edges[i + 1] - edges[i] + 0.06,
          top - footing,
          0.12,
          paint
        )
    },
  }
}
function stockWindow(k: Kit, goods: Goods, [a, b]: Vec2, sill: number, top: number, seed: number) {
  const n = b - a,
    x = (a + b) / 2,
    h = top - sill,
    tint = (i: number) => wares[(seed * 3 + i * 5) % wares.length]
  if (goods === 'cards') {
    // Lit cards hang in columns, as estate agents show them.
    const cols = Math.max(2, Math.round(n / 0.52))
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < 3; j++) {
        const [u, v] = [a + ((i + 0.5) * n) / cols, sill + 0.3 + j * 0.56]
        if (v > top - 0.25) continue
        pane(k, [u - 0.17, u + 0.17], [v - 0.21, v + 0.21], -0.26, '#e9eff1')
        pane(
          k,
          [u - 0.14, u + 0.14],
          [v - 0.02, v + 0.18],
          -0.254,
          ['#7d9bb0', '#9aa889', '#b49a82'][(i + j) % 3]
        )
      }
    return
  }
  k.box(x, sill - 0.03, -0.42, n - 0.04, 0.05, 0.6, '#9a8263')
  if (goods === 'flowers') {
    // Buckets of cut flowers in two tiers
    const count = Math.round(n / 0.34)
    for (let i = 0; i < count; i++) {
      const u = a + ((i + 0.5) * n) / count,
        y = sill + (i % 2) * 0.4,
        z = i % 2 ? -0.62 : -0.32
      k.cyl(u, y + 0.13, z, 0.12, 0.09, 0.26, i % 3 ? '#8b9296' : '#4d5a5c', 7)
      spray(k, u, y + 0.24, z - 0.1, 0.27)
      for (let j = 0; j < 5; j++) {
        const [v, w] = [u + (((j * 0.618) % 1) - 0.5) * 0.3, y + 0.36 + ((j * 0.37) % 1) * 0.2]
        k.box(
          v,
          w,
          z + 0.09,
          0.07,
          0.07,
          0.05,
          ['#e9a3b5', '#f3ead2', '#e8b53f', '#b9516b'][(i * 3 + (j % 2)) % 4],
          0,
          0,
          j
        )
      }
    }
    k.box(x, sill + 0.19, -0.68, n - 0.1, 0.36, 0.3, '#9a8263')
    return
  }
  if (goods === 'cafe') {
    k.box(x, 0.6, -1.35, n * 0.8, 1.1, 0.4, '#7a5236')
    for (let i = 0; i < Math.round(n / 0.9); i++) {
      const u = a + 0.45 + i * 0.9
      k.rod(u, top, -0.8, u, top - 0.5, -0.8, 0.01, black, 4)
      k.cyl(u, top - 0.56, -0.8, 0.05, 0.14, 0.14, '!#ffd9a0', 8)
    }
    pane(k, [x - n * 0.36, x + n * 0.36], [sill + 0.6, sill + 1.35], -1.68, '#5b3a2a')
    return
  }
  const cakes = goods === 'cakes',
    count = Math.max(3, Math.round(n / 0.3))
  for (const [j, y] of [0, 0.55, 1.08].slice(0, h > 1.7 ? 3 : 2).entries()) {
    if (j) k.box(x, sill + y - 0.02, -0.6, n - 0.1, 0.03, 0.3, cakes ? '#e4dfd6' : '#8d7a60')
    for (let i = 0; i < count; i++) {
      const size = cakes ? 0.12 + ((i + j) % 2) * 0.05 : 0.16 + ((i * 7 + seed + j) % 4) * 0.06
      k.box(
        a + ((i + 0.5) * n) / count,
        sill + y + size / 2,
        j ? -0.6 : -0.36,
        (n / count) * 0.76,
        size,
        0.2,
        cakes ? ['#f1d9d3', '#e9e2cf', '#8c5a44', '#e6b8c4'][(i + j * 2) % 4] : tint(i + j)
      )
    }
  }
}

/** Rooflight on a slope that starts at the eaves, by its middle. */
function rooflight(k: Kit, x: number, d: number, eaves: number, slope: number) {
  const pitch = Math.atan(slope),
    y = eaves + d * slope
  k.box(x, y + 0.03, -d, 0.74, 0.07, 1, '#2f3437', pitch)
  k.box(x, y + 0.045, -d, 0.6, 0.07, 0.84, 'glass:#5b6770', pitch)
}
/** Black pipe from the gutter to the ground. */
const pipe = (k: Kit, x: number, eaves: number, tint = black) =>
  k.box(x, eaves / 2 - 0.1, 0.06, 0.08, eaves, 0.08, tint)
/** Course of small blocks under a gutter. */
function dentils(k: Kit, [x, X]: Vec2, y: number, finish: string, step = 0.3) {
  k.box((x + X) / 2, y + 0.1, 0.05, X - x, 0.08, 0.12, finish)
  const n = Math.round((X - x) / step)
  for (let i = 0; i < n; i++) k.box(x + ((i + 0.5) * (X - x)) / n, y, 0.03, step / 2, 0.12, 0.08, finish)
}

type Wing = { low: number; high: number; tall: 1 | 3; wall: string; open?: number[]; window?: number }
/** Rear wing under one slope. Its tall side stands on the boundary with the next plot. */
function wing(k: Kit, ring: Ring, { low, high, tall, wall, open = [1, 2, 3], window }: Wing) {
  const [a, b, c, d] = ring,
    right = tall === 1
  const at = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  sheet(
    k,
    right
      ? [at(d, low), at(a, low), at(b, high), at(c, high)]
      : [at(b, low), at(c, low), at(d, high), at(a, high)],
    slates[1]
  )
  for (const i of open)
    side(k, ring, i, (w) => {
      const top = i === tall ? high : low
      masonry(
        k,
        [0, w],
        [footing, top],
        wall,
        i === 2 && window ? [sash(k, w / 2, window, 0.85, 1.25, { deep: 0.06 })] : []
      )
      if (i === 2)
        poly(
          k,
          right
            ? [
                [0, low],
                [w, low],
                [0, high],
              ]
            : [
                [0, low],
                [w, low],
                [w, high],
              ],
          0,
          wall
        )
      else k.box(w / 2, top - 0.02, 0.04, w, 0.09, 0.1, black)
    })
}

/** Nos 152 to 156: The Bridge at the corner, and the house set back behind its side wall. */
function bridgeCorner(k: Kit, site: Feature) {
  const eaves = 5.4,
    ridge = 8,
    turquoise = '#2fa6a8',
    orange = '#e07a35',
    render = 'plaster:#c8c0ae'
  frontage(k, site, 7, (w) => {
    const ring = plot(0, w, 0, -8.3),
      foot = grade(k, site, 0.8)
    const tall = (x: number) =>
      light(k, x, 3.5, 2.4, 1.75, {
        cols: [0.25, 0.5, 0.75],
        rows: [0.34, 0.68],
        frame: '#f0eee6',
        sill: '#e9e6dc',
      })
    const blocks: Opening = {
      x: 4.05,
      y: 0.3,
      w: 5.3,
      h: 2.2,
      deep: 0.07,
      fill(z) {
        const [l, r] = [1.4, 6.7]
        pane(k, [l, r], [0.3, 2.5], z + 0.004, 'glass:#a9bcb8')
        for (let i = 1; i < 26; i++)
          pane(k, [l + i * 0.204 - 0.012, l + i * 0.204 + 0.012], [0.3, 2.5], z + 0.016, '#e4e6df')
        for (let i = 1; i < 11; i++)
          pane(k, [l, r], [0.3 + i * 0.2 - 0.012, 0.3 + i * 0.2 + 0.012], z + 0.022, '#e4e6df')
        for (const u of [l + 0.05, 3.1, 3.7, 5.35, r - 0.05]) k.box(u, 1.4, z + 0.05, 0.1, 2.2, 0.08, '#efede5')
      },
    }
    masonry(k, [0, w], [footing, eaves], grey, [
      door(k, 0.8, foot + 0.04, 2.35, 0.86, '#e9e7df', { surround: '', fan: 0, glazed: true }),
      blocks,
      tall(1.95),
      tall(5.05),
    ])
    // Painted fascia: one line of tall angular letters between two orange ends
    k.box(w / 2, 2.95, 0.035, w, 0.82, 0.09, turquoise)
    for (const [e, s] of [
      [0, 1],
      [w, -1],
    ]) {
      const p: Vec2[] = [
        [e, 2.54],
        [e + s * 0.95, 2.54],
        [e + s * 0.55, 3.36],
        [e, 3.36],
      ]
      poly(k, s > 0 ? p : p.reverse(), 0.086, orange)
    }
    const heavy = { font: 'Impact,"Arial Black",sans-serif', weight: 900, height: 0.94, tracking: 0.06 }
    letters(k, [w / 2 + 0.05, 2.92, 0.094], [5.3, 0.78], 'THE BRIDGE', 'transparent', '#d9602a', heavy)
    letters(k, [w / 2, 2.95, 0.102], [5.3, 0.78], 'THE BRIDGE', 'transparent', '#f6f2e6', heavy)
    k.box(w / 2, 3.39, 0.05, w, 0.05, 0.14, black)
    for (const x of [0.1, w - 0.1]) pipe(k, x, eaves, '#e6e4dc')
    // Notice case beside the door
    k.box(0.22, 1.35, 0.06, 0.3, 1.1, 0.12, '#6b4a30')
    roof(k, ring, { eaves, ridge, finish: slates[1] })
    // Sooty gable to Argyle Street, with a patch of new bricks and red quoins at the back
    side(k, ring, 1, (n) => {
      masonry(k, [0, n], [footing, eaves], sooty, [
        light(k, n - 2.1, 2.25, 0.55, 0.9, { rows: [0.5], deep: 0.06 }),
      ])
      poly(
        k,
        [
          [0, eaves],
          [n, eaves],
          [n / 2, ridge],
        ],
        0,
        sooty
      )
      pane(k, [n - 1.35, n - 0.1], [0.5, 2.35], 0.012, 'stock:#efe9da')
      k.box(n - 0.12, 3.9, 0.012, 0.24, 3, 0.05, red)
    })
    plain(k, ring, 2, [footing, eaves], sooty)
    side(k, ring, 3, (n) => {
      masonry(k, [n - 2.4, n], [footing, eaves], render)
      poly(
        k,
        [
          [0, eaves],
          [n, eaves],
          [n / 2, ridge],
        ],
        0,
        brown
      )
      k.box(n - 0.75, 4.95, 0.02, 0.3, 0.3, 0.04, '#d9d5ca')
    })
    chimney(k, 0.36, -4.15, [0.6, 0.7], 7, 9.5, sooty, [1, 1])
    chimney(k, w - 0.36, -4.15, [0.6, 1], 7.2, 8.75, sooty, [0, 0])
  })
  frontage(k, site, 5, (w) => {
    const [low, high] = [5.7, 7.9],
      ring = plot(0, w, 0, -7.5)
    masonry(k, [0, w], [footing, low], dark, [
      door(k, 0.85, grade(k, site, 0.85) + 0.08, 2.5, 0.9, '#3a3466', { surround: '', fan: 0.36 }),
      sash(k, 1.35, 3.7, 0.95, 1.55, { head: 'lintel' }),
      sash(k, 3.75, 3.7, 0.95, 1.55, { head: 'lintel' }),
    ])
    k.box(0.85, 2.63, 0.03, 1.3, 0.24, 0.09, joinery)
    canted(k, 3.7, {
      w: 2.4,
      f: 1.3,
      d: 0.78,
      foot: footing,
      top: 2.95,
      storeys: [[0.72, 1.62]],
      wall: white,
      frame: '#f1efe8',
      trim: '#f1efe8',
      lead,
      pier: 0.12,
      rise: 0.16,
    })
    dentils(k, [0, w], low - 0.13, dark)
    pipe(k, 0.08, low)
    roof(k, ring, { eaves: low, ridge: high, finish: slates[2] })
    plain(k, ring, 2, [footing, low], dark)
    wing(k, plot(0, 3.9, -7.5, -10.45), { low: 3.6, high: 4.6, tall: 3, wall: dark, window: 1 })
  })
}

/** The house between Nos 156 and 158, set back behind the same wall. */
function setBack(k: Kit, site: Feature) {
  const [eaves, ridge] = [5.7, 7.9]
  frontage(k, site, 1, (w) => {
    const ring = plot(0, w, 0, -7.5)
    masonry(k, [0, w], [footing, eaves], dark, [
      door(k, 0.8, grade(k, site, 0.8) + 0.08, 2.5, 0.86, '#8fa3ad', { fan: 0.36 }),
      sash(k, 2.6, 0.85, 1.1, 1.65, { head: 'lintel', cols: 2 }),
      sash(k, 0.95, 3.7, 0.9, 1.5, { head: 'lintel' }),
      sash(k, 2.75, 3.7, 0.9, 1.5, { head: 'lintel' }),
    ])
    dentils(k, [0, w], eaves - 0.13, dark)
    roof(k, ring, { eaves, ridge, finish: slates[2], ends: [dark] })
    plain(k, ring, 2, [3.4, eaves], dark)
    wing(k, plot(0, w, -7.5, -10.4), { low: 3.4, high: 4.8, tall: 1, wall: dark, window: 1 })
    chimney(k, 0.35, -3.75, [0.62, 1.3], 7, 9.1, sooty, [2, 2])
  })
}

/** No. 158, which stands forward of its neighbours under a flat front roof. */
function grocery(k: Kit, site: Feature) {
  const green = '#2e6b4f',
    orange = '#d9622f',
    front = 5.4,
    eaves = 5.9,
    ridge = 7.6,
    [step, crest, back] = [-2.3, -6, -9.7]
  frontage(k, site, 2, (w) => {
    const shutter: Opening = {
      x: w / 2,
      y: footing,
      w: w - 0.5,
      h: 2.5 - footing,
      deep: 0.14,
      lining: '#2b2d2e',
      fill(z) {
        const [l, r] = [0.25, w - 0.25]
        pane(k, [l, r], [footing, 2.5], z, '#17191a')
        for (let y = 0.04; y < 2.2; y += 0.1)
          pane(k, [l + 0.05, r - 0.05], [y, y + 0.072], z + 0.012, '#303335')
        k.box(w / 2, 2.36, z + 0.09, w - 0.5, 0.28, 0.2, '#26292a')
      },
    }
    const look: Look = { sill: '#35373a', frame: '#dfdcd3' }
    masonry(k, [0, w], [footing, front], white, [
      shutter,
      ...[1, 2.66, 4.3].map((x) => sash(k, x, 3.5, 0.92, 1.5, look)),
    ])
    for (const x of [0.13, w - 0.13]) k.box(x, 1.12, 0.03, 0.24, 2.84, 0.08, '#4d8f88')
    k.box(w / 2, 2.84, 0.05, w, 0.64, 0.12, orange)
    k.box(w * 0.5, 2.84, 0.06, w * 0.42, 0.64, 0.12, green)
    letters(k, [w * 0.5, 2.84, 0.124], [w * 0.4, 0.46], 'MR GEORGE', green, '#f4f1e8', { height: 0.74 })
    for (const x of [0.145, 0.855])
      letters(k, [w * x, 2.84, 0.114], [w * 0.24, 0.42], 'GROCERY', orange, '#f4f1e8', { height: 0.44 })
    k.box(w / 2, 3.19, 0.08, w, 0.06, 0.2, black)
    // Projecting sign
    k.at(0.5, 3.75, 0.62, Math.PI / 2, () => {
      k.box(0, 0, 0, 1, 0.5, 0.12, green)
      for (const s of [0, Math.PI])
        k.at(0, 0, 0, s, () =>
          letters(k, [0, 0, 0.064], [0.94, 0.24], 'OPEN', orange, '#ffffff', { height: 0.8 })
        )
    })
    const ring = plot(0, w, 0, back)
    for (const [i, foot] of [
      [3, 3.1],
      [1, footing],
    ])
      side(k, ring, i, (n) => {
        const right = i === 1,
          at = (d: number) => (right ? d : n - d)
        masonry(k, right ? [0, -step] : [n + step, n], [foot, front], white)
        const top: Vec2[] = [
          [at(0), front],
          [at(-step), front],
          [at(-step), eaves],
        ]
        poly(k, right ? top : [top[1], top[0], top[2]], 0, white)
      })
    const slope = (y: number, z: number, Y: number, Z: number, finish: string) =>
      sheet(
        k,
        [
          [-0.03, y, z],
          [w + 0.03, y, z],
          [w + 0.03, Y, Z],
          [-0.03, Y, Z],
        ],
        finish
      )
    slope(front + 0.02, 0.14, eaves + 0.03, step, 'matte:#4a4b49')
    slope(eaves + 0.03, step, ridge, crest, slates[1])
    sheet(
      k,
      [
        [w + 0.03, eaves, back - 0.1],
        [-0.03, eaves, back - 0.1],
        [-0.03, ridge, crest],
        [w + 0.03, ridge, crest],
      ],
      slates[1]
    )
    k.box(w / 2, front - 0.03, 0.12, w + 0.08, 0.14, 0.1, black)
    k.box(w / 2, front - 0.09, 0.04, w, 0.03, 0.14, black)
    k.rod(0, ridge + 0.02, crest, w, ridge + 0.02, crest, 0.085, '#6f6a62', 5)
    plain(k, ring, 2, [footing, eaves], dark)
    wing(k, plot(-0.25, 3.27, back, -22.1), {
      low: 4.8,
      high: 6.2,
      tall: 3,
      wall: dark,
      window: 3.1,
    })
  })
}

/** No. 160: a flat-roofed shop of old bricks in front of the house. */
function flowers(k: Kit, site: Feature) {
  const teal = '#3f8f8c',
    height = 3.2,
    mixed = 'stock:#fff0d0',
    [eaves, ridge] = [5.8, 7.6],
    step = -2.35
  /** Odd orange bricks among the yellow ones, on the courses of the wall. */
  const orangeBricks = (n: number, [x, X]: Vec2, [y, Y]: Vec2) => {
    for (let i = 0; i < n; i++) {
      const u = x + 0.12 + ((i * 0.618) % 1) * (X - x - 0.24),
        v = y + Math.floor(((i * 0.7549 + 0.13) % 1) * ((Y - y) / 0.075)) * 0.075
      pane(k, [u - 0.1, u + 0.1], [v, v + 0.06], 0.008, i % 3 ? 'brick:#e8c8a8' : 'brick:#d9a58c')
    }
  }
  frontage(k, site, 3, (w) => {
    const shop = plot(0, w, 0, step),
      floor = grade(k, site, 3.9) + 0.03
    masonry(k, [0, w], [footing, height], mixed, [
      glassfront(k, {
        span: [0.42, w - 0.04],
        floor,
        top: 2.42,
        paint: teal,
        transom: 1.82,
        riser: teal,
        back: '#cfc8b8',
        seed: 2,
        bays: [
          { at: [0.86, 3.5], sill: 0.36, cols: 3, goods: 'flowers' },
          { at: [3.6, 4.42], door: true, recess: 0.8 },
        ],
      }),
    ])
    orangeBricks(16, [0.1, w - 0.1], [2.5, 3.1])
    letters(k, [w / 2 + 0.25, 2.8, 0.05], [3.5, 0.36], 'THE FLOWER PROJECT', 'transparent', '#1b1c1d', {
      font: 'Georgia,serif',
      height: 0.86,
    })
    side(k, shop, 3, (n) => {
      masonry(k, [0, n], [footing, height], mixed)
      orangeBricks(44, [0.02, n - 0.02], [0.1, 3.1])
    })
    flat(k, shop, height + 0.02, '#8d8674')
    // Round sign on a bracket
    k.box(0.35, 2.95, 0.22, 0.04, 0.04, 0.44, 'metal:#8d9292')
    k.at(0.35, 2.95, 0.62, Math.PI / 2, () => k.cyl(0, 0, 0, 0.29, 0.29, 0.1, '#f1efe8', 20, Math.PI / 2))
    pipe(k, 0.3, 2.9)

    const ring = plot(0, w - 0.02, step, -9.66)
    side(k, ring, 0, (n) => {
      masonry(k, [0, n], [height, eaves], brown, [
        sash(k, 2.2, 3.6, 0.88, 1.6, { head: 'lintel' }),
        sash(k, 4.05, 3.6, 0.88, 1.6, { head: 'lintel' }),
      ])
      k.box(n / 2, eaves - 0.08, 0.04, n, 0.16, 0.08, joinery)
      pipe(k, n - 0.12, eaves)
      for (const x of [0.9, 2.5]) rooflight(k, x, 2, eaves, (ridge - eaves) / 3.65)
    })
    roof(k, ring, { eaves, ridge, finish: slates[1] })
    plain(k, ring, 2, [footing, eaves], dark)
    wing(k, plot(1.27, 4.82, -9.66, -16), {
      low: 4.8,
      high: 6.2,
      tall: 1,
      wall: dark,
      open: [2, 3],
      window: 3.1,
    })
    chimney(k, w - 0.3, -6, [0.62, 1.05], 6.9, 8.75, brown, [1, 3], 1)
  })
}

/** No. 162, a white house with an arched door, behind its garden. */
function archedDoor(k: Kit, site: Feature) {
  const [eaves, ridge] = [5.7, 7.6]
  frontage(k, site, 3, (w) => {
    const ring = plot(0, w, 0, -7.5),
      x = w - 1.15,
      foot = grade(k, site, x) + 0.1,
      spring = 2.15
    facade(k, [0, w], [footing, eaves], white, [
      {
        x,
        y: foot,
        w: 0.96,
        h: spring + 0.48 - foot,
        arch: 0.48,
        depth: 0.14,
        kind: 'door',
        paint: '#5a3a28',
        frame: '#5a3a28',
      },
      { x: 1.75, y: 0.8, w: 1.35, h: 1.6, cols: 2, sill: joinery },
      { x: 3.55, y: 3.75, w: 1.3, h: 1.4, kind: 'light', cols: 2, sill: joinery },
      { x: 1.3, y: 3.75, w: 0.95, h: 1.4, sill: joinery },
    ])
    // Brown fanlight, springers and a split keystone
    k.box(x, spring, -0.07, 0.96, 0.08, 0.1, '#5a3a28')
    for (const s of [-1, 1]) {
      k.box(x + s * 0.62, spring - 0.02, 0.02, 0.26, 0.17, 0.06, joinery)
      k.box(x + s * 0.14, spring + 0.66, 0.02, 0.09, 0.4, 0.06, joinery, 0, 0, -s * 0.28)
    }
    k.box(x, foot - 0.08, 0.15, 1.2, 0.18, 0.4, stone)
    k.box(w / 2, eaves - 0.08, 0.05, w, 0.16, 0.1, black)
    pipe(k, 0.1, eaves)
    roof(k, ring, { eaves, ridge, finish: slates[1], ends: [black, black] })
    plain(k, ring, 2, [footing, eaves], white)
    wing(k, plot(1.1, 5.55, -7.5, -11.82), { low: 4.4, high: 5.9, tall: 1, wall: white, window: 3 })
  })
}

/** Nos 164 and 166: two painted houses with shops under maroon awnings. */
function cafe(k: Kit, site: Feature) {
  const [eaves, ridge] = [5.6, 7.6],
    boards = '#7a5a3c'
  frontage(k, site, 1, (w) => {
    const ring = plot(0, w, 0, -7.45)
    masonry(k, [0, w], [footing, eaves], white, [
      glassfront(k, {
        span: [0.2, w - 0.15],
        floor: grade(k, site, 4) + 0.03,
        top: 2.5,
        paint: '#4a3527',
        riser: '#6b4a33',
        back: '#a8793f',
        seed: 1,
        bays: [
          { at: [0.32, 3.55], sill: 0.45, cols: 3, goods: 'cafe' },
          { at: [3.65, 4.68], door: true },
        ],
      }),
      sash(k, 1.3, 3.72, 1.05, 1.5, { frame: '#efede5' }),
      sash(k, 3.65, 3.72, 1.05, 1.5, { frame: '#efede5' }),
    ])
    for (let i = 0; i < 5; i++)
      k.box(w / 2, 2.72 + i * 0.145, 0.05, w - 0.1, 0.14, 0.1, shade(boards, i % 2 ? 0.92 : 1.04))
    k.box(w / 2, 3.42, 0.07, w - 0.06, 0.05, 0.16, joinery)
    awning(k, [0.1, w - 0.1], 2.66, 1.3, 0.42, '#7a2430')
    k.box(w / 2, eaves - 0.1, 0.05, w, 0.18, 0.1, '#3d4e5e')
    roof(k, ring, { eaves, ridge, finish: slates[1] })
    plain(k, ring, 2, [footing, eaves], dark)
    wing(k, plot(-0.08, 3.62, -7.45, -11.6), {
      low: 4.8,
      high: 6.2,
      tall: 3,
      wall: dark,
      open: [1, 2],
      window: 3.1,
    })
  })
}
function grill(k: Kit, site: Feature) {
  const [eaves, ridge] = [5.6, 7.6],
    scarlet = '#a52a2a'
  frontage(k, site, 3, (w) => {
    const ring = plot(0, w, 0, -7.6)
    masonry(k, [0, w], [footing, eaves], cream, [
      glassfront(k, {
        span: [0.2, 3.7],
        floor: grade(k, site, 3) + 0.03,
        top: 2.5,
        paint: '#dcd8cd',
        riser: '#c9c3b4',
        back: '#d8d0bf',
        seed: 5,
        bays: [
          { at: [0.32, 2.45], sill: 0.75, cols: 2, goods: 'cafe' },
          { at: [2.55, 3.58], door: true },
        ],
      }),
      door(k, 4.3, grade(k, site, 4.3) + 0.05, 2.4, 0.84, '#6d3a30', { fan: 0.3 }),
      sash(k, 1.35, 3.72, 0.95, 1.5, { frame: '#efede5', sill: '#d2c7ae' }),
      sash(k, 3.5, 3.72, 0.95, 1.5, { frame: '#efede5', sill: '#d2c7ae' }),
    ])
    k.box(1.95, 2.95, 0.06, 3.5, 0.62, 0.12, scarlet)
    letters(k, [1.95, 2.95, 0.124], [3.1, 0.46], 'GRILLHOUSE', scarlet, '#f3d13a', { weight: 900, height: 0.8 })
    awning(k, [0.2, 3.7], 2.62, 0.8, 0.24, '#7a2430')
    k.box(w / 2, eaves - 0.1, 0.05, w, 0.18, 0.1, '#d5cbb4')
    pipe(k, w - 0.06, eaves)
    roof(k, ring, { eaves, ridge, finish: slates[1] })
    plain(k, ring, 2, [footing, eaves], cream)
    wing(k, plot(0.65, 4.15, -7.6, -19.7), { low: 4.8, high: 6.2, tall: 1, wall: dark, window: 3.1 })
  })
}

const agent = { eaves: 5.9, ridge: 8, half: 3.94 }
/** Grey dormer with a flat lid, shared by Nos 168 and 170. */
const agentDormer = (k: Kit, x: number) =>
  dormer(k, x, [1.2, 1.38], 1.25, agent, agent.half, 'metal:#54585c', (y) => [
    sash(k, 0.6, y + 0.16, 0.92, 1.05, { sill: '', deep: 0.05, frame: '#eceae3' }),
  ])
const blackSill: Look = { sill: '#232527', frame: '#e9e6dd' }

/** No. 168 and its long rear range on Campbell Street. */
function agentBay(k: Kit, site: Feature) {
  const { eaves, ridge } = agent
  frontage(k, site, 7, (w) => {
    const ring = plot(0, w, 0, -7.87)
    masonry(k, [0, w], [footing, eaves], white, [
      door(k, 0.78, grade(k, site, 0.78) + 0.06, 2.45, 0.9, '#e4e2da', {
        surround: black,
        fan: 0.32,
        glazed: true,
      }),
      sash(k, 1.45, 3.7, 0.95, 1.6, blackSill),
      sash(k, 4.15, 3.7, 0.95, 1.6, blackSill),
    ])
    k.box(0.75, 2.93, 0.06, 1.5, 0.66, 0.14, black)
    const bay = { w: 3.5, f: 2.2, d: 0.8, foot: footing, wall: white, frame: '#efede5', trim: black, lead }
    canted(k, 3.5, { ...bay, top: 2.62, storeys: [[0.72, 1.62]], cols: 2, pier: 0.14, rise: 0.02 })
    canted(k, 3.5, {
      ...bay,
      w: 3.66,
      f: 2.3,
      d: 0.88,
      foot: 2.66,
      top: 3.12,
      storeys: [],
      wall: black,
      rise: 0.14,
    })
    for (let i = 0; i < 4; i++) {
      const u = 2.75 + i * 0.5
      pane(k, [u - 0.15, u + 0.15], [1.05, 1.42], 0.786, '#dfe8ee')
      pane(k, [u - 0.15, u + 0.15], [1.62, 1.99], 0.786, '#c9d9e4')
    }
    k.box(w / 2, eaves - 0.08, 0.06, w, 0.2, 0.12, black)
    roof(k, ring, { eaves, ridge, finish: slates[2], ends: [undefined, sooty] })
    agentDormer(k, 2.8)
    chimney(k, w - 0.34, -3.94, [0.62, 1.45], 6.9, 9.2, sooty, [2, 3], 2)

    // Link behind both shops, then the range that turns along Campbell Street
    const link = plot(-2.8, 4.85, -7.87, -12.1)
    plain(k, link, 3, [footing, 5], brown, [
      light(k, 2.1, 3.4, 0.9, 1.1, { cols: [0.5], sill: stone, deep: 0.07 }),
    ])
    plain(k, link, 1, [footing, 5], dark)
    roof(k, link, { eaves: 5, ridge: 6.7, finish: slates[2], ends: [brown, dark], gutter: '' })
    const range = plot(-5.3, 0.1, -12.12, -21.15),
      [low, high] = [5.4, 7.3]
    // Turn the frame so that the ridge of the range runs along the street.
    k.at(-5.3, 0, -21.15, -Math.PI / 2, () => {
      const turned = plot(0, 9.03, 0, -5.4)
      masonry(k, [0, 9.03], [footing, low], brown, [
        door(k, 1.1, 0.03, 2.35, 0.86, '#3a4247', { fan: 0.28 }),
        ...[3, 5.4, 7.8].map((x) => sash(k, x, 0.85, 0.95, 1.5, { sill: stone, head: 'lintel' })),
        ...[1.4, 4.2, 7].map((x) => sash(k, x, 3.4, 0.95, 1.45, { sill: stone, head: 'lintel' })),
      ])
      roof(k, turned, { eaves: low, ridge: high, finish: slates[1], ends: [brown, brown] })
      plain(k, turned, 1, [footing, low], brown)
      plain(k, turned, 3, [footing, low], brown)
      pipe(k, 8.9, low)
    })
    plain(k, range, 1, [footing, low], brown)
  })
}

/** No. 170, with the sooty gable to Campbell Street. */
function agentCorner(k: Kit, site: Feature) {
  const { eaves, ridge } = agent,
    navy = '#1d2747'
  frontage(k, site, 1, (w) => {
    const ring = plot(0, w, 0, -7.9)
    masonry(k, [0, w], [footing, eaves], white, [
      glassfront(k, {
        span: [0.05, w - 0.02],
        floor: grade(k, site, 3.4) + 0.03,
        top: 2.62,
        paint: black,
        transom: 2.12,
        back: '#dcdcd6',
        bays: [
          { at: [0.35, 2.75], sill: 0.35, cols: 2, goods: 'cards' },
          { at: [2.85, 3.75], door: true, recess: 0.35 },
          { at: [3.85, 4.72], sill: 0.35, cols: 1, goods: 'cards' },
        ],
      }),
      sash(k, 1.25, 3.7, 0.95, 1.6, blackSill),
      sash(k, 3.8, 3.7, 0.95, 1.6, blackSill),
    ])
    k.box(w / 2, 2.95, 0.07, w - 0.02, 0.66, 0.16, navy)
    letters(k, [1, 3.05, 0.154], [1.5, 0.3], '168 – 170 MILL RD', navy, '#e8ebf2', {
      font: 'Georgia,serif',
      height: 0.62,
    })
    letters(k, [3.1, 2.78, 0.154], [2.4, 0.22], 'LETTINGS   SALES', navy, '#e8ebf2', {
      height: 0.72,
      tracking: 0.08,
    })
    k.box(w / 2, 3.31, 0.1, w, 0.07, 0.24, black)
    for (const x of [0.12, w - 0.12]) k.box(x, 1.4, 0.05, 0.22, 3.4, 0.14, black)
    k.box(w / 2, eaves - 0.08, 0.06, w, 0.2, 0.12, black)
    roof(k, ring, { eaves, ridge, finish: slates[2] })
    agentDormer(k, 2.6)
    side(k, ring, 3, (n) => {
      masonry(k, [0, n], [footing, eaves], sooty)
      poly(
        k,
        [
          [0, eaves],
          [n, eaves],
          [n / 2, ridge],
        ],
        0,
        sooty
      )
      k.box(n - 1.15, 4.55, 0.03, 0.75, 1.35, 0.05, '#7d7f7c')
      pane(k, [n - 1.48, n - 0.82], [3.93, 5.17], 0.058, '#d5d3c6')
      pipe(k, n - 0.12, eaves)
      k.box(n - 0.95, 1.05, 0.05, 0.4, 0.55, 0.12, '#e3e2dc')
      k.box(n - 3.6, 0.95, 0.05, 0.4, 0.55, 0.12, '#e3e2dc')
    })
    plain(k, ring, 2, [footing, eaves], brown)
    // The stack rises through the front half of the gable.
    chimney(k, 0.33, -2.75, [0.6, 1.2], 6.6, 9.75, sooty, [1, 4], 3)
  })
}

const pair = { eaves: 5.9, crest: 8.3, run: 3.5 }
/** Nos 172 and 174 share a front slope with a level roof behind it. */
function pairRoof(k: Kit, w: number, back: number) {
  const { eaves, crest, run } = pair,
    slope = (crest - eaves) / run,
    drop = eaves - 0.16 * slope
  sheet(
    k,
    [
      [-0.02, drop, 0.16],
      [w + 0.02, drop, 0.16],
      [w + 0.02, crest, -run],
      [-0.02, crest, -run],
    ],
    slates[2]
  )
  sheet(
    k,
    [
      [-0.02, crest, -run],
      [w + 0.02, crest, -run],
      [w + 0.02, crest, back],
      [-0.02, crest, back],
    ],
    'matte:#4a4b49'
  )
  k.box(w / 2, crest + 0.02, -run, w, 0.08, 0.16, lead)
  k.box(w / 2, eaves - 0.16, 0.08, w + 0.04, 0.12, 0.16, joinery)
  k.box(w / 2, drop, 0.2, w + 0.04, 0.09, 0.1, black)
}
const pairDormer = (k: Kit, x: number) =>
  dormer(k, x, [1.2, 1.38], 1.5, { eaves: pair.eaves, ridge: pair.crest }, pair.run, 'metal:#5d6166', (y) => [
    sash(k, 0.6, y + 0.16, 0.92, 1.05, { sill: '', deep: 0.05, frame: '#eceae3' }),
  ])
const pairSash = (k: Kit, x: number) => sash(k, x, 4.05, 0.95, 1.4, { frame: '#efede5', sill: '#d9d5ca' })
/** Flat arch of the same bricks, set on end. */
function soldiers(k: Kit, x: number, y: number, w: number) {
  for (let i = 0; i < 13; i++) {
    const u = x + ((i + 0.5) / 13 - 0.5) * (w + 0.2)
    pane(k, [u - 0.037, u + 0.037], [y, y + 0.22], 0.008, i % 2 ? 'stock:#e6dcc6' : 'stock:#fff6de')
  }
}

function deli(k: Kit, site: Feature) {
  const amber = '#e0a02c',
    { eaves, crest, run } = pair
  frontage(k, site, 1, (w) => {
    const ring = plot(0, w, 0, -7.6)
    masonry(k, [0, w], [footing, eaves], yellow, [
      glassfront(k, {
        span: [0.14, 5.35],
        floor: grade(k, site, 0.7) + 0.03,
        top: 2.5,
        paint: amber,
        riser: yellow,
        back: '#8d6a48',
        seed: 3,
        bays: [
          { at: [0.24, 1.2], door: true },
          { at: [1.32, 5.23], sill: 0.42, cols: 3, goods: 'shelves' },
        ],
      }),
      pairSash(k, 2),
      pairSash(k, 4.4),
    ])
    for (const x of [2, 4.4]) soldiers(k, x, 5.45, 0.95)
    // Menu pictures beside the window
    k.box(5.9, 1.3, 0.03, 0.8, 2.3, 0.06, '#ebe9e2')
    for (const [i, tint] of ['#c98a4b', '#b5603a', '#d0a55c'].entries())
      pane(k, [5.55, 6.25], [0.55 + i * 0.6, 1.05 + i * 0.6], 0.066, tint)
    const [out, drop, y] = [1.45, 0.42, 2.95],
      green = '#1f4a38'
    awning(k, [0.05, w - 0.02], y, out, drop, '#b24a3a')
    k.box(w / 2, y - drop - 0.12, 0.17 + out, w - 0.06, 0.28, 0.03, green)
    letters(k, [w * 0.5, y - drop - 0.12, 0.19 + out], [1.9, 0.24], 'BOTANY FOODIE', green, '#f2efe4', {
      font: 'Georgia,serif',
      height: 0.72,
    })
    letters(k, [w * 0.19, y - drop - 0.12, 0.19 + out], [1.7, 0.2], 'BREAKFAST   LUNCH', green, '#f2efe4', {
      height: 0.62,
    })
    pairRoof(k, w, -7.6)
    pairDormer(k, 1.7)
    rooflight(k, 3.7, 1.9, eaves, (crest - eaves) / run)
    pipe(k, w - 0.1, eaves)
    // White gable to Campbell Street
    side(k, ring, 1, (n) => {
      masonry(k, [0, n], [footing, eaves], white, [
        light(k, 1.95, 0.95, 2.1, 1.35, { cols: [0.5], frame: amber, deep: 0.08, glass: 'glass:#5a5148' }),
      ])
      poly(
        k,
        [
          [0, eaves],
          [n, eaves],
          [n, crest],
          [run, crest],
        ],
        0,
        white
      )
      k.box(1.35, 3.35, 0.014, 1.5, 0.24, 0.028, '#efeee8')
      letters(k, [1.35, 3.35, 0.032], [1.46, 0.2], 'CAMPBELL STREET', '#f0efe9', '#22231f', { height: 0.58 })
    })
    plain(k, ring, 2, [footing, crest], yellow, [
      sash(k, 1.6, 6, 0.9, 1.2, { deep: 0.06 }),
      sash(k, 4.4, 6, 0.9, 1.2, { deep: 0.06 }),
    ])
    k.box(w - 0.33, 8.2, -3.5, 0.62, 1.1, 1.3, white)
    chimney(k, w - 0.33, -3.5, [0.62, 1.3], 8.75, 9.5, yellow, [1, 4], 4)
  })
}
function cakes(k: Kit, site: Feature) {
  const purple = '#5b2a78',
    { eaves, crest, run } = pair
  frontage(k, site, 2, (w) => {
    const ring = plot(0, w, 0, -7.54)
    masonry(k, [0, w], [footing, eaves], yellow, [
      glassfront(k, {
        span: [0.22, 4.5],
        floor: grade(k, site, 0.8) + 0.03,
        top: 2.5,
        paint: purple,
        riser: yellow,
        back: '#e2d3dc',
        seed: 6,
        bays: [
          { at: [0.36, 1.3], door: true },
          { at: [1.42, 4.36], sill: 0.42, cols: 2, goods: 'cakes' },
        ],
      }),
      pairSash(k, 1.87),
      pairSash(k, 4.02),
    ])
    for (const x of [1.87, 4.02]) soldiers(k, x, 5.45, 0.95)
    const [out, drop, y] = [1.15, 0.6, 3.1],
      maroon = '#8c352e'
    awning(k, [0.2, 4.5], y, out, drop, maroon)
    letters(k, [2.35, y - drop - 0.1, 0.176 + out], [1.5, 0.2], 'cakebox.com', maroon, '#f6f1ea', {
      height: 0.86,
    })
    pairRoof(k, w, -7.54)
    pairDormer(k, 1.93)
    rooflight(k, 4, 1.9, eaves, (crest - eaves) / run)
    plain(k, ring, 2, [footing, crest], yellow, [sash(k, 2.3, 3.4, 0.9, 1.3, { deep: 0.06 })])
  })
}

/** White box oriel on a splayed base. */
function oriel(k: Kit, x: number) {
  const [w, d, y, h] = [1.35, 0.45, 3.72, 1.55],
    paint = '#f1efe8',
    ring = plot(x - w / 2, x + w / 2, d, 0)
  for (const i of [0, 1, 3])
    side(k, ring, i, (n) =>
      masonry(k, [0, n], [y - 0.08, y + h + 0.14], paint, [
        light(k, n / 2, y, n - 0.1, h, {
          frame: paint,
          deep: 0.05,
          cols: i ? [] : [0.5],
          rows: [0.68],
          bar: 0.08,
        }),
      ])
    )
  // Small panes in the top lights
  for (const s of [-1, 1]) {
    const u = x + s * 0.31
    pane(k, [u - 0.012, u + 0.012], [y + 1.1, y + h - 0.05], d - 0.02, paint)
    pane(k, [u - 0.28, u + 0.28], [y + 1.28, y + 1.304], d - 0.022, paint)
  }
  k.box(x, y + h + 0.2, d / 2, w + 0.16, 0.12, d + 0.16, paint)
  k.box(x, y - 0.06, d / 2 + 0.02, w + 0.08, 0.07, d + 0.06, paint)
  const [l, r, a, b] = [x - w / 2, x + w / 2, x - w * 0.3, x + w * 0.3],
    [top, foot] = [y - 0.08, y - 0.44],
    under = paint
  sheet(
    k,
    [
      [a, foot, 0.01],
      [b, foot, 0.01],
      [r, top, d],
      [l, top, d],
    ],
    under
  )
  sheet(
    k,
    [
      [l, top, 0],
      [a, foot, 0.01],
      [l, top, d],
    ],
    under
  )
  sheet(
    k,
    [
      [b, foot, 0.01],
      [r, top, 0],
      [r, top, d],
    ],
    under
  )
}
function charity(k: Kit, site: Feature) {
  const [eaves, ridge] = [5.9, 8.3],
    tile = 'enamel:#2b6a4c'
  frontage(k, site, 1, (w) => {
    const ring = plot(0, w, 0, -7.67),
      floor = grade(k, site, 0.7) + 0.04
    masonry(k, [0, w], [footing, eaves], white, [
      glassfront(k, {
        span: [0.12, w - 0.1],
        floor,
        top: 2.68,
        paint: '#1f2123',
        riser: tile,
        transom: 2.22,
        back: '#b7ad9c',
        seed: 4,
        bays: [
          { at: [0.32, 1.24], door: true, recess: 0.15 },
          { at: [1.4, 1.98], sill: 0.55, cols: 1, goods: 'shelves' },
          { at: [2.06, 4.95], sill: 0.55, cols: 2, goods: 'shelves' },
        ],
      }),
    ])
    // Joints between the tiles of the stall riser
    for (let i = 1; i < 23; i++) {
      const u = 1.4 + i * 0.154
      pane(k, [u - 0.006, u + 0.006], [floor + 0.05, floor + 0.5], -0.016, '#12291f')
    }
    for (let i = 1; i < 5; i++)
      pane(k, [1.4, 4.95], [floor + i * 0.1, floor + i * 0.1 + 0.012], -0.014, '#12291f')
    k.box(w / 2, 2.92, 0.06, w - 0.2, 0.46, 0.14, '#ecebe5')
    letters(k, [w / 2, 2.92, 0.134], [4.8, 0.36], 'ROMSEY MILL CHARITY SHOP', '#ecebe5', '#2b2d30', {
      height: 0.72,
      weight: 600,
    })
    k.box(w / 2, 3.2, 0.09, w, 0.09, 0.22, '#1f2123')
    for (const x of [0.1, w - 0.1]) k.box(x, 1.43, 0.05, 0.2, 3.45, 0.14, '#1f2123')
    oriel(k, 1.28)
    oriel(k, 3.98)
    dentils(k, [0, w], eaves - 0.22, joinery, 0.26)
    pipe(k, w - 0.08, eaves)
    roof(k, ring, { eaves, ridge, finish: slates[0] })
    for (const x of [1.95, 4]) rooflight(k, x, 2.3, eaves, (ridge - eaves) / 3.83)
    const gable = (n: number, finish: string) =>
      poly(
        k,
        [
          [0, eaves],
          [n, eaves],
          [n / 2, ridge],
        ],
        0,
        finish
      )
    // Yellow side to Stockwell Street
    side(k, ring, 3, (n) => {
      masonry(k, [0, n], [footing, eaves], yellow, [
        light(k, 2.3, 3.8, 0.7, 1, { rows: [0.5], sill: stone, deep: 0.07 }),
      ])
      gable(n, yellow)
      k.box(n - 1.35, 3.1, 0.014, 1.6, 0.24, 0.028, '#efeee8')
      letters(k, [n - 1.35, 3.1, 0.032], [1.56, 0.2], 'STOCKWELL STREET', '#f0efe9', '#22231f', {
        height: 0.58,
      })
    })
    // The end above No. 174 rises in a brick upstand.
    side(k, ring, 1, (n) => {
      masonry(k, [0, 1.25], [footing, eaves], white)
      gable(n, yellow)
      const pitch = Math.atan2(ridge - eaves, n / 2)
      k.box(
        n / 4,
        (eaves + ridge) / 2 + 0.05,
        -0.1,
        Math.hypot(n / 2, ridge - eaves),
        0.16,
        0.24,
        yellow,
        0,
        0,
        pitch
      )
    })
    plain(k, ring, 2, [footing, eaves], yellow, [sash(k, 2, 3.5, 0.9, 1.4, { deep: 0.06 })])
    for (const x of [0.33, w - 0.33]) chimney(k, x, -3.83, [0.6, 1.3], 7.6, 9.6, brown, [1, 4], 4)
  })
}

/** Low range behind The Bridge, on Argyle Street. */
function lowRange(k: Kit, site: Feature) {
  frontage(k, site, 2, (w) => {
    const ring = plot(0, w, 0, -6.6),
      eaves = 2.7
    masonry(k, [0, w], [footing, eaves], dark, [
      door(k, 0.68, grade(k, site, 0.68) + 0.04, 2.15, 0.86, '#eceae3', {
        surround: '',
        fan: 0,
        glazed: true,
        frame: '#eceae3',
      }),
    ])
    plain(k, ring, 1, [footing, eaves], dark)
    plain(k, ring, 2, [footing, eaves], dark)
    roof(k, ring, { eaves, ridge: 4.2, finish: 'slate:#8f7a69', hips: [0, 2.3] })
  })
}

/** Two flush houses in Argyle Street with their doors together. */
function argylePair(k: Kit, site: Feature) {
  const [eaves, ridge] = [5.5, 7.5]
  frontage(k, site, 2, (w) => {
    const ring = plot(0, w, 0, -8.23),
      mid = 5.35,
      entry = (x: number, paint: string) =>
        door(k, x, grade(k, site, x) + 0.06, 2.45, 0.84, paint, { fan: 0.34 }),
      window = (x: number): Opening[] => [sash(k, x, 0.8, 1.05, 1.7, { sill: joinery })],
      upper = (x: number) => sash(k, x, 3.4, 0.9, 1.5, { head: 'lintel' })
    masonry(
      k,
      [0, mid],
      [footing, eaves],
      cream,
      [...window(2.1), entry(4.6, '#e2dfd5'), upper(1.3), upper(4)],
      black
    )
    masonry(k, [mid, w], [footing, 2.9], white, [entry(6.1, '#4a5d6b'), ...window(8.7)], black)
    masonry(k, [mid, w], [2.9, eaves], dark, [upper(6.8), upper(9.6)])
    k.box((mid + w) / 2, 2.92, 0.02, w - mid, 0.09, 0.07, joinery)
    k.box(w / 2, eaves - 0.08, 0.03, w, 0.12, 0.09, dark)
    pipe(k, mid, eaves)
    side(k, ring, 3, (n) => {
      masonry(k, [0, n], [footing, eaves], 'plaster:#ece2c8', [])
      for (const s of [-1, 1]) {
        const pitch = Math.atan2(ridge - eaves, n / 2)
        k.box(
          n / 2 + (s * n) / 4,
          (eaves + ridge) / 2 - 0.02,
          0.03,
          Math.hypot(n / 2, ridge - eaves) + 0.1,
          0.16,
          0.08,
          joinery,
          0,
          0,
          -s * pitch
        )
      }
    })
    plain(k, ring, 1, [footing, eaves], dark)
    plain(k, ring, 2, [footing, eaves], dark, [
      sash(k, 2.6, 3.4, 0.9, 1.4, { deep: 0.06 }),
      sash(k, 8.2, 3.4, 0.9, 1.4, { deep: 0.06 }),
    ])
    roof(k, ring, { eaves, ridge, finish: slates[0], ends: ['plaster:#ece2c8', dark] })
    chimney(k, 5.2, -4.1, [0.62, 1.4], 6.7, 8.9, sooty, [2, 3])
    chimney(k, w - 0.35, -4.1, [0.62, 1.4], 6.7, 8.9, sooty, [2, 3], 3)
  })
}

// Levels above the bare ground. Those of the pavements and the road match the next author's
// lengths of both side streets.
const path = 0.018,
  tar = -0.01,
  court = -0.004,
  flags = 'pavement:#cbc5b9',
  asphalt = 'asphalt:#c6c1b7',
  curb = 'stone:#b2ada3',
  chalk = 'marking:#dcdad0',
  gold = 'marking:#d7b653'
type Street = typeof campbell
const on = (at: Street, line: Vec2[]) => line.map(([s, r]) => at(s, r))
/** Quarter circle from one side of a corner to the other, as distances along and across a street. */
const bend = ([s, r]: Vec2, size: number, across: 1 | -1): Vec2[] =>
  Array.from({ length: 6 }, (_, i) => {
    const t = ((i + 0.5) * Math.PI) / 12
    return [s - size * Math.cos(t), r - across * size * Math.sin(t)]
  })
/** Both kerbs of each mouth, from Mill Road to the join with the next author's street. */
const kerbs = {
  campbellWest: [
    ...on(campbell, [[2.86, 5.84], [2.92, 4.4], ...bend([5.45, 4.4], 2.5, 1), [5.45, 1.9], [12.4, 1.9]]),
    onward(0, 1.95),
  ],
  campbellEast: [
    ...on(campbell, [[2.93, -5.83], [2.93, -4.9], ...bend([5.45, -4.9], 2.5, -1), [5.45, -2.4], [12, -2.4]]),
    onward(0, -2.8),
  ],
  stockwellWest: [
    ...on(stockwell, [
      [16.7, -5.2],
      [16.6, -2.95],
      ...bend([14.95, -2.95], 1.6, -1).map(([s, r]): Vec2 => [29.9 - s, r]),
      [14.95, -1.35],
      [3, -1.35],
    ]),
    stock(114.9, -2.34),
  ],
  stockwellEast: [
    ...on(stockwell, [
      [16.24, 5.24],
      [16.27, 4.6],
      ...bend([14.65, 4.6], 1.6, 1).map(([s, r]): Vec2 => [29.3 - s, r]),
      [14.65, 2.95],
      [1.5, 2.95],
    ]),
    stock(114.9, 2.95),
  ],
}
/** A line moved sideways, to its right, sharing the mitre at each bend. */
function shifted(line: Vec2[], by: number): Vec2[] {
  const turn = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  return line.map((p, i) => {
    const m = turn(line[i && i - 1], line[i || 1]),
      n = turn(line[i < line.length - 1 ? i : i - 1], line[i + 1] ?? p),
      fit = by / Math.max(0.5, 1 + m[0] * n[0] + m[1] * n[1])
    return [p[0] + (m[0] + n[0]) * fit, p[1] + (m[1] + n[1]) * fit]
  })
}
/** Ground between two lines of the same length, each with its own height. */
function between(k: Kit, a: Vec2[], b: Vec2[], y: number, Y: number, finish: string) {
  const p = ([x, z]: Vec2, h: number): P3 => [x, h, z]
  for (let i = 1; i < a.length; i++) {
    if (length(a[i - 1], a[i]) > 0.01) upward(k, p(a[i - 1], y), p(a[i], y), p(b[i], Y), finish)
    if (length(b[i - 1], b[i]) > 0.01) upward(k, p(a[i - 1], y), p(b[i], Y), p(b[i - 1], Y), finish)
  }
}
/** Kerb stones with the pavement on one side: to the right (1) or left (-1) of the line. */
function kerbStones(k: Kit, line: Vec2[], hand: 1 | -1) {
  const top = path + 0.003
  between(k, line, shifted(line, hand * 0.13), top, top, curb)
  line.slice(1).forEach((q, i) => {
    const [a, b] = hand > 0 ? [line[i], q] : [q, line[i]]
    k.groundWall(
      [a[0], -0.05, a[1]],
      [a[0], top, a[1]],
      [b[0], top, b[1]],
      [b[0], -0.05, b[1]],
      'stone:#807a6f'
    )
  })
}
const doubleYellow = (k: Kit, line: Vec2[], hand: 1 | -1) => {
  for (const r of [0.24, 0.4])
    between(k, shifted(line, -hand * r), shifted(line, -hand * (r + 0.06)), tar + 0.007, tar + 0.007, gold)
}
/** Paint or a patch along a straight line. */
function mark(k: Kit, a: Vec2, b: Vec2, wide: number, finish: string, y = tar + 0.007) {
  const d = length(a, b)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
    k.convexGround(
      [
        [-d / 2, -wide / 2],
        [-d / 2, wide / 2],
        [d / 2, wide / 2],
        [d / 2, -wide / 2],
      ],
      y,
      finish
    )
  )
}

function* mouths(k: Kit) {
  const { campbellWest: cw, campbellEast: ce, stockwellWest: sw, stockwellEast: se } = kerbs
  // Granite setts between the kerbs of Campbell Street, from the edge of Mill Road
  pave(k, [...ce.slice(1), ...cw.slice(1).reverse()], tar, 'setts:#beb5a8')
  yield
  pave(k, [...sw.slice(1), ...se.slice(1).reverse()], tar, asphalt)
  yield
  pave(
    k,
    [
      ...ce,
      onward(0, -3.8),
      ...on(campbell, [
        [7.72, -3.55],
        [7.7, -5.43],
        [4.78, -5.43],
      ]),
    ],
    path,
    flags
  )
  pave(
    k,
    [
      ...cw,
      onward(0, 5.5),
      ...on(campbell, [
        [14.9, 5.4],
        [15.05, 3.33],
        [7.2, 3.05],
        [7.12, 5.43],
        [4.68, 5.43],
      ]),
    ],
    path,
    flags
  )
  yield
  pave(
    k,
    [
      ...sw,
      stock(114.9, -2.62),
      ...on(stockwell, [
        [13.24, -2.55],
        [13.24, -4.85],
        [14.7, -4.85],
      ]),
    ],
    path,
    flags
  )
  pave(
    k,
    [
      ...se,
      stock(114.9, 4.5),
      ...on(stockwell, [
        [1.5, 4.5],
        [10.1, 4.44],
        [14.26, 4.74],
      ]),
    ],
    path,
    flags
  )
  terrain(k, () => {
    // Ease down to the private paving in front of the shops.
    for (const [at, line, next] of [
      [
        campbell,
        [
          [4.68, 5.43],
          [7.12, 5.43],
        ],
        [
          [4.68, 6.4],
          [7.12, 6.4],
        ],
      ],
      [
        campbell,
        [
          [4.78, -5.43],
          [7.7, -5.43],
        ],
        [
          [4.84, -6.4],
          [7.7, -6.4],
        ],
      ],
      [
        stockwell,
        [
          [14.7, -4.85],
          [13.24, -4.85],
        ],
        [
          [14.74, -5.8],
          [13.24, -5.8],
        ],
      ],
    ] as [Street, Vec2[], Vec2[]][])
      between(k, on(at, line), on(at, next), path, court, flags)
  })
  yield
  terrain(k, () => {
    kerbStones(k, cw, 1)
    kerbStones(k, ce, -1)
    kerbStones(k, sw, 1)
    kerbStones(k, se, -1)
    // A course of longer setts lies along each gutter.
    const inner = (line: Vec2[], from: number) => line.slice(from)
    for (const [line, hand] of [
      [inner(cw, 2), 1],
      [inner(ce, 2), -1],
    ] as const)
      between(k, line, shifted(line, -hand * 0.2), tar + 0.004, tar + 0.004, 'setts:#a59c90')
    // The lines run past the joins to the straight kerbs of ./stockwellStreet.ts.
    const beyond = (at: Street, ...line: Vec2[]) => on(at, line)
    doubleYellow(k, [...inner(cw, 2), ...beyond(onward, [3, 2], [4, 2])], 1)
    doubleYellow(k, [...inner(ce, 2), ...beyond(onward, [3, -3.2], [4, -3.2])], -1)
    doubleYellow(k, [...inner(sw, 2), ...beyond(stock, [110, -1.45], [106, -1.45])], 1)
    doubleYellow(
      k,
      [...inner(se, 2), ...beyond(stock, [112, 2.95], [110, 2.8], [107, 2.15], [106, 2.075])],
      -1
    )
  })
  yield
  terrain(k, () => {
    for (const s of [15.1, 15.55])
      for (let r = -0.78; r < 0.75; r += 0.52) mark(k, stockwell(s, r), stockwell(s, r + 0.34), 0.24, chalk)
    mark(k, stockwell(4, -0.4), stockwell(7.2, -0.2), 1.5, 'asphalt:#aca79e', tar + 0.003)
    mark(k, stockwell(9.2, 1.4), stockwell(11.4, 1.5), 1.1, 'asphalt:#b5afa5', tar + 0.003)
    mark(k, stockwell(6.4, 2.15), stockwell(7.6, 2.15), 0.09, chalk)
    mark(k, stockwell(9.6, 2.15), stockwell(10.8, 2.15), 0.09, chalk)
  })
  yield
}

/** Private paving from the back of the raised pavements to the walls. */
function* courts(k: Kit) {
  const areas: Vec2[][] = [
    // The Bridge, then the two gardens beside it
    [
      [1680.77, 633.93],
      [1686.85, 636.74],
      [1686.2, 637.35],
      [1679.88, 634.35],
    ],
    [
      [1686.85, 636.74],
      [1690.7, 639.81],
      [1694.7, 641.77],
      [1694.62, 641.2],
      [1693.65, 643.25],
      [1685.28, 639.45],
      [1686.2, 637.3],
    ],
    // No. 160, then the forecourts up to Campbell Street
    [
      [1699.35, 643.67],
      [1701.95, 644.42],
      [1704, 645.45],
      [1703.9, 645.75],
      [1699.35, 643.55],
    ],
    [
      [1704, 645.45],
      campbell(4.68, 6.4),
      campbell(7.12, 6.4),
      [1721.6, 656.95],
      [1716.5, 654.55],
      [1702.9, 647.95],
    ],
    // Nos 172 to 176
    [
      campbell(4.84, -6.4),
      stockwell(14.74, -5.8),
      stockwell(13.24, -5.8),
      [1742.6, 665.75],
      [1742.05, 666.85],
      campbell(7.7, -6.4),
    ],
    // Argyle Street, beside the gable, along the fence and before the two houses
    [[1680.85, 633.7], [1680.85, 634], [1679.95, 634.5], argyle(7.2, -4.35), argyle(4.8, -4.3)],
    [argyle(7, -4.35), [1679.95, 634.35], [1676.65, 642], [1674.35, 647.5], argyle(20, -4.4)],
    [argyle(20, -4.4), argyle(20, -4.66), argyle(36.2, -4.66), argyle(36.2, -4.4)],
    [argyle(36.2, -4.4), argyle(36.2, -4.7), [1669.8, 663.6], [1664.72, 673.4], argyle(47.6, -4.4)],
  ]
  for (const [i, area] of areas.entries()) {
    pave(k, area, court, i === 1 ? 'pavers:#c9beb2' : flags)
    yield
  }
  // Gravel and soil in the garden of No. 162, and the green carpet before No. 172
  pave(
    k,
    on(no162, [
      [0.2, 0.05],
      [0.2, 2.25],
      [3.5, 2.25],
      [3.5, 0.05],
    ]),
    0.006,
    'aggregate:#8d8069'
  )
  pave(
    k,
    on(no172, [
      [1, 0.04],
      [1, 2.55],
      [6.2, 2.55],
      [6.2, 0.04],
    ]),
    0.012,
    'grass:#6f9c55'
  )
  yield
}

function* gardens(k: Kit) {
  const bricks = 'brick:#cbb9ad',
    coping = 'stone:#4b4f57'
  // Both parts of the planter as one wall round a bed
  const [a, b, c, d] = planter.long,
    [, e, f, g] = planter.short
  const corner: Vec2 = [-0.12, 0.6],
    inset = (p: Vec2, x: number, y: number): Vec2 => [p[0] + x, p[1] + y]
  for (const line of [
    [inset(d, 0.1, 0.1), inset(a, 0.13, -0.02), corner, inset(e, -0.11, -0.1), inset(f, -0.11, 0)],
    [inset(d, 0.1, 0.1), inset(c, 0, 0.1)],
  ])
    gardenWall(k, on(bridge, line), 0.95, bricks, coping)
  const soil = 'aggregate:#5d4c3d'
  pave(k, on(bridge, [inset(a, 0.2, -0.05), corner, inset(c, 0, 0.2), inset(d, 0.2, 0.2)]), 0.84, soil)
  pave(k, on(bridge, [corner, inset(e, -0.15, -0.12), inset(f, -0.15, 0), inset(g, -0.1, 0)]), 0.84, soil)
  yield
  const leaves = {
    rough: 0.16,
    sprays: 9,
    size: 0.4,
    core: ['#c3cba0', '#cdd3ac'],
    tints: ['#f4f2dc', '#dbe2b8', '#ffffff'],
  }
  thicket(
    k,
    on(bridge, [
      [-2.75, -0.62],
      [-0.3, 0.02],
    ]),
    0.95,
    1.4,
    leaves
  )
  thicket(
    k,
    on(bridge, [
      [-0.05, 0.36],
      [0.72, 0.36],
    ]),
    0.42,
    1.32,
    leaves
  )
  yield
  for (const [name, line, depth, height] of boundaries) {
    const kind = name.split('-')[0],
      [p, q] = line,
      w = length(p, q)
    const across = (draw: () => void) =>
      terrain(k, () => k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), draw))
    if (kind === 'buff') gardenWall(k, line, height - 0.08, 'stock:#f3ead4', 'stock:#d9cfba', depth)
    else if (kind === 'low') gardenWall(k, line, height - 0.06, white, white, depth)
    else if (kind === 'board') boardFence(k, line, height, name === 'board-argyle' ? '#83786a' : '#8a7558')
    else if (kind === 'hedge') hedge(k, line, height, depth, '#4f7038')
    else if (kind === 'gate')
      across(() => {
        for (const y of [0.14, 0.92]) k.box(0, y, 0, w, 0.035, 0.03, black)
        for (let i = 0; i < 8; i++)
          k.box(((i + 0.5) / 8 - 0.5) * w, 0.54, 0, 0.018, 1 + (i % 2) * 0.08, 0.018, black)
      })
    else {
      // Crossed laths in bays. The dark trellis has a curved top.
      const tint = kind === 'trellis' ? '#2b2826' : '#a88a66',
        n = kind === 'trellis' ? 2 : 1
      along(k, line, w / n, (size, _, last) => {
        for (const x of last ? [-size / 2, size / 2] : [-size / 2])
          k.box(x, height / 2, 0, 0.07, height + 0.1, 0.07, tint)
        k.box(0, 0.1, 0, size, 0.05, 0.04, tint)
        for (let i = 0; i < 4; i++) {
          const top = height - (kind === 'trellis' ? 0.05 + 0.16 * Math.abs(i - 1.5) * 0.7 : 0.05)
          k.box(((i + 0.5) / 4 - 0.5) * size, top, 0, size / 4 + 0.02, 0.05, 0.05, tint)
        }
        const tall = height - 0.25,
          lath = Math.hypot(tall, tall),
          m = Math.round((size - tall) / 0.17)
        for (let i = 0; i <= m; i++)
          for (const s of [-1, 1])
            k.box(
              (i / m - 0.5) * (size - tall),
              0.1 + tall / 2,
              s * 0.008,
              0.025,
              lath,
              0.012,
              tint,
              0,
              0,
              (s * Math.PI) / 4
            )
      })
    }
    yield
  }
  // Square piers of No. 162, and what grows behind them
  terrain(k, () => {
    for (const x of [3.72, 4.84]) {
      const [u, v] = no162(x, 2.35)
      k.at(u, 0, v, yawOf(no162(0, 0), no162(1, 0)), () => {
        k.box(0, 0.55, 0, 0.34, 1.2, 0.34, white)
        k.box(0, 1.17, 0, 0.42, 0.08, 0.42, white)
      })
    }
  })
  for (const [x, y, size, tint] of [
    [0.7, 1.7, 0.75, '#6b8a4c'],
    [1.9, 1.85, 0.6, '#86965a'],
    [3, 1.75, 0.8, '#5d7f45'],
  ] as const)
    shrub(k, ...no162(x, y), size, tint)
  yield
}

const northward = yawOf(campbell(0, 0), campbell(0, -1)),
  toMill = Math.atan2(stockwell(1, 0)[0] - stockwell(0, 0)[0], stockwell(1, 0)[1] - stockwell(0, 0)[1])
/** Round plate that faces local +Z. */
const disc = (k: Kit, y: number, z: number, r: number, finish: string) =>
  k.cyl(0, y, z, r, r, 0.012, finish, 20, Math.PI / 2)

function* furniture(k: Kit) {
  const place = ([x, z]: Vec2, yaw: number, draw: () => void) => terrain(k, () => k.at(x, 0, z, yaw, draw))
  for (const [at, x, y] of lamps) {
    const [a, b] = [at(x, y), at(x, y + 1)]
    place(a, Math.atan2(b[0] - a[0], b[1] - a[1]), () => {
      k.cyl(0, 0.65, 0, 0.085, 0.1, 1.5, black, 10)
      k.cyl(0, 4.5, 0, 0.055, 0.075, 6.4, black, 8)
      let [d, h] = [0, 7.6]
      for (const [e, v] of [
        [0.3, 7.88],
        [0.8, 8.04],
        [1.3, 8.06],
      ]) {
        k.rod(0, h, d, 0, v, e, 0.035, black, 6)
        ;[d, h] = [e, v]
      }
      k.box(0, 8.04, 1.6, 0.26, 0.1, 0.7, black)
      k.box(0, 7.98, 1.64, 0.18, 0.02, 0.46, '#e8e4d2')
    })
  }
  for (const [x, y] of litter)
    place(no166(x, y), yawOf(no166(0, 0), no166(1, 0)), () => {
      k.box(0, 0.42, 0, 0.5, 0.86, 0.5, '#202324')
      for (const [u, v] of [
        [-0.22, -0.22],
        [0.22, -0.22],
        [-0.22, 0.22],
        [0.22, 0.22],
      ])
        k.box(u, 0.97, v, 0.05, 0.26, 0.05, '#202324')
      k.box(0, 1.12, 0, 0.54, 0.06, 0.54, '#2b2f30')
      pane(k, [-0.13, 0.13], [0.45, 0.66], 0.256, '#c9ccc6')
    })
  yield
  const street = yawOf(campbell(1, 0), campbell(0, 0))
  for (const [i, tint] of ['#70777a', '#6a2f6f', '#646b6e'].entries())
    place(campbell(...bins[i]), street, () => {
      // Lids face the street, which lies on the far side of local Z.
      k.box(0, 0.66, 0, 1.12, 0.94, 0.92, tint)
      k.box(0, 1.2, 0, 1.2, 0.14, 1, shade(tint, i === 0 ? 1.5 : 0.72))
      k.box(0, 0.98, 0.48, 1.18, 0.06, 0.05, shade(tint, 0.7))
      for (const u of [-0.46, 0.46]) for (const v of [-0.34, 0.34]) k.box(u, 0.1, v, 0.07, 0.2, 0.16, '#1d1f20')
    })
  for (const [i, w] of [0.62, 0.55, 0.7].entries()) {
    const s = cabinets[0] + 0.33 + i * 0.68
    place(campbell(s, 2.93), street, () => {
      k.box(0, 0.54, 0, w, 1.16 - (i % 2) * 0.12, 0.34, 'enamel:#42584a')
      k.box(0, 1.13 - (i % 2) * 0.06, 0.01, w + 0.04, 0.05, 0.38, 'enamel:#3a4e41')
    })
  }
  yield
  // Low traffic island with a lit yellow bollard, between the cycle lane and the way out
  const [s, r] = island
  terrain(k, () => {
    const ring = on(stockwell, [
      [s - 0.6, r - 0.4],
      [s + 0.6, r - 0.4],
      [s + 0.6, r + 0.4],
      [s - 0.6, r + 0.4],
    ])
    k.at(...([stockwell(s, r)[0], 0, stockwell(s, r)[1]] as P3), yawOf(ring[0], ring[1]), () => {
      k.box(0, 0.03, 0, 1.2, 0.16, 0.8, curb)
      k.box(0, 0.115, 0, 0.94, 0.02, 0.56, 'asphalt:#a9a59c')
    })
    k.at(...([stockwell(s, r)[0], 0, stockwell(s, r)[1]] as P3), toMill, () => {
      k.box(0, 0.6, 0, 0.38, 0.98, 0.2, '#e3b21c')
      k.box(0, 1.12, 0, 0.3, 0.1, 0.18, '#e3b21c')
      for (const z of [-0.106, 0.106]) disc(k, 0.78, z, 0.15, '#f4f2ea')
    })
  })
  for (const at of noEntry)
    place(stockwell(...at), toMill, () => {
      k.cyl(0, 1.35, 0, 0.03, 0.03, 2.8, 'metal:#8d9292', 8)
      disc(k, 2.45, 0.05, 0.3, '#e9e8e3')
      disc(k, 2.45, 0.06, 0.275, '#c2282d')
      k.box(0, 2.45, 0.074, 0.42, 0.09, 0.012, '#f2f1ec')
      disc(k, 2.45, -0.045, 0.3, '#8d9292')
    })
  // No motor vehicles except for access, and no way through
  place(campbell(...deadEnd), northward, () => {
    k.cyl(0, 1.35, 0, 0.03, 0.03, 2.8, 'metal:#8d9292', 8)
    k.box(0, 2.42, 0.045, 0.6, 0.86, 0.02, '#e8e7dd')
    disc(k, 2.54, 0.062, 0.25, '#c2282d')
    disc(k, 2.54, 0.07, 0.19, '#f2f1ec')
    letters(k, [0, 2.11, 0.058], [0.54, 0.16], 'Except for access', '#e8e7dd', '#1f2021', { height: 0.5 })
    k.box(0, 1.76, 0.045, 0.42, 0.42, 0.02, '#1c4f9c')
    k.box(0, 1.7, 0.06, 0.08, 0.26, 0.012, '#f2f1ec')
    k.box(0, 1.85, 0.06, 0.28, 0.08, 0.012, '#c2282d')
  })
  yield
  // Benches of white pebbles in wire, and blue pots, before No. 172
  const front = yawOf(no172(0, 0), no172(1, 0))
  for (const at of benches)
    place(no172(...at), front, () => {
      k.box(0, 0.2, 0, 1.1, 0.42, 0.42, 'plaster:#ddd8cb')
      k.box(0, 0.435, 0, 1.2, 0.05, 0.46, '#8a5f3e')
    })
  for (const [i, at] of pots.entries()) {
    const [x, z] = no172(...at)
    rigid(k, k.ground(x, z), () => {
      k.cyl(x, 0.18, z, 0.2, 0.15, 0.4, '#2b479c', 12)
      spray(k, x, 0.36, z, 0.42, i ? '#f2efe6' : undefined)
      if (!i) spray(k, x, 0.62, z, 0.36)
    })
  }
  yield
  parkedCar(k, {
    way: 'w143755556',
    segment: 0,
    centre: no170(...car),
    yaw: Math.atan2(no170(1, 0)[0] - no170(0, 0)[0], no170(1, 0)[1] - no170(0, 0)[1]),
    paint: 2,
    scale: 0.98,
    height: 1.02,
  })
  yield
}

const place: Place = {
  *paint(k) {
    yield* mouths(k)
    yield* courts(k)
    yield* gardens(k)
    yield* furniture(k)
  },
  homes: {
    w133174070: grocery,
    w133174071: bridgeCorner,
    w133174072: flowers,
    w133174073: archedDoor,
    w133174074: setBack,
    w133174075: agentCorner,
    w133174076: agentBay,
    w133174077: grill,
    w133174078: cafe,
    w133174079: lowRange,
    w133175138: deli,
    w133175143: cakes,
    w133175145: charity,
    w133169140: argylePair,
  },
}
export default place
