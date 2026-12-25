import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import {
  badge,
  balcony,
  coping,
  curve,
  flatsFront,
  flatWindow,
  floors,
  frame,
  inset,
  ledge,
  posters,
  render,
  roofFelt,
  shopDoor,
  shopWindow,
  signBoard,
  steel,
  vent,
  type Light,
} from '../regional/adkinsCorner'
import { type Point } from '../regional/homeFinish'
import { paintWall, type Hole } from '../regional/homeFronts'
import { along, cover } from '../regional/wallFrame'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// The west wing of Adkins Corner, between Perne Road and the crossroads. The
// ground floor follows the mapped outline and its curve. The flats stand
// 1.45 m further back and turn the corner in three straight facets, placed
// from the 2022 surface and the photographs.
// https://www.geograph.org.uk/photo/6332691 (whole corner, November 2019)
// https://www.geograph.org.uk/photo/6992354 (north flank and west front, October 2021)
// https://www.geograph.org.uk/photo/7347060 (curved windows, November 2022)
// https://www.geograph.org.uk/photo/7371893 (shopfronts and balcony, December 2022)
// https://www.geograph.org.uk/photo/8116559 (August 2025)
const setBack = 1.45,
  nib = 0.35,
  /** Glass line behind the balcony front. */
  glazing = 0.28,
  straight = 17.4,
  bay = (straight - nib) / 3
const tarmac = 'asphalt:#c6c1b7'
const boards = ['#6d655b', '#625b52', '#776e62', '#5c564e']

/** Corners of the flats from the north end round to the south range. */
export const flats: Vec2[] = [
  [2426.72, 1850.09],
  [2422.99, 1867.07],
  [2423.51, 1870.22],
  [2425.16, 1872.96],
  [2427.71, 1874.89],
]
// Window, balcony door and window, then a pair, three times along the front.
const pair = 5.71
const first: Light[] = [0, 1, 2].flatMap((i): Light[] => {
  const x = 0.4 + i * pair
  return [
    [x, x + 1.1, 1],
    [x + 1.1, x + 1.86, 1, 'door'],
    [x + 1.86, x + 2.98, 1],
    [x + 3.03, x + 5.11, 2],
  ]
})
const second: Light[] = [0, 1, 2].flatMap((i): Light[] => {
  const x = 0.4 + i * pair
  return [
    [x, x + 2.08, 2],
    [x + 3.03, x + 5.11, 2],
  ]
})

