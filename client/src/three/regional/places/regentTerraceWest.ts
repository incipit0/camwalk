import type { Feature, Vec2 } from '../../../geo'
import { opening, panel } from '../../blocks/botolphMasonry'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { sheet } from '../placeParts'
import {
  ash,
  band,
  body,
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
  lead,
  paint,
  parapet,
  slate,
  spread,
  stacks,
  stone,
  tile,
  white,
  zinc,
  type Plan,
} from '../regentTerraceParts'
import {
  ellipse,
  arch,
  deck,
  downpipe,
  floor,
  fronted,
  glass,
  lattice,
  ribbon,
  spandrel,
  volume,
  wall,
} from '../regentShopParts'

// West side of Regent Street from No. 38 to Lensfield Road, and a cottage in Lensfield Road.
// Numbers run down from left to right, as the fronts face east. Outlines: OpenStreetMap.
// Eaves, ridges and roof steps: Environment Agency 1 m lidar, flown 11 December 2019.
// Fronts: Geograph 3237888 to 3238315 (22 November 2012), 4791158 to 4791168 (18 April 2015),
// 6020963 (29 August 2018), 6690287 to 6690309 (1 September 2020) and 7061655 to 7061681
// (June 2021). Nos 78 to 80 and 112 to 116 also from Wikimedia Commons, 20 April 2022.
// Ages and listing: Historic Core Appraisal, Regent Street, 2016.
// https://www.greatercambridgeplanning.org/media/1539/historic-core-appraisal-2016-regent-street.pdf
// Estimated: window sizes, every rear wall, the goods in the windows, and paint colours
// that changed after the photographs. Fascias are blank, because no source from 2025 or
// later names the tenants.
const red = '#8e2630',
  navy = '#2f4a7c',
  bronze = 'metal:#3a3633',
  render = '#efede6'
type Paint = (k: Kit, site: Feature) => void
/** Main plan of a building whose corners start at the street wall. */
const four = (r: Vec2[], a: number, b: number, c: number, d: number): Plan => [r[a], r[b], r[c], r[d]]

type Point = [number, number, number]

/** Nos 38 to 62: buff brick piers, dark metal oriels and a passage to the college. */
const battcock: Paint = (k, site) =>
  fronted(k, site, 20, (r, foot, lift) => {
    const eaves = 13.4,
      ridge = 16.9,
      metal = 'metal:#54585a'
    const street = (p: Vec2, q: Vec2, n: number, shut: number[] = []) => {
      const w = Math.hypot(q[0] - p[0], q[1] - p[1]),
        bay = w / n
      const xs = spread(n, 0, w)
      const oriel = xs.filter((_, i) => i % 2 === 1 && !shut.includes(i)),
        plain = xs.filter((x) => !oriel.includes(x))
      front(k, p, q, [foot, eaves], buff, {
        lift,
        floors: [4.3, 7.4, 10.5].flatMap((sill) =>
          (sill > 10 ? [xs] : [plain]).map((at) => ({
            at,
            w: bay - 1.15,
            sill,
            head: sill + 1.95,
            look: [3, 1] as Vec2,
            frame: bronze,
            ledge: false as const,
            deep: 0.25,
            thin: true,
          }))
        ),
        shops: [
          {
            span: [0.1, w - 0.1],
            paint: '#3b3835',
            doors: xs.filter((_, i) => i % 3 === 1),
            head: 3,
            top: 3.8,
            pier: 0.4,
            piers: stone,
            stock: n,
          },
        ],
        trim: () => {
          for (const x of oriel) {
            // Two storeys of glass in a metal frame, standing out from the wall
            k.box(x, 4.15, 0.36, bay - 0.7, 0.24, 0.72, bronze)
            k.box(x, 9.85, 0.36, bay - 0.7, 0.24, 0.72, bronze)
            k.box(x, 7.05, 0.35, bay - 0.8, 0.5, 0.7, bronze)
            for (const y of [5.55, 8.5]) {
              panel(k, x, y, 0.66, bay - 0.9, 2.6, glass)
              for (const s of [-1, 1]) {
                k.at(x + (s * (bay - 0.9)) / 2, 0, 0.33, (s * Math.PI) / 2, () =>
                  panel(k, 0, y, 0, 0.66, 2.6, glass)
                )
                k.box(x + s * (bay / 2 - 0.45), y, 0.66, 0.09, 2.6, 0.09, bronze)
                k.box(x + s * (bay / 6 - 0.15), y, 0.67, 0.06, 2.6, 0.06, bronze)
              }
            }
          }
          for (let i = 0; i <= n; i++)
            k.box(
              Math.min(w - 0.3, Math.max(0.3, i * bay)),
              (3.9 + eaves) / 2,
              0.06,
              0.24,
              eaves - 3.9,
              0.12,
              buff
            )
          band(k, w, eaves + 0.1, 0.36, 0.75, metal)
        },
      })
    }
    street(r[15], r[16], 6)
    street(r[20], r[21], 8)
    // Set-back front between them, with the passage under a metal bridge
    const at = -8.63 - r[17][0],
      wide = 3.6,
      span = r[19][0] - r[17][0]
    front(k, [r[17][0], r[17][1]], [r[19][0], r[17][1]], [3.7, 11.5], buff, {
      floors: [4.3, 7.4].map((sill) => ({
        at: spread(5, 0, span),
        w: 2.1,
        sill,
        head: sill + 1.95,
        look: [3, 1] as Vec2,
        frame: bronze,
        ledge: false as const,
        deep: 0.25,
        thin: true,
      })),
      trim: (w) => band(k, w, 11.6, 0.3, 0.4, metal),
    })
    for (const [l, t] of [
      [0, at - wide / 2],
      [at + wide / 2, span],
    ])
      k.at(r[17][0], 0, r[17][1], 0, () =>
        front(k, [l, 0], [t, 0], [foot, 3.7], buff, {
          lift,
          shops: [
            {
              span: [0.1, t - l - 0.1],
              paint: '#3b3835',
              doors: [(t - l) / 2],
              head: 3,
              top: 3.7,
              stock: l > 1 ? 2 : 5,
            },
          ],
        })
      )
    const [near, far] = [r[17][1], r[2][1]]
    for (const s of [-1, 1]) {
      const x = -8.63 + (s * wide) / 2
      const [p, q]: Vec2[] = [
        [x, near],
        [x, far],
      ]
      wall(k, s < 0 ? p : q, s < 0 ? q : p, [foot, 3.7], buff)
    }
    const [pl, pr] = [-8.63 - wide / 2, -8.63 + wide / 2]
    sheet(
      k,
      [
        [pl, 3.7, far],
        [pr, 3.7, far],
        [pr, 3.7, near],
        [pl, 3.7, near],
      ],
      '#cfcac0'
    )
    floor(k, lift, [-8.63 - wide / 2, -8.63 + wide / 2], [near, far], 'asphalt:#8d8f90')
    k.box(-8.63, 4.05, near + 0.75, wide + 6, 0.5, 1.5, bronze)
    for (const x of [-11.6, -5.7]) k.box(x, 1.9, near + 1.35, 0.14, 4, 0.14, bronze)

    // Ends and court walls
    for (const [i, low, high] of [
      [14, foot, eaves],
      [16, foot, eaves],
      [19, foot, eaves],
      [21, 9.8, eaves],
    ])
      wall(k, r[i], r[(i + 1) % r.length], [low, high], buff)
    const quiet = (p: Vec2, q: Vec2, high: number, from = foot) => {
      const w = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = Math.floor(w / 3.1)
      front(k, p, q, [from, high], buff, {
        floors:
          n && high > 5
            ? [1.1, 4.5, 7.6, 10.7]
                .filter((y) => y > from && y + 2 < high)
                .map((sill) => ({
                  at: spread(n, 0, w),
                  w: 1.3,
                  sill,
                  head: sill + 1.7,
                  flat: true,
                  look: [2, 1] as Vec2,
                  frame: bronze,
                }))
            : [],
      })
    }
    quiet(r[22], r[0], eaves)
    quiet(r[0], r[1], eaves)
    quiet(r[1], [-8.63 + wide / 2, r[1][1]], eaves)
    quiet([-8.63 - wide / 2, r[3][1]], r[3], eaves)
    quiet([-8.63 + wide / 2, r[2][1]], [-8.63 - wide / 2, r[2][1]], eaves, 3.7)
    quiet(r[3], r[4], eaves)
    quiet(r[4], r[5], eaves)
    volume(k, {
      ring: [r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12]],
      low: foot,
      top: 14.4,
      finish: buff,
      skip: [7],
      cap: metal,
    })
    quiet(r[12], r[13], eaves)
    quiet(r[13], r[14], eaves)
    // Two long metal slopes, with a level roof and an attic wall over the recess
    const [l, t] = [r[14][0] - 0.1, r[22][0] + 0.1],
      [face, back, crest] = [0.55, r[22][1] - 0.25, -6.9]
    const slope = (a: number, b: number, z: number) =>
      sheet(
        k,
        [
          [a, eaves + 0.25, z],
          [b, eaves + 0.25, z],
          [b, ridge, crest],
          [a, ridge, crest],
        ],
        metal
      )
    slope(l, r[16][0], face)
    slope(r[20][0], t, face)
    sheet(
      k,
      [
        [t, eaves, back],
        [l, eaves, back],
        [l, ridge, crest],
        [t, ridge, crest],
      ],
      metal
    )
    front(k, [r[16][0], -5.6], [0, -5.6], [11.4, 16.4], metal, {
      floors: [
        { at: spread(5, 0, 17), w: 2.4, sill: 12.2, head: 14, look: [3, 1], frame: bronze, ledge: false },
      ],
    })
    deck(k, [r[17], [0, r[17][1]], [0, -5.6], [r[16][0], -5.6]], 11.45, felt)
    for (const x of [l, r[16][0], 0, t])
      for (const s of [-1, 1]) {
        const c: [Point, Point, Point] = [
          [x, eaves, back],
          [x, eaves, face],
          [x, ridge, crest],
        ]
        k.tri(...(s > 0 ? c : ([c[2], c[1], c[0]] as typeof c)), metal)
      }
  })

