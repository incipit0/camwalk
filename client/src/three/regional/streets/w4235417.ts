import type { StreetStudy } from '../streetStudies'

// Harvey Road, numbers 1 to 8, 11 and 12, and the low range behind number 12 in Drosier Road.
//
// Seen: photographs of April and May 2020 on the house pages of Capturing Cambridge, for numbers 2, 3,
// 5, 7, 10 and 11. They show the gables, bays, arched doors above steps with white copings, basement
// windows, dormers, tiles and pierced front walls. Built from 1882. The New Town and Glisson Road
// appraisal of 2012 describes the road and lists number 6.
// Measured: eaves, both ridges with the valley between them, gables and wings, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: the other houses follow their pairs. Backs, end walls and colours are estimates, and so
// are all openings in Drosier Road. The pointed heads of the doors are drawn round.
const gault = 'gault:#8b8069',
  coping = '#e9e7df',
  boards = '#2b2724',
  ochre = '#b39a63'

/** Tall gault pair: a gable over a brick bay, then the door above its steps and a plainer part. */
const tall = {
  type: 'stoneBayVilla',
  thrift: true,
  outrigger: false,
  roof: 'gable',
  ridges: 'along',
  eaves: 9.2,
  ridge: 12.5,
  depth: 5.9,
  cover: 'concrete:#5a4a42',
  crest: '#5a4a42',
  overhang: 0.35,
  trim: boards,
  gutter: '#232526',
  wall: gault,
  band: 'gault:#7f7050',
  bandAt: [5.1, 8.05],
  dentil: gault,
  lintel: 'gault:#a08d63',
  arch: 'gauged',
  keystone: false,
  sill: coping,
  heads: [4.15, 7.55],
  tall: [2, 1.75],
  raise: 1.44,
  porch: 'round',
  doorStyle: 'long',
  paint: '#5e3423',
  stack: 'both',
  stackWall: 'gault:#a08d63',
  stackHigh: 1.8,
  garden: 'wall',
  gardenWall: gault,
  divider: 'wall',
  paving: 'concrete',
} satisfies Partial<import('../homeTypes').HomeRow>
const bay = {
  shape: 'square',
  storeys: 1,
  wide: 3.5,
  out: 0.8,
  walls: gault,
  lights: 2,
  top: 'hip',
  base: gault,
  moulded: false,
  paint: ochre,
} satisfies Partial<import('../homeTypes').HomeRow>['bay']
/** Windows of the basement below others, and the pair beside the door. */
const under = (at: number): [number, number, number, number, number] => [at, 1.05, 1, 1.1, 0.75]
const attic = [1.05, 2, 1.3, 1.15] as [number, number, number, number]
const dormer = { wide: 1.5, lights: 3, high: 1.05, up: 0.55, roof: 'gable' } as const
const ends = {
  lower: [
    [0.25, 1, 1],
    [0.7, 1, 1],
  ],
  upper: [
    [0.25, 1, 1],
    [0.7, 1, 1],
  ],
} as { lower: [number, number, number][]; upper: [number, number, number][] }
/** Gables beside the party wall. */
const inner = {
  ...tall,
  door: 4.6,
  bay: { ...bay, at: 0.75 },
  gables: [{ wide: 5.3, at: 0.755, top: 12.4, window: attic }],
  dormers: [{ ...dormer, at: 0.16 }],
  lower: [[0.1, 1.15, 1], [0.245, 1.15, 1], under(0.1), under(0.245)],
  upperWindows: [
    [0.1, 1.1, 1],
    [0.245, 1.1, 1],
    [0.42, 0.95, 1],
    [0.68, 1.05, 1],
    [0.82, 1.05, 1],
  ],
  walls: { left: ends, right: ends },
} satisfies Partial<import('../homeTypes').HomeRow>
/** Gables at the outer ends. */
const outer = {
  ...tall,
  door: 6.25,
  bay: { ...bay, at: 0.27 },
  gables: [{ wide: 5.3, at: 0.27, top: 12.4, window: attic }],
  lower: [[0.76, 1.1, 1], [0.9, 1.1, 1], under(0.76), under(0.9)],
  upperWindows: [
    [0.2, 1.05, 1],
    [0.34, 1.05, 1],
    [0.63, 0.95, 1],
    [0.76, 1.1, 1],
    [0.9, 1.1, 1],
  ],
  walls: { left: ends, right: ends },
} satisfies Partial<import('../homeTypes').HomeRow>

/** The map joins the bays into one step of the front, so set the wall behind it and add the rear half. */
const behind = (setBack: number, wide: number): import('../homeTypes').HomeChange => ({
  fill: true,
  setBack,
  add: [{ at: [0, wide, 5.9, 11.8], wing: { eaves: 9.2, ridge: 12.3, roof: 'cross' } }],
})

export default {
  tarmac: true,
  homes: [
    // Numbers 2 and 1, with tiles over the bays.
    { ...inner, homes: [['w171234472', 'LR', { edge: [2, 6], ...behind(0.9, 11) }]] },
    // Numbers 4 and 3: brick parapets on the bays.
    {
      ...inner,
      bay: { ...inner.bay, top: 'battlement', paint: '#97845f' },
      homes: [['w171234477', 'LR', { edge: [2, 6], ...behind(0.7, 11.3) }]],
    },
    // Numbers 6 and 5, and 12 and 11 opposite: a second bay below the dormer.
    {
      ...inner,
      bay: { ...inner.bay, wide: 3.1, at: 0.79, twin: true },
      gables: [{ wide: 5.3, at: 0.77, top: 12.4, window: attic }],
      lower: [],
      homes: [
        ['w171234475', 'LR', { edge: [2, 6], ...behind(1.7, 11.5) }],
        ['w171234468', 'LR', { edge: [0, 4], ...behind(1.6, 11.7), paint: '#26282a' }],
      ],
    },
    // Numbers 7 and 8.
    {
      ...outer,
      rear: [
        [6.2, [9.2, 12.3, 'cross']],
        [20, [6.2, 8.4, 'gable']],
      ],
      homes: [['w171234476', 'LR', { edge: 4, each: { 1: { dormers: [{ ...dormer, at: 0.9 }] } } }]],
    },
  ],
  blocks: [
    // Drosier Road: two storeys of flats under one tiled roof.
    [
      'w171234473',
      'courtFlats',
      {
        front: 3,
        floors: 2,
        eaves: 5,
        ridge: 7.2,
        roof: 'gable',
        wall: 'gault:#a2946f',
        lintel: 'gault:#a2946f',
        cover: 'concrete:#5a4a42',
        walls: { 3: ['wwnwwnww', 'wwDwwDww'], 1: ['w.ww.w'] },
      },
    ],
  ],
} satisfies StreetStudy
