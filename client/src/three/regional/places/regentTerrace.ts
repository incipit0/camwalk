import type { Feature, Vec2 } from '../../../geo'
import { opening, panel } from '../../blocks/botolphMasonry'
import { terrain, type Kit } from '../../kit'
import { length } from '../../streetPlan'
import type { Place } from '../placePainters'
import { alongParts, pave, sheet } from '../placeParts'
import { railings } from '../regentRoad'
import {
  arch,
  deck,
  downpipe,
  ellipse,
  fronted,
  glass,
  lattice,
  ribbon,
  spandrel,
  volume,
  wall,
} from '../regentShopParts'
import {
  ash,
  band,
  body,
  brown,
  buff,
  cope,
  cream,
  dark,
  dormer,
  felt,
  front,
  gablet,
  gault,
  ink,
  paint,
  slate,
  spread,
  stacks,
  stone,
  white,
  zinc,
  type Floor,
  type Plan,
} from '../regentTerraceParts'
import { hotelLamps, hotelRail, hotelWall } from './plans/regentTerrace'

// East side of Regent Street from No. 37 to No. 93, with the backs and houses that face
// Parker's Piece along Regent Terrace. Fronts to the street run from north on the left to
// south, and those to the Terrace the other way. Outlines: OpenStreetMap.
// Eaves, flat roofs and set-back storeys: Environment Agency 1 m lidar, 11 December 2019.
// Street: Geograph 6690287 to 6690309 (1 September 2020), 7061655 to 7061681 (June 2021),
// 7199982 to 7199991 (24 December 2021) and 3237888 to 3238315 (22 November 2012);
// cambridge2000.com PA042660 and PA042661 (October 2000) and P5160952 (Nos 75 to 79).
// Terrace: cambridge2000.com P4060478 (April 2000), Geograph 1164685 (23 December 2008).
// Ages: Historic Core Appraisals of Regent Street and Regent Terrace, 2016.
// https://www.greatercambridgeplanning.org/media/1540/historic-core-appraisal-2016-regent-terrace.pdf
// Estimated: Nos 12 to 17 Regent Terrace apart from their heights, the house behind Nos 43
// to 45, the backs of Nos 55 to 57, side walls, and the present colours of the hotel back.
// Railings and lamps of the University Arms: see ../../blocks/w970372393.ts.
// Fascias are blank, because no source from 2025 or later names the tenants.
type Paint = (k: Kit, site: Feature) => void
const green = '#86c3b5',
  maroon = '#6b2430',
  steel = 'metal:#2f3335',
  mid = (p: Vec2, q: Vec2, t: number): Vec2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]

/** Round-headed doorway with a fanlight, in a painted surround. */
function archway(k: Kit, x: number, base: number, w: number, tall: number, door: string, surround: string) {
  const spring = base + tall - w / 2,
    curve = arch(x, spring, w, w / 2, ellipse, 13)
  spandrel(k, curve, base + tall, 0.02, surround)
  ribbon(k, curve, 0.24, 0.05, 0.12, surround)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 + 0.12), (base + spring) / 2, 0.05, 0.24, spring - base, 0.12, surround)
  panel(k, x, base + tall / 2, -0.24, w, tall, glass)
  k.box(x, base + 1.05, -0.2, w, 2.1, 0.06, door)
  k.box(x, base + 2.14, -0.19, w, 0.08, 0.09, surround)
  for (const s of [-1, 1])
    for (const [y, h] of [
      [0.55, 0.7],
      [1.5, 0.9],
    ])
      k.box(x + s * w * 0.22, base + y, -0.16, w * 0.3, h, 0.02, door)
}

