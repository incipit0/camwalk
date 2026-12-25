import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import {
  bandon,
  bandonMouth,
  bay,
  brick,
  canopy,
  door,
  french,
  garage,
  hood,
  house,
  margaret,
  patch,
  pipe,
  plainFence,
  pots,
  solar,
  win,
  type Block,
} from '../margaretShell'
import { bush, bushes, lowTree } from '../margaretPlants'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, pave } from '../placeParts'
import { thicket } from '../ruralParts'
import plan, { saplings } from './plans/margaretSouth'

// Nos 13 to 23 St Margaret's Road, Nos 2 to 10 Bandon Road and the garage
// court behind Thornton Court, Girton.
// House style and gardens: Keith Edkins, 24 January 2008,
//   https://www.geograph.org.uk/photo/667065
// Roof shapes, heights, wings, garages, hedges and trees: Environment Agency
// 1 m lidar, read on 25 December 2026.
// Outlines, garden lines and rooftop solar: OpenStreetMap, 25 December 2026.
// Side extension of No. 17: South Cambridgeshire planning committee, 12
// January 2011, S/1848/10.
// No dated photograph shows these fronts. Which bay, porch, colour, door or
// drive belongs to which number is estimated, and so are all rear windows.
// Garage doors and paving in the court are estimated too.
const white = 'matte:#eeebe2',
  ivory = 'matte:#ebe2c9',
  pink = 'matte:#e8d3c7',
  dash = 'matte:#dcd3c0',
  brown = 'brick:#b98a73'
const setts = 'pavers:#b98a74',
  gravel = 'aggregate:#c4b295',
  concrete = 'pavement:#c9c4b8',
  tarmac = 'asphalt:#a9a59c',
  soil = 'aggregate:#76604d'

type Half = {
  /** Side of the lower wing, as seen from the street. */
  wing: 1 | -1
  deep: number
  wall: string
  lower?: Block['lower']
  door: string
  garage?: string
  /** Two-storey or single-storey part behind the wing. */
  back: number
  rear?: Block[]
}
/** One half of a pair. The roof runs on across the shared wall. */
const half =
  (edge: number, o: Half): ((k: Kit, site: Feature) => void) =>
  (k, site) =>
    house(k, site, edge, (add, w) => {
      const s = o.wing,
        at = (u: number) => s * (u - w),
        span = (u: number, v: number): Vec2 => (s > 0 ? [at(u), at(v)] : [at(v), at(u)]),
        ends = (inner: number, outer: number): Vec2 => (s > 0 ? [inner, outer] : [outer, inner])
      add({
        x: span(0, 7.2),
        d: [0.35, o.deep],
        top: 5.55,
        ridge: 8.35,
        hips: ends(-1, 3.2),
        over: 0.55,
        wall: o.wall,
        lower: o.lower,
        joined: [s > 0 ? 'left' : 'right'],
        porch: { at: at(5), paint: o.door },
        front: [
          bay(at(1.8), 3.2, 0.42, 5.2, o.wall, 2, o.lower?.[0]),
          win(at(5), 4.15, 0.62, 1.05, 1),
          win(at(6.5), 4.15, 0.62, 1.05, 1),
        ],
        back: [
          win(at(1.9), 3.95, 1.8, 1.2, 3),
          win(at(5), 3.95, 1.2, 1.2),
          french(at(2)),
          win(at(5.2), 1.05, 1.2, 1.1),
        ],
      })
      const wing: Vec2 = [0.95, 5.3]
      add({
        x: span(6.9, 2 * w),
        d: wing,
        top: 5.42,
        ridge: 6.75,
        hips: ends(-1, 1.75),
        wall: o.wall,
        lower: o.lower,
        joined: [s > 0 ? 'left' : 'right', ...(o.back > 4 ? (['back'] as const) : [])],
        front: [
          win(at(8.6), 4.05, 1, 1.15),
          o.garage ? garage(at(8.6), 2.25, o.garage) : win(at(8.6), 1, 1.3, 1.25),
        ],
        [s > 0 ? 'right' : 'left']: [win(3.4, 3.9, 0.6, 0.9, 1)],
      })
      add({
        x: span(6.9, 2 * w),
        d: [wing[1], 8],
        top: o.back,
        wall: o.wall,
        joined: ['front'],
        back: [win(at(8.7), 1.1, 1.1, 1.05), ...(o.back > 4 ? [win(at(8.7), 3.95, 1, 1.1)] : [])],
        [s > 0 ? 'right' : 'left']: [door(6.6, '#e5e1d6')],
      })
      for (const part of o.rear ?? []) add(part)
      pipe(k, at(7.05), 0.35, 5.2)
      if (s < 0) pots(k, at(0), o.deep / 2 + 0.3, 7.7, 9.3)
    })

