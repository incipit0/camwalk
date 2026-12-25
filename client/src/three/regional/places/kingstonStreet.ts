import type { Feature, Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { clump, foliage, leafyShrub } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { panel } from '../../wallPanel'
import { shops } from '../kingstonShops'
import {
  bar,
  box4,
  drawn,
  dressed,
  facade,
  grade,
  house,
  iron,
  lights,
  pane,
  slate,
  wall,
  type Door,
  type Home,
  type Shell,
} from '../kingstonTerraces'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { boardFence, cycleStand, gardenWall, lampColumn, pave, sheet, shrub, type P3 } from '../placeParts'
import { cutFace } from '../stEdmundsChapelStone'
import {
  at,
  cabinets,
  cars,
  frontLine,
  gardens,
  lamps,
  leanTo,
  partings,
  planter,
  poles,
  stands,
  yard,
} from './plans/kingstonStreet'

// Kingston Street from Mill Road to No. 38, and the shops at 111 to 117 Mill Road.
// Every front except the house south of No. 3 and Nos 4 and 5: photographs of
// September 2021, a page for each house at
// https://capturingcambridge.org/projects/sturton-town/kingston-street/
// No. 4 is partly visible in a view of 2008 on the page for No. 2.
// Shops: Mill Road Depot townscape assessment, application 17/2245/FUL,
// photographs of 2017, https://pactcambridge.org/wp-content/uploads/17_2245_FUL-TOWNSCAPE_AND_VIEWS_ASSESSMENT-2264815.pdf
// Name at 111 to 113: Cambridge Independent, 23 September 2026,
// https://www.cambridgeindependent.co.uk/whats-on/scott-s-all-day-pizza-restaurant-on-mill-road-cambridge-mak-9483905/
// Outlines: OpenStreetMap. Roofs, rear wings, the outhouse and the gabled half of
// Nos 36 to 38, which the map leaves out: Environment Agency 1 m lidar.
// Estimated: the fronts named above, window sizes, all rear openings, the yard
// walls and gates, the width of the east pavement, plants and parked cars.
// The door of 111, its corner window and the present colours of 111 to 117 are
// estimates too. Rear additions to Nos 14 to 34 stand outside the map outline.

const stock = 'stock:#e4e1d8',
  cleaned = 'stock:#f6efde',
  painted = 'paintedStock:#f1f0ea',
  cream = '#e6dcc2',
  engineering = 'stock:#8f8d8a',
  buff = 'stock:#eeeadb'

type Corners = [frontLeft: number, frontRight: number, rearLeft: number, rearRight: number]
type Plot = [corners: Corners, depth: number, shell: Omit<Shell, 'corners'>, home: Home]

const door = (x: number, paint: string, look?: Door['look']): Door => ({ x, paint, look })
/** The usual west side house, with its bay to the right or left of the door. */
const west = (
  x: number,
  bay: number,
  paint: string,
  look: Door['look'],
  home: Partial<Home>,
  finish = dressed
): Home => ({
  wall: stock,
  up: [x < bay ? x + 0.5 : bay, x < bay ? bay : x - 0.1],
  doors: [door(x, paint, look)],
  bay: { x: bay, paint: finish },
  trim: finish,
  cols: 2,
  ...home,
})

// Each home by its outline: corner vertices, depth of the main range, roof and front.
const plots: Record<string, Plot> = {
  // South of No. 3. The front is an estimate.
  w134123969: [
    [0, 1, 5, 2],
    7.5,
    {
      eaves: 6,
      ridge: 7.7,
      back: 5.7,
      crest: 0.43,
      ends: ['open', 'open'],
      wings: [[0.1, 4, 5.7, 5.5, 5]],
      rear: [4.6],
    },
    { wall: 'stock:#dfdbd2', doors: [door(4.4, '#3b4a44')], up: [1.4, 3.8], low: 1.9, cols: 2, pipe: 0.15 },
  ],
  // No. 3
  w134123972: [
    [0, 1, 5, 2],
    6.7,
    {
      eaves: 6.4,
      ridge: 8.2,
      back: 5.9,
      crest: 0.48,
      ends: ['party', undefined],
      wings: [[0.2, 2.5, 3.7, 5.6, 4.1]],
      rear: [3.6],
    },
    west(0.8, 3.2, '#20307c', 'half', {
      up: [1.1, 3.15],
      cols: 1,
      trim: 'stone:#fbeedd',
      bay: { x: 3.2, paint: 'stone:#fbeedd', roof: slate, cols: 1 },
      bracketed: '#e9e6dc',
      stacks: [[4.8, 2]],
      pipe: 4.65,
    }),
  ],
  // No. 5. Only its white edge is on a photograph.
  w134123974: [
    [0, 1, 5, 2],
    7.4,
    { eaves: 6.3, ridge: 8.2, back: 5.7, crest: 0.45, wings: [[0.1, 2.75, 3.05, 5.4, 4.6]], rear: [3.5] },
    west(3.7, 1.45, '#4a5a66', 'panel', {
      wall: painted,
      bay: { x: 1.45, paint: dressed, roof: slate },
      bracketed: '#efede6',
    }),
  ],
  // No. 7
  w134123990: [
    [0, 1, 5, 2],
    7.9,
    {
      eaves: 6.3,
      ridge: 8.25,
      back: 5.5,
      crest: 0.42,
      ends: [undefined, 'party'],
      wings: [[0.3, 3.9, 2.45, 5.3, 4.6]],
      rear: [4.4],
    },
    west(0.8, 3, '#a9ab97', 'panel', {
      wall: painted,
      up: [3],
      bay: { x: 3, paint: dressed, roof: slate },
      bracketed: '#efede6',
      stacks: [
        [0, 1],
        [5.1, 2],
      ],
      pipe: 4.95,
    }),
  ],
  // No. 9
  w134123983: [
    [0, 1, 5, 2],
    6.6,
    {
      eaves: 5.7,
      ridge: 7.8,
      back: 5.4,
      crest: 0.49,
      ends: [undefined, 'party'],
      wings: [[0.2, 3.2, 6.95, 5.1, 3.6]],
      rear: [4.2],
    },
    west(0.8, 3.4, '#a9c49a', 'lights', {
      up: [1.35, 3.7],
      bay: { x: 3.4, paint: dressed, roof: 'metal:#7b8084' },
      stacks: [[5.1, 3]],
    }),
  ],
  // No. 11
  w134124002: [
    [2, 3, 1, 4],
    6.6,
    { eaves: 5.7, ridge: 7.65, back: 5.4, wings: [[2.77, 4.38, 2.9, 5.1, 3.5]], rear: [1.4] },
    west(3.6, 1.35, '#b3261f', 'panel', {
      trim: '#eee7d3',
      glass: [drawn, drawn],
      bay: { x: 1.35, paint: '#eee7d3', glass: drawn },
    }),
  ],
  // No. 13
  w134123970: [
    [0, 1, 5, 2],
    7.1,
    {
      eaves: 5.7,
      ridge: 7.65,
      back: 5.3,
      crest: 0.48,
      ends: [undefined, 'party'],
      wings: [[0.1, 4.3, 2.45, 5.1, 4.2]],
      rear: [5],
    },
    west(1.5, 3.5, '#1e2440', 'panel', {
      up: [1.15, 3.95],
      doors: [
        door(1.5, '#1e2440'),
        { x: 0.48, paint: '#1d4a8c', look: 'boards', head: 'flat', w: 0.86, trim: stock },
      ],
      stacks: [[5.4, 3]],
      pipe: 2.3,
    }),
  ],
  // No. 15
  w134123994: [
    [2, 3, 1, 4],
    7.1,
    {
      eaves: 5.5,
      ridge: 7.45,
      back: 5.1,
      crest: 0.47,
      ends: [undefined, 'open'],
      wings: [[2.15, 4.8, 2.6, 4.9, 3.9]],
      rear: [1.1],
    },
    west(4.1, 1.8, '#a5a695', 'lights', { wall: 'stock:#f5efdb', up: [1.25, 3.65] }),
  ],
  // No. 17, forward of both neighbours and without a bay
  w134123991: [
    [1, 2, 6, 3],
    7.4,
    {
      eaves: 5.6,
      ridge: 7.65,
      back: 5.1,
      crest: 0.45,
      ends: ['open', 'open'],
      wings: [[0.05, 3.25, 4.2, 5, 4.7]],
      rear: [4],
    },
    {
      wall: 'stock:#e8e4d8',
      trim: 'stone:#fff3da',
      doors: [
        { x: 0.62, paint: '#b0201e', look: 'half', head: 'brick' },
        { x: 1.78, paint: '#b0201e', head: 'brick' },
      ],
      up: [2.55],
      low: 3.4,
      lintel: 'brick',
      cols: 3,
      frame: '#4a3a30',
      stacks: [[4.6, 1]],
    },
  ],
  // No. 31, detached
  w134125329: [
    [0, 1, 3, 2],
    8.6,
    {
      eaves: 5.3,
      ridge: 7.7,
      back: 5.2,
      ends: ['open', 'open'],
      wings: [[0, 5.05, 2.95, 3.5, 2.7]],
      rear: [1.4, 3.6],
    },
    {
      wall: '#e6dabb',
      trim: '#e9dec2',
      doors: [{ x: 4.2, paint: '#1c1d1f', trim: '#e4d7b8' }],
      up: [1.45, 3.5],
      cols: 2,
      more: (lift) => [
        {
          x: 1.75,
          y: lift + 0.75,
          w: 2.35,
          h: 1.65,
          kind: 'lights',
          cols: 3,
          transom: 1.2,
          sill: 'stone:#dcd3ba',
        },
      ],
      roofLights: [2.7],
      pipe: 0.18,
    },
  ],
  // No. 2, a former shop
  w134123967: [
    [4, 5, 1, 0],
    10.45,
    {
      eaves: 6.2,
      ridge: 8.2,
      back: 5.3,
      crest: 0.32,
      ends: ['party', 'open'],
      flanks: [undefined, 'stock:#e7e3d6'],
      rear: [1.4, 4],
    },
    {
      wall: 'stock:#f3ecd8',
      trim: 'stone:#fff0cc',
      doors: [
        { x: 0.62, paint: '#1b1c1d', look: 'boards', head: 'flat', w: 0.95, trim: dressed },
        { x: 4.85, paint: '#1b1c1d', head: 'flat', w: 0.95, trim: '#1b1c1d' },
      ],
      up: [1.75, 3.95],
      lintel: 'flat',
      glass: [drawn, drawn],
      more: (lift) => [
        {
          x: 2.8,
          y: lift + 1.05,
          w: 2.5,
          h: 1.4,
          kind: 'lights',
          cols: 4,
          transom: 0.7,
          glass: [drawn, drawn],
          sill: dressed,
        },
      ],
      roofLights: [1.7, 3.6, 4.6],
      stacks: [
        [0.05, 2],
        [5.2, 1],
      ],
      pipe: 0.06,
    },
  ],
  // No. 4
  w134124000: [
    [2, 3, 1, 0],
    11.7,
    { eaves: 5.7, ridge: 7.9, back: 4.9, crest: 0.32, ends: ['open', undefined], rear: [2.2] },
    {
      wall: 'stock:#ece6d5',
      doors: [door(0.76, '#2f4f86')],
      up: [2.95],
      low: 2.95,
      cols: 2,
      plinth: engineering,
      glass: [drawn, 'glass:#35404a'],
    },
  ],
  // No. 6
  w134123976: [
    [4, 5, 3, 0],
    7.4,
    { eaves: 5.55, ridge: 7.6, back: 5.5, wings: [[1.75, 4.45, 3, 5.1, 3.6]], rear: [0.9] },
    {
      wall: '#eae9e3',
      trim: '#e0dfd9',
      frame: '#8f959a',
      doors: [{ x: 3.95, paint: '#e9e8e3', look: 'half', head: 'flat' }],
      up: [1.85, 3.7],
      low: 1.85,
      lintel: 'flat',
      cols: 2,
      glass: ['glass:#35404a', drawn],
      roofLights: [1.6, 3.3],
      stacks: [[0.3, 2]],
      pipe: 0.1,
    },
  ],
  // No. 8. Its rear dormer is on the lidar.
  w134123999: [
    [4, 5, 3, 0],
    7.3,
    {
      eaves: 5.7,
      ridge: 7.8,
      back: 5.6,
      ends: [undefined, 'party'],
      wings: [[0.05, 2.65, 5.5, 5.2, 2.9]],
      rear: [4.2],
      dormer: [0.4, 3.9, 7.7],
    },
    {
      wall: 'stock:#eee7d3',
      doors: [door(0.76, '#eceae3')],
      up: [1.4, 3.3],
      low: 3.3,
      plinth: 'stock:#cdcfc9',
      roofLights: [2, 3.7],
      stacks: [[5, 2]],
    },
  ],
  // No. 10
  w134123982: [
    [4, 5, 3, 0],
    7.5,
    {
      eaves: 5.7,
      ridge: 7.8,
      back: 5.6,
      wings: [
        [0.05, 1.7, 2.3, 3.1, 2.5],
        [1.7, 4, 6.6, 5.2, 3.2],
      ],
      rear: [0.9],
    },
    {
      wall: stock,
      doors: [door(3.3, '#eceae3', 'lights')],
      up: [1],
      low: 1,
      plinth: engineering,
      glass: [drawn, 'glass:#35404a'],
      pipe: 2.35,
    },
  ],
  // No. 12
  w134123998: [
    [2, 3, 1, 0],
    7.5,
    {
      eaves: 5.7,
      ridge: 7.8,
      back: 5.6,
      ends: ['open', undefined],
      wings: [
        [3, 5.9, 7, 5.2, 3.4],
        [0.05, 3, 7, 3.2, 2.4],
      ],
      rear: [1.4],
    },
    {
      wall: 'stock:#e1ded5',
      doors: [door(4.55, '#1d5fb4', 'half')],
      up: [1.85],
      low: 1.85,
      plinth: engineering,
      stacks: [
        [0.36, 2],
        [5.95, 1],
      ],
      pipe: 0.12,
    },
  ],
}

type Unit = [width: number, home: Home, shell?: Partial<Shell>]
const flat = { lintel: 'flat' } as const
const open: Door = { x: 4.24, paint: '#1a1a1a', look: 'open', trim: '#ece4cd' }

/** Nos 19 to 29, from the south end. A passage opens between 21 and 23. */
const suttonTerrace: Unit[] = [
  [
    5.15,
    west(0.8, 3.6, '#a5201f', 'half', {
      up: [1.35, 3.6],
      cols: 1,
      stacks: [
        [0.35, 1],
        [5.15, 3],
      ],
    }),
    { ends: ['open', undefined] },
  ],
  [
    6.15,
    west(3.85, 1.6, '#2743a5', 'lights', {
      up: [1.6, 3.75],
      doors: [
        door(3.85, '#2743a5', 'lights'),
        { x: 5.05, paint: '#7fc4c6', look: 'boards', w: 0.86, gate: 1.5 },
      ],
      bay: { x: 1.6, paint: cream },
      trim: '#efe8d5',
    }),
  ],
  [
    5.15,
    west(0.8, 3.5, '#d9d9d3', 'panel', {
      up: [1.3, 3.5],
      cols: 1,
      bay: { x: 3.5, paint: '#ded2b4', glass: drawn, cols: 1 },
      plaque: ['SUTTON', 'TERRACE'],
      roofLights: [1.5, 3],
      stacks: [[5.15, 3]],
    }),
  ],
  [5.15, west(3.9, 1.6, '#1f2f7e', 'lights', { stacks: [[5.15, 2]] })],
  [
    5.15,
    west(3.9, 1.6, '#27583a', 'lights', {
      wall: 'stock:#e9e5da',
      trim: '#ece3cd',
      bay: { x: 1.6, paint: '#ddd3ba', frame: '#dcd8ca', glass: 'glass:#4d4640' },
      glass: [drawn, drawn],
      gutter: '#27583a',
      pipe: 2.95,
      roofLights: [2.4],
      stacks: [[5.15, 2]],
    }),
  ],
  [
    5.15,
    west(3.95, 1.6, '#1f7a5a', 'panel', {
      wall: '#ebeae4',
      trim: '#e3e1d9',
      bay: { x: 1.6, paint: '#e9e8e1', roof: slate },
      plaque: [],
      roofLights: [3.2, 3.95],
      pipe: 0.2,
    }),
    { ends: [undefined, 'open'] },
  ],
]

/** The usual east side house, with its door on the left or right. */
const east = (side: 'left' | 'right', paint: string, home: Partial<Home> = {}, look?: Door['look']): Home => ({
  wall: stock,
  plinth: engineering,
  cols: 2,
  doors: [door(side === 'left' ? 0.76 : 4.23, paint, look)],
  up: side === 'left' ? [1.4, 3.35] : [1.65, 3.6],
  low: side === 'left' ? 3.35 : 1.65,
  ...home,
})
/** Nos 34 to 14, from the north end. */
const evens: Home[] = [
  {
    wall: 'stock:#d9d8ce',
    base: [3.15, 'stock:#f0e7d2'],
    doors: [],
    up: [1.6, 3.6],
    lintel: 'flat',
    cols: 1,
    more: (lift) => [
      ...[1.6, 3.6].map((x) => ({
        x,
        y: lift + 0.82,
        w: 1.05,
        h: 1.6,
        head: 'stone:#eedcb4',
        shape: 'flat' as const,
        sill: '#5b2320',
      })),
      ...[1.6, 3.6].map((x) => ({
        x,
        y: 3.95,
        w: 0.95,
        h: 1.5,
        head: dressed,
        shape: 'flat' as const,
        sill: '#5b2320',
      })),
    ],
    stacks: [[0.4, 1]],
    pipe: 4.85,
  },
  east(
    'left',
    '#4a2f26',
    { ...flat, up: [3.35], glass: [drawn, 'glass:#35404a'], cols: 1, pipe: 2.45 },
    'half'
  ),
  east('right', '#a9bcc4', { up: [1.65], stacks: [[0, 2]], roofLights: [2.6] }, 'lights'),
  east('right', '#4a4d52', {
    low: 1.4,
    up: [1.5, 3.65],
    doors: [door(3.06, '#4a4d52', 'lights'), { x: 4.24, paint: '#17181a', look: 'boards' }],
    trim: '#f0ead8',
    glass: [drawn, drawn],
    cols: 1,
    plaque: ['SUTTON', 'VILLAS', '1872'],
    stacks: [[0, 2]],
  }),
  east('right', '#3a2822', {
    low: 1.4,
    up: [1.4],
    doors: [door(3.06, '#3a2822'), open],
    trim: '#ece4cd',
    plinth: 'paintedStock:#a9c49a',
    glass: [drawn, drawn],
    cols: 1,
    stacks: [[0, 2]],
    pipe: 0.1,
  }),
  east('left', '#8fbfd6', { up: [3.35], gutter: '#d8d8d2' }),
  east(
    'right',
    '#eceae3',
    {
      wall: cleaned,
      plinth: undefined,
      cols: 1,
      glass: [drawn, drawn],
      gutter: '#d8d8d2',
      pipe: 4.9,
      stacks: [[0, 1]],
    },
    'half'
  ),
  east('left', '#c1121f', { gutter: '#d8d8d2' }),
  east('right', '#c1121f', {
    plaque: ['EBENEZER', 'COTTAGE'],
    roofLights: [1.7, 3.6],
    stacks: [[0, 2]],
    pipe: 0.1,
  }),
  east('right', '#4d2b22', { ...flat, glass: [drawn, drawn], cols: 1, gutter: '#4d2b22', stacks: [[0, 1]] }),
  east('left', '#7d8187', { ...flat, pipe: 0.06, stacks: [[4.6, 2]] }),
]

const slide = (a: Vec2, b: Vec2, d: number): Vec2 => {
  const t = Math.min(1, d / length(a, b))
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
const terrace = (k: Kit, site: Feature, corners: Vec2[], units: Unit[], shell: Omit<Shell, 'corners'>) => {
  const [a, b, c, d] = corners,
    total = units.reduce((sum, [w]) => sum + w, 0)
  let from = 0
  for (const [w, home, own] of units) {
    const [s, t] = [from / total, (from += w) / total]
    const cut = (p: Vec2, q: Vec2, r: number) => slide(p, q, length(p, q) * r)
    house(
      k,
      site,
      { ...shell, ...own, corners: [cut(a, b, s), cut(a, b, t), cut(d, c, t), cut(d, c, s)] },
      home
    )
  }
}

/** Nos 36 to 38. A carport on the left, and a gable that the map leaves out on the right. */
function infill(k: Kit, site: Feature) {
  const [p0, p1, p2, p3] = site.points
  const teal = '#1f4d50',
    brick = 'stock:#f5efe1',
    band = 'stone:#fff2d6'
  const eaves = 5.2,
    ridge = 7.3,
    peak = 6.6,
    deep = 7.05
  const end = 9.36
  wall(k, site, p2, p3, (w, foot) => {
    const lift = grade(k, site, 2.4) + 0.02
    facade(k, box4([0, w], [foot, eaves]), brick, [
      { x: 2.72, y: lift, w: 4.2, h: 2.3, kind: 'open', depth: 0.3 },
      ...[2.05, 3.5].map((x) => ({
        x,
        y: 3.1,
        w: 0.95,
        h: 1.8,
        cols: 2,
        frame: teal,
        head: band,
        shape: 'flat' as const,
        glass: [drawn, 'glass:#35404a'] as [string, string],
      })),
    ])
    bar(k, [0.5, 4.95], [lift + 2.3, lift + 2.62], [0, 0.03], band, 'lrtb')
    // The front door stands in a boarded lobby beside the car.
    const [l, m, r] = [0.62, 1.98, 4.82],
      top = lift + 2.3
    const face = (finish: string, ...p: [P3, P3, P3, P3]) => sheet(k, p, finish)
    const oak = 'matte:#8a5432'
    face(oak, [l, lift, -1.3], [m, lift, -1.3], [m, top, -1.3], [l, top, -1.3])
    face(oak, [l, lift, -0.3], [l, lift, -1.3], [l, top, -1.3], [l, top, -0.3])
    face(oak, [m, lift, -1.3], [m, lift, -5], [m, top, -5], [m, top, -1.3])
    face('#241f1b', [m, lift, -5], [r, lift, -5], [r, top, -5], [m, top, -5])
    face('#4a3a2e', [r, lift, -5], [r, lift, -0.3], [r, top, -0.3], [r, top, -5])
    face('#5d5348', [l, top, -5], [r, top, -5], [r, top, -0.3], [l, top, -0.3])
    face('cobble:#a59c8e', [l, lift, 0], [r, lift, 0], [r, lift, -5], [l, lift, -5])
    k.at(1.36, lift + 0.03, -1.3, 0, () => {
      panel(k, 0, 1.03, 0.02, 0.92, 2.06, teal)
      for (const x of [-0.16, 0.16]) panel(k, x, 1.4, 0.034, 0.13, 0.8, 'glass:#b9c2c0')
    })
    // Window box with red flowers.
    bar(k, [1.3, 4.25], [2.86, 3.06], [0, 0.24], '#4a4038', 'lrtb')
    for (let i = 0; i < 9; i++) {
      const x = 1.42 + i * 0.335
      clump(k, [x, 3.02, 0.14], 0.3, 0.3, '#7f9a56', { seed: i, cards: 5 })
      for (const s of [-1, 1])
        k.box(x + s * 0.09, 3.2 + ((i * 3) % 4) * 0.03, 0.2, 0.1, 0.09, 0.07, '#c4252b', i, i, 0)
    }

    const [L, R] = [w, end],
      mid = (L + R) / 2,
      n = R - L
    // Rooflight-sized roundel, a wide teal window and a hanging basket.
    const roundel = Array.from({ length: 16 }, (_, i): Vec2 => {
      const t = (i * Math.PI) / 8
      return [mid + 0.38 * Math.cos(t), 5.25 + 0.38 * Math.sin(t)]
    })
    const [x0, x1, y0, y1] = [mid - 0.55, R - 0.32, lift + 1, lift + 2.65]
    cutFace(
      k,
      [
        [L, foot],
        [R, foot],
        [R, eaves],
        [mid, peak],
        [L, eaves],
      ],
      [roundel, box4([x0, x1], [y0, y1])],
      brick
    )
    roundel.forEach((p, i) => {
      const q = roundel[(i + 1) % 16]
      const out = ([x, y]: Vec2): Vec2 => [mid + (x - mid) * 1.14, 5.25 + (y - 5.25) * 1.14]
      sheet(
        k,
        [
          [...q, 0.02],
          [...p, 0.02],
          [...out(p), 0.02],
          [...out(q), 0.02],
        ].reverse() as P3[],
        teal
      )
      sheet(
        k,
        [
          [...p, -0.1],
          [...p, 0.02],
          [...q, 0.02],
          [...q, -0.1],
        ],
        teal
      )
      k.tri([mid, 5.25, -0.06], [...p, -0.06], [...q, -0.06], 'glass:#8d979a')
    })
    bar(k, [mid - 0.02, mid + 0.02], [4.88, 5.62], [-0.06, -0.01], teal, 'lr')
    k.at((x0 + x1) / 2, y0, -0.1, 0, () => {
      lights(k, x1 - x0, y1 - y0, teal, 1, 'glass:#6f7c80', 1.25)
      for (const x of [-0.5, 0, 0.5]) bar(k, [x - 0.025, x + 0.025], [1.25, 1.6], [0, 0.05], teal, 'lr')
    })
    for (const s of [0, 1])
      k.at(s ? x1 : x0, 0, s ? -0.1 : 0, s ? -Math.PI / 2 : Math.PI / 2, () =>
        panel(k, 0.05, (y0 + y1) / 2, 0, 0.1, y1 - y0, brick)
      )
    bar(k, [x0 - 0.9, x1 + 0.08], [y1, y1 + 0.2], [-0.1, 0.03], band, 'lrtb')
    bar(k, [x0 - 0.1, x1 + 0.08], [y0 - 0.09, y0], [-0.1, 0.05], 'stock:#cdd3d3', 'lrtb')
    k.rod(L, foot, 0.07, L, eaves, 0.07, 0.045, '#1d2526', 6)
    k.rod(0.16, foot, 0.07, 0.16, eaves, 0.07, 0.045, '#1d2526', 6)

    const z = -deep
    // Left roof along the street, right roof back from it.
    sheet(
      k,
      [
        [-0.06, eaves - 0.05, 0.1],
        [L, eaves - 0.05, 0.1],
        [L, ridge, z / 2],
        [-0.06, ridge, z / 2],
      ],
      slate
    )
    sheet(
      k,
      [
        [L, eaves - 0.05, z - 0.1],
        [-0.06, eaves - 0.05, z - 0.1],
        [-0.06, ridge, z / 2],
        [L, ridge, z / 2],
      ],
      slate
    )
    bar(k, [0, L], [eaves - 0.14, eaves - 0.03], [0, 0.17], iron, 'lrtb')
    sheet(
      k,
      [
        [R + 0.05, eaves - 0.04, 0.08],
        [R + 0.05, eaves - 0.04, z],
        [mid, peak, z],
        [mid, peak, 0.08],
      ],
      slate
    )
    sheet(
      k,
      [
        [L - 0.05, eaves - 0.04, z],
        [L - 0.05, eaves - 0.04, 0.08],
        [mid, peak, 0.08],
        [mid, peak, z],
      ],
      slate
    )
    const pitch = Math.atan2(peak - eaves, n / 2),
      run = Math.hypot(peak - eaves, n / 2)
    for (const s of [-1, 1])
      k.box(
        mid + (s * n) / 4,
        (peak + eaves) / 2 - 0.05,
        0.05,
        run + 0.05,
        0.13,
        0.08,
        '#24282a',
        0,
        0,
        -s * pitch
      )
    const side = (p: Vec2, q: Vec2, profile: Vec2[]) =>
      k.at(p[0], 0, p[1], yawOf(p, q), () => cutFace(k, [[0, foot], [deep, foot], ...profile], [], brick))
    side(
      [0, z],
      [0, 0],
      [
        [deep, eaves],
        [deep / 2, ridge],
        [0, eaves],
      ]
    )
    side(
      [L, 0],
      [L, z],
      [
        [deep, eaves],
        [deep / 2, ridge],
        [0, eaves],
      ]
    )
    side(
      [R, 0],
      [R, z],
      [
        [deep, eaves],
        [0, eaves],
      ]
    )
  })
  wall(k, site, p0, p1, (w, foot) => {
    cutFace(
      k,
      [
        [0, foot],
        [w, foot],
        [w, eaves],
        [0, eaves],
      ],
      [],
      brick
    )
    pane(k, 1.4, 3, 1, 1.3, teal)
    pane(k, 3.9, 3, 1, 1.3, teal)
    pane(k, 2.8, 0.1, 2.2, 2.1, teal)
    cutFace(
      k,
      [
        [-3.72, foot],
        [0, foot],
        [0, eaves],
        [-1.86, peak],
        [-3.72, eaves],
      ],
      [],
      brick
    )
    pane(k, -1.86, 3.1, 1, 1.3, teal)
  })
}

const homes: Place['homes'] = {
  ...shops,
  w134124001: (k, site) =>
    terrace(k, site, site.points, suttonTerrace, { eaves: 5.7, ridge: 8.25, rear: [1.4, 3.7] }),
  w134128557: infill,
  w134128566(k, site) {
    const [p0, p1, p2, p3] = site.points
    // No. 34 has three storeys, No. 22 a grey dormer behind the ridge and No. 14 an open end.
    const own: Record<number, Partial<Shell>> = {
      0: { eaves: 9, ridge: 10.2, ends: ['open', 'open'], flanks: [undefined, 'plaster:#d9c391'] },
      6: { dormer: [0.7, 4.3, 8.3] },
      10: { ends: [undefined, 'open'] },
    }
    terrace(
      k,
      site,
      [p2, p3, p0, p1],
      evens.map((home, i): Unit => [5, home, own[i]]),
      { eaves: 5.75, ridge: 8.05, rear: [2.4] }
    )
  },
}
for (const [id, [[fl, fr, rl, rr], depth, shell, home]] of Object.entries(plots))
  homes[id] = (k, site) => {
    const p = site.points
    house(
      k,
      site,
      { ...shell, corners: [p[fl], p[fr], slide(p[fr], p[rr], depth), slide(p[fl], p[rl], depth)] },
      home
    )
  }

// Fronts of the east side: station and offset, from north to south.
const fronts: Vec2[] = [
  [84, -3.8],
  [87.29, -3.7],
  [92.93, -3.61],
  [97.65, -3.62],
  [97.66, -3.78],
  [125, -3.52],
  [152.59, -3.27],
  [153.43, -2.88],
  [159.42, -2.99],
  [168.79, -2.89],
  [173.32, -3.01],
  [177.62, -2.85],
  [183.22, -2.85],
  [190.01, -3.08],
  [204.2, -2.9],
]
const kerb = -1.6
/** Level of the east paving: flush with the feet, then over the edge of the mapped footway behind. */
const paving = (o: number) =>
  o > -2.8 ? 0.012 : 0.037 + Math.min(0, -(o + 2.95) * -0.167) + Math.max(0, -o - 2.95) * 0.0243

function eastPavement(k: Kit, [s, a]: Vec2, [t, b]: Vec2) {
  const strip = (p: [number, number], q: [number, number], finish: string, uv?: Vec2) => {
    // p and q hold the outer and inner offsets at each end.
    const cut = [-9, -2.95, -2.8, 0]
    for (let i = 1; i < cut.length; i++) {
      const clip = (o: number) => Math.min(cut[i], Math.max(cut[i - 1], o))
      const [e, f, g, h] = [clip(p[1]), clip(p[0]), clip(q[0]), clip(q[1])]
      const point = (u: number, o: number): P3 => {
        const [x, z] = at(u, o)
        return [x, paving(o), z]
      }
      const map = (u: number, o: number): Vec2 => (uv ? [u, uv[0] + (kerb - 0.13 - o) * uv[1]] : [u, -o])
      const [A, B, C, D] = [point(s, e), point(s, f), point(t, g), point(t, h)]
      if (f - e > 1e-3) k.tri(A, B, C, finish, [map(s, e), map(s, f), map(t, g)])
      if (g - h > 1e-3) k.tri(A, C, D, finish, [map(s, e), map(t, g), map(t, h)])
    }
  }
  const back = 0.26
  strip([kerb, kerb - 0.13], [kerb, kerb - 0.13], 'stone:#dedad2')
  strip([kerb - 0.13, a + back], [kerb - 0.13, b + back], 'pavement:#d3cdc1', [-0.021, 1.16 / 1.05])
  strip([a + back, a - 0.02], [b + back, b - 0.02], 'pavers:#b5aca0')
}

const line = (k: Kit, from: number, to: number, o: number, end = o) => {
  const n = Math.ceil((to - from) / 6)
  const x = (i: number) => o + ((end - o) * i) / n
  for (let i = 0; i < n; i++) {
    const [s, t] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n]
    k.convexGround(
      [at(s, x(i) - 0.024), at(s, x(i) + 0.024), at(t, x(i + 1) + 0.024), at(t, x(i + 1) - 0.024)],
      0.002,
      'marking:#ccb15e'
    )
  }
}

/** Turn that points local +Z across the street from its west side. */
const facing = 1.3
const bin = (k: Kit, s: number, o: number, paint: string, turn = 0) => {
  const [x, z] = at(s, o)
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, (o > 0 ? facing : facing + Math.PI) + turn, () => {
      k.cyl(0, 0.5, 0, 0.4, 0.33, 0.9, paint, 4, 0, Math.PI / 4)
      k.box(0, 0.99, 0.02, 0.6, 0.08, 0.68, paint)
      k.box(0, 0.12, -0.27, 0.5, 0.2, 0.12, '#242526')
    })
  )
}
const black = '#2f3033',
  blue = '#263a70',
  green = '#3f6b3c'

