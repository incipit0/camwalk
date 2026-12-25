import type { Kit } from '../kit'
import {
  bay,
  camber,
  door,
  gauge,
  iron,
  joinery,
  leaf,
  lintel,
  porch,
  sash,
  slate,
  wall,
  white,
  type Bars,
  type Part,
} from '../regional/mawsonJoinery'
import { garden, gardenDepth, pipe, plain, range, rooflight, soot, stack } from '../regional/mawsonTerraces'
import { elevation, mix, panel, sheet } from './botolphMasonry'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 15–39 Mawson Road. Albert Houses, twelve bay-fronted homes with white
// round-arched porches and a former corner shop at No. 39. The 2020 views
// show 23–37 closely. The view of 28 July 2023 faces 15 and gives its
// windows, both doors and the pair of porches it shares with 17. Handing at
// 19 and 21 is an estimate, and so are door colours without a photograph.
// https://www.geograph.org.uk/photo/7906796
// https://capturingcambridge.org/petersfield/mawson-road/23-mawson-road/
// https://capturingcambridge.org/petersfield/mawson-road/27-mawson-road/
// https://capturingcambridge.org/petersfield/mawson-road/39-mawson-road/
// The side of No. 39 follows the view west of 3 March 2021.
// https://www.geograph.org.uk/photo/6768162
const cream = '#e6dfca'
const brown: [string, string] = ['stock:#8d8478', 'stock:#77705f']
const flat = gauge(brown),
  curved = gauge(brown, 0.075)

type House = {
  /** Porch at the right (1) or left (-1) of the bay. */
  s: 1 | -1
  head: 'flat' | 'curved' | 'painted'
  bars: Bars
  paint: string
  trim?: string
  brick?: string
  dado?: string
  hedge?: number
  wall?: string
  coping?: string
  rail?: boolean
  /** Centres of the two upper windows, where a photograph gives them. */
  lights?: [number, number]
}
const houses: House[] = [
  {
    s: 1,
    head: 'curved',
    bars: 'margin',
    paint: '#1f1b1d',
    wall: 'stock:#c5b799',
    brick: 'stock:#bdb2a0',
    lights: [-0.62, 1.02],
  },
  { s: -1, head: 'painted', bars: 1, paint: '#8a1f27', wall: 'stock:#bba98c', trim: white },
  { s: 1, head: 'painted', bars: 1, paint: '#2d4a3f', hedge: 1.35, trim: cream },
  { s: -1, head: 'flat', bars: 2, paint: '#6d2f2c', hedge: 1.2, brick: 'stock:#b3aa9d' },
  { s: 1, head: 'flat', bars: 'margin', paint: '#2f3f39', hedge: 1.3 },
  { s: -1, head: 'flat', bars: 2, paint: '#45566a', wall: 'stock:#b3a78f', brick: 'stock:#b4aa9a' },
  { s: 1, head: 'flat', bars: 1, paint: '#20272f', wall: 'stock:#d5c08f', hedge: 1.25 },
  { s: -1, head: 'curved', bars: 'margin', paint: '#28325c', wall: 'brick:#a86a5a', coping: 'brick:#8d5a50' },
  { s: 1, head: 'painted', bars: 'margin', paint: '#4d5b52', trim: cream, wall: 'stock:#bdb096', hedge: 1.4 },
  { s: 1, head: 'painted', bars: 'margin', paint: '#5a3b3a', trim: cream, hedge: 1.25, dado: 'stock:#a9a092' },
  { s: -1, head: 'painted', bars: 1, paint: '#39506b', rail: true, wall: 'stock:#a39a8c' },
  {
    s: 1,
    head: 'painted',
    bars: 'margin',
    paint: '#24443c',
    trim: cream,
    wall: 'stock:#8f877b',
    coping: 'stock:#c9bc9f',
  },
]
const eaves = 5.5,
  rise = 2.5,
  ground = 0.02