/** A row of up-and-over doors between brick piers. The colours are muted. */
const doors = (n: number, w: number) =>
  Array.from({ length: n }, (_, i) => ({
    at: ((i + 0.5) / n - 0.5) * w,
    paint: (k: Kit, floor: number) => {
      const tint = ['#d9d7cf', '#8e9a94', '#d9d7cf', '#7c8792', '#b9b3a5', '#8b6f62', '#c9ccca'][
        (i * 5 + n) % 7
      ]
      k.box(0, floor + 1.02, 0.015, 2.2, 2.06, 0.05, tint)
      for (let y = 0.3; y < 2; y += 0.42) k.box(0, floor + y, 0.043, 2.12, 0.03, 0.012, 'matte:#6e706c')
      k.box(0, floor + 0.95, 0.055, 0.16, 0.05, 0.05, 'metal:#5d5f5e')
    },
  }))
const bank =
  (edge: number, deep: number, top: number, n: number, both = false): ((k: Kit, site: Feature) => void) =>
  (k, site) =>
    house(k, site, edge, (add, w) =>
      add({
        x: [-w, w],
        d: [0, deep],
        top,
        wall: 'stock:#e8cdb6',
        trim: 'matte:#5f7386',
        front: doors(n, 2 * w),
        back: both ? doors(n, 2 * w) : [],
      })
    )