function shell(k: Kit, wall: Vec2[]) {
  // Floor, ceiling and back walls seen through the glass. X runs south from
  // the north end and the fronts of the shops are at -glazing.
  const back = -3.3,
    [f, h] = [-glazing - 0.04, floors.sign]
  along(k, wall[0], wall[1], () => {
    const walls = ['#6f5c4b', '#9a9a94', '#7f7c77', '#a6aaa8']
    const floor = ['#4f4842', '#76787a', '#655e57', '#868886']
    for (let i = 0; i < 4; i++) {
      const [l, r] = [nib + i * bay, i < 3 ? nib + (i + 1) * bay : straight + 2.9]
      const mid = (l + r) / 2
      // The curve leaves less room behind the last pane.
      const near = i < 3 ? f : f - 0.42
      k.box(mid, h / 2, back - 0.05, r - l, h, 0.1, walls[i])
      k.box(mid, -0.02, (back + near) / 2, r - l, 0.08, near - back, floor[i])
      k.box(mid, h - 0.3, (back + near) / 2, r - l, 0.06, near - back, '#8f8f8b')
      for (const x of [0.28, 0.72])
        k.box(l + x * (r - l), h - 0.34, back / 2 - 0.2, 0.1, 0.03, 1.3, 'light:#d8d2c4')
      k.box(r - 0.05, h / 2, (back + near) / 2, 0.1, h, near - back, '#8d8d88')
      if (!i) k.box(l + 0.03, h / 2, (back + near) / 2, 0.06, h, near - back, walls[i])
    }
    // Counters and shelves
    k.box(nib + 3.1, 0.55, -2.1, 3.4, 1.1, 0.6, '#33302e')
    k.box(nib + 3.1, 1.12, -2.1, 3.5, 0.05, 0.7, '#c9b38f')
    for (const x of [1.4, 2.6, 3.8]) k.box(nib + x, 2.1, back + 0.03, 1, 0.62, 0.03, '#ddd3bd')
    k.box(nib + bay + 3.4, 0.52, -2.3, 2.6, 1.04, 0.6, '#ecebe4')
    k.cyl(nib + bay + 2.8, 2.05, back + 0.5, 0.018, 0.018, 4.6, steel, 6, 0, 0, Math.PI / 2)
    for (let i = 0; i < 9; i++)
      k.box(
        nib + bay + 0.9 + i * 0.45,
        1.5,
        back + 0.5,
        0.06,
        1,
        0.42,
        ['#e7e6e0', '#495a72', '#8c5a52'][i % 3]
      )
    for (const x of [1.2, 2.9, 4.6]) {
      k.box(nib + 2 * bay + x, 1.5, back + 0.03, 0.7, 1.1, 0.03, '#adb9bd')
      k.cyl(nib + 2 * bay + x, 0.24, back + 1.1, 0.05, 0.24, 0.48, steel, 8)
      k.box(nib + 2 * bay + x, 0.56, back + 1.1, 0.52, 0.16, 0.5, '#2b2a2c')
      k.box(nib + 2 * bay + x, 0.88, back + 1.34, 0.5, 0.56, 0.1, '#2b2a2c')
    }
    for (const y of [0.4, 0.8, 1.2, 1.6]) {
      k.box(straight + 1.4, y, back + 0.26, 2.7, 0.04, 0.42, '#f0f0ec')
      for (let i = 0; i < 12; i++)
        k.box(
          straight + 0.2 + i * 0.22,
          y + 0.13,
          back + 0.28,
          0.17,
          0.22,
          0.3,
          ['#5f8f4a', '#c98a35', '#a84436', '#e0d6b4', '#4a7391'][(i * 3 + Math.round(y * 5)) % 5]
        )
    }
  })
}

// The pizza shop's round hanging sign and its disc with a flame.
function pizzaSigns(k: Kit, l: number, r: number, z: number) {
  const y = (floors.glass + floors.sign) / 2 + 0.01
  const mid = (l + r) / 2 + 0.35
  k.sign(mid, y, z + 0.064, 2.9, 0.44, 'FIREAWAY', '#151618', '#f4f3ef', 0, {
    font: 'Arial,sans-serif',
    weight: 900,
    height: 0.96,
    border: false,
    tracking: 0.05,
  })
  const x = mid - 1.68
  k.cyl(x, y, z + 0.07, 0.25, 0.25, 0.02, '#e2562a', 20, Math.PI / 2)
  // Two tongues of the flame
  const front = z + 0.083
  k.tri([x - 0.1, y - 0.06, front], [x, y - 0.17, front], [x + 0.03, y + 0.18, front], '#f4f3ef')
  k.tri([x, y - 0.17, front], [x + 0.11, y - 0.05, front], [x + 0.09, y + 0.08, front], '#f4f3ef')
  k.tri([x, y - 0.17, front], [x + 0.09, y + 0.08, front], [x + 0.03, y + 0.18, front], '#f4f3ef')
  // Hanging sign beside the north wall
  const [at, out] = [nib - 0.12, 0.52]
  k.box(at, 3.12, out / 2, 0.03, 0.03, out, '#1c1d1f')
  k.cyl(at, 2.86, out, 0.33, 0.33, 0.06, '#1b1c1e', 22, 0, 0, Math.PI / 2)
  for (const s of [-1, 1]) {
    const text = (word: string, h: number, w: number, high: number) =>
      k.sign(at + s * 0.034, h, out, w, high, word, '#1b1c1e', '#f1f0ec', (s * Math.PI) / 2, {
        font: 'Arial,sans-serif',
        weight: 800,
        height: 0.86,
        border: false,
      })
    text('FIREAWAY', 2.94, 0.47, 0.095)
    text('PIZZA', 2.79, 0.42, 0.14)
  }
}