function* paint(k: Kit) {
  for (let i = 1; i < fronts.length; i++) {
    if (fronts[i][0] - fronts[i - 1][0] < 0.1) continue
    terrain(k, () => eastPavement(k, fronts[i - 1], fronts[i]))
    yield
  }
  terrain(k, () => {
    // The kerb runs in to the wall at the north end, before the next row.
    k.convexGround([at(81.6, -2.7), at(84, -1.6), at(84, -2.8), at(81.6, -2.8)], 0.008, 'pavement:#d3cdc1')
    // Yellow lines on both sides at Mill Road.
    for (const o of [-1.17, -1.3]) line(k, 178, 203.4, o)
    for (const o of [2.52, 2.65]) line(k, 188.5, 201.8, o)
  })
  yield
  // Front gardens between the pavement and the houses.
  const plots: [from: number, to: number, back: number, back2: number, finish: string][] = [
    [163.8, 169.05, 6.1, 6.2, 'aggregate:#bdb09c'],
    [159, 163.8, 8.15, 8.3, 'pavers:#b3a797'],
    [154.5, 159, 8.05, 8.15, 'aggregate:#c4b79f'],
    [149.4, 154.5, 8, 8.05, 'flags:#cbc3b3'],
    [144.3, 149.4, 7.9, 8, 'aggregate:#bfb3a0'],
    [139.9, 144.3, 7.75, 7.9, 'pavers:#a99a8a'],
    [134.1, 139.9, 7.7, 7.75, 'flags:#c2b9a8'],
    [129.25, 134.1, 7.6, 7.7, 'pavers:#b7a78f'],
    [124.4, 129.25, 5.7, 5.75, 'flags:#c8bfae'],
    [92.5, 124.4, 6.08, 6.55, 'pavers:#aea292'],
    [84, 92.5, 6.15, 6.6, 'aggregate:#b7ab98'],
  ]
  for (const [s, t, o, u, finish] of plots) {
    pave(k, [at(s, 4.38), at(t, 4.38), at(t, u), at(s, o)], -0.014, finish)
    yield
  }
  for (const [s, t, high] of gardens) {
    const finish = s > 104 && s < 106 ? 'stock:#ceccc8' : s < 104 ? 'paintedStock:#dcd6c6' : buff
    gardenWall(
      k,
      [at(s, frontLine), at(t, frontLine)],
      high,
      finish,
      s < 104 ? 'stone:#dcd6c6' : 'stock:#e5e1d5'
    )
    // The pier stands beside the gate.
    const gate = s === 149.5 || s === 134.2 ? t : s
    const [x, z] = at(gate, frontLine)
    terrain(k, () =>
      k.at(x, 0, z, facing, () => {
        k.box(0, 0.32, 0, 0.34, 0.86, 0.34, finish)
        k.box(0, 0.77, 0, 0.4, 0.07, 0.4, 'stone:#c9bfa8')
      })
    )
    yield
  }
  for (const s of partings) gardenWall(k, [at(s, 4.95), at(s, 7.6)], 0.55, 'stock:#e0ded3', 'stock:#d9d8cf')
  // Iron rail on the low wall of No. 7.
  terrain(k, () => {
    for (let s = 149.6; s < 152.8; s += 0.22) {
      const [x, z] = at(s, frontLine)
      k.rod(x, 0.5, z, x, 0.92, z, 0.011, iron, 4)
    }
    const [[x, z], [u, v]] = [at(149.55, frontLine), at(152.85, frontLine)]
    k.box((x + u) / 2, 0.86, (z + v) / 2, 3.3, 0.03, 0.03, iron, 0, yawOf([x, z], [u, v]))
  })
  yield
  for (const [s, o, paint] of [
    [161.9, 5.6, green],
    [137.2, 6.5, black],
    [136.4, 5.3, blue],
    [135.7, 5.3, green],
    [110, 5.3, black],
    [109.3, 5.3, blue],
    [108.6, 5.3, blue],
    [106.3, 5.25, blue],
    [105.4, 5.25, black],
    [99.6, 5.6, black],
    [96.8, 5.2, blue],
    [96, 5.2, green],
    [151.6, -2.92, green],
    [152.15, -2.92, blue],
  ] as const)
    bin(k, s, o, paint)
  yield

  // Plants in the gardens.
  const plant = (s: number, o: number, high: number, wide: number, tint: string, seed = 0) => {
    const [x, z] = at(s, o)
    rigid(k, k.ground(x, z), () => leafyShrub(k, [x, -0.03, z], wide, high, foliage(tint), { seed }))
  }
  plant(145.3, 5.9, 2.3, 1.7, '#b9a640', 1)
  yield
  plant(144.9, 6.6, 1.7, 1.3, '#a99c3c', 2)
  for (const [s, o, size, tint] of [
    [159.6, 7.3, 1.1, '#5f7c42'],
    [156.9, 5.5, 0.8, '#65804a'],
    [118.4, 5.35, 0.75, '#6f8a5a'],
    [142.4, 6.2, 0.7, '#5b7a45'],
    [131.5, 5.6, 0.7, '#6a8350'],
    [94.9, 5.5, 0.6, '#5d7f3e'],
    [97.3, 5.75, 0.55, '#5d7f3e'],
  ] as const) {
    shrub(k, ...at(s, o), size, tint)
    yield
  }
  // Tall border at No. 7 and hollyhocks at No. 23.
  for (const [s, o, high, tint] of [
    [150.4, 6.3, 1.35, '#8fa35e'],
    [151.1, 6.4, 1.5, '#86a05c'],
    [152, 6.2, 1.2, '#93a765'],
    [152.7, 5.7, 0.9, '#a3a558'],
    [111.4, 5.9, 1.7, '#8c9c62'],
    [110.9, 5.95, 1.5, '#8c9c62'],
    [98.2, 5.5, 1.5, '#8fa35e'],
  ] as const) {
    const [x, z] = at(s, o)
    rigid(k, k.ground(x, z), () => {
      clump(k, [x, 0, z], high, 0.55, tint, { seed: s, cards: 11 })
      for (let i = 0; i < 4; i++)
        k.box(
          x + 0.16 * Math.cos(i * 2.4 + s),
          high * (0.6 + 0.1 * i),
          z + 0.16 * Math.sin(i * 2.4 + s),
          0.09,
          0.09,
          0.09,
          i % 2 ? '#c7403f' : '#dc8ba0',
          i,
          i
        )
    })
  }
  yield

  // Gates beside the detached house, in the alley and north of Nos 36 to 38.
  boardFence(k, [at(92.45, 6.35), at(90.15, 6.1)], 1.9, '#2f2f2e')
  boardFence(k, [at(85, 5.95), at(84.15, 5.9)], 1.9, '#3a3733')
  boardFence(k, [at(152.65, -3.22), at(153.4, -3.2)], 1.8, '#5e5548')
  boardFence(k, [at(85.35, -3.98), at(87.25, -3.98)], 2.2, '#26282a')
  yield

  // Yard of the public house behind its wall, with the outhouse on the lidar.
  const wash = 'paintedStock:#e6dcc2'
  const [y0, y1, y2, y3] = yard.map(([s, o]) => at(s, o))
  const [g0, g1] = [at(184.6, 4.9), at(187.7, 4.9)]
  gardenWall(k, [y0, y1, g0], 2, wash, 'stone:#b9b1a0', 0.24)
  yield
  gardenWall(k, [g1, y2, y3], 2, wash, 'stone:#b9b1a0', 0.24)
  pave(k, [at(169.3, 4.38), at(190.9, 4.38), at(190.9, 13.8), at(169.3, 13.8)], -0.024, 'asphalt:#9b9890')
  yield
  terrain(k, () => {
    const yaw = yawOf(g1, g0)
    for (const [i, s] of [185.38, 186.92].entries()) {
      const [x, z] = at(s, 4.88)
      k.at(x, 0, z, yaw, () => {
        k.box(0, 0.98, 0, 1.53, 1.86, 0.06, 'matte:#2f4a50')
        for (let j = -3; j <= 3; j++) k.box(j * 0.21, 0.98, 0.034, 0.014, 1.84, 0.012, 'matte:#1d2f33')
        k.box((i ? 1 : -1) * 0.6, 1, 0.05, 0.05, 0.18, 0.05, iron)
      })
    }
    for (const p of [g0, g1]) k.box(p[0], 1.05, p[1], 0.36, 2.3, 0.36, wash, 0, facing)
  })
  {
    const [a, b, c, d] = [at(175.1, 6.2), at(169.05, 6.2), at(169.05, 13.2), at(175.1, 13.2)]
    rigid(k, k.ground(...a), () => {
      const side = (p: Vec2, q: Vec2, from: number, to: number) =>
        k.at(p[0], 0, p[1], yawOf(p, q), () => {
          const n = length(p, q)
          facade(
            k,
            [
              [0, -0.2],
              [n, -0.2],
              [n, to],
              [0, from],
            ],
            'stock:#e3e0d6'
          )
          if (n > 6.5) for (const x of [1.6, 4.9]) pane(k, x, 1.1, 1, 1)
          else if (from < to) k.box(1.6, 1.05, 0.03, 0.95, 2.1, 0.06, '#33443f')
        })
      side(a, b, 3.7, 5.2)
      side(d, a, 3.7, 3.7)
      side(c, d, 5.2, 3.7)
      const p = [a, b, c, d].map(([x, z], i): P3 => [x, i % 3 ? 5.24 : 3.72, z])
      sheet(k, [p[3], p[0], p[1], p[2]], slate)
    })
  }
  yield

  {
    // Tall plain wall that hides a lean-to, in the colours of the public house.
    const [s, S] = leanTo.s,
      [o, O] = leanTo.o
    const [a, b, c, d] = [at(S, o), at(s, o), at(s, O), at(S, O)]
    // Its bands meet those of the public house, so both share one floor.
    rigid(k, k.ground(...at(198.3, 11.4)), () => {
      const side = (p: Vec2, q: Vec2, paint: (w: number) => void) =>
        k.at(p[0], 0, p[1], yawOf(p, q), () => paint(length(p, q)))
      const [teal, wash] = ['paintedStock:#34525e', 'paintedStock:#f0e4c9']
      side(a, b, (w) => {
        facade(k, box4([0, w], [-0.35, 3.3]), teal, [
          { x: w * 0.55, y: 1.5, w: 0.75, h: 0.85, kind: 'lights', cols: 1, sill: '#26404a' },
        ])
        facade(k, box4([0, w], [3.3, 6.1]), wash)
        bar(k, [0, w], [3.27, 3.35], [0, 0.04], '#2d4a55', 'tb')
        bar(k, [0, w], [6.08, 6.18], [-0.3, 0.05], 'stone:#dedad2', 'lrtb')
      })
      side(b, c, (w) =>
        facade(
          k,
          [
            [0, -0.35],
            [w, -0.35],
            [w, 3.6],
            [0.25, 5.8],
            [0.25, 6.1],
            [0, 6.1],
          ],
          wash
        )
      )
      side(c, d, (w) => facade(k, box4([0, w], [-0.35, 3.6]), wash))
      const [p, q] = [at(s, o + 0.25), at(S, o + 0.25)]
      sheet(
        k,
        [
          [c[0], 3.58, c[1]],
          [d[0], 3.58, d[1]],
          [q[0], 5.8, q[1]],
          [p[0], 5.8, p[1]],
        ].reverse() as P3[],
        slate
      )
    })
  }
  yield

  // Open yard between No. 2 and the shops.
  terrain(k, () => {
    const tarmac = 'asphalt:#a5a19a'
    const band = (from: number, to: number, y: number, Y: number) => {
      const [a, b, c, d] = [at(183.25, from), at(190, from), at(190, to), at(183.15, to)]
      const p = [a, b, c, d].map(([x, z], i): P3 => [x, i < 2 ? y : Y, z])
      k.tri(p[0], p[1], p[2], tarmac)
      k.tri(p[0], p[2], p[3], tarmac)
    }
    band(-2.95, -4.43, 0.041, 0.075)
    band(-4.43, -4.8, 0.075, -0.016)
    band(-4.8, -13.4, -0.016, -0.016)
  })
  boardFence(k, [at(183.25, -11.6), at(190.05, -11.6)], 1.9, '#2b2a29')
  yield
  {
    // Black shed beyond the fence.
    const [x, z] = at(186.8, -14.2)
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0, z, facing, () => {
        k.box(0, 1.2, 0, 6, 2.4, 3.6, 'matte:#2d2c2a')
        k.box(0, 2.5, 0, 6.4, 0.12, 4, 'matte:#5c5c5a')
      })
    )
  }
  yield

  // Forecourt of the public house.
  pave(k, [at(190.9, 4.36), at(203.9, 4.36), at(204, 5.82), at(190.9, 5.86)], -0.014, 'asphalt:#98958f')
  terrain(k, () => {
    const [s, S] = planter.s,
      [o, O] = planter.o
    const box = [at(S, o), at(s, o), at(s, O), at(S, O)]
    box.forEach((p, i) => {
      const q = box[(i + 1) % 4],
        n = length(p, q)
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
        k.box(0, 0.32, -0.11, n, 0.84, 0.22, 'stock:#e5e2d7')
      )
    })
    pave(
      k,
      [at(s + 0.2, o + 0.2), at(S - 0.2, o + 0.2), at(S - 0.2, O - 0.2), at(s + 0.2, O - 0.2)],
      0.66,
      '#4b3d30'
    )
  })
  yield
  for (const [i, s] of [201.45, 202.2, 202.95].entries()) {
    const [x, z] = at(s, 5.08)
    rigid(k, k.ground(x, z) + 0.66, () =>
      leafyShrub(k, [x, 0, z], 1.15, 1.15 - 0.12 * i, foliage(['#6f8a4a', '#7d9550', '#62803f'][i]), {
        seed: i,
      })
    )
    yield
  }
  terrain(k, () => {
    for (const [i, [s, o, w]] of cabinets.entries()) {
      const [x, z] = at(s, o),
        high = i ? 1.02 : 1.2,
        tint = i ? '#33473a' : '#175c43'
      k.at(x, 0, z, facing, () => {
        k.box(0, high / 2 - 0.05, 0, w, high + 0.1, 0.6, tint)
        k.box(0, high + 0.02, 0, w + 0.06, 0.05, 0.66, tint)
        k.box(0, high / 2, 0.305, 0.02, high - 0.12, 0.012, '#0f3a2b')
      })
    }
    for (const [i, s] of stands.entries()) {
      const [x, z] = at(s, 5.05)
      k.at(x, 0, z, facing - Math.PI, () => {
        cycleStand(k, 0, 0)
        if (i < 2) k.at(0.16, 0, 0.03, 0.05, () => bicycle(k, ['#4a4f7c', '#3f8f86'][i], false))
      })
    }
  })
  yield

  // Paving between the shops and the footways of Mill Road and Headly Street,
  // and at the corner of the public house.
  pave(
    k,
    (
      [
        [206.4, -4.7],
        [207.1, -4.7],
        [207.25, -11.2],
        [208.75, -18.2],
        [209.3, -19.6],
        [211.6, -23.6],
        [211.3, -24.85],
        [206.7, -26.5],
        [204.5, -26.4],
        [206.65, -24.6],
        [206.81, -20.3],
        [206.41, -14.28],
      ] as Vec2[]
    ).map(([s, o]) => at(s, o)),
    -0.014,
    'flags:#e2d8c4'
  )
  pave(k, [at(203.9, 4.36), at(205.5, 4.36), at(204.9, 5.5), at(204, 5.85)], -0.014, 'flags:#e2d8c4')
  yield

  // Lamp columns, plates for the parking bays and telegraph poles.
  for (const s of lamps) lampColumn(k, ...at(s, 4.24), facing, 6)
  terrain(k, () => {
    for (const [s, o] of [
      [129.2, 4.3],
      [91.8, 4.3],
    ]) {
      const [x, z] = at(s, o)
      k.at(x, 0, z, facing, () => {
        k.rod(0, -0.1, 0, 0, 2.5, 0, 0.03, 'metal:#8d9292', 6)
        k.box(0, 2.28, 0.04, 0.3, 0.42, 0.012, '#e8e8e4')
        k.box(-0.07, 2.4, 0.048, 0.13, 0.14, 0.01, '#2b4a9a')
      })
    }
    for (const [s, o] of poles) {
      const [x, z] = at(s, o)
      k.cyl(x, 4, z, 0.09, 0.13, 8.4, 'matte:#5d4a39', 8)
      k.box(x, 7.7, z, 0.24, 0.34, 0.2, 'matte:#3b3a37', 0, facing)
      k.cyl(x, 8.05, z, 0.16, 0.16, 0.05, iron, 8)
    }
  })
  yield
  for (const [s, tint] of cars) {
    parkedCar(k, {
      way: 'w3987054',
      segment: 1,
      centre: at(s, 1.98),
      yaw: facing + Math.PI / 2,
      paint: tint,
      scale: 1,
      height: 1,
    })
    yield
  }
  parkedCar(k, {
    way: 'w3987054',
    segment: 1,
    centre: at(185.35, -7.15),
    yaw: facing,
    paint: 7,
    scale: 0.96,
    height: 1.02,
  })
}

const place: Place = { paint, homes }
export default place