const homes: Place['homes'] = {
  // No. 13, and No. 11 as the other half of its roof
  w172912822: half(1, {
    wing: -1,
    deep: 8.9,
    wall: ivory,
    door: '#5a2f2a',
    back: 5.35,
    rear: [
      { x: [-1, 5.2], d: [8.9, 11.2], top: 2.8, wall: ivory, joined: ['front'], back: [french(2.4, 2.6)] },
    ],
  }),
  w172912833: half(2, {
    wing: 1,
    deep: 8.9,
    wall: white,
    door: '#30463d',
    garage: '#e6e3d9',
    back: 3,
    rear: [
      { x: [-4.9, 2], d: [8.9, 12.4], top: 2.9, wall: white, joined: ['front'], back: [french(-1.6, 2.6)] },
    ],
  }),

  // No. 15. Its left flank faces Bandon Road.
  w172912803: (k, site) =>
    house(k, site, 1, (add) => {
      const main: Block = {
        x: [-2.7, 4.1],
        d: [0.35, 8.9],
        top: 5.5,
        ridge: 7.8,
        hips: [2.9, 2.9],
        wall: ivory,
        lower: [brown, 0.75],
        front: [bay(2.3, 2.9, 0.42, 5.2, ivory), door(-1, '#33503f'), hood(-1), win(-1, 4.15, 0.9, 1.05)],
        back: [french(1.6, 2.6), win(1.6, 3.95, 1.8, 1.2, 3), win(-1.4, 3.95, 1, 1.1)],
      }
      add(main)
      add({
        x: [-6.9, -2.3],
        d: [0.7, 8.6],
        top: 5.42,
        ridge: 6.6,
        hips: [3, -1],
        wall: ivory,
        lower: [brown, 0.75],
        joined: ['right'],
        front: [win(-4.7, 4, 1.8, 1.2, 3), win(-4.7, 1, 1.9, 1.4, 3)],
        left: [
          win(2.6, 4, 1.2, 1.2),
          win(2.6, 1, 1.2, 1.4),
          win(6.3, 4, 1.2, 1.2),
          win(5, 4.2, 0.55, 0.9, 1),
          door(6.3, '#e5e1d6'),
        ],
        back: [win(-4.7, 3.95, 1.8, 1.2, 3), win(-4.7, 1, 1.8, 1.3, 3)],
      })
      add({
        x: [3.7, 6.9],
        d: [1, 8.3],
        top: 5.15,
        ridge: 6.4,
        hips: [-1, 1.9],
        wall: ivory,
        lower: [brown, 0.75],
        joined: ['left'],
        front: [win(5.4, 3.8, 1.2, 1.15), garage(5.35, 2.3, '#e6e3d9')],
        back: [win(5.4, 3.8, 1, 1.1)],
      })
      solar(k, main, -0.9, 3)
      pots(k, 3.2, 5.2, 6, 8.5, 2)
      pipe(k, -2.5, 0.35, 5.2)
    }),

  // No. 17, with its two-storey side extension towards Bandon Road
  w172912761: (k, site) =>
    house(k, site, 1, (add) => {
      add({
        x: [-4.65, 3.6],
        d: [0.35, 6.95],
        top: 5.55,
        ridge: 8,
        hips: [3.2, 3.2],
        wall: white,
        lower: [brown, 2.62],
        front: [
          bay(-2.6, 2.9, 0.42, 5.17, white, 2, brown),
          win(0.4, 4.15, 0.62, 1.05, 1),
          win(2.4, 4, 1.4, 1.2),
          win(2.4, 1, 1.4, 1.35),
        ],
        porch: { at: 0.4, paint: '#6a2f2b' },
        left: [win(3.4, 3.9, 0.7, 1, 1), win(4.6, 1.2, 1, 1)],
        back: [win(-2.4, 3.95, 1.8, 1.2, 3), win(1.6, 3.95, 1.2, 1.2)],
      })
      add({
        x: [3.2, 8.6],
        d: [2.5, 8.8],
        top: 5.45,
        ridge: 7,
        hips: [-1, 2.6],
        wall: white,
        lower: [brown, 2.62],
        joined: ['left'],
        front: [win(6.1, 4, 1.8, 1.2, 3), win(6.1, 1, 2.2, 1.35, 3)],
        right: [win(4, 4, 1.2, 1.2), win(7.2, 4, 0.7, 1.1, 1), win(5.6, 1, 1.8, 1.3, 3)],
        back: [win(6, 3.95, 1.8, 1.2, 3), french(6, 2.6)],
      })
      add({
        x: [-4.65, 3.2],
        d: [6.95, 10.6],
        top: 2.95,
        wall: white,
        joined: ['front'],
        back: [french(-0.8, 3.4)],
      })
      pipe(k, 3.45, 0.35, 5.2)
    }),

  // No. 19, one narrow bay wide
  w172912773: (k, site) =>
    house(k, site, 1, (add) => {
      add({
        x: [-3.45, 3.45],
        d: [0.35, 9.35],
        along: 'd',
        top: 5.45,
        ridge: 7.85,
        hips: [3.3, 3.3],
        over: 0.5,
        wall: pink,
        front: [bay(-1.55, 3.1, 0.42, 5.09, pink), win(1.9, 4.15, 0.8, 1.05)],
        porch: { at: 1.9, paint: '#2f4a5a' },
        right: [win(3.2, 3.9, 0.6, 0.95, 1), door(5.4, '#e5e1d6'), win(7.4, 3.95, 1, 1.1)],
        left: [win(4.6, 3.9, 0.6, 0.95, 1), win(6.8, 1.1, 1, 1)],
        back: [
          win(-1.6, 3.95, 1.8, 1.2, 3),
          win(1.8, 3.95, 1.2, 1.2),
          french(-1.4, 2.6),
          win(2, 1.05, 1.2, 1.1),
        ],
      })
      pipe(k, 3.3, 0.35, 5.1)
    }),

  // No. 21. A tiled skirt covers the bay and the door, and a garage fills the
  // corner before the set-back wing.
  w172912830: (k, site) =>
    house(k, site, 3, (add) => {
      add({
        x: [-4.1, 4.5],
        d: [1, 9.1],
        top: 5.5,
        ridge: 8.15,
        hips: [3.95, 3.95],
        wall: ivory,
        front: [
          bay(2.3, 2.9, 0.75, 2.75, ivory, 1),
          door(-0.4, '#3a4a3c'),
          canopy(1.55, 5.7, 1, 2.75, 3.5),
          win(2.3, 4.05, 2.4, 1.2, 3),
          win(-0.4, 4.2, 0.62, 1, 1),
          win(-2.6, 4.05, 1.3, 1.2),
          win(-2.6, 1, 1.3, 1.35),
        ],
        right: [win(3.6, 3.9, 0.7, 1, 1), win(6.6, 1.1, 1, 1)],
        back: [win(2.2, 3.95, 1.8, 1.2, 3), win(-1.6, 3.95, 1.2, 1.2)],
      })
      add({
        x: [-7.2, -3.7],
        d: [4.9, 9.1],
        top: 5.42,
        ridge: 6.75,
        hips: [1.9, -1],
        wall: ivory,
        joined: ['right'],
        front: [win(-5.6, 4, 1.4, 1.2)],
        back: [win(-5.6, 3.95, 1.4, 1.2), win(-5.6, 1.05, 1.4, 1.15)],
      })
      add({
        x: [-7.2, -3.9],
        d: [0.35, 4.9],
        top: 2.5,
        wall: ivory,
        joined: ['right', 'back'],
        front: [garage(-5.6, 2.35, '#dfe1dc')],
      })
      add({
        x: [-4.1, 4.5],
        d: [9.1, 10.2],
        top: 2.8,
        wall: ivory,
        joined: ['front'],
        back: [french(1.6, 3.4), win(-2.4, 1.05, 1.2, 1.1)],
      })
      pots(k, 4, 5.4, 6, 8.6, 2)
    }),

  // No. 23, two hipped wings with a long low roof between them
  w172912815: (k, site) =>
    house(k, site, 7, (add) => {
      const wing = { along: 'd' as const, top: 5.42, wall: white, lower: [brown, 0.75] as [string, number] }
      add({
        ...wing,
        x: [-14.55, -9.85],
        d: [0.35, 7.7],
        ridge: 7.1,
        hips: [2.3, 2.3],
        front: [bay(-12.2, 3.2, 0.42, 5.04, white)],
        left: [win(3, 3.9, 0.7, 1, 1), win(5.6, 3.95, 1.2, 1.2), win(4.4, 1, 1.2, 1.3)],
        back: [win(-12.2, 3.95, 1.8, 1.2, 3), french(-12.2, 2.6)],
      })
      add({
        ...wing,
        x: [-2.35, 2.35],
        d: [0.35, 9.6],
        ridge: 7.2,
        hips: [2.3, 2.3],
        front: [bay(0, 3.2, 0.42, 5.02, white)],
        right: [win(3.4, 3.9, 0.7, 1, 1), win(7, 3.95, 1.2, 1.2), door(5.4, '#e5e1d6')],
        back: [win(0.2, 3.95, 1.8, 1.2, 3), win(0.2, 1, 1.8, 1.3, 3)],
      })
      const middle: Block = {
        x: [-10, -2.1],
        d: [2.9, 7.6],
        top: 5.42,
        ridge: 6.95,
        hips: [-1, -1],
        over: 0.1,
        wall: white,
        lower: [brown, 0.75],
        joined: ['left', 'right'],
        front: [
          canopy(-6.1, 7.5, 1.95, 2.6, 5.4, false),
          door(-6.1, '#30463d'),
          win(-8.2, 1, 1.5, 1.35),
          win(-4, 1, 1.5, 1.35),
        ],
        back: [win(-8, 3.95, 1.2, 1.2), win(-8, 1, 1.8, 1.3, 3)],
      }
      add(middle)
      add({
        ...wing,
        x: [-6.1, -2.2],
        d: [5, 10.5],
        top: 5.35,
        ridge: 6.9,
        hips: [-1, 1.9],
        joined: ['front', 'right'],
        left: [win(9, 3.95, 1, 1.1)],
        back: [win(-4.2, 3.95, 1.2, 1.2), french(-4.2, 1.8)],
      })
      for (const x of [-9.4, -7.2, -5, -2.8]) k.box(x, 1.2, -1.15, 0.12, 2.8, 0.12, '#ece8dc')
      pots(k, -9.9, 5.2, 6.4, 8.2, 2)
    }),

  // No. 2A, a later house that fills the corner of three gardens
  w238559417: (k, site) =>
    house(k, site, 2, (add) => {
      const wall = 'brick:#c99d82',
        finish = 'slate:#a1887c'
      add({
        x: [-2, 7.5],
        d: [2.9, 10.75],
        top: 5.6,
        ridge: 7.45,
        hips: [3.5, 3.5],
        wall,
        finish,
        front: [
          door(3.1, '#7a2e2a'),
          hood(3.1),
          win(3.1, 4.1, 1, 1.15, 2, 1),
          win(5.8, 4.1, 1.6, 1.15, 2, 1),
          garage(5.8, 2.4, '#e8e6de'),
        ],
        right: [win(6.4, 4.1, 1, 1.15, 2, 1)],
        left: [win(5.2, 4.1, 1, 1.15, 2, 1), win(8.4, 1, 1.6, 1.2, 2, 1)],
        back: [
          win(0.4, 4.1, 1.8, 1.15, 3, 1),
          win(5, 4.1, 1.8, 1.15, 3, 1),
          french(1, 2.6),
          win(5, 1, 1.6, 1.2, 2, 1),
        ],
      })
      add({
        x: [-2, 2.05],
        d: [0.1, 4.6],
        along: 'd',
        top: 5.6,
        ridge: 6.9,
        hips: [1.9, -1],
        wall,
        finish,
        joined: ['back'],
        front: [win(0, 4.1, 2, 1.15, 3, 1), win(0, 0.9, 2.2, 1.4, 3, 1)],
        left: [win(2.4, 4.1, 0.6, 1, 1, 1)],
      })
    }),

  // Two pairs on Bandon Road
  w172912769: half(2, {
    wing: -1,
    deep: 8.15,
    wall: ivory,
    lower: [brown, 2.62],
    door: '#2f4438',
    garage: '#5d7468',
    back: 5.35,
    rear: [
      { x: [-2.1, 4.9], d: [8.15, 10.2], top: 2.9, wall: brown, joined: ['front'], back: [french(2, 2.6)] },
    ],
  }),
  w172912754: half(2, {
    wing: 1,
    deep: 8.15,
    wall: white,
    lower: [brown, 2.62],
    door: '#27394f',
    back: 5.35,
    rear: [
      { x: [-4.9, 1.9], d: [8.15, 9.8], top: 2.9, wall: brown, joined: ['front'], back: [french(-2, 2.6)] },
    ],
  }),
  w172912831: half(2, {
    wing: -1,
    deep: 8.3,
    wall: white,
    door: '#6a2f2b',
    back: 2.7,
    rear: [
      { x: [-1.6, 4.8], d: [8.3, 10.2], top: 2.9, wall: white, joined: ['front'], back: [french(2, 2.6)] },
    ],
  }),
  w172912770: half(2, {
    wing: 1,
    deep: 8.3,
    wall: pink,
    door: '#e9e5da',
    garage: '#e6e3d9',
    back: 5.3,
    rear: [
      {
        x: [-4.9, 4.9],
        d: [8.3, 11.5],
        top: 2.9,
        wall: pink,
        joined: ['front'],
        back: [french(-2, 3.4), win(2.6, 1.05, 1.2, 1.1)],
      },
      {
        x: [-2.7, 2.2],
        d: [4.4, 8.6],
        along: 'd',
        top: 5.55,
        ridge: 7.7,
        hips: [-1, 2.3],
        wall: pink,
        joined: ['front'],
        back: [win(-0.2, 3.95, 1.8, 1.2, 3)],
      },
    ],
  }),

  // No. 10, narrow to the road with a long range behind
  w172912819: (k, site) =>
    house(k, site, 8, (add) => {
      add({
        x: [-2.1, 3.5],
        d: [0.35, 8.6],
        along: 'd',
        top: 5.15,
        ridge: 7.35,
        hips: [2.7, 2.7],
        wall: dash,
        lower: [brown, 0.75],
        front: [
          bay(1.2, 2.9, 0.7, 2.7, dash, 1, brown),
          canopy(0.7, 5.3, 0.95, 2.7, 3.35),
          door(-1.3, '#4b2f27'),
          win(1.2, 3.7, 2.2, 1.15, 3),
          win(-1.2, 3.85, 0.7, 1, 1),
        ],
        right: [win(3, 3.7, 0.8, 1, 1), win(6.4, 3.7, 1.2, 1.15), win(5, 1, 1.2, 1.2)],
        left: [win(2.4, 3.7, 0.7, 1, 1)],
        back: [win(0.8, 3.7, 1.2, 1.1)],
      })
      add({
        x: [-4.75, 0.9],
        d: [4, 20.8],
        along: 'd',
        top: 3,
        ridge: 5.15,
        hips: [2.7, 2.7],
        wall: dash,
        left: [win(6, 0.95, 1.2, 1.2), win(9, 0.95, 1.2, 1.2), win(18.4, 0.95, 1.8, 1.2, 3)],
        front: [door(-3.4, '#e5e1d6')],
        back: [french(-1.8, 2.6)],
        right: [win(10, 0.95, 1.2, 1.2), win(18.4, 0.95, 1.8, 1.2, 3)],
      })
      add({
        x: [-4.95, 4.85],
        d: [11.5, 15.9],
        top: 4.2,
        ridge: 6,
        hips: [2.1, 2.1],
        wall: dash,
        front: [win(3, 0.95, 1.2, 1.2)],
        right: [win(13.7, 0.95, 1.8, 1.2, 3)],
        back: [win(3, 0.95, 1.8, 1.2, 3)],
      })
      pots(k, 2.6, 5, 5.8, 8.2, 2)
    }),

  // Garages of the flats, all flat-roofed
  w171572747: bank(2, 5.55, 2.3, 10),
  w171572752: bank(0, 10.6, 2.25, 12, true),
  w171572765: bank(0, 5.4, 2.45, 14),
}