function shopfront(k: Kit, floor: number, base: number) {
  const out = 0.16,
    lead = 'metal:#8f969d',
    grey = '#7e838d'
  // Timber front from the party line to the corner pier.
  k.box(-0.02, (0.92 + base) / 2, out / 2, 4.34, 0.92 - base, out, joinery)
  k.box(-0.02, (0.13 + base) / 2, out / 2 + 0.012, 4.35, 0.13 - base, out, '#55565a')
  for (const x of [-0.18, 1.02]) k.box(x, 0.52, out + 0.006, 1.06, 0.58, 0.012, '#dfd9cb')
  k.box(0.5, 0.95, out / 2 + 0.03, 2.9, 0.08, out + 0.09, white)
  for (const [x, w] of [
    [-2.12, 0.14],
    [-0.94, 0.15],
    [1.86, 0.58],
  ])
    k.box(x, 1.84, out / 2, w, 1.72, out, joinery)
  k.box(-0.02, 2.86, out / 2, 4.34, 0.36, out, joinery)
  k.box(-0.02, 2.87, out + 0.012, 3.7, 0.22, 0.02, '#dfd9cb')
  k.box(-0.02, 3.09, out / 2 + 0.05, 4.46, 0.11, out + 0.14, white)
  sheet(k, [-2.27, 3.15, 0.34], [2.23, 3.15, 0.34], [2.23, 3.3, 0], [-2.27, 3.3, 0], lead)
  for (const x of [-2.1, 2.05]) {
    k.box(x, 2.83, out + 0.06, 0.13, 0.4, 0.13, joinery)
    k.cyl(x, 2.95, out + 0.13, 0.08, 0.08, 0.12, white, 10, 0, 0, Math.PI / 2)
    k.cyl(x, 2.68, out + 0.09, 0.05, 0.05, 0.12, white, 10, 0, 0, Math.PI / 2)
  }
  // Curtained window of two tall lights, and a glazed door with a transom.
  panel(k, 0.355, 1.84, 0.055, 2.44, 1.7, 'glass:#5d666a', 0.92, 0.7)
  for (const x of [-0.84, 0.36, 1.55]) k.box(x, 1.84, 0.1, 0.07, 1.7, 0.09, joinery)
  k.box(0.355, 1.86, 0.1, 2.4, 0.055, 0.08, joinery)
  panel(k, -1.53, 1.75, 0.03, 1.04, 1.9, '#5b5e61', 0.9, 0.6)
  k.box(-1.53, (2.12 + floor) / 2 + 0.03, 0.07, 0.96, 2.12 - floor, 0.05, grey)
  panel(k, -1.53, 1.44, 0.101, 0.74, 1.16, 'glass:#6b7470', 0.95, 0.75)
  k.box(-1.53, 0.8, 0.1, 0.3, 0.06, 0.02, white)
  k.box(-1.53, 2.17, 0.09, 1.06, 0.07, 0.1, joinery)
  panel(k, -1.53, 2.42, 0.06, 1.0, 0.43, 'glass:#7a8286', 0.9, 0.6)
}

function house(k: Kit, unit: number, base: number, h: number, floor: number, kind: House) {
  const { s, bars, paint, brick = soot, trim = white } = kind
  const painted = kind.head === 'painted'
  const head = painted ? camber(trim) : kind.head === 'curved' ? curved : flat
  const style = { bars, head, sill: trim }
  const top = 4.96,
    sill = 3.5
  const [near, far] = kind.lights ?? [-1.16 * s, 0.36 * s]
  const parts: Part[] = [
    sash(near, sill, 0.95, top - sill, style),
    sash(far, sill, 0.9, top - sill, style),
    porch(1.72 * s, floor, base, paint, -s, trim),
  ]
  wall(k, unit, base, h, brick, parts, painted ? trim : '#8b8172')
  bay(k, -0.76 * s, floor, { tint: trim, bars: bars === 1 ? 1 : 'margin', dado: kind.dado ?? brick })
}