const nos64to66: Paint = (k, site) =>
  fronted(k, site, 2, (r, foot, lift) => {
    const xs = [2.6, 6.6, 11.4, 15.3]
    front(k, r[2], r[3], [foot, 10], dark, {
      lift,
      floors: [
        { at: xs, w: 1.1, sill: 4.6, head: 6.6, look: 3, over: 'splay', stone: 'stock:#b9ad97' },
        { at: xs, w: 1.1, sill: 7.6, head: 9, look: 2, over: 'splay', stone: 'stock:#b9ad97' },
      ],
      shops: [
        { span: [0, 9], paint: ash, doors: [6.4], pane: 1.5, sill: 0.25, stock: 1 },
        {
          span: [9.1, 18.1],
          paint: paint,
          board: '#5b4a78',
          doors: [16.6],
          pane: 0.55,
          rail: 1.7,
          sill: 0.45,
          stock: 3,
        },
      ],
      trim: () => downpipe(k, 9.05, 3.6, 9.4),
    })
    cope(k, r[2], r[3], 10)
    body(k, {
      plan: four(r, 2, 3, 4, 0),
      foot,
      roof: parapet(10, 10.7, 7.7, 0.45),
      side: dark,
      left: foot,
      right: 7.4,
      rear: [{ at: spread(5, 0, 18.3), w: 1.1, sill: 4.4, head: 6.1, look: 1 }],
    })
    stacks(k, dark, [[9, 5.2, 9.6, 12, 4]])
  })

const no68: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    front(k, r[1], r[2], [foot, 7.8], gault, {
      lift,
      floors: [{ at: [1.7, 4.1], w: 0.95, sill: 4.5, head: 6.5, look: 3 }],
      shops: [
        {
          span: [1, 5],
          paint,
          doors: [2.5],
          door: paint,
          sill: 0.35,
          head: 2.6,
          top: 3,
          pane: 1,
          board: gault,
          piers: gault,
          stock: 2,
        },
      ],
      trim: () => k.box(3, 3.65, 0.06, 2.9, 0.75, 0.08, '#5c4034'),
    })
    cope(k, r[1], r[2], 7.8)
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [0, 7.8],
        [0.04, 7.8],
        [0.04, 7.5],
        [1, 7.4],
      ],
      side: gault,
      rear: [{ at: [1.5, 4.2], w: 1, sill: 4.3, head: 6 }],
    })
  })