/** Nos 37 to 39, brick of the 1980s, and the Regent Hotel at No. 41, about 1830. */
const hotel: Paint = (k, site) =>
  fronted(k, site, 3, (r, foot, lift) => {
    const split = 15.2,
      w = r[0][0],
      at = (t: number): [Vec2, Vec2] => [[t, 0], mid(r[2], r[1], (t - r[2][0]) / (r[1][0] - r[2][0]))]
    const [[a, d], [b, c]] = [at(0), at(split)]
    // Nos 37 to 39
    const xs = spread(6, 0, split)
    front(k, a, b, [foot, 11.2], buff, {
      lift,
      floors: [4.4, 7, 9.3].map(
        (sill, i): Floor => ({
          at: xs,
          w: 1.15,
          sill,
          head: sill + (i ? 1.45 : 1.8),
          look: 2,
          over: 'flat',
          thin: true,
        })
      ),
      shops: [
        { span: [0.1, 7.5], paint: ink, doors: [6.2], pane: 1.7, sill: 0.4, stock: 2 },
        { span: [7.6, 15.1], paint: ash, doors: [9], pane: 1.7, sill: 0.4, stock: 5 },
      ],
      trim: (l) => band(k, l, 11.2, 0.16, 0.3, ink),
    })
    body(k, {
      plan: [a, b, c, d],
      foot,
      roof: [
        [-0.02, 11.2],
        [0.28, 13.2],
        [0.72, 13.2],
        [1, 11.3],
      ],
      side: buff,
      left: foot,
      right: 11.4,
      rear: false,
    })
    for (const x of [3.8, 7.6, 11.4]) dormer(k, [x, 11.7, -0.8], [1.5, 1.3, 2.2])
    front(k, c, d, [foot, 11.3], brown, {
      floors: [
        { at: [1.6, 3.5, 5.4, 7.3], w: 1.1, sill: 1.3, head: 3.9, look: [2, 3], ledge: stone },
        { at: [11.6], w: 1.9, sill: 1.6, head: 3.4, look: [4, 2] },
        {
          at: [1.6, 3.5, 5.4, 7.3, 9.9, 12.6],
          w: 0.95,
          sill: 5,
          head: 6.8,
          look: 2,
          over: 'splay',
          thin: true,
        },
        {
          at: [1.6, 3.5, 5.4, 7.3, 9.9, 12.6],
          w: 0.95,
          sill: 8,
          head: 9.6,
          look: 2,
          over: 'splay',
          thin: true,
        },
      ],
      trim: () => {
        for (const x of [0.65, 2.55, 4.45, 6.35, 8.25]) k.box(x, 2.5, 0.1, 0.34, 3.2, 0.24, stone)
        k.box(4.45, 4.3, 0.12, 8.2, 0.4, 0.3, stone)
        k.box(4.45, 0.85, 0.1, 8.2, 0.2, 0.26, stone)
        // Gable with an arched window at the north end
        gablet(k, 11.8, 11.3, 0.02, 5.4, 2.6, 4.5, brown, brown)
        lattice(k, opening(11.8, 1.3, 11.2, 12.7, -0.03), 2, 3)
        band(k, 9, 11.3, 0.16, 0.3, ink)
      },
    })
    // The hotel: three broad bays, the door on the left
    const e: Vec2 = [w, 0],
      bays = [2.6, 7.6, 12.6],
      rise = 1.05
    front(k, b, e, [foot, 10], gault, {
      floors: [
        {
          at: bays.slice(1),
          w: 1.25,
          sill: rise + 0.8,
          head: rise + 2.9,
          look: 3,
          over: 'splay',
          stone: paint,
          ledge: paint,
        },
        {
          at: bays,
          w: 1.25,
          sill: 4.9,
          head: 6.9,
          look: 3,
          over: 'splay',
          stone: paint,
          ledge: paint,
          thin: true,
        },
        {
          at: bays,
          w: 1.25,
          sill: 7.9,
          head: 9.3,
          look: 3,
          over: 'splay',
          stone: paint,
          ledge: paint,
          thin: true,
        },
      ],
      trim: (l) => {
        band(k, l, 4.6, 0.2, 0.08, paint)
        band(k, l, 9.95, 0.24, 0.32, paint)
        archway(k, bays[0], rise, 1.25, 2.95, '#2c4a86', paint)
        const [near, treads] = [1.15, 5]
        for (let i = 0; i < treads; i++)
          k.box(
            bays[0],
            (foot + ((i + 1) * rise) / treads) / 2,
            near - 0.13 - i * 0.2,
            1.7,
            ((i + 1) * rise) / treads - foot,
            0.26,
            stone
          )
        for (const s of [-1, 1])
          k.rod(bays[0] + s * 0.8, 1, near, bays[0] + s * 0.8, rise + 0.95, 0.05, 0.03, ink, 5)
        for (const [p, q] of [
          [0.2, 1.6],
          [3.6, l - 0.1],
        ])
          k.at(p, 0, 0.72, 0, () => railings(k, q - p, 0, 1.05, 0.2))
      },
    })
    const attic: Plan = [[split, -2], [w, -2], mid(r[0], r[1], 0.8), mid(b, c, 0.8)]
    body(k, {
      plan: [b, e, r[1], c],
      foot,
      roof: [
        [0, 10],
        [0.02, 10],
        [0.18, 9.8],
        [1, 9.6],
      ],
      side: gault,
      right: foot,
      rear: false,
    })
    body(k, {
      plan: attic,
      foot: 9.8,
      roof: [
        [0, 12.3],
        [1, 12.3],
      ],
      side: zinc,
      left: 9.8,
      right: 9.8,
    })
    front(k, attic[0], attic[1], [9.8, 12.3], zinc, {
      floors: [{ at: spread(5, 0, w - split), w: 1.6, sill: 10.4, head: 12, look: [2, 1], ledge: false }],
    })
    // Its back: pale render, box windows, a pedimented centre and a slate attic
    const sky = '#c3d6df'
    const [p, q] = [r[1], c],
      l = length(p, q),
      sides = [1.7, 4.6, l - 4.6, l - 1.7]
    front(k, p, q, [foot, 9.6], sky, {
      floors: [
        { at: [2.9, l - 2.9], w: 1.6, sill: 2, head: 3.7, look: [4, 2] },
        { at: sides, w: 1, sill: 4.7, head: 6.2, look: 2, thin: true },
        { at: sides, w: 1, sill: 7.1, head: 8.5, look: 2, thin: true },
        { at: [l / 2], w: 2, sill: 1.9, head: 3.8, look: [4, 2] },
        { at: [l / 2], w: 1.6, sill: 4.8, head: 6.3, look: [3, 2] },
        { at: [l / 2], w: 1.6, sill: 7.1, head: 8.4, look: [3, 2] },
      ],
      doors: [{ x: l - 0.9, w: 0.95, paint: '#7fb2b5', head: 2.1 }],
      trim: () => {
        k.box(l / 2, 1.45, 0.06, l, 0.16, 0.16, paint)
        for (const s of [-1, 1]) k.box(l / 2 + s * 1.7, 5.4, 0.12, 0.45, 7.8, 0.24, sky)
        k.box(l / 2, 9.35, 0.16, 4.2, 0.3, 0.32, sky)
        gablet(k, l / 2, 9.5, 0.14, 4.1, 1.1, 1.4, sky, paint)
        for (const x of [2.9, l - 2.9]) {
          k.box(x, 1.85, 0.2, 2.1, 0.18, 0.44, paint)
          k.box(x, 3.85, 0.2, 2.1, 0.16, 0.44, paint)
        }
        band(k, l, 9.62, 0.14, 0.2, paint)
      },
    })
    k.at(p[0], 0, p[1], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
      sheet(
        k,
        [
          [0, 9.6, 0.1],
          [l, 9.6, 0.1],
          [l, 12.2, -1.3],
          [0, 12.2, -1.3],
        ],
        slate
      )
      for (const s of [0, l]) {
        const c: [number, number, number][] = [
          [s, 9.6, 0.1],
          [s, 9.6, -1.4],
          [s, 12.2, -1.3],
        ]
        k.tri(...((s ? c : c.reverse()) as [(typeof c)[0], (typeof c)[0], (typeof c)[0]]), slate)
      }
      for (const x of [2.9, l - 2.9]) {
        k.box(x, 10.9, -0.65, 1.7, 1.9, 1.5, slate)
        lattice(k, opening(x, 1.5, 10, 11.75, -0.11), 4, 3)
        ribbon(k, arch(x, 11.1, 1.7, 0.85, ellipse, 11), 0.12, 0.05, 0.3, zinc)
      }
      for (const x of [5.6, l - 5.6]) {
        k.box(x, 10.8, -0.65, 1, 1.3, 1.3, slate)
        lattice(k, opening(x, 0.9, 10.2, 11.4, -0.01), 2, 2)
      }
    })
  })

const nos43to45: Paint = (k, site) =>
  fronted(k, site, 3, (r, foot, lift) => {
    const w = r[0][0],
      xs = [3, 6.6, 9.6]
    front(k, r[3], r[0], [foot, 11.2], gault, {
      lift,
      floors: [
        { at: xs, w: 1.2, sill: 4.7, head: 6.8, look: 3 },
        { at: xs, w: 1.2, sill: 8.1, head: 9.7, look: 2 },
      ],
      shops: [
        {
          span: [0.1, w - 0.1],
          paint: ash,
          board: '#c9a63c',
          doors: [7.4],
          pane: 1.3,
          sill: 0.65,
          head: 2.75,
          top: 3.45,
          stock: 3,
        },
      ],
      trim: (l) => {
        // Slate hood over the shop
        sheet(
          k,
          [
            [0, 3.45, 0.6],
            [l, 3.45, 0.6],
            [l, 4.05, 0.03],
            [0, 4.05, 0.03],
          ],
          slate
        )
        for (const [x, s] of [
          [0, -1],
          [l, 1],
        ]) {
          const c: [number, number, number][] = [
            [x, 3.45, 0.6],
            [x, 3.45, 0],
            [x, 4.05, 0.03],
          ]
          k.tri(...((s > 0 ? c : c.reverse()) as [(typeof c)[0], (typeof c)[0], (typeof c)[0]]), slate)
        }
        k.box(l / 2, 3.42, 0.32, l, 0.05, 0.6, ash)
      },
    })
    cope(k, r[3], r[0], 11.2)
    body(k, {
      plan: [r[3], r[0], r[1], r[2]],
      foot,
      roof: [
        [0, 11.2],
        [0.03, 11.2],
        [0.03, 10.8],
        [1, 10.8],
      ],
      side: gault,
      left: foot,
      right: foot,
      rear: [4.4, 7.6].map((sill) => ({ at: [2, 4.8, 7.6], w: 1.05, sill, head: sill + 1.6, look: 2 })),
    })
    stacks(k, gault, [
      [0.4, 5, 10.8, 13.4, 5],
      [w - 0.7, 6, 10.8, 12.6, 3],
    ])
  })