export default {
  id: 'w134835584',
  name: 'Albert Houses',
  aliases: ['15–39 Mawson Road'],
  view: [1228.6, 482.8, 1231, 490.2, 2.9],
  mass(k, site) {
    const [end, inner, rear, north, a, b] = site.points
    // The long rear wall carries on to Felton Street.
    const back = mix(b, end, 0.5514)
    const split = 12 / 13
    const p = mix(a, b, split),
      q = mix(north, back, split)
    range(k, site, {
      plan: [a, p, q, north],
      eaves,
      rise,
      wall: soot,
      ridgeTile: '#4d4b4c',
      join: 'right',
      right: false,
      front(w, base, h, grade) {
        const unit = w / 12
        for (const [i, kind] of houses.entries()) {
          const x = (i + 0.5) * unit - w / 2
          const floor = grade(x + 1.72 * kind.s)
          k.at(x, 0, 0, 0, () => house(k, unit, base, h, floor, kind))
          if ([1, 3, 7, 10].includes(i)) pipe(k, x + unit / 2 - 0.02, base, h - 0.05)
          if (i % 2 === 0) stack(k, x + unit / 2, -4.1, h + 1.6, h + rise + 1.05, soot, 4)
          // Oversailing brick blocks under the gutter at the south end.
          if (i > 6)
            for (let j = 0; j < 14; j++)
              k.box(x + (j / 14 - 0.46) * unit, h - 0.18, 0.05, 0.11, 0.13, 0.13, 'stock:#80786c')
        }
        for (const x of [-w / 2 + unit * 0.42, w / 2 - unit * 1.05, w / 2 - unit * 0.12])
          rooflight(k, x, h + 1.45, -1.98, Math.atan2(rise, 3.95))
        // The name is cut in a small stone between Nos. 23 and 25.
        k.at(5 * unit - w / 2 + 0.08, 4.3, 0.02, 0, () => {
          k.box(0, 0, 0, 0.86, 0.5, 0.05, '#cdb492')
          for (const [y, text, w] of [
            [0.1, 'ALBERT', 0.62],
            [-0.1, 'HOUSES', 0.68],
          ] as const)
            k.sign(0, y, 0.028, w, 0.15, text, 'transparent', '#2f241d', 0, {
              font: 'Georgia,serif',
              weight: 600,
              height: 0.92,
              tracking: 0.08,
              border: false,
              pixelsPerMetre: 420,
            })
        })
        const depth = gardenDepth('w143954794', a, p)
        for (const [i, { s, wall, coping, hedge, rail }] of houses.entries()) {
          const x = (i + 0.5) * unit - w / 2,
            path = x + 1.72 * s
          garden(k, x - unit / 2, x + unit / 2, depth, {
            gate: [path - 0.52, path + 0.52],
            wall: wall ?? 'stock:#b5a88f',
            coping,
            hedge,
            rail,
          })
        }
      },
      back(w, base, h) {
        wall(k, w, base, h, soot)
        const unit = w / 12
        for (let i = 0; i < 12; i++)
          for (const [x, y, v] of [
            [-0.9, 4.1, 1.4],
            [1.1, 4.3, 1],
            [-0.8, 1.6, 1.5],
          ])
            plainSash(k, (i + 0.5) * unit - w / 2 + x, y, 0.004, 0.95, v)
      },
    })
    range(k, site, {
      plan: [p, b, back, q],
      eaves,
      rise,
      wall: soot,
      roof: 'slate:#8d929b',
      ridgeTile: '#4d4b4c',
      join: 'left',
      left: false,
      front(w, base, h, grade) {
        wall(k, w, base, h, soot, [sash(-0.26, 3.52, 0.98, 1.4, { bars: 2, head: flat })], '#8b8172')
        shopfront(k, grade(-1.5) + ground, base)
        pipe(k, w / 2 - 0.09, base, h)
        const depth = gardenDepth('w143954794', p, b)
        garden(k, -w / 2, w / 2, depth, { gate: [-w / 2 + 0.95, w / 2], wall: 'stock:#cdbb98', height: 0.5 })
      },
      right(w, base, h, grade) {
        // The side door and its window stand under rounded brick heads.
        const at = (d: number) => d - w / 2,
          head = gauge(brown, 0.2, 0.24)
        plain(
          k,
          soot,
          () => [
            door(at(4.74), 1.0, 2.7, grade(at(4.74)) + 0.1, base, '#37403f', { head, light: 0.42 }),
            sash(at(7.05), 0.84, 1.0, 1.74, { bars: 2, head }),
            sash(at(6.85), 3.54, 0.95, 1.42, { bars: 2, head: flat }),
          ],
          '#8b8172'
        )(w, base, h, grade)
        // Board in yellow and red between the two. Its words cannot be read.
        k.box(at(5.76), 1.8, 0.02, 0.6, 0.62, 0.03, '#a39a45')
        k.box(at(5.76), 1.41, 0.02, 0.6, 0.17, 0.03, '#8f4442')
        pipe(k, w / 2 - 0.08, base, h - 0.4)
      },
    })
    // Lower return along Felton Street, with a massive stack at the wall.
    range(k, site, {
      plan: [back, end, inner, rear],
      eaves: 4.7,
      rise: 1.55,
      wall: soot,
      roof: 'slate:#8d929b',
      ridgeTile: '#4d4b4c',
      left: false,
      front(w, base, h) {
        const style = { bars: 2 as const, head: gauge(brown, 0.07) }
        wall(
          k,
          w,
          base,
          h,
          soot,
          [
            sash(-w / 2 + 1.7, 0.8, 0.95, 1.4, style),
            sash(-w / 2 + 3.2, 0.8, 0.95, 1.4, style),
            sash(-w / 2 + 2.45, 3.02, 0.95, 1.34, { bars: 1, head: flat }),
            sash(w / 2 - 0.95, 3.12, 1, 1.2, { bars: 2, depth: 0.05 }),
          ],
          '#8b8172'
        )
        // Pale quoins mark the later repair at the end of the wall.
        for (let i = 0; i < 12; i++)
          k.box(
            w / 2 - (i % 2 ? 0.1 : 0.16),
            3.1 + i * 0.13,
            0.002,
            i % 2 ? 0.2 : 0.32,
            0.075,
            0.02,
            'stock:#efe0bd'
          )
        stack(k, 0.95, -0.36, h - 0.1, 6.45, soot, 2, { w: 1.12, d: 0.62, pot: '#8f3f2f' })
        k.box(1.95, 1.85, 0.03, 0.2, 0.26, 0.05, 'stone:#d9d2c2')
        k.box(1.95, 1.85, 0.12, 0.13, 0.13, 0.16, iron)
      },
      back(w, base, h) {
        wall(k, w, base, h, soot)
        plainSash(k, 1.2, 1.6, 0.004, 1.2, 1.4)
        plainSash(k, -1, 3.7, 0.004, 0.9, 1.1)
      },
    })
    // Yard boundary beside the last house. The wall falls away from the
    // gable to a boarded door before the narrow house on Felton Street.
    if (k.scope !== 'building')
      elevation(k, site, end, [1237.1, 519.5], (w, base, grade) => {
        const x = -w / 2,
          pale = 'stock:#d8c7a4'
        sheet(k, [x, base, 0], [x + 0.8, base, 0], [x + 0.8, 1.98, 0], [x, 2.85, 0], pale)
        sheet(k, [x, 2.85, 0], [x + 0.8, 1.98, 0], [x + 0.8, 1.98, -0.24], [x, 2.85, -0.24], '#6e675e')
        leaf(k, x + 1.24, grade(x + 1.2) + 0.03, -0.08, 0.86, 1.92, '#6c3a2c', 'board')
        k.box(x + 1.68 + (w - 1.68) / 2, (1.86 + base) / 2, -0.12, w - 1.68, 1.86 - base, 0.24, pale)
        k.box(x + 1.68 + (w - 1.68) / 2, 1.9, -0.12, w - 1.64, 0.1, 0.27, 'stock:#a89c86')
      })
    return true
  },
} satisfies BuildingDetail