const no70: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const xs = [1.7, 4.8, 7.7]
    front(k, r[1], r[2], [foot, 10.6], dark, {
      lift,
      floors: [
        { at: xs, w: 1.15, sill: 4.5, head: 6.7, look: 3 },
        { at: xs, w: 1.15, sill: 7.8, head: 9.2, look: 2 },
      ],
      shops: [
        {
          span: [0.1, 9.2],
          paint,
          doors: [1.1, 7.6],
          door: ink,
          piers: ash,
          rail: 2.3,
          sill: 0.3,
          head: 2.95,
          top: 3.75,
          pane: 1.9,
          stock: 4,
        },
      ],
    })
    cope(k, r[1], r[2], 10.6)
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: parapet(10.6, 11.8, 9.3),
      side: dark,
      left: 9.4,
      right: 7.4,
      rear: [{ at: [2, 4.7, 7.4], w: 1.1, sill: 4.4, head: 6.1 }],
    })
    stacks(k, dark, [[9, 4.5, 10.2, 13, 4]])
  })

/** Nos 72 to 76: cream brick, red dressings and four gables. */
const gables: Paint = (k, site) =>
  fronted(k, site, 3, (r, foot, lift) => {
    const jamb = 'matte:#a9573f',
      eaves = 9.5
    const parts: [Vec2, Vec2, number[], number][] = [
      [r[3], r[4], [1.6, 4.7], 1.5],
      [r[4], r[5], [2.3, 7.1], 2.3],
    ]
    parts.forEach(([p, q, xs, w], i) => {
      front(k, p, q, [foot, eaves], gault, {
        lift,
        floors: [
          {
            at: xs,
            w,
            sill: 4.5,
            head: 6.6,
            look: i ? [3, 2] : [2, 2],
            over: 'flat',
            stone: i ? paint : jamb,
            ledge: i ? paint : stone,
          },
          { at: xs, w: w - 0.3, sill: 7.9, head: 9.45, look: [2, 2], ledge: i ? paint : stone },
        ],
        shops: i
          ? [{ span: [0, 9.6], paint: ink, doors: [1, 8.5], pane: 2.6, sill: 0.6, stock: 1 }]
          : [
              { span: [0, 3.1], paint: navy, doors: [0.9], pane: 0.7, stock: 0 },
              { span: [3.15, 6.3], paint: ink, board: '#6e2630', doors: [5.4], pane: 0.8, stock: 2 },
            ],
        trim: (len) => {
          for (const x of xs)
            for (const [y, h, half] of [
              [5.55, 2.1, w / 2 + 0.1],
              [8.7, 1.5, w / 2 - 0.05],
            ])
              for (const s of [-1, 1]) panel(k, x + s * half, y, 0.01, 0.2, h, jamb)
          band(k, len, eaves - 0.18, 0.34, 0.14, jamb)
          for (const x of xs) {
            panel(k, x, eaves + 0.25, 0.02, w + 0.5, 0.52, gault)
            gablet(k, x, eaves + 0.5, 0.02, w + 0.8, (w + 0.8) * 0.42, 4.2, gault, ink)
          }
        },
      })
    })
    const roof: Vec2[] = [
      [-0.02, eaves - 0.05],
      [0.42, 10.8],
      [0.72, 9.6],
      [1, 9.5],
    ]
    body(k, {
      plan: four(r, 3, 4, 1, 2),
      foot,
      roof: [
        [-0.04, eaves - 0.05],
        [0.8, 10.8],
        [1, 10.3],
      ],
      side: gault,
      left: 8.4,
      rear: [{ at: [1.8, 4.6], w: 1.1, sill: 4.4, head: 6.1 }],
    })
    body(k, {
      plan: four(r, 4, 5, 6, 0),
      foot,
      roof,
      side: gault,
      left: foot,
      right: foot,
      rear: [{ at: [2, 5, 8], w: 1.1, sill: 4.4, head: 6.1 }],
    })
    stacks(k, gault, [
      [6.3, 3.4, 9.5, 12.9, 4],
      [15.6, 4.4, 9.8, 12.8, 4],
    ])
  })

/** Nos 78 to 80, Grade II: white brick over a Regency shopfront with two bow windows. */
const bows: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const top = 3.6
    front(k, r[1], r[2], [top - 0.4, 8.8], white, {
      floors: [
        { at: [2.4, 6.8], w: 0.95, sill: 4.4, head: 6, look: 2, frame: ink, ledge: ink },
        { at: [2.4, 6.8], w: 0.95, sill: 7, head: 8.3, look: 2, frame: ink, ledge: ink },
      ],
      trim: (w) => {
        band(k, w, 8.78, 0.16, 0.2, ink)
        downpipe(k, 4.55, 3.7, 8.7)
      },
    })
    const door = { x: 4.5, w: 1, paint: ink, head: 2.5, deep: 0.6 }
    front(k, r[1], r[2], [foot, top - 0.4], ink, { lift, doors: [door] })
    for (const x of [2.15, 6.85]) {
      // Shallow bow of narrow panes on a panelled base
      const n = 7,
        half = 1.45,
        at = (i: number): Vec2 => [x + (i / n - 0.5) * 2 * half, 0.12 + 0.42 * (1 - (2 * (i / n) - 1) ** 2)]
      for (let i = 0; i < n; i++) {
        const p = at(i),
          q = at(i + 1)
        wall(k, p, q, [0.02, 0.6], ink)
        wall(k, p, q, [0.6, 2.75], glass)
        wall(k, p, q, [2.75, 3.3], ink)
        k.box(p[0], 1.68, p[1], 0.05, 2.2, 0.06, ink)
      }
      k.box(at(n)[0], 1.68, at(n)[1], 0.05, 2.2, 0.06, ink)
      const lid: Vec2[] = Array.from({ length: n + 1 }, (_, i) => at(i))
      deck(k, [...lid, [x + half, 0], [x - half, 0]], 3.3, ink)
      deck(k, [...lid, [x + half, 0], [x - half, 0]], 0.62, '#8a6a4a')
      for (let i = 1; i < n; i++)
        panel(k, at(i)[0], 0.95, 0.2, 0.26, 0.5, ['#8b5b36', '#b08a4e', '#5b4636'][i % 3])
    }
    for (const s of [-1, 1]) k.box(4.5 + s * 0.72, 1.4, 0.1, 0.22, 2.8, 0.2, ink)
    k.box(4.5, 2.95, 0.2, 1.9, 0.26, 0.4, ink)
    gablet(k, 4.5, 3.1, 0.24, 1.9, 0.5, 0.24, ink, ink, ink)
    for (const [l, e] of [
      [0, 3.5],
      [5.5, 9],
    ])
      k.box((l + e) / 2, 3.42, 0.3, e - l, 0.24, 0.6, ink)
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [-0.05, 8.75],
        [0.5, 10.5],
        [1, 8.7],
      ],
      side: white,
      left: foot,
      right: 8.4,
      rear: [{ at: [2.4, 6.6], w: 1, sill: 4.4, head: 6 }],
    })
    stacks(k, dark, [
      [0.5, 3.4, 9.5, 12.2, 4],
      [8.6, 3.4, 9.5, 12.2, 4],
    ])
  })