/** House behind Nos 43 to 45, facing the Piece. */
const terraceHouse: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    front(k, r[1], r[2], [foot, 11.6], dark, {
      lift,
      floors: [
        { at: [4.4], w: 1.1, sill: 1.1, head: 2.9, look: 3, over: 'splay' },
        { at: [1.6, 4.5], w: 1, sill: 4.3, head: 6.2, look: 3, over: 'splay' },
        { at: [1.6, 4.5], w: 1, sill: 7.1, head: 8.7, look: 3, over: 'splay' },
        { at: [1.6, 4.5], w: 1, sill: 9.6, head: 10.8, look: 2, over: 'splay' },
      ],
      doors: [{ x: 1.7, w: 1, paint: ink, head: 2.5 }],
      trim: (w) => band(k, w, 11.6, 0.14, 0.26, ink),
    })
    body(k, {
      plan: [r[1], r[2], r[3], r[0]],
      foot,
      roof: [
        [-0.04, 11.6],
        [0.5, 13.4],
        [1, 11.5],
      ],
      side: dark,
      left: foot,
      right: foot,
      rear: [{ at: [1.6, 4.5], w: 1, sill: 4.3, head: 6 }],
    })
    stacks(k, dark, [[0.4, 3.5, 12.4, 14.4, 3]])
  })

/** No. 47, a narrow gault house, and Nos 49 to 53, brick with rows of tall casements. */
const nos47to53: Paint = (k, site) =>
  fronted(k, site, 5, (r, foot, lift) => {
    const split = 4.8,
      w = r[0][0],
      s: Vec2 = [split, 0],
      brick = 'stock:#f7c4b0',
      petrol = '#22383f'
    front(k, r[5], s, [foot, 11.6], gault, {
      lift,
      floors: [
        { at: [1.4, 3.5], w: 0.95, sill: 4.6, head: 6.5, look: 3 },
        { at: [1.4, 3.5], w: 0.95, sill: 8, head: 9.6, look: 2 },
      ],
      shops: [
        { span: [0.05, split - 0.05], paint: petrol, doors: [3.9], pane: 1.5, sill: 0.35, top: 3.7, stock: 1 },
      ],
    })
    cope(k, r[5], s, 11.6)
    body(k, {
      plan: [r[5], s, [split, -7.7], r[4]],
      foot,
      roof: [
        [0, 11.6],
        [0.05, 11.6],
        [0.05, 11.2],
        [1, 11.2],
      ],
      side: gault,
      left: 11,
      rear: [{ at: [1.5, 3.9], w: 1, sill: 4.4, head: 6 }],
    })
    const pairs = spread(5, 0.3, w - split - 0.3).flatMap((x) => [x - 0.62, x + 0.62])
    front(k, s, r[0], [foot, 12.1], brick, {
      lift,
      floors: [
        ...[4.5, 7.6].map(
          (sill): Floor => ({
            at: pairs,
            w: 0.86,
            sill,
            head: sill + 2,
            look: [1, 2],
            frame: ash,
            ledge: brick,
            deep: 0.1,
          })
        ),
        {
          at: spread(5, 0.3, w - split - 0.3).slice(0, 4),
          w: 2.2,
          sill: 0.35,
          head: 3.1,
          look: [2, 1],
          frame: ink,
          ledge: ink,
          deep: 0.3,
        },
      ],
      doors: [{ x: w - split - 1.7, w: 1.6, paint: '#dfe2e2', head: 2.7, deep: 0.5 }],
      trim: (l) => {
        band(k, l, 3.6, 0.2, 0.05, 'stock:#e0ad98')
        band(k, l, 12.05, 0.14, 0.1, zinc)
        downpipe(k, l - 0.15, 0.1, 11.8)
      },
    })
    const plan: Plan = [s, r[0], r[1], [split, r[2][1]]]
    body(k, {
      plan,
      foot,
      roof: [
        [0, 12.1],
        [0.02, 12.1],
        [0.02, 11.9],
        [1, 11.9],
      ],
      side: brick,
      left: 11.2,
      right: foot,
      rear: false,
    })
    const attic: Vec2[] = [
      [split + 0.8, -2.2],
      [w - 0.8, -2.2],
      [w - 1, -12.6],
      [split + 0.8, -12.7],
    ]
    for (const [i, p] of attic.entries())
      front(
        k,
        p,
        attic[(i + 1) % 4],
        [11.9, 14.6],
        zinc,
        i % 2
          ? {}
          : {
              floors: [
                {
                  at: spread(6, 0, length(p, attic[i + 1])),
                  w: 1.9,
                  sill: 12.6,
                  head: 14.2,
                  look: [2, 1],
                  frame: ash,
                  ledge: false,
                },
              ],
            }
      )
    deck(k, attic, 14.6)
    k.box(w - 5, 15, -7, 3, 0.8, 2.4, zinc)
    // The back: brick bands, rows of white windows and a glazed ground floor to the Terrace
    front(k, r[1], r[2], [foot, 12], brown, {
      floors: [
        { at: spread(6, 0.2, 16.1), w: 2.3, sill: 0.15, head: 2.9, look: [2, 1], frame: ash, ledge: stone },
        ...[4.5, 7.7].map(
          (sill): Floor => ({
            at: spread(6, 0.2, 16.1),
            w: 1.9,
            sill,
            head: sill + 1.4,
            look: [2, 1],
            ledge: stone,
          })
        ),
      ],
      trim: (l) => {
        k.box(l / 2, 3.25, 0.4, l, 0.24, 0.8, paint)
        band(k, l, 11.95, 0.2, 0.1, zinc)
      },
    })
    wall(k, r[2], [split, -7.7], [foot, 12], brown)
  })

const nos55to57: Paint = (k, site) =>
  fronted(k, site, 3, (r, foot, lift) => {
    const w = r[0][0],
      xs = [2.4, 5.2, 8.2, 10.8]
    const line = (depth: number): [Vec2, Vec2] => [mid(r[3], r[2], depth / 19), mid(r[0], r[1], depth / 20)]
    const [a, b] = line(5.2),
      brick = 'stock:#e8bfa4'
    front(k, r[3], r[0], [foot, 9.2], dark, {
      lift,
      floors: [
        { at: xs, w: 1.1, sill: 4.4, head: 6.2, look: 1 },
        { at: xs, w: 0.95, sill: 7.3, head: 8.6, look: 2 },
      ],
      shops: [
        { span: [0.05, 6.9], paint, doors: [5.7], door: ink, pane: 3.8, sill: 0.45, top: 3.6, stock: 4 },
        { span: [6.95, 12.1], paint, doors: [11.2], pane: 2.9, sill: 0.45, top: 3.6, stock: 7 },
      ],
      trim: (l) => {
        band(k, l, 9.18, 0.14, 0.26, ink)
        downpipe(k, 0.12, 3.7, 9)
      },
    })
    body(k, {
      plan: [r[3], r[0], b, a],
      foot,
      roof: [
        [-0.04, 9.2],
        [0.6, 11.3],
        [1, 10.4],
      ],
      side: dark,
      left: 9,
      right: foot,
      rear: false,
    })
    // Taller brick block of the later 20th century towards the Terrace
    const block: Plan = [a, b, r[1], r[2]]
    body(k, {
      plan: block,
      foot,
      roof: [
        [0, 14.4],
        [0.02, 14.4],
        [0.02, 14.2],
        [1, 14.2],
      ],
      side: brick,
      left: foot,
      right: foot,
      rear: false,
    })
    wall(k, a, b, [9, 14.4], brick)
    front(k, r[1], r[2], [foot, 14.4], brick, {
      floors: [4.3, 7.3, 10.3].map(
        (sill): Floor => ({ at: spread(4, 0, 11.3), w: 1.6, sill, head: sill + 1.5, look: [2, 1], frame: ink })
      ),
      doors: [
        { x: 2.8, w: 2.6, paint: '#59605f', head: 2.4, light: false },
        { x: 6.6, w: 1, paint: '#59605f', head: 2.2, light: false },
      ],
      trim: (l) => band(k, l, 14.35, 0.16, 0.1, ash),
    })
    stacks(k, dark, [[w - 0.4, 3, 10.2, 12.4, 4]])
  })

