import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  house,
  joinery,
  opening,
  paintOf,
  plate,
  type House,
  type Open,
  type Side,
} from '../regional/ladyMargaretParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Byron House, the junior department of St John's College School: a villa of brown brick with red
// dressings towards Grange Road, and later ranges behind it. A foundation stone was laid at the school
// in 1989: https://capturingcambridge.org/newnham/grange-road/63-grange-road-st-johns-college-byron-house-school/
//
// Seen: the front to Grange Road, drawn by LK Architects for a kindergarten which gained permission in
// 2021, https://www.lkarchitects.co.uk/school. No source shows it built, so it is left out.
// Measured: every eaves, ridge and hip, from the Environment Agency 1 m survey of 11 December 2019.
// Estimates: windows and doors of the later ranges, and of the villa towards the garden.
const wall = 'brick:#8e6657',
  red = 'brick:#a9573f',
  tiles = 'plain:#5b4c45',
  dressing = paintOf(red).tint

/** Red brick down both sides of each opening and across its head. */
const dressed = (open: Open[], rest: Side = {}): Side => ({
  ...rest,
  open,
  draw(k, w) {
    for (const [, at, sill, wide, high] of open) {
      const x = (at - 0.5) * w
      for (const s of [-1, 1])
        k.box(x + s * (wide / 2 + 0.17), sill + high / 2, 0.01, 0.23, high + 0.12, 0.03, dressing)
      k.box(x, sill + high + 0.18, 0.012, wide + 0.57, 0.26, 0.035, dressing)
    }
  },
})
const sash = (at: number, sill: number, w = 1.25, h = 1.75): Open => ['w', at, sill, w, h, 1]
const row = (n: number, w: number, lights: number, sill: number, high: number, skip: number[] = []): Open[] =>
  Array.from({ length: n }, (_, i): Open => ['w', (i + 0.5) / n, sill, w, high, lights]).filter(
    (_, i) => !skip.includes(i)
  )
const north: Open[] = [...row(14, 1.5, 3, 0.95, 1.35, [4]), ['d', 4.5 / 14, 0, 1.5, 2.2]]