const nos82to84: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const xs = [1.7, 4.5, 7.8, 10.6]
    front(k, r[1], r[2], [foot, 9.7], dark, {
      lift,
      floors: [
        { at: xs, w: 1, sill: 4.4, head: 6.1, look: 2 },
        { at: xs, w: 1, sill: 7.1, head: 8.4, look: 2 },
      ],
      shops: [
        { span: [0, 6], paint: red, doors: [4.6], pane: 0.75, rail: 2.3, sill: 0.5, stock: 5 },
        { span: [6.9, 12.2], paint: '#e6dcbf', board: ink, doors: [11.2], pane: 1.9, stock: 1 },
      ],
      doors: [{ x: 6.45, w: 0.8, paint: ink, head: 2.4 }],
      trim: () => {
        // Low iron balcony along the fascias, with a ball at each end
        for (const [l, e] of [
          [0.15, 5.9],
          [7, 12.1],
        ]) {
          for (const y of [3.7, 4.15]) k.box((l + e) / 2, y, 0.28, e - l, 0.035, 0.035, ink)
          for (let x = l; x < e - 0.2; x += 0.42) {
            k.rod(x, 3.7, 0.28, x + 0.42, 4.15, 0.28, 0.012, ink, 4)
            k.rod(x + 0.42, 3.7, 0.28, x, 4.15, 0.28, 0.012, ink, 4)
          }
          for (const x of [l, e]) {
            k.box(x, 3.95, 0.2, 0.16, 0.7, 0.2, l < 1 ? red : '#e6dcbf')
            k.ball(x, 4.42, 0.2, 0.13, 0.13, 0.13, l < 1 ? red : '#e6dcbf')
          }
        }
        k.cyl(9.2, 5.3, 0.03, 0.25, 0.25, 0.05, '#2f5fa8', 16, Math.PI / 2)
      },
    })
    cope(k, r[1], r[2], 9.7)
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: parapet(9.7, 10.5, 8.8),
      side: dark,
      right: 8.6,
      rear: [{ at: spread(4, 0, 12), w: 1, sill: 4.4, head: 6 }],
    })
    stacks(k, dark, [[6.1, 3.4, 9.6, 11.9, 5]])
  })

const no86: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    front(k, r[1], r[2], [foot, 10], dark, {
      lift,
      floors: [
        { at: [1.6, 4.2], w: 1.35, sill: 4.3, head: 6.4, look: 3 },
        { at: [1.6, 4.2], w: 1.35, sill: 7.5, head: 8.9, look: 2 },
      ],
      shops: [
        {
          span: [0, 5.8],
          paint: ash,
          doors: [4.5],
          door: '#7a5c42',
          stall: '#7a5c42',
          sill: 0.8,
          pane: 1.5,
          stock: 3,
        },
      ],
      trim: (w) => band(k, w, 9.98, 0.13, 0.22, ink),
    })
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [-0.04, 9.95],
        [0.5, 11.2],
        [1, 9.8],
      ],
      side: dark,
      right: 8.6,
      left: 9.8,
      rear: [{ at: [1.6, 4.2], w: 1.1, sill: 4.4, head: 6 }],
    })
    stacks(k, dark, [[5.5, 3.2, 9.5, 13, 3]])
  })

const no88: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const orange = '#c4672c'
    front(k, r[1], r[2], [foot, 11.3], dark, {
      lift,
      floors: [{ at: [2.1, 6.5], w: 1.15, sill: 8.2, head: 9.8, look: 2, over: 'flat', stone: paint }],
      shops: [
        {
          span: [0, 8.7],
          paint: orange,
          board: '#4d6f9a',
          doors: [2.6, 7.6],
          pane: 0.62,
          rail: 1.7,
          sill: 0.45,
          stock: 6,
        },
      ],
      trim: (w) => {
        // White box bays with small top lights
        for (const x of [2.1, 6.5]) {
          k.box(x, 5.5, 0.27, 2.5, 3, 0.54, paint)
          lattice(k, opening(x, 2.3, 4.6, 6.75, -0.545), 4, 2)
          for (const s of [-1, 1])
            k.at(x + s * 1.25, 0, 0.27, (s * Math.PI) / 2, () =>
              lattice(k, opening(0, 0.44, 4.6, 6.75, -0.005), 1, 2)
            )
          k.box(x, 7.05, 0.3, 2.7, 0.12, 0.66, lead)
        }
        band(k, w, 11.05, 0.2, 0.18, 'stock:#b9ad97')
        band(k, w, 11.3, 0.24, 0.4, ink)
      },
    })
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [-0.04, 11.35],
        [0.5, 12.7],
        [1, 11.2],
      ],
      side: dark,
      left: 9.6,
      right: foot,
      rear: [
        { at: [2, 6.2], w: 1.1, sill: 4.4, head: 6 },
        { at: [2, 6.2], w: 1.1, sill: 8, head: 9.5 },
      ],
    })
    stacks(k, dark, [
      [0.4, 4.2, 11.4, 14, 4],
      [8.2, 4.2, 11.4, 14, 4],
    ])
  })