/** Dark steel oriel with a grid of panes, from sill to top. */
function oriel(k: Kit, x: number, [low, high]: Vec2, w: number, out: number) {
  k.box(x, (low + high) / 2, out / 2, w, high - low, out, 'glass:#46525a')
  for (const y of [low, high]) k.box(x, y, out / 2, w + 0.12, 0.2, out + 0.1, steel)
  const n = Math.round(w / 0.62),
    up = Math.round((high - low) / 0.95)
  for (let i = 0; i <= n; i++)
    k.box(x + (i / n - 0.5) * w, (low + high) / 2, out, 0.06, high - low, 0.07, steel)
  for (let i = 1; i < up; i++)
    k.box(x, low + (i * (high - low)) / up, out / 2 + 0.02, w + 0.05, 0.07, out + 0.04, steel)
}

const ravenscroft: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const brick = 'stock:#ffd0a6',
      top = 13.2,
      w = r[2][0]
    const wings: [Vec2, Vec2, number][] = [
      [r[11], r[0], length(r[11], r[0])],
      [r[3], r[4], length(r[3], r[4])],
    ]
    for (const [p, q, l] of wings)
      front(k, p, q, [foot, top], brick, {
        lift,
        floors: [4.7, 7.7, 10.6].map(
          (sill): Floor => ({
            at: [l / 2],
            w: 1.35,
            sill,
            head: sill + 1.75,
            look: [2, 2],
            frame: ink,
            ledge: brick,
          })
        ),
        shops: [
          {
            span: [0.35, l - 0.35],
            paint: '#33413d',
            doors: [l - 1.1],
            pane: 1.2,
            sill: 0.4,
            head: 2.7,
            top: 3.4,
            stock: 3,
          },
        ],
      })
    wall(k, r[0], r[1], [foot, top], brick)
    wall(k, r[2], r[3], [foot, top], brick)
    // Middle bay: a recessed entrance below the name and a tall oriel
    const mouth = opening(w / 2, 3.3, foot, 2.75, 1.6)
    wall(k, r[1], r[2], [foot, top], brick, { holes: [mouth], lining: 'matte:#a88f70' })
    panel(k, w / 2, 1.3, -1.6, 3.3, 3.2, glass)
    for (const x of [-1.6, -0.55, 0.55, 1.6]) k.box(w / 2 + x, 1.35, -1.55, 0.09, 2.8, 0.1, steel)
    k.box(w / 2, 2.2, -1.55, 3.3, 0.09, 0.1, steel)
    k.sign(w / 2, 3.12, 0.02, 3.2, 0.42, 'Ravenscroft House', '#d3b48e', '#2a2622')
    oriel(k, w / 2 + 0.2, [4.9, 7.6], 1.9, 0.75)
    oriel(k, w / 2 + 0.2, [7.7, 13.6], 2.7, 1)
    // The back to Regent Terrace, over garage mouths
    const l = length(r[5], r[10])
    front(k, r[5], [r[6][0], r[6][1]], [foot, top], brick, {
      doors: [{ x: 2.3, w: 3, paint: '#3a3d3c', head: 2.6, deep: 0.8, light: false }],
      trim: () => oriel(k, 2.4, [4.8, 12.2], 2.6, 0.7),
    })
    wall(k, r[6], r[7], [foot, top], brick)
    front(k, r[7], r[8], [foot, top], brick, {
      floors: [5, 8].map(
        (sill): Floor => ({ at: [2.2], w: 1.3, sill, head: sill + 1.6, look: [2, 2], frame: ink })
      ),
      doors: [{ x: 2.2, w: 2.6, paint: '#3a3d3c', head: 2.6, deep: 0.8, light: false }],
    })
    wall(k, r[8], r[9], [foot, top], brick)
    front(k, r[9], r[10], [foot, top], brick, {
      trim: () => oriel(k, 2.2, [4.8, 12.2], 2.4, 0.7),
      doors: [{ x: 2.1, w: 2.4, paint: '#3a3d3c', head: 2.6, deep: 0.8, light: false }],
    })
    wall(k, r[4], r[5], [4, top], brick)
    wall(k, r[10], r[11], [foot, top], brick)
    deck(k, r, top - 0.02)
    k.box(w / 2, 14.05, -12, l * 0.55, 1.7, 9, zinc)
  })

/** Nos 63 to 65: a single-storey shop beside two storeys under a mansard. */
const nos63to65: Paint = (k, site) =>
  fronted(k, site, 8, (r, foot, lift) => {
    const w = r[0][0],
      s: Vec2 = [4.1, 0],
      sand = 'stock:#efdcb0'
    front(k, r[8], s, [foot, 4.4], sand, {
      lift,
      floors: [{ at: [2.9], w: 1.5, sill: 0.9, head: 2.9, look: [2, 2] }],
      doors: [{ x: 0.95, w: 1.2, paint: ink, head: 3, deep: 0.9 }],
      trim: (l) => band(k, l, 4.45, 0.14, 0.12, '#3b62ab'),
    })
    front(k, s, r[0], [foot, 7.9], sand, {
      lift,
      floors: [{ at: [1.9, 5], w: 1.05, sill: 4.5, head: 6.6, look: 2 }],
      shops: [
        {
          span: [0.1, w - 4.2],
          paint: ash,
          board: '#33406a',
          doors: [1.1],
          pane: 1.9,
          sill: 0.6,
          head: 2.7,
          top: 3.4,
          stock: 6,
        },
      ],
      trim: (l) => band(k, l, 7.85, 0.16, 0.24, paint),
    })
    const back = [4.1, r[4][1]] as Vec2
    const plan: Plan = [s, r[0], [10.7, -12.1], back]
    body(k, {
      plan,
      foot,
      roof: [
        [-0.01, 7.9],
        [0.12, 10],
        [0.45, 10.9],
        [0.8, 10],
        [1, 7.9],
      ],
      side: sand,
      left: 4.2,
      rear: [{ at: [2, 4.8], w: 1, sill: 4.4, head: 6 }],
    })
    // White flank to the south
    wall(k, r[0], [10.7, -12.1], [foot, 7.9], white)
    sheet(
      k,
      [
        [11, 7.9, 0],
        [10.7, 7.9, -12.1],
        [10.75, 10, -9.7],
        [10.85, 10.9, -5.4],
        [10.97, 10, -1.45],
      ],
      sand
    )
    dormer(k, [6, 8.15, -0.35], [1.4, 1.5, 1.6], { look: [2, 2] })
    dormer(k, [9.1, 8.15, -0.35], [1.4, 1.5, 1.6], { look: [2, 2] })
    volume(k, { ring: [r[8], s, [4.1, -6], r[7]], low: foot, top: 4.3, finish: sand, skip: [0, 1], cap: stone })
    volume(k, {
      ring: [[7.2, -12.1], [10.7, -12.1], r[2], r[3]],
      low: foot,
      top: 3.2,
      finish: sand,
      skip: [0],
      cap: stone,
    })
    k.box(10.7, 11.2, -6, 0.9, 3.2, 1.3, sand)
  })