function shops(k: Kit, wall: Vec2[], base: number, foot: number) {
  along(k, wall[0], wall[1], () => {
    const z = -glazing
    const bays: {
      board: string
      windows: [number, number, number][]
      door: [number, number, number, 1 | -1]
    }[] = [
      {
        board: '#151618',
        windows: [
          [0.04, 2.05, 1],
          [3.25, bay - 0.05, 2],
        ],
        door: [2.05, 3.25, 0, -1],
      },
      {
        board: '#e9e9e6',
        windows: [
          [0.05, 1.92, 1],
          [3.52, bay - 0.05, 1],
        ],
        door: [1.92, 3.52, 1.02, -1],
      },
      {
        board: '#444c55',
        windows: [
          [0.05, 2.62, 2],
          [3.92, bay - 0.05, 1],
        ],
        door: [2.62, 3.92, 0, 1],
      },
    ]
    bays.forEach(({ board, windows, door: [l, r, side, hand] }, i) => {
      const x = nib + i * bay
      for (const [a, b, n] of windows) shopWindow(k, x + a, x + b, z, base, n)
      shopDoor(k, x + l, x + r, z, foot, hand, side)
      signBoard(k, x + 0.05, x + bay - 0.05, z, board)
      k.box(x + bay, (base + floors.sign) / 2, z + 0.03, 0.11, floors.sign - base, 0.2, frame)
      if (!i) pizzaSigns(k, x, x + bay, z)
    })
    k.box(nib + 0.02, (base + floors.sign) / 2, z + 0.02, 0.06, floors.sign - base, 0.14, frame)
    // Bin beside the third door
    k.cyl(nib + 2 * bay + 4.15, foot + 0.38, z + 0.28, 0.09, 0.09, 0.8, steel, 12)
  })
}

// The Co-op windows on the curve. The first is clear. Pictures of fruit and
// vegetables fill the others, drawn for this model in the order of 2019.
function grocery(k: Kit, line: Vec2[], base: number) {
  const list: Parameters<typeof posters>[1] = []
  const between = (a: Vec2, b: Vec2, by: number): Vec2 => {
    const d = length(a, b)
    return [a[0] + ((b[0] - a[0]) * by) / d, a[1] + ((b[1] - a[1]) * by) / d]
  }
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      w = length(a, b)
    along(k, a, b, () => {
      shopWindow(k, 0, w, 0, base)
      signBoard(k, 0, w, 0, '#55595c')
      k.box(w, (base + floors.sign) / 2, 0, 0.1, floors.sign - base, 0.14, frame)
    })
    const n = i ? (i - 1) % badge : badge
    const [c, d] = inset([a, b], 0.03)
    const edge = i ? 0.05 : 0.22
    const wide = w - 2 * edge
    list.push({
      a: between(c, d, edge),
      b: between(d, c, edge),
      low: i ? floors.riser + 0.06 : 1.42,
      high: i ? floors.glass - 0.06 : 1.42 + wide * 1.23,
      n,
    })
    if (i !== 3) return
    const [u, v] = inset([a, b], -0.075)
    list.push({ a: between(u, v, 0.4), b: between(u, v, 0.74), low: 2.74, high: 3.16, n: badge })
  })
  posters(k, list)
}