/** Nos 90 to 92: pale concrete panels, long window strips and a zinc attic. */
const strips: Paint = (k, site) =>
  fronted(k, site, 5, (r, foot, lift) => {
    const clad = 'concrete:#dcdad2',
      w = r[6][0],
      split = 6.2,
      frame = '#e9ebea'
    front(k, r[5], r[6], [3.6, 11.2], clad, {
      floors: [
        { at: [split / 2 + 0.1], w: split - 0.6, sill: 4.4, head: 6.1, look: [6, 2], frame, ledge: false },
        { at: [w / 2], w: w - 0.8, sill: 8, head: 9.6, look: [16, 2], frame, ledge: false },
      ],
      trim: () => {
        const x = (split + w) / 2,
          wide = w - split - 0.1
        k.box(x, 3.95, 0.45, wide, 0.7, 0.9, clad)
        k.box(x, 6.6, 0.45, wide, 0.7, 0.9, clad)
        k.box(x, 5.25, 0.38, wide - 0.1, 2, 0.76, glass)
        lattice(k, opening(x, wide, 4.3, 6.25, -0.84), 9, 2, frame)
        for (let i = 1; i < 7; i++) panel(k, (i * w) / 7, 10.4, 0.006, 0.03, 1.5, '#b5b3ab')
      },
    })
    front(k, r[5], r[6], [foot, 3.6], clad, {
      lift,
      shops: [
        { span: [0.15, 7.3], paint: '#5d4a3b', board: '#b9ab90', doors: [2.4], pane: 1.9, sill: 0.3, stock: 2 },
        { span: [10.6, 16.6], paint: '#3f3631', doors: [15.2], pane: 2.2, sill: 0.5, stock: 6 },
      ],
      doors: [{ x: 8.9, w: 1.5, paint: ash, deep: 1.1, head: 2.6 }],
      trim: () => k.box(10.2, 1.55, 0.6, 0.42, 3.5, 0.42, clad),
    })
    const ring = r
    volume(k, { ring, low: foot, top: 11.2, finish: clad, skip: [5], over: { 4: 9.6 } })
    deck(k, ring, 11.2)
    // Attic behind the parapet
    const attic: Vec2[] = [
      [0.4, -1.4],
      [w - 0.4, -1.4],
      [w - 0.4, -9],
      [0.4, -9],
    ]
    volume(k, { ring: attic, low: 11.2, top: 13.2, finish: zinc })
    deck(k, attic, 13.2)
    for (const [l, e] of [
      [0.7, 5.8],
      [6.4, 11.4],
      [12, w - 0.7],
    ]) {
      k.box((l + e) / 2, 12.7, -1.15, e - l, 1, 0.7, zinc)
      panel(k, (l + e) / 2, 11.75, -1.38, e - l, 0.8, glass)
    }
    k.box(6, 14.6, -5.5, 5, 2.8, 4, zinc)
    for (const y of [4.4, 8])
      k.at(r[1][0], 0, r[1][1], Math.PI, () => lattice(k, opening(3.3, 5.6, y, y + 1.6, -0.01), 5, 2, frame))
  })

const no94: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const xs = [1.05, 2.5, 3.95, 5.3, 6.6],
      brick = 'brick:#cfae93'
    front(k, r[1], r[2], [foot, 11.1], brick, {
      lift,
      floors: [4.1, 6.5, 8.9].map((sill) => ({
        at: xs,
        w: 1.05,
        sill,
        head: sill + 1.4,
        look: [1, 1] as Vec2,
        frame: '#3b3735',
        ledge: false as const,
        deep: 0.08,
      })),
      shops: [{ span: [3.3, 7.5], paint: ink, board: '#5f6b7c', doors: [6.7], sill: 0.2, pane: 1.5, stock: 1 }],
      doors: [{ x: 1.6, w: 1.7, paint: '#33302e', deep: 0.9, head: 2.7 }],
    })
    cope(k, r[1], r[2], 11.1, brick)
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [0, 11.1],
        [0.02, 11.1],
        [0.02, 10.8],
        [1, 10.8],
      ],
      side: brick,
      left: foot,
      right: foot,
      rear: [4.1, 6.5, 8.9].map((sill) => ({
        at: [1.6, 3.8, 6],
        w: 1.3,
        sill,
        head: sill + 1.4,
        look: [2, 1] as Vec2,
        frame: '#3b3735',
      })),
    })
    k.box(3.8, 11.6, -9, 3, 1.7, 3.4, brick)
  })

const no96: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    front(k, r[1], r[2], [foot, 10.3], gault, {
      lift,
      floors: [
        { at: [1.6, 4.2], w: 0.95, sill: 4.4, head: 6.4, look: 3, over: 'splay' },
        { at: [1.6, 4.2], w: 0.95, sill: 7.5, head: 9.2, look: 3, over: 'splay' },
      ],
      shops: [{ span: [0, 5.7], paint: '#5fa9ad', doors: [2.85], door: ash, pane: 1.4, sill: 0.4, stock: 7 }],
      trim: (w) => {
        band(k, w, 10.26, 0.14, 0.34, paint)
        for (let x = 0.2; x < w; x += 0.36) k.box(x, 10.1, 0.12, 0.14, 0.2, 0.22, paint)
      },
    })
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [-0.03, 10.3],
        [0.5, 12.3],
        [1, 10.2],
      ],
      side: gault,
      left: 9.9,
      right: 10.6,
      rear: [
        { at: [1.6, 4.2], w: 1, sill: 4.4, head: 6 },
        { at: [1.6, 4.2], w: 1, sill: 7.6, head: 9 },
      ],
    })
    dormer(k, [2.85, 10.75, -0.9], [1.25, 1.25, 2.4], { look: [2, 3], cheek: paint, cap: 'gable' })
    stacks(k, gault, [[5.3, 5, 11.4, 13.6, 3]])
  })