const no67: Paint = (k, site) =>
  fronted(k, site, 3, (r, foot, lift) => {
    const lights = [1.05, 2.2, 3.35]
    front(k, r[3], r[0], [foot, 9], brown, {
      lift,
      floors: [
        { at: lights, w: 0.7, sill: 4.3, head: 6.1, look: [2, 4], ledge: paint },
        { at: [2.2], w: 1, sill: 7, head: 8.2, look: [2, 3], ledge: paint },
      ],
      shops: [{ span: [0.05, 4.35], paint, board: '#8d2b35', doors: [3.5], pane: 1.2, sill: 0.6, stock: 2 }],
    })
    cope(k, r[3], r[0], 9)
    body(k, {
      plan: [r[3], r[0], r[1], r[2]],
      foot,
      roof: [
        [0, 9],
        [0.03, 9],
        [0.03, 8.7],
        [1, 8.4],
      ],
      side: brown,
      left: 7.9,
      right: foot,
      rear: [{ at: [1.4, 3.6], w: 1, sill: 4.4, head: 5.9 }],
    })
  })

/** Essex House, about 1937: brown brick and long white bands turning the corner. */
const essexHouse: Paint = (k, site) =>
  fronted(k, site, 6, (r, foot, lift) => {
    const top = 11.7,
      rad = 2.6,
      [x, z] = r[1]
    const bend = Array.from({ length: 6 }, (_, i): Vec2 => {
      const t = (Math.PI / 2) * (1 - i / 5)
      return [x - rad + Math.cos(t) * rad, z - rad + Math.sin(t) * rad]
    })
    const wide = (at: number[], w: number, look: Vec2): Floor[] =>
      [4.6, 7.6].map((sill) => ({ at, w, sill, head: sill + 1.4, look, ledge: false, deep: 0.08 }))
    const bands = (l: number) => {
      for (const y of [4.45, 6.13, 7.45, 9.13]) k.box(l / 2, y, 0.03, l + 0.04, 0.22, 0.1, paint)
      k.box(l / 2, top, 0.02, l + 0.06, 0.14, 0.3, paint)
    }
    const line: Vec2 = [bend[0][0], bend[0][1]]
    front(k, r[6], r[0], [foot, top], brown, {
      lift,
      floors: [...wide([2, 5.8], 2.1, [4, 2])],
      shops: [
        {
          span: [0.1, 7.8],
          paint: '#e4e6e2',
          board: '#3f7f5c',
          doors: [3.9],
          pane: 1.7,
          sill: 0.4,
          top: 3.7,
          stock: 3,
        },
      ],
      trim: bands,
    })
    front(k, r[0], line, [foot, top], brown, {
      lift,
      floors: [...wide([1.2, 4.2], 1.05, [2, 2]), ...wide([6.9], 1.6, [3, 2])],
      shops: [
        { span: [0, 2], paint: ink, doors: [1.1], stock: 1, top: 3.7 },
        {
          span: [2.05, 8.2],
          paint,
          board: '#b5483a',
          doors: [5],
          pane: 1.4,
          sill: 0.5,
          top: 3.7,
          blind: '#b5483a',
          stock: 5,
        },
      ],
      trim: bands,
    })
    bend.slice(1).forEach((q, i) => {
      const p = bend[i],
        l = length(p, q)
      wall(k, p, q, [foot, top], brown, {
        trim: () => {
          bands(l)
          for (const y of [5.3, 8.3]) lattice(k, opening(l / 2, l, y - 0.7, y + 0.7, -0.012), 1, 2)
          panel(k, l / 2, 1.7, 0.015, l, 2.2, glass)
          k.box(0, 1.7, 0.03, 0.07, 2.3, 0.08, ink)
          k.box(l / 2, 3.25, 0.06, l + 0.05, 0.8, 0.14, '#3a3a3a')
        },
      })
    })
    const [, , c, d, e, f] = r
    front(k, bend[5], c, [foot, top], brown, {
      floors: [...wide([2.2, 5.6], 1.5, [3, 2])],
      doors: [{ x: 6.4, w: 1, paint: ink, head: 2.2, light: false }],
      trim: (l) => {
        k.box(1, 4.45, 0.03, 2, 0.22, 0.1, paint)
        k.box(l / 2, top, 0.02, l, 0.14, 0.3, paint)
      },
    })
    for (const [p, q] of [
      [c, d],
      [d, e],
      [e, f],
    ])
      front(k, p, q, [foot, top], brown, {
        floors:
          length(p, q) > 8
            ? wide(spread(4, 0, length(p, q)), 1.2, [2, 2]).map((o) => ({ ...o, flat: true }))
            : [],
      })
    wall(k, f, r[6], [7.9, top], brown)
    const roof: Vec2[] = [r[6], r[0], ...bend, c, d, e, f]
    deck(k, roof, top - 0.35)
    // Set-back glazed storey with a white rail in front
    const attic: Vec2[] = [
      [0.8, -1.7],
      [16.6, -1.4],
      [16.6, -8.2],
      [0.8, -8.2],
    ]
    attic.forEach((p, i) => {
      const q = attic[(i + 1) % 4]
      front(
        k,
        p,
        q,
        [top - 0.35, 14],
        zinc,
        i
          ? {}
          : { floors: [{ at: spread(6, 0, 15.8), w: 2.2, sill: 12.1, head: 13.7, look: [2, 1], ledge: false }] }
      )
    })
    deck(k, attic, 14, felt)
    k.box(8.7, 14.05, -4.8, 16.6, 0.12, 7.4, ink)
    const rail: Vec2[] = [[0.2, -0.2], [r[0][0], -0.2], ...bend.map(([u, v]): Vec2 => [u - 0.18, v - 0.18])]
    rail.slice(1).forEach((q, i) => {
      const p = rail[i]
      for (const y of [12.1, 12.5]) k.rod(p[0], y, p[1], q[0], y, q[1], 0.025, paint, 5)
      k.rod(q[0], top, q[1], q[0], 12.5, q[1], 0.025, paint, 5)
    })
  })