const spec: House = {
  eaves: 6.4,
  wall,
  split: 3.35,
  band: dressing,
  cover: tiles,
  panes: [3, 4],
  sill: 'stone:#d5cbb9',
  door: '#2f4a3d',
  usual: {
    step: 3.1,
    w: 1.5,
    lights: 3,
    rows: [
      [0.9, 1.5],
      [3.9, 1.4],
    ],
  },
  sides: {
    3: {
      high: 3.1,
      open: [
        ['p', 0.2, 0, 2.6, 2.3, 4],
        ['p', 0.5, 0, 2.6, 2.3, 4],
        ['p', 0.8, 0, 2.6, 2.3, 4],
      ],
    },
    4: dressed([sash(0.5, 0.9), sash(0.5, 3.95)]),
    5: { open: [] },
    6: { open: [] },
    7: dressed([sash(0.5, 3.95, 0.9)]),
    8: dressed([sash(0.5, 0.9), sash(0.5, 3.95)]),
    9: { high: 3.9, open: [['w', 0.5, 0.8, 1.6, 1.9, 2]] },
    10: {
      high: 3.9,
      open: [
        ['p', 0.5, 0, 2.6, 2.7, 4],
        ['w', 0.16, 0.8, 1.2, 1.9, 2],
        ['w', 0.84, 0.8, 1.2, 1.9, 2],
      ],
    },
    11: { high: 3.9, open: [['w', 0.5, 0.8, 1.6, 1.9, 2]] },
    12: dressed([sash(0.5, 0.9), sash(0.5, 3.95)]),
    // The front to Grange Road
    13: dressed([
      sash(0.12, 0.9, 0.7),
      sash(0.35, 0.9, 1.4),
      sash(0.8, 0.9),
      sash(0.24, 3.95),
      sash(0.8, 3.95),
    ]),
    14: dressed([sash(0.3, 0.9), sash(0.3, 3.95), sash(0.75, 3.95)]),
    15: dressed([['d', 0.25, 0, 1.2, 2.5], sash(0.68, 0.9), sash(0.55, 3.95)]),
    16: { high: 3.1, open: [['w', 0.5, 0.95, 1.2, 1.3, 2]] },
    17: {
      high: 3.1,
      open: [
        ['w', 0.17, 1, 1.05, 1.15, 1],
        ['w', 0.36, 1, 1.05, 1.15, 1],
      ],
      draw(k, w) {
        k.cyl(0.13 * w, 1.6, 0.02, 0.44, 0.44, 0.08, dressing, 14, Math.PI / 2)
        k.cyl(0.13 * w, 1.6, 0.03, 0.33, 0.33, 0.08, joinery, 14, Math.PI / 2)
        k.cyl(0.13 * w, 1.6, 0.04, 0.27, 0.27, 0.08, 'glass:#354153', 14, Math.PI / 2)
      },
    },
    18: { high: 3.1, open: north },
    19: {
      top: [
        [0, 3.1],
        [0.198, 3.1],
        [0.2, 6.4],
        [1, 6.4],
      ],
      open: [0.28, 0.4, 0.52, 0.64, 0.76, 0.88].flatMap((at): Open[] => [
        ['w', at, 0.9, 1.7, 1.4, 3],
        ['w', at, 3.9, 1.7, 1.4, 3],
      ]),
    },
  },
  roofs: [
    // Villa, with its hip towards Grange Road, and its wing to the north
    { at: [-48.98, -32.5, 17.95, 29.05], eaves: 6.4, ridge: 11.4, hips: [5.5, 5.5], over: 0.45 },
    { at: [-40.3, -30.1, 22, 36.6], eaves: 6.4, ridge: 10.1, turn: true, hips: [0, 4.6], over: 0.45 },
    // Low range beside the path, then the end towards Grange Road
    { at: [-31, -1.3, 28.5, 43.2], eaves: 3.1, ridge: 5.2, hips: [-1, 0] },
    { at: [-46.85, -30, 35.5, 43.2], eaves: 3.1, ridge: 4.3, hips: [3.6, -1] },
    // Long range between the court and the garden, and the block over the field
    { at: [-14.3, -1.1, 2.35, 37.3], eaves: 6.4, ridge: 7.95, turn: true },
    { at: [-0.6, 16.1, 0.2, 13.5], eaves: 6.4, ridge: 8.6, hips: [0, 5.2] },
  ],
  lids: [[3.72, 'felt:#5c5e60', 9, 10, 11, 12]],
  inner: [
    [[-36.69, 17.88], [-45.28, 17.88], 3.7, 6.4, [sash(0.25, 4.1, 1.25, 1.7), sash(0.75, 4.1, 1.25, 1.7)]],
    [[-40.3, 36.6], [-30.1, 36.6], 3.2, 6.4],
    [[-30.1, 36.6], [-30.1, 28.8], 3, 6.4],
    [[-40.3, 35.5], [-40.3, 36.6], 3, 6.4],
    [[-14.3, 28.4], [-14.3, 37.3], 3, 6.4],
    [[-14.3, 37.3], [-1.1, 37.3], 3.3, 6.4],
  ],
  stacks: [
    [-42.6, 23.5, 13.2, 4, true],
    [-38.6, 23.5, 12.7, 2, true],
    [-35.2, 32.2, 11.7, 3],
  ],
  extra(k) {
    k.at(-48.98 + 1.1, 0, 23.5, -Math.PI / 2, () => attic(k))
    k.at(-41, 0, 17.95 + 1, Math.PI, () => attic(k))
    // Copings of the low bay
    const rim: Vec2[] = [
      [-36.69, 17.85],
      [-37.96, 15.41],
      [-44.43, 15.36],
      [-45.28, 17.81],
    ]
    rim.slice(1).forEach(([u, v], i) => {
      const [a, b] = rim[i]
      k.rod(a, 3.93, b, u, 3.93, v, 0.09, dressing, 4)
    })
  },
}

/** Pair of lights under a curved head, on a slope of 0.9. */
function attic(k: Kit) {
  const half = 0.95,
    low = 7.3,
    spring = 8.65,
    n = 6
  const back = (y: number) => (low - y) / 0.9
  const head = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const x = -1 + (2 * i) / n
    return [x * half, spring + 0.5 * (1 - x * x)]
  })
  plate(k, [[-half, low], [half, low], ...[...head].reverse()], 0, 'render:#e6e2d6')
  opening(k, 0, low + 0.2, ['w', 0, 0, 1.45, 1.4, 2], spec)
  const lead = 'matte:#6d7072'
  head.slice(1).forEach(([x, y], i) => {
    const [a, b] = head[i]
    const ring: P3[] = [
      [a, b, back(b)],
      [a, b, 0.16],
      [x, y, 0.16],
      [x, y, back(y)],
    ]
    sheet(k, ring, lead)
  })
  for (const s of [-1, 1]) {
    const cheek: P3[] = [
      [s * half, low, 0],
      [s * half, spring, back(spring)],
      [s * half, spring, 0],
    ]
    sheet(k, s > 0 ? cheek : cheek.reverse(), lead)
  }
}

const model: BuildingDetail = {
  id: 'w146352467',
  name: 'Byron House',
  view: [-785, -443.6, -803.6, -427, 4],
  eaves: 6.4,
  roofRise: 5,
  mass(k, site) {
    if (site.points.length !== 23) return false
    house(k, site, spec)
    return true
  },
}
export default model