const no98: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const xs = [1.5, 3.9, 6.1]
    front(k, r[1], r[2], [foot, 12], gault, {
      lift,
      floors: [
        { at: xs, w: 1.15, sill: 4.5, head: 6.9, look: 1, over: 'key' },
        { at: xs, w: 1.15, sill: 8.4, head: 10.5, look: 1, over: 'key' },
      ],
      shops: [{ span: [0, 7.4], paint: '#7f2a2c', doors: [6.3], pane: 1.5, sill: 0.5, stock: 0 }],
      trim: (w) => {
        band(k, w, 7.95, 0.12, 0.08, stone)
        band(k, w, 11.7, 0.12, 0.12, gault)
        band(k, w, 12, 0.18, 0.34, ink)
        downpipe(k, 0.3, 3.6, 11.7, '#d9d8d2')
      },
    })
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [-0.03, 12],
        [0.5, 15],
        [1, 11.8],
      ],
      side: gault,
      left: foot,
      right: foot,
      rear: [
        { at: [2, 5.4], w: 1.1, sill: 4.5, head: 6.4 },
        { at: [2, 5.4], w: 1.1, sill: 8.4, head: 10.2 },
      ],
    })
    dormer(k, [3.7, 12.7, -1.2], [2.9, 1.25, 2.6], { look: [4, 2] })
    stacks(k, gault, [
      [0.35, 5, 13.4, 16.6, 5],
      [7.05, 5, 13.4, 16.6, 6],
    ])
  })

const no100: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    front(k, r[1], r[2], [foot, 7], gault, {
      lift,
      floors: [{ at: [1.9, 4.5], w: 1.05, sill: 4, head: 5.8, look: 2 }],
      shops: [
        {
          span: [0.4, 6.2],
          paint: '#4a3a30',
          doors: [3.6],
          pane: 2,
          sill: 0.4,
          head: 2.5,
          top: 3,
          board: '#57463a',
          stock: 2,
        },
      ],
      trim: (w) => {
        band(k, w, 6.6, 0.5, 0.05, 'stock:#c9bfa9')
        band(k, w, 6.97, 0.14, 0.24, ink)
      },
    })
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: [
        [-0.05, 7],
        [0.55, 8.9],
        [1, 7],
      ],
      side: gault,
      rear: [{ at: [2, 4.6], w: 1, sill: 4, head: 5.5 }],
    })
  })

const no102: Paint = (k, site) =>
  fronted(k, site, 2, (r, foot, lift) => {
    const door = opening(2.9, 1.35, foot, 3.15, 1.6),
      w = r[3][0]
    const slits = {
      at: [0.95, 4.95],
      w: 0.66,
      sill: 1.35,
      head: 2.85,
      look: 1 as const,
      over: 'round' as const,
      stone: gault,
      ledge: paint,
    }
    front(k, r[2], r[3], [3.15, 10.1], gault, {
      floors: [
        { at: [2.95], w: 1.15, sill: 4.6, head: 6.6, look: 2, over: 'splay', stone: 'stock:#d8ccb2' },
        { at: [2.95], w: 1.15, sill: 7.5, head: 9, look: 2, over: 'splay', stone: 'stock:#d8ccb2' },
      ],
      trim: () => {
        band(k, w, 3.45, 0.14, 0.07, gault)
        band(k, w, 9.6, 0.12, 0.1, gault)
      },
    })
    for (const [l, e] of [
      [0, 1.9],
      [3.9, w],
    ])
      k.at(l, 0, 0, 0, () =>
        front(k, [0, 0], [e - l, 0], [foot, 3.15], gault, {
          floors: [{ ...slits, at: slits.at.filter((x) => x > l && x < e).map((x) => x - l) }],
        })
      )
    wall(k, [1.9, 0], [3.9, 0], [foot, 3.15], paint, { holes: [{ ...door, x: 1 }], lining: '#e6e1d4' })
    // Arched porch over five steps, open to the street
    const round = arch(door.x, door.head - door.w / 2, door.w, door.w / 2, ellipse, 13)
    spandrel(k, round, door.head, 0, paint)
    ribbon(k, round, 0.3, 0.05, 0.12, paint)
    for (const s of [-1, 1]) k.box(door.x + s * (door.w / 2 + 0.15), 1.15, 0.05, 0.3, 2.7, 0.12, paint)
    panel(k, door.x, 1.7, -1.6, door.w, 3.2, ink)
    panel(k, door.x, 2.7, -1.57, 0.9, 0.5, glass)
    for (let i = 0; i < 5; i++)
      k.box(door.x, 0.075 + i * 0.15, -0.16 - i * 0.15, door.w, 0.15 + 0.01 * i, 0.32, '#7d4a3e')
    k.box(door.x, 0.36, -1.2, door.w, 0.76, 0.8, '#7d4a3e')
    floor(k, lift, [2.2, 3.6], [0, -0.3], 'flags:#b9b4a8')
    cope(k, r[2], r[3], 10.1)
    body(k, {
      plan: four(r, 2, 3, 4, 0),
      foot,
      roof: parapet(10.1, 11.9, 9.4),
      side: gault,
      left: foot,
      right: foot,
      rear: [{ at: [1.7, 4.2], w: 1, sill: 4.6, head: 6.2 }],
    })
    stacks(k, gault, [[0.4, 4, 9.8, 12.6, 3]])
  })