/** Nos 75 to 79, about 1938: brown brick with cream dressings round a curved corner. */
const nos75to79: Paint = (k, site) =>
  fronted(k, site, 0, (r, foot, lift) => {
    const top = 9.4,
      sand = 'matte:#d9c39a',
      dim = '#4a4d4c'
    const [a, b, , , , , , p7, p8, p9, p10] = r
    // Even curve through the surveyed corner
    const [s, e] = [p8, a],
      turn = Array.from({ length: 6 }, (_, i): Vec2 => {
        const t = i / 5,
          u = 1 - t
        const c: Vec2 = [(p9[0] + p10[0]) / 2 - 0.55, (p9[1] + p10[1]) / 2 + 0.75]
        return [u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]]
      })
    const trio = (x: number) => [x - 0.72, x, x + 0.72],
      groups = [2.4, 6.4, 11, 15.6, 19.8, 23.6]
    const floors = (at: number[]): Floor[] =>
      [4.1, 6.9].map((sill) => ({
        at,
        w: 0.62,
        sill,
        head: sill + 1.55,
        look: [1, 3],
        frame: dim,
        ledge: false,
        deep: 0.1,
        thin: true,
      }))
    const dressed = (l: number) => {
      band(k, l, 3.72, 0.18, 0.08, sand)
      band(k, l, top - 0.1, 0.24, 0.12, sand)
    }
    front(k, a, b, [foot, top], brown, {
      lift,
      floors: floors(groups.flatMap(trio)),
      shops: [
        { span: [0, 8.7], paint, doors: [5.4], pane: 1.2, sill: 0.25, stock: 1 },
        { span: [8.75, 14.2], paint, board: '#2f4f8f', doors: [12.9], pane: 1.6, blind: '#2f5aa5', stock: 4 },
        { span: [14.25, 19.4], paint: ash, doors: [15.4], pane: 1.6, stock: 6 },
        { span: [19.45, 25.3], paint: '#5a3d30', doors: [23.9], pane: 1.5, stock: 2 },
      ],
      trim: (l) => {
        dressed(l)
        for (const x of groups)
          for (const y of [4.1, 6.9]) {
            k.box(x, y - 0.09, 0.05, 2.35, 0.16, 0.18, sand)
            k.box(x, y + 1.64, 0.04, 2.35, 0.16, 0.14, sand)
            for (const s of [-1.12, -0.36, 0.36, 1.12]) k.box(x + s, y + 0.77, 0.02, 0.1, 1.55, 0.1, sand)
          }
        for (const x of [4.4, 8.7, 13.3, 17.7, 21.7]) k.box(x, 6.45, 0.03, 0.42, 5.3, 0.08, sand)
      },
    })
    turn.slice(1).forEach((q, i) => {
      const p = turn[i],
        l = length(p, q)
      wall(k, p, q, [foot, top], brown, {
        trim: () => {
          dressed(l)
          if (i > 0 && i < 4)
            for (const y of [4.1, 6.9]) {
              lattice(k, opening(l / 2, l - 0.12, y, y + 1.55, -0.012), 1, 3, dim)
              k.box(l / 2, y - 0.09, 0.05, l, 0.16, 0.16, sand)
              k.box(l / 2, y + 1.64, 0.05, l, 0.16, 0.14, sand)
            }
          k.box(l / 2, 0.1, 0.05, l, 0.35, 0.12, paint)
          panel(k, l / 2, 1.5, 0.014, l, 2.6, glass)
          k.box(0, 1.5, 0.04, 0.09, 2.7, 0.09, paint)
          k.box(l / 2, 3.15, 0.08, l + 0.04, 0.7, 0.18, paint)
        },
      })
    })
    front(k, p7, p8, [foot, top], brown, {
      floors: floors([2, 6.6]).map((f) => ({ ...f, w: 1.1, look: [2, 3] as Vec2 })),
      trim: dressed,
    })
    for (const i of [2, 3, 4, 5, 6]) {
      const l = length(r[i], r[i + 1])
      front(k, r[i], r[i + 1], [foot, top], brown, {
        floors:
          l > 5
            ? [4.1, 6.9].map(
                (sill): Floor => ({
                  at: spread(Math.floor(l / 2.4), 0, l),
                  w: 1.1,
                  sill,
                  head: sill + 1.5,
                  look: [2, 2],
                  frame: dim,
                  flat: true,
                })
              )
            : [],
      })
    }
    wall(k, b, r[2], [3.4, top], brown)
    deck(k, [...turn, ...r.slice(1, 8)], top - 0.3)
    stacks(k, brown, [[24.6, 6, 9, 11.8, 4]])
  })

/** Nos 81, 83 and 85: a plain painted house and two with gables to the street. */
const nos81to85: Paint = (k, site) =>
  fronted(k, site, 12, (r, foot, lift) => {
    const [a, b]: Vec2[] = [
        [8, 0],
        [13.5, 0],
      ],
      w = r[0][0],
      blue = '#2c3b66',
      wine = '#5e2632'
    const deep = (x: number): Vec2 => [x + 0.15, x < 5 ? -11.8 : -9.4]
    front(k, r[12], a, [foot, 9.6], cream, {
      lift,
      floors: [
        { at: [2.5, 6.2], w: 1.35, sill: 4.6, head: 6.5, look: 2, frame: blue, ledge: blue },
        { at: [2.5, 6.2], w: 1.35, sill: 7.6, head: 8.9, look: 3, frame: blue, ledge: blue },
      ],
      shops: [
        {
          span: [0.1, 7.9],
          paint: blue,
          doors: [4],
          door: paint,
          pane: 2.9,
          sill: 0.7,
          stall: '#e4e4de',
          top: 3.7,
          stock: 2,
        },
      ],
      trim: (l) => band(k, l, 9.6, 0.16, 0.26, blue),
    })
    body(k, {
      plan: [r[12], a, deep(8), deep(0)],
      foot,
      roof: [
        [-0.03, 9.6],
        [0.5, 11.3],
        [1, 9.4],
      ],
      side: gault,
      left: foot,
      right: foot,
      rear: [
        { at: [2, 6], w: 1, sill: 4.4, head: 6 },
        { at: [2, 6], w: 1, sill: 7.4, head: 8.7 },
      ],
    })
    const house = (p: Vec2, q: Vec2, finish: string, shop: Parameters<typeof front>[5], frame: string) => {
      const l = q[0] - p[0],
        x = l / 2
      front(k, p, q, [foot, 10.2], finish, shop)
      // Steep front gable over the whole width
      k.at(p[0], 0, 0, 0, () => gablet(k, x, 10.2, 0.02, l - 0.3, 1.7, 9.4, finish, frame))
      body(k, {
        plan: [p, q, deep(q[0]), deep(p[0])],
        foot,
        roof: [
          [0, 10.15],
          [1, 10.15],
        ],
        side: dark,
        right: q === r[0] ? foot : undefined,
        rear: [{ at: [1.4, l - 1.4], w: 1, sill: 4.4, head: 6 }],
      })
    }
    const pair = [1.75, 3.7]
    house(
      a,
      b,
      cream,
      {
        lift,
        floors: [
          { at: pair, w: 0.95, sill: 4.6, head: 6.3, look: 1, ledge: false },
          { at: pair, w: 0.95, sill: 7.7, head: 9.2, look: 1, ledge: false },
        ],
        shops: [
          {
            span: [0.05, 5.45],
            paint: wine,
            doors: [3.9],
            pane: 0.8,
            rail: 2.2,
            sill: 0.45,
            stock: 7,
            blind: wine,
          },
        ],
        trim: () => {
          for (const y of [4.6, 7.7]) {
            for (const x of [0.95, 4.5]) k.box(x, y + 0.85, 0.05, 0.42, 1.6, 0.06, wine)
            // Balustrade in front of each pair of windows
            k.box(2.72, y + 0.05, 0.12, 3.1, 0.1, 0.24, paint)
            k.box(2.72, y + 0.62, 0.12, 3.1, 0.1, 0.24, paint)
            for (let i = 0; i < 11; i++) k.cyl(1.27 + i * 0.29, y + 0.33, 0.12, 0.05, 0.075, 0.5, paint, 6)
          }
        },
      },
      wine
    )
    const red = 'matte:#a9573f'
    house(
      b,
      r[0],
      dark,
      {
        lift,
        floors: [
          { at: [1.75, 2.7, 3.65], w: 0.75, sill: 4.6, head: 6.3, look: 1, over: 'flat', stone: red },
          { at: [1.75, 2.7, 3.65], w: 0.75, sill: 7.7, head: 9.2, look: 1, over: 'flat', stone: red },
        ],
        shops: [
          { span: [0.05, 5.35], paint: ink, board: paint, doors: [4.5], pane: 1.7, sill: 0.45, stock: 1 },
        ],
        trim: (l) => {
          for (const y of [4.35, 7.4]) band(k, l, y, 0.14, 0.05, red)
        },
      },
      paint
    )
    volume(k, {
      ring: [r[10], r[11], deep(4.3), [4.3, -14], r[8], r[9]].map(([x, z]): Vec2 => [x, z]),
      low: foot,
      top: 6,
      finish: dark,
      skip: [1],
      cap: stone,
    })
    volume(k, {
      ring: [deep(12.3), deep(16.7), r[3], r[4]],
      low: foot,
      top: 5.4,
      finish: dark,
      skip: [0],
      cap: stone,
    })
    stacks(k, dark, [
      [0.4, 4.6, 10, 12.8, 4],
      [8, 4.6, 10.4, 13, 5],
      [13.5, 4.6, 10.6, 13.2, 4],
    ])
  })