/** Close-boarded gate and fence panel between two houses. */
function gate(k: Kit, [a, b]: Vec2[], height: number) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, height / 2 + 0.04, 0, w, height - 0.08, 0.05, 'matte:#7d6c55')
      for (const y of [0.35, height - 0.3]) k.box(0, y, 0.04, w, 0.09, 0.03, 'matte:#6c5c48')
      for (const s of [-1, 1])
        k.box(s * (w / 2 - 0.05), height / 2 + 0.05, 0, 0.11, height + 0.15, 0.11, 'matte:#6c5c48')
    })
  )
}
const clipped = { rough: 0.05, sprays: 19, size: 0.39 }
// Privet, beech, holly and yew, as the hedges differ from house to house
const hedges = [
  { ...clipped, core: ['#7c9c55', '#73924e'], tints: ['#bcd19f', '#cbdcae'] },
  { ...clipped, core: ['#8d9652', '#838d4b'], tints: ['#ced196', '#d8d9a5'] },
  { ...clipped, core: ['#66864c', '#5e7d46'], tints: ['#a9c394', '#b6cca0'] },
]
const leaves = {
  green: { core: ['#5f7f42', '#567539'], tints: ['#a9bf8c', '#92ab79'] },
  gold: { core: ['#8f9f42', '#86963f'], tints: ['#e4d765', '#cfcc66'] },
  red: { core: ['#6b4a38', '#5f4434'], tints: ['#b8806a', '#a97464'] },
}