const no104: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const xs = [2.2, 4.8, 7.3]
    front(k, r[1], r[2], [foot, 10.3], gault, {
      lift,
      floors: [
        {
          at: xs,
          w: 1.05,
          sill: 4.6,
          head: 6.6,
          look: 1,
          over: 'splay',
          stone: 'stock:#d8ccb2',
          frame: ink,
          ledge: paint,
        },
        {
          at: xs,
          w: 1.05,
          sill: 7.7,
          head: 8.9,
          look: 1,
          over: 'splay',
          stone: 'stock:#d8ccb2',
          frame: ink,
          ledge: paint,
        },
      ],
      shops: [
        {
          span: [0, 8.9],
          paint: ink,
          piers: 'brick:#b98d7c',
          pier: 0.4,
          doors: [2.1, 7.7],
          pane: 1.7,
          sill: 0.35,
          top: 3.6,
          stock: 4,
        },
      ],
      trim: (w) => {
        band(k, w, 9.7, 0.12, 0.1, gault)
        // Flowers along the fascia
        k.box(w / 2, 3.78, 0.24, w - 0.4, 0.26, 0.26, '#3a3a33')
        for (let i = 0; i < 26; i++) {
          const x = 0.4 + (i * (w - 0.8)) / 25
          k.ball(
            x,
            3.92 + (i % 3) * 0.05,
            0.3 + (i % 2) * 0.06,
            0.24,
            0.2,
            0.2,
            ['#4d6b38', '#5f7f46', '#8a5a8c', '#d9d3e0'][i % 4]
          )
        }
        k.box(5, 0.45, 0.52, 2.4, 0.06, 0.34, '#7a5c42')
        for (const x of [4, 6]) k.box(x, 0.21, 0.52, 0.08, 0.44, 0.3, '#7a5c42')
      },
    })
    cope(k, r[1], r[2], 10.3, gault)
    body(k, {
      plan: four(r, 1, 2, 3, 0),
      foot,
      roof: parapet(10.3, 11.4, 9.7),
      side: gault,
      left: 9.8,
      right: 9.3,
      rear: [{ at: [2.2, 4.8, 7.3], w: 1, sill: 4.6, head: 6.2 }],
    })
    stacks(k, gault, [[8.5, 3.1, 10, 12.8, 5]])
  })

const nos106to110: Paint = (k, site) =>
  fronted(k, site, 2, (r, foot, lift) => {
    const xs = [1.3, 4, 6.7, 9.5, 12.2, 14.9]
    front(k, r[2], r[3], [foot, 10.8], dark, {
      lift,
      floors: [
        { at: xs, w: 1, sill: 4.5, head: 6.6, look: 1, over: 'flat', stone: paint, ledge: paint },
        { at: xs, w: 1, sill: 7.9, head: 9.5, look: 1, over: 'flat', stone: paint, ledge: paint },
      ],
      shops: [
        {
          span: [0, 5.2],
          paint: '#d9dcd6',
          board: navy,
          doors: [4.2],
          door: navy,
          pane: 0.6,
          rail: 1.7,
          sill: 0.5,
          stock: 3,
        },
        { span: [5.3, 10], paint: '#a02a31', doors: [6.2, 9.1], pane: 0.8, sill: 0.6, stock: 5 },
        {
          span: [10.1, 16.1],
          paint: ash,
          board: '#7f2430',
          doors: [15.2],
          door: '#a58a4e',
          pane: 1.7,
          sill: 0.55,
          stock: 1,
        },
      ],
      trim: (w) => {
        band(k, w, 10.55, 0.2, 0.12, 'stock:#b9ad97')
        band(k, w, 10.8, 0.14, 0.28, ink)
        downpipe(k, 15.95, 3.7, 10.6, '#d9d8d2')
      },
    })
    body(k, {
      plan: four(r, 2, 3, 4, 0),
      foot,
      roof: [
        [-0.03, 10.8],
        [0.5, 12.9],
        [1, 10.6],
      ],
      side: dark,
      left: foot,
      right: foot,
      rear: [
        { at: spread(5, 0, 15), w: 1, sill: 4.5, head: 6.2 },
        { at: spread(5, 0, 15), w: 1, sill: 7.9, head: 9.3 },
      ],
    })
    stacks(k, dark, [
      [5.3, 5.3, 12, 14.3, 4],
      [15.7, 5.3, 12, 14.6, 5],
    ])
  })

/** Nos 112 to 116: painted fronts under one slate mansard. */
const nos112to116: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const w = r[2][0],
      split = 7.6,
      blue = '#2d5fa3'
    front(k, r[1], [split, 0], [foot, 7.4], white, {
      lift,
      floors: [{ at: [2, 5.6], w: 0.95, sill: 4.1, head: 5.8, look: 3, frame: blue, ledge: blue }],
      shops: [
        { span: [0.15, split], paint: ink, doors: [3, 6.9], door: blue, pane: 0.95, sill: 0.75, stock: 2 },
      ],
      trim: () => {
        band(k, 3.6, 6.8, 0.1, 0.1, white)
        band(k, split, 7.1, 0.1, 0.1, white, 3.6)
      },
    })
    front(k, [split, 0], r[2], [foot, 7.6], cream, {
      lift,
      floors: [{ at: [2.4], w: 0.95, sill: 4.3, head: 5.9, look: 3, ledge: cream }],
      shops: [{ span: [0, w - split - 0.1], paint: ink, doors: [3.8], pane: 2.6, sill: 0.45, stock: 6 }],
      trim: (l) => band(k, l, 7.2, 0.12, 0.12, cream),
    })
    const along = (x: number): [Vec2, Vec2] => {
      const t = x / w
      return [
        [x, 0],
        [r[0][0] + (r[3][0] - r[0][0]) * t, r[0][1] + (r[3][1] - r[0][1]) * t],
      ]
    }
    const [[a, d], [b, c]] = [along(3.6), along(w)]
    body(k, {
      plan: [a, b, c, d],
      foot,
      roof: [
        [0, 7.5],
        [0.03, 7.5],
        [0.14, 9.3],
        [0.5, 10],
        [1, 7.4],
      ],
      side: slate,
      left: 7.2,
      right: 7.4,
      rear: false,
    })
    body(k, {
      plan: [r[1], a, d, r[0]],
      foot,
      roof: [
        [0, 7.4],
        [0.04, 7.4],
        [0.04, 7.1],
        [1, 7.1],
      ],
      side: white,
      left: foot,
      rear: false,
    })
    front(k, r[3], r[0], [foot, 7.42], white, { floors: [{ at: [2.5, 6, 9], w: 1, sill: 4, head: 5.6 }] })
    dormer(k, [5.6, 7.75, -0.35], [1.35, 1.4, 1.4], { look: [2, 2], cheek: slate })
    dormer(k, [9.7, 7.8, -0.35], [1.6, 1.4, 1.4], { look: [4, 3], cheek: slate })
    stacks(k, dark, [
      [1.6, 4, 7, 10.2, 2],
      [4.3, 3.8, 9.3, 11.5, 2],
      [8, 3.8, 9.3, 11.5, 2],
    ])
  })