const link: Paint = (k, site) =>
  fronted(k, site, 0, (r, foot) => {
    front(k, r[0], r[1], [foot, 3.4], dark, {
      floors: [{ at: [2, 8.6], w: 1.2, sill: 1.1, head: 2.3, look: [2, 2] }],
      doors: [{ x: 5.2, w: 0.95, paint: ink, head: 2.1 }],
    })
    body(k, {
      plan: [r[0], r[1], r[2], r[3]],
      foot,
      roof: [
        [-0.03, 3.4],
        [1, 4],
      ],
      side: dark,
      left: foot,
      right: foot,
    })
  })

/** No. 93: dark brick with two storeys of windows in a steep slate slope. */
const no93: Paint = (k, site) =>
  fronted(k, site, 3, (r, foot, lift) => {
    const w = r[0][0],
      brick = 'brick:#a98a84'
    front(k, r[3], r[0], [foot, 8.6], brick, {
      lift,
      floors: [4.3, 6.7].map(
        (sill): Floor => ({
          at: spread(4, 0, w),
          w: 1.5,
          sill,
          head: sill + 1.4,
          look: [2, 1],
          frame: ink,
          ledge: brick,
        })
      ),
      shops: [{ span: [0.4, 7.4], paint: ink, doors: [4], pane: 1.6, sill: 0.35, stock: 5 }],
      doors: [{ x: 8.6, w: 1.2, paint: ink, head: 2.5, deep: 0.7 }],
      trim: (l) => band(k, l, 8.6, 0.16, 0.2, ink),
    })
    body(k, {
      plan: [r[3], r[0], r[1], r[2]],
      foot,
      roof: [
        [-0.01, 8.6],
        [0.09, 11.2],
        [0.3, 13.1],
        [0.7, 13.1],
        [1, 10],
      ],
      side: brick,
      left: foot,
      right: foot,
      rear: [4.3, 7].map(
        (sill): Floor => ({ at: spread(4, 0, w), w: 1.4, sill, head: sill + 1.4, look: [2, 1], frame: ink })
      ),
    })
    for (const x of spread(3, 0, w))
      dormer(k, [x, 9.1, -0.3], [1.7, 1.4, 1.5], { look: [2, 1], frame: ink, cheek: zinc })
  })

/** Hobbs House: brick with iron balconies either side of a stone porch. */
const hobbsHouse: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const eaves = 10.3,
      porch = 10.2
    const range = (p: Vec2, q: Vec2, xs: number[], hole?: number) =>
      front(k, p, q, [foot, eaves], buff, {
        lift,
        floors: [
          { at: xs, w: 1.3, sill: 0.7, head: 2.7, look: 3, over: 'splay' },
          { at: xs, w: 1.4, sill: 3.55, head: 5.9, look: [2, 3], over: 'splay', ledge: false },
          { at: xs, w: 1.4, sill: 6.8, head: 9, look: [2, 3], over: 'splay', ledge: false },
          ...(hole
            ? [
                { at: [hole], w: 1.2, sill: 4.2, head: 5.9, look: 3 as const, over: 'splay' as const },
                { at: [hole], w: 1.2, sill: 7.2, head: 9, look: 3 as const, over: 'splay' as const },
              ]
            : []),
        ],
        doors: hole ? [{ x: hole, w: 1.15, paint: '#2d4c86', head: 2.45, deep: 0.3 }] : [],
        trim: (l) => {
          band(k, l, eaves, 0.24, 0.34, paint)
          for (const x of xs)
            for (const y of [3.45, 6.7]) {
              k.box(x, y - 0.05, 0.45, 2.3, 0.1, 0.9, ink)
              k.at(x - 1.12, 0, 0.86, 0, () => railings(k, 2.24, y, 0.95, 0.2))
              for (const s of [-1, 1]) {
                k.at(x + s * 1.12, 0, 0.86, Math.PI / 2, () => railings(k, 0.84, y, 0.95, 0.28))
                k.rod(x + s * 1.05, y - 0.7, 0.03, x + s * 1.05, y - 0.08, 0.8, 0.03, ink, 5)
              }
            }
        },
      })
    range(r[1], r[2], [1.9, 5.4, 13.2 - 0.4], porch - 1.2)
    range(r[2], r[3], [3.4])
    // Porch of square pillars
    k.at(porch - 1.2, 0, 0, 0, () => {
      for (const s of [-1, 1]) for (const z of [0.12, 0.72]) k.box(s * 1.05, 1.4, z, 0.3, 2.9, 0.3, stone)
      k.box(0, 3, 0.45, 2.7, 0.42, 0.98, stone)
      k.box(0, 3.24, 0.45, 2.9, 0.12, 1.1, stone)
      k.box(0, 0.03, 0.45, 2.4, 0.16, 0.95, stone)
    })
    wall(k, r[3], r[4], [foot, eaves], buff)
    front(k, r[4], r[0], [foot, eaves], buff, {
      floors: [1, 4, 7.1].map(
        (sill): Floor => ({ at: spread(6, 0, 18.3), w: 1.1, sill, head: sill + 1.7, look: 2, flat: true })
      ),
    })
    wall(k, r[0], r[1], [foot, eaves], buff)
    // Slate slopes on every side of a flat top
    const c = r.reduce<Vec2>((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5], [0, 0]),
      crown = r.map((p): Vec2 => mid(p, c, 0.24))
    r.forEach((p, i) => {
      const j = (i + 1) % 5
      sheet(
        k,
        [
          [p[0], eaves + 0.1, p[1]],
          [r[j][0], eaves + 0.1, r[j][1]],
          [crown[j][0], 12.7, crown[j][1]],
          [crown[i][0], 12.7, crown[i][1]],
        ],
        slate
      )
    })
    deck(k, crown, 12.7)
    for (const x of [2.6, 6.4, 12.4, 16.6]) dormer(k, [x, 10.55, -0.3], [1.5, 1.5, 1.6], { look: [2, 2] })
  })