const model: BuildingDetail = {
  id: 'r10326739',
  name: 'Adkins Corner, west wing',
  aliases: ['Adkins Corner', "Adkin's Corner"],
  view: [2403, 1858, 2422, 1862, 3.6],
  mass(k, site) {
    const p = site.points
    const inStreet = k.scope !== 'building'
    const level = foundationLevel(site)
    const profile = p.map((a, i) => wallProfile(a, p[(i + 1) % p.length], level, -0.12))
    const depth = inStreet ? Math.min(...profile.map((e) => e.base)) : -0.12
    // Doors stand on the paving, never below it.
    const foot = inStreet ? Math.max(0.02, profile[7].high + 0.02) : 0.02
    const [north, end] = [p[7], p[2]]
    const along7 = (x: number): Vec2 => {
      const d = length(p[7], p[8])
      return [north[0] + ((p[8][0] - north[0]) * x) / d, north[1] + ((p[8][1] - north[1]) * x) / d]
    }
    const turn = along7(straight)
    const bend: Parameters<typeof curve>[0] = [
      turn,
      along7(straight + 3.2),
      [end[0] - 2.58, end[1] - 1.53],
      end,
    ]
    const front: Vec2[] = [along7(nib), ...curve(bend, 12)]
    balcony(k, front)
    shell(k, [north, turn])
    shops(k, [north, turn], depth, foot)
    grocery(k, inset(curve(bend, 7), glazing), depth)
    // Soffit in front of the glass and the floor of the balcony.
    const inner: Vec2[] = [along7(nib), ...inset(curve(bend, 12), glazing)]
    inner[0] = inset([along7(nib), turn], glazing)[0]
    for (let i = 1; i < front.length; i++) {
      const at = ([x, z]: Vec2): Point => [x, floors.sign + 0.035, z]
      k.tri(at(front[i - 1]), at(inner[i - 1]), at(inner[i]), '#585b5d')
      k.tri(at(front[i - 1]), at(inner[i]), at(front[i]), '#585b5d')
    }
    ledge(k, inset(front, 0.05), flats, floors.deck + 0.04, '#8f9190')

    // The flats
    flatsFront(k, flats[0], flats[1], first, second, { start: 0.4 })
    const three: Light = [0.22, 2.97, 3]
    const doors: Light[] = [
      [0.22, 1.02, 1],
      [1.14, 2.02, 2, 'door'],
      [2.14, 2.97, 1],
    ]
    for (let i = 1; i < 4; i++) {
      const [a, b] = [flats[i], flats[i + 1]]
      flatsFront(k, a, b, i === 1 ? doors : [three], [three], { seed: i * 5 })
      along(k, a, b, () => {
        for (const x of [[0.45], [0.35, 0.8, 1.45], [0.3, 0.62]][i - 1]) vent(k, x, 6.05)
      })
    }
    for (const [x, z] of flats.slice(1, -1))
      for (const [low, high] of [floors.first, floors.second])
        k.cyl(x, (low + high) / 2, z, 0.075, 0.075, high - low, frame, 8)

    // Blank wall towards the south range, then the rear and the north flank.
    // The rear windows are an estimate.
    const plain = (a: Vec2, b: Vec2, base: number, holes: Hole[] = []) =>
      along(k, a, b, (w) => {
        const top = floors.fascia[1]
        paintWall(k, {
          w,
          base,
          tops: [
            [0, top],
            [w, top],
          ],
          holes,
          paint: () => render,
          phase: a[0],
        })
        holes.forEach((o, i) => {
          flatWindow(k, o.x - o.w / 2, o.x + o.w / 2, o.low, o.top, -o.deep, o.lights, i * 3)
          k.box(o.x, o.low - 0.02, 0.01, o.w + 0.08, 0.04, 0.14, frame)
        })
      })
    const opening = (x: number, w: number, low: number, top: number, lights: number): Hole => ({
      kind: 'window',
      x,
      w,
      low,
      top,
      deep: 0.1,
      lights,
    })
    plain(flats[4], p[3], floors.deck - 0.1)
    plain(p[3], p[4], depth)
    plain(
      p[4],
      p[5],
      depth,
      [4.3, 7.1].map((y) => opening(1.5, 1.2, y, y + 1.3, 2))
    )
    plain(
      p[5],
      p[6],
      depth,
      [4.3, 7.1].flatMap((y) => [1.8, 4.7, 7.8, 10.7].map((x) => opening(x, 1.7, y, y + 1.3, 2)))
    )
    plain(p[6], flats[0], depth)
    const roof = (ring: Vec2[]) =>
      cover(
        k,
        ring.map(([x, z]): Point => [x, floors.fascia[1] + 0.02, z]),
        roofFelt
      )
    roof([flats[0], flats[1], p[5], p[6]])
    roof([...flats.slice(1), p[3], p[4], p[5]])
    const rim = [flats[4], p[3], p[4], p[5], p[6], flats[0]]
    for (let i = 1; i < rim.length; i++) {
      const [a, b] = [rim[i - 1], rim[i]]
      const y = (floors.fascia[1] + floors.top) / 2
      coping(k, [a[0], y, a[1]], [b[0], y, b[1]])
    }

    along(k, p[6], p[7], (w) => {
      // The flank runs forward to the balcony as a low wing wall.
      const [from, top] = [w - setBack - 0.02, 4.75]
      k.box((from + w) / 2 + 0.01, (depth + top) / 2, -nib / 2, w - from + 0.02, top - depth, nib, '#e6e6e1')
      k.box((from + w) / 2 + 0.01, top + 0.02, -nib / 2, w - from + 0.05, 0.05, nib + 0.05, '#c9cbc9')
      // Weathered boards in front of the lower wall
      const [l, r] = [0.05, w - setBack + 0.1]
      for (let i = 0; i < 14; i++)
        k.box((l + r) / 2, 0.11 + i * 0.145, 0.07, r - l, 0.128, 0.035, boards[(i * 5 + (i >> 2)) % 4])
      for (let i = 0; i <= 4; i++)
        k.box(l + 0.03 + (i * (r - l - 0.06)) / 4, 1.02, 0.03, 0.06, 2.06, 0.05, boards[3])
      // Flues at the rear corner
      for (const [x, y, h] of [
        [0.22, 5.9, 7.4],
        [0.5, 5.2, 6],
      ]) {
        k.cyl(x, y, 0.16, 0.085, 0.085, h, '#a7aaab', 10)
        for (let j = 0; j < 3; j++) k.box(x, y - h / 3 + (j * h) / 3, 0.07, 0.22, 0.05, 0.16, '#8b8e8f')
      }
      k.cyl(0.22, 9.68, 0.16, 0.13, 0.13, 0.16, '#8f9293', 10)
      k.box(w - 0.75, 1.35, 0.09, 0.42, 0.56, 0.18, '#2a2c2e')
      vent(k, 4.4, 3.95)
      vent(k, 4.4, 6.75)
      for (const x of [2.6, 5.9]) k.box(x, 2.75, 0.06, 0.24, 0.1, 0.12, '#d9d9d4')
    })
    if (!inStreet) return true

    terrain(k, () => {
      // Dark block paving to the drain beside the cycle track.
      const blocks = 'herringbone:#7f827c'
      along(k, north, turn, (w) => {
        const [a, b] = [3.05, 2.35]
        k.convexGround(
          [
            [0, -glazing],
            [0, a],
            [w, b],
            [w, -glazing],
          ],
          -0.004,
          blocks
        )
        k.convexGround(
          [
            [0, a],
            [0, a + 0.11],
            [w, b + 0.11],
            [w, b],
          ],
          0,
          '#72736f'
        )
      })
      const path = curve(bend, 8)
      const [wall, out, line] = [inset(path, glazing), inset(path, -2.35), inset(path, -2.46)]
      for (let i = 1; i < path.length; i++) {
        k.convexGround([wall[i - 1], out[i - 1], out[i], wall[i]], -0.004, blocks)
        k.convexGround([out[i - 1], line[i - 1], line[i], out[i]], 0, '#72736f')
      }
      // Yard entrance beside the north flank
      along(k, p[6], p[7], (w) =>
        k.convexGround(
          [
            [0, 0],
            [0, 4.1],
            [w + 2.9, 4.1],
            [w + 2.9, 0],
          ],
          -0.01,
          tarmac
        )
      )
      for (const i of [1, 3, 5, 7]) {
        const [x, z] = inset(path, -2.1)[i]
        k.cyl(x, 0.48, z, 0.065, 0.075, 0.96, '#1c1e20', 10)
        k.cyl(x, 0.98, z, 0.03, 0.075, 0.06, '#1c1e20', 10)
        k.cyl(x, 0.78, z, 0.069, 0.069, 0.06, '#d9dad6', 10)
      }
    })
    return true
  },
}
export default model