const place: Place = {
  at: [-1838, -2502],
  reach: 85,
  homes,
  *paint(k) {
    // Drives and front paths. They end at the back of the footway.
    const drive = (at: typeof margaret, s: number, S: number, r: number, R: number, finish: string) =>
      patch(k, at, [s, S], [r, R], finish)
    drive(margaret, 8.4, 11.6, 6.7, 12.4, tarmac)
    drive(margaret, 5, 6.1, 6.7, 11, concrete)
    drive(margaret, -8.6, -5.8, 6.7, 12.3, concrete)
    drive(margaret, -4.3, -3.2, 6.7, 11.2, concrete)
    drive(margaret, 13.3, 15.8, 6.7, 12.5, gravel)
    drive(margaret, 19.8, 20.9, 6.7, 9.3, concrete)
    drive(margaret, 19.8, 22.7, 9.3, 10.6, concrete)
    drive(margaret, 47.7, 51.3, 7.4, 11.2, setts)
    drive(margaret, 53.5, 54.7, 7.4, 9.2, concrete)
    drive(margaret, 50.1, 54.7, 9.2, 10.5, setts)
    drive(margaret, 66.4, 69.5, 7.4, 13, setts)
    drive(margaret, 62.5, 63.7, 7.4, 11.2, concrete)
    drive(margaret, 76.6, 83, 7.4, 11, gravel)
    drive(margaret, 74.4, 76.6, 9.6, 11.4, gravel)
    drive(margaret, 88.2, 99, 8.2, 12.4, gravel)
    drive(margaret, 90.5, 94.7, 7.4, 8.2, gravel)
    drive(bandonMouth, 45, 49.4, -9.6, -6.3, setts)
    drive(margaret, 43.6, 48.4, 44.3, 49.9, setts)
    yield
    drive(bandon, 6.6, 9.8, -14.1, -5.2, concrete)
    drive(bandon, 10, 12.2, -13.2, -12, concrete)
    drive(bandon, 13.3, 14.4, -7.2, -5.2, concrete)
    drive(bandon, 11, 14.4, -8.4, -7.2, concrete)
    drive(bandon, 11, 12, -13, -8.4, concrete)
    drive(bandon, 23, 26.8, -14.1, -5.2, tarmac)
    drive(bandon, 21, 23, -13.2, -11.8, tarmac)
    drive(bandon, 28.4, 32, -14.1, -5.2, gravel)
    drive(bandon, 32, 34.6, -13.2, -11.8, gravel)
    drive(bandon, 44.8, 48.6, -14.1, -5.2, setts)
    drive(bandon, 42.4, 44.8, -13.2, -11.8, setts)
    drive(bandon, 49.7, 53, -15.6, -5.2, tarmac)
    drive(bandon, 56.1, 57.3, -9.6, -5.2, concrete)
    drive(bandon, 52.9, 57.3, -11.4, -9.6, concrete)
    yield
    // Worn asphalt from wall to wall in the garage court. The shared drives
    // lie just above it.
    pave(
      k,
      [
        [-1817.4, -2453.2],
        [-1801.2, -2484.2],
        [-1780.2, -2471.8],
        [-1790.6, -2448.5],
        [-1786, -2441],
        [-1791.4, -2439.4],
        [-1815, -2452],
      ],
      -0.034,
      'asphalt:#b3aea4'
    )
    for (const [s, r, S, R] of [
      [138.2, 24, 143, 48],
      [121.3, 27, 126, 52],
    ])
      pave(
        k,
        [margaret(s, r), margaret(s + 0.35, r), margaret(S + 0.35, R), margaret(S, R)],
        -0.012,
        'asphalt:#8b8780'
      )
    yield
    let i = 0
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      i++
      if (kind === 'hedge') thicket(k, line, depth, height, hedges[i % 3])
      else if (kind === 'wall') gardenWall(k, line, height, brick)
      else if (kind === 'gate') gate(k, line, height)
      else if (kind === 'court') boardFence(k, line, height)
      else if (kind === 'fence') plainFence(k, line, height, i % 2 ? '#8a7a62' : '#7c6b56')
      else bushes(k, line, depth, height, leaves.green)
      if (i % 12 === 0) yield
    }
    // Beds and single shrubs below the front windows
    const beds: [at: typeof margaret, s: number, r: number, size: number, kind: keyof typeof leaves][] = [
      [margaret, 2.6, 9.4, 0.9, 'green'],
      [margaret, 4, 9.3, 0.7, 'gold'],
      [margaret, 17.4, 9.5, 1.1, 'green'],
      [margaret, 24.6, 9.4, 1, 'red'],
      [margaret, 26.6, 9.6, 1.3, 'green'],
      [margaret, 44.6, 11.2, 1.2, 'green'],
      [margaret, 46.2, 10, 0.9, 'gold'],
      [margaret, 56.3, 9.2, 0.9, 'green'],
      [margaret, 60, 9.7, 0.9, 'red'],
      [margaret, 65, 9.8, 0.8, 'green'],
      [margaret, 71.2, 9.6, 1.1, 'green'],
      [margaret, 73, 9.5, 0.8, 'gold'],
      [margaret, 85.4, 9.4, 1, 'green'],
      [margaret, 89.6, 11.2, 0.9, 'gold'],
      [margaret, 100, 10, 1.1, 'green'],
      [bandonMouth, 41.8, -8.2, 1, 'gold'],
      [bandon, 15, -11.6, 1.1, 'green'],
      [bandon, 18.4, -11.8, 1, 'red'],
      [bandon, 36.6, -11.7, 1.2, 'green'],
      [bandon, 40.4, -11.8, 1, 'green'],
      [bandon, 54.4, -8.4, 0.9, 'gold'],
    ]
    for (const [at, s, r, size, kind] of beds) {
      patch(k, at, [s - size * 0.8, s + size * 0.8], [r - size * 0.6, r + size * 0.6], soil, -0.026)
      bush(k, ...at(s, r), size, size * 1.05, leaves[kind])
    }
    yield
    for (const tree of saplings) lowTree(k, ...tree, ['#b0c28e', '#9fb67f', '#c0cd98'])
  },
}
export default place