const annexe: Paint = (k, site) =>
  fronted(k, site, 0, (r, foot) => {
    front(k, r[0], r[1], [foot, 3.2], buff, {
      floors: [{ at: [2, 6, 11.8], w: 1.3, sill: 1, head: 2.4, look: [2, 2] }],
      doors: [{ x: 9, w: 0.95, paint: '#2d4c86', head: 2.1 }],
    })
    body(k, {
      plan: [r[0], r[1], r[2], r[3]],
      foot,
      roof: [
        [-0.06, 3.1],
        [0.5, 4.5],
        [1.06, 3.1],
      ],
      side: buff,
      left: foot,
      right: foot,
      rear: [{ at: [3, 7, 11], w: 1.2, sill: 1, head: 2.2 }],
    })
  })

/** Nos 12 to 17 Regent Terrace: brick houses over basements, the southern pair lower. */
const nos12to17: Paint = (k, site) =>
  fronted(k, site, 7, (r, foot, lift) => {
    const cut = 9.2,
      s: Vec2 = [cut, 0],
      doors = ['#2f4d6e', '#6e2a2f', '#2f4a3c', ink]
    const unit = (l: number, e: number, tone: string, eaves: number, i: number) => {
      const w = e - l,
        three = eaves > 8
      front(k, [l, 0], [e, 0], [foot, eaves], tone, {
        lift,
        floors: [
          { at: [w * 0.66], w: 1.15, sill: 0.95, head: 2.75, look: 3, over: 'splay' },
          { at: [w * 0.25, w * 0.72], w: 1, sill: 3.7, head: 5.3, look: 3, over: 'splay' },
          ...(three
            ? [
                {
                  at: [w * 0.25, w * 0.72],
                  w: 1,
                  sill: 6.4,
                  head: 7.8,
                  look: 3 as const,
                  over: 'splay' as const,
                },
              ]
            : []),
        ],
        doors: [{ x: w * 0.22, w: 0.95, paint: doors[i % 4], head: 2.6, deep: 0.2 }],
        trim: () => {
          band(k, w, eaves, 0.14, 0.24, ink)
          k.box(w * 0.22, 2.72, 0.05, 1.4, 0.16, 0.16, paint)
          for (const s of [-1, 1]) k.box(w * 0.22 + s * 0.6, 1.3, 0.03, 0.16, 2.7, 0.1, paint)
          k.box(w * 0.22, 0.02, 0.2, 1.2, 0.14, 0.4, stone)
        },
      })
    }
    unit(0, 4.6, 'paintedStock:#efe9da', 6.4, 0)
    unit(4.6, cut, gault, 6.4, 1)
    const n = 4,
      wide = (r[8][0] - cut) / n
    for (let i = 0; i < n; i++)
      unit(cut + i * wide, cut + (i + 1) * wide, i === 2 ? 'paintedStock:#efe9da' : gault, 8.7, i + 2)
    body(k, {
      plan: [r[7], s, [cut, -8.9], r[6]],
      foot,
      roof: [
        [-0.03, 6.4],
        [0.45, 8.2],
        [1, 6],
      ],
      side: gault,
      left: foot,
      rear: [{ at: spread(4, 0, 9), w: 1, sill: 3.7, head: 5 }],
    })
    body(k, {
      plan: [s, r[8], r[1], [cut, -9.4]],
      foot,
      roof: [
        [-0.03, 8.7],
        [0.5, 10.7],
        [1, 8.6],
      ],
      side: gault,
      left: 6,
      right: foot,
      rear: [
        { at: spread(7, 0, 17), w: 1, sill: 3.7, head: 5.2 },
        { at: spread(7, 0, 17), w: 1, sill: 6.4, head: 7.7 },
      ],
    })
    volume(k, {
      ring: [[4.4, -8.9], [15.8, -9.4], r[3], r[4]],
      low: foot,
      top: 3.1,
      finish: gault,
      skip: [0],
      cap: stone,
    })
    volume(k, {
      ring: [r[9], r[10], r[11], r[0], r[1]],
      low: foot,
      top: 3.4,
      finish: gault,
      skip: [4],
      cap: stone,
    })
    stacks(k, gault, [
      [0.4, 3.8, 7.2, 9.6, 3],
      [cut + 0.4, 4.6, 9.6, 12.2, 4],
      [cut + wide * 1.5 - 1.2, 4.6, 9.8, 12.2, 4],
      [cut + wide * 2.65, 4.6, 9.8, 12.2, 4],
      [r[8][0] - 0.4, 4.6, 9.6, 12.2, 4],
    ])
    for (let i = 0; i < n; i++) dormer(k, [cut + (i + 0.55) * wide, 9.15, -1.3], [1.2, 1.05, 1.7])
  })

/** Verdigris railings, lamps and paving between the University Arms and the path over the Piece. */
function* forecourt(k: Kit) {
  const flags = 'flags:#cdc3b0'
  terrain(k, () => pave(k, [...hotelRail.flat(), ...[...hotelWall].reverse()], 0.012, flags))
  yield
  for (const line of hotelRail)
    for (const _ of alongParts(k, line, 2.4, (w) => {
      for (const y of [0.16, 1.05]) k.box(0, y, 0, w, 0.05, 0.05, green)
      k.box(0, 0.05, 0, w, 0.18, 0.2, stone)
      const n = Math.round(w / 0.3)
      for (let i = 0; i < n; i++) k.box(((i + 0.5) / n - 0.5) * w, 0.62, 0, 0.025, 1.05, 0.025, green)
      k.box(-w / 2, 0.62, 0, 0.07, 1.2, 0.07, green)
    }))
      yield
  for (const [x, z] of hotelLamps)
    terrain(k, () =>
      k.at(x, 0, z, 0, () => {
        k.cyl(0, 0.35, 0, 0.13, 0.2, 0.7, green, 8)
        k.cyl(0, 1.75, 0, 0.055, 0.085, 2.2, green, 8)
        k.cyl(0, 2.9, 0, 0.16, 0.08, 0.14, green, 8)
        k.ball(0, 3.18, 0, 0.23, 0.25, 0.23, 'light:#f3efe2')
        k.cyl(0, 3.48, 0, 0.02, 0.13, 0.16, green, 8)
      })
    )
}

export default {
  paint: forecourt,
  homes: {
    w137151163: hotel,
    w137151165: nos43to45,
    w192113342: terraceHouse,
    w137151151: nos47to53,
    w137151176: nos55to57,
    w137151152: ravenscroft,
    w137151162: nos63to65,
    w137151161: no67,
    w137151158: essexHouse,
    w137151157: nos75to79,
    w137151171: nos81to85,
    w137151169: link,
    w1216816175: no93,
    w137151175: hobbsHouse,
    w137151166: annexe,
    w137151156: nos12to17,
  },
} satisfies Place