const teal: Paint = (k, site) =>
  fronted(k, site, 0, (r, foot, lift) => {
    const plum = '#7a2c52'
    front(k, r[0], r[1], [foot, 6], render, {
      lift,
      floors: [{ at: [3.2, 7.6], w: 1.35, sill: 3.95, head: 5.1, look: [4, 3], ledge: render }],
      shops: [
        {
          span: [0.2, 10.5],
          paint: plum,
          doors: [1.4, 9.4],
          pane: 1.2,
          sill: 0.8,
          head: 2.6,
          top: 3.3,
          stock: 1,
        },
      ],
      trim: (w) => {
        band(k, w, 5.55, 0.1, 0.08, render)
        k.at(5.4, 4.55, 0.02, 0, () => k.cyl(0, 0, 0, 0.4, 0.4, 0.05, '#39423a', 18, Math.PI / 2))
        k.cyl(5.4, 4.55, 0.05, 0.3, 0.3, 0.04, '#c9c4b2', 18, Math.PI / 2)
      },
    })
    cope(k, r[0], r[1], 6, render)
    body(k, {
      plan: four(r, 0, 1, 2, 3),
      foot,
      roof: [
        [0, 6],
        [0.05, 6],
        [0.05, 5.6],
        [0.5, 7.3],
        [1, 5.7],
      ],
      side: render,
      right: foot,
      left: 5.4,
      rear: [{ at: [2, 5.6], w: 1, sill: 3.6, head: 4.9 }],
    })
    dormer(k, [5.4, 6.1, -1.1], [2.2, 0.75, 1.5], { look: [3, 1] })
  })

/** The corner house with a steep tiled roof, facing up Regent Street. */
const corner: Paint = (k, site) =>
  fronted(k, site, 1, (r, foot, lift) => {
    const w = r[2][0],
      cut = 0.42
    const side = 'paintedStock:#e8d9c6'
    front(k, r[1], r[2], [foot, 6.1], side, {
      lift,
      floors: [{ at: [1.2, 3.1, 5.2, 7.2], w: 0.95, sill: 4, head: 5.7, look: 2, frame: ink, ledge: ink }],
      shops: [{ span: [2, 6.4], paint: ink, pane: 1.4, sill: 0.95, head: 2.55, top: 3.1, stock: 3 }],
      doors: [
        { x: 1.1, w: 0.9, paint: ink, head: 2.3 },
        { x: 7.4, w: 0.95, paint: ink, head: 2.4 },
      ],
      trim: () => {
        // Three arched heads in the ground floor window
        for (const x of [2.9, 4.2, 5.5]) spandrel(k, arch(x, 2.05, 1.25, 0.45, ellipse, 7), 2.6, -0.06, ink)
      },
    })
    const mid = (p: Vec2, q: Vec2, t: number): Vec2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    const back: Plan = [r[1], r[2], r[3], mid(r[0], r[6], 0.17)]
    body(k, {
      plan: back,
      foot,
      roof: [
        [-0.04, 6.05],
        [0.5, 10.8],
        [1, 5.6],
      ],
      slope: tile,
      side: 'stock:#8f8272',
      left: foot,
      right: foot,
      rear: [{ at: [2, 5], w: 1, sill: 3.9, head: 5.2, frame: ink }],
    })
    for (const x of [2.4, 5.7])
      dormer(k, [x, 7, -0.75], [1.05, 1.1, 1.7], { look: [2, 1], frame: ink, cheek: side, cap: 'gable' })
    k.box(w * cut, 10.9, -3.8, 2.4, 2.2, 0.9, 'stock:#8f8272')
    k.box(w * cut, 12.05, -3.8, 2.55, 0.16, 1.05, 'stock:#8f8272')
    // Low rooms behind, along Lensfield Road
    const rear: Vec2[] = [r[3], r[4], r[5], r[6], back[3]]
    volume(k, { ring: rear, low: foot, top: 3.6, finish: side, skip: [4], cap: stone })
    k.at(r[3][0], 0, r[3][1], Math.atan2(r[3][1] - r[4][1], r[4][0] - r[3][0]), () => {
      for (const x of [1.6, 4.4]) lattice(k, opening(x, 1.1, 1.1, 2.6, -0.012), 2, 2, ink)
    })
  })

/** White cottage of the row at the west end of the junction. */
const cottage: Paint = (k, site) =>
  fronted(k, site, 0, (r, foot, lift) => {
    front(k, r[0], r[1], [foot, 5.3], white, {
      lift,
      floors: [
        { at: [2.2, 5.6], w: 0.95, sill: 3.4, head: 4.7, look: 2, ledge: paint },
        { at: [1.7], w: 1.3, sill: 0.9, head: 2.3, look: 3, ledge: paint },
        { at: [5.7], w: 1.3, sill: 0.9, head: 2.3, look: 3, ledge: paint },
      ],
      doors: [{ x: 3.7, w: 0.9, paint: '#3e4b45', head: 2.1 }],
      trim: (w) => band(k, w, 5.28, 0.12, 0.18, ink),
    })
    body(k, {
      plan: four(r, 0, 1, 2, 3),
      foot,
      roof: [
        [-0.05, 5.3],
        [0.5, 7.6],
        [1, 5.2],
      ],
      slope: 'plain:#7d5a45',
      side: white,
      left: foot,
      right: 4.8,
      rear: [{ at: [2.8], w: 0.95, sill: 3.4, head: 4.6, look: 1 }],
    })
    dormer(k, [3.7, 5.75, -0.85], [1.1, 0.95, 1.2], { look: [2, 2], cheek: white })
    stacks(k, dark, [[0.4, 2.8, 6.6, 8.6, 2]])
  })

export default {
  homes: {
    w191546287: battcock,
    w191546272: nos64to66,
    w191546263: no68,
    w191546275: no70,
    w972907161: gables,
    w972907160: bows,
    w191546270: nos82to84,
    w191546271: no86,
    w191546273: no88,
    w191546279: strips,
    w191546269: no94,
    w191546280: no96,
    w191546284: no98,
    w191546291: no100,
    w191546293: no102,
    w191546288: no104,
    w191546265: nos106to110,
    w191546266: nos112to116,
    w191546274: teal,
    w191546276: corner,
    w972902641: cottage,
  },
} satisfies Place
