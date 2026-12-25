import type { StreetStudy } from '../streetStudies'

// Gonville Place and Regent Terrace round the south corner of Parker's Piece: two pairs of villas, the
// office building at the corner of Regent Street, the block beside the terrace, the YMCA and the
// Gonville Hotel.
//
// Seen: geograph.org.uk photos 744185 (March 2008), 8157731 and 8179666 (2025) for the villas, 744185
// for the block in Regent Terrace, 3984166 (2014) and Cambridge 2000 P8252196 for the corner; 6003631
// (August 2018), 6544225 (February 2019), 4982780 and 3988283 for the YMCA.
// The villas stand 3 m behind their mapped front, as the survey shows, clear of the footway.
// Measured: heights, wings, plant rooms and the flat crown of the YMCA, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
// The corner building is of 1976 by Fitzroy Robinson. A bank had it in 2014. No later evidence of the
// tenant was found, so it has no name here.
//
// Estimates: backs, doors of the villas and the numbers of windows away from the streets. The kit draws
// the curved gables of w137148785 with straight slopes. The hostel behind the YMCA was only seen from
// the side and follows the front building.
const gault = 'gault:#a59872',
  red = 'brick:#8a5140',
  slate = 'slate:#66686c',
  stone = 'render:#bdb6aa',
  brown = 'brick:#5d4a40',
  ymca = 'brick:#835246',
  cream = '#e6dfca'
const coat = (paint: `#${string}`) => ({ paint, base: `render:${paint}`, apron: `render:${paint}` }) as const
type Row = Partial<import('../homeTypes').HomeRow>

const pair = {
  type: 'stoneBayVilla',
  thrift: true,
  outrigger: false,
  road: 'w1039402693',
  roof: 'hip',
  cover: slate,
  crest: '#5e5f62',
  wall: gault,
  quoins: red,
  lintel: red,
  arch: 'segment',
  band: 'gault:#8f835f',
  bandAt: [3.2],
  dentil: red,
  trim: '#e6e3d8',
  gutter: '#2f3132',
  heads: [2.8, 5.75],
  tall: [1.95, 1.7],
  stackWall: 'gault:#a2946f',
  stackHigh: 2.3,
  pots: 6,
  garden: 'privet',
  gardenWall: 'gault:#a2946f',
  piers: 'ball',
  drive: 'none',
  paving: 'gravel',
} satisfies Row

/** Panelled brick of 1974: tall strips of glass below, a pale storey with small windows under the eaves. */
const youth = {
  floors: 3,
  eaves: 12.2,
  ridge: 15.8,
  roof: 'hip',
  crown: 5.4,
  overhang: 0.75,
  cover: 'slate:#5f6266',
  crest: '#5a5c60',
  trim: '#3a3330',
  gutter: '#3a3330',
  wall: ymca,
  lintel: ymca,
  frame: '#3b322d',
  sill: '#3b322d',
  glazing: 'plain',
  head: 3.1,
  sizes: { n: [0.62, 2.3, 1], w: [1.15, 2.3, 1], s: [0.85, 1.05, 1] },
  bands: [
    [7.55, 0.16, 'render:#d8cba9'],
    [8.05, 0.16, 'render:#d8cba9'],
  ],
  finishes: { a: 'render:#ddd3b4' },
  usualClad: ['a', '.', '.'],
  usual: ['s.ss.s', 'nwn.wn', 'n.w..n'],
  dormers: [5, 1.5, 1.05],
  dormerWall: 'zinc:#4c4a48',
  canopy: 'none',
} satisfies Partial<import('../homeBlocks').BlockOptions>

export default {
  homes: [
    // The pair next to Regent Terrace: cream bays with pointed roofs, porches at the outer ends.
    {
      ...pair,
      eaves: 6.6,
      ridge: 9.1,
      setBack: 3,
      depth: 10.6,
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 3,
        out: 0.95,
        at: 0.7,
        top: 'turret',
        rise: 1.4,
        lights: 1,
        ...coat(cream),
      },
      finial: '#d9d2bd',
      porch: 'lean',
      doorStyle: 'panel',
      upperWindows: [
        [0.13, 0.9, 1],
        [0.33, 0.9, 1],
      ],
      lower: [[0.33, 0.9, 1]],
      rear: [6.9, 7.4, 'flat'],
      walls: {
        left: {
          lower: [[0.12, 0.9, 1]],
          upper: [
            [0.42, 1, 1, 4.9, 2],
            [0.7, 0.9, 1],
          ],
        },
        right: {
          lower: [[0.8, 0.9, 1]],
          upper: [
            [0.58, 1, 1, 4.9, 2],
            [0.3, 0.9, 1],
          ],
        },
      },
      stack: 'both',
      homes: [['w137148780', 'LR', { edge: 6, each: { 0: { paint: '#26282a' }, 1: { paint: '#33453f' } } }]],
    },
    // The next pair, with gables over its bays.
    {
      ...pair,
      roof: 'gable',
      eaves: 7,
      ridge: 9.4,
      setBack: 2.7,
      depth: 10.2,
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 3,
        out: 0.9,
        at: 0.7,
        top: 'parapet',
        lights: 1,
        ...coat('#d9cdb0'),
      },
      gables: [{ wide: 4.1, at: 0.7, top: 9.3, window: [0.8, 1, 1, 0.4] }],
      upstand: '#cfc3a4',
      porch: 'round',
      upperWindows: [[0.17, 0.9, 1]],
      stack: 'both',
      homes: [
        [
          'w137148785',
          'LR',
          {
            edge: [6, 7],
            each: {
              0: { paint: '#5b2a2a', rear: [6.2, 7.6, 'gable'] },
              1: { paint: '#26282a', rear: [6.4, 7.4, 'gable'] },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w1216816176',
      'cityFlats',
      {
        front: 14,
        floors: 3,
        eaves: 10.2,
        ridge: 10.2,
        ground: 3.5,
        roof: 'flat',
        parapet: 0.3,
        wall: stone,
        lintel: stone,
        trim: '#aaa399',
        frame: '#2e2a26',
        sill: '#a59e93',
        door: '#2e2a26',
        slab: '#a59e93',
        canopy: 'none',
        glazing: 'plain',
        piers: 0.22,
        head: 2.6,
        sizes: { w: [1.05, 1.75, 1] },
        usual: ['www.www', 'www.www', 'XXX.XXX'],
        walls: {
          14: ['www.www.www.www.www', 'www.www.www.www.www', 'XXX.XXX.XXX.XXX.XXX'],
          0: ['.ww', '.ww', '.XX'],
          1: ['..ww', '..ww', 'XD.X'],
          2: ['www.www.www', 'www.www.www', 'XXX.XXX.XXX'],
          3: ['www', 'www', 'XXX'],
          4: ['www.www.www.www.www', 'www.www.www.www.www', 'XXX.XXX.XXX.XXX.XXX'],
        },
        bars: [
          { at: [-0.2, 33.6, -0.2, 21.8] },
          { at: [8, 26.2, 15, 46.2] },
          { at: [2.8, 8.4, 15.6, 22], eaves: 3.3 },
        ],
        plant: [[18.5, 14.5, 12.5, 10.5, 2.5]],
        add: [
          {
            type: 'oriel',
            at: [23.2, 25.4, -0.55, 0],
            above: 3.9,
            eaves: 2.5,
            wall: stone,
            trim: '#aaa399',
            frame: '#2e2a26',
            walls: { 0: ['X'] },
          },
          {
            type: 'oriel',
            at: [23.2, 25.4, -0.55, 0],
            above: 7.2,
            eaves: 2.5,
            wall: stone,
            trim: '#aaa399',
            frame: '#2e2a26',
            walls: { 0: ['X'] },
          },
        ],
      },
    ],
    // Dark brick with strips of glass between piers, higher at the far end.
    [
      'w137151154',
      'studentRooms',
      {
        front: 6,
        floors: 3,
        eaves: 8.5,
        ridge: 8.5,
        parapet: 0.25,
        wall: brown,
        lintel: brown,
        panel: 'render:#8b857b',
        trim: '#8b857b',
        frame: '#2c2a28',
        sill: '#2c2a28',
        door: '#2c2a28',
        piers: 0.2,
        head: 2.45,
        sizes: { n: [0.85, 1.75, 1], P: [0.85, 1.75, 1] },
        usual: ['n.n'],
        pitch: 3,
        walls: {
          6: ['nnnnnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnnnnn', 'nnnnnDnnnnnnDnnnnn'],
          5: ['nnn'],
          7: ['nnn'],
        },
        bars: [{ at: [-0.2, 29, -0.3, 9.8] }, { at: [29, 40, -0.3, 9.4], eaves: 12.6 }],
        paths: false,
      },
    ],
    [
      'w137147883',
      'councilFlats',
      {
        ...youth,
        front: 2,
        walls: {
          2: ['s.ss.ss.s.s.ss.s', 'nwn.nwnnwnn.nwnn', 'XX.XDX.nwnn.nwnn'],
          1: ['s.ss.ss.ss.s', 'nwn.nwn.nwnn', 'nw..nwn.n.wn'],
          3: ['s.ss.ss.ss.s', 'nwn.nwn.nwnn', 'nw..nwn.n.wn'],
        },
      },
    ],
    [
      'w137147875',
      'councilFlats',
      {
        ...youth,
        front: 2,
        crown: 4.4,
        ridge: 15.7,
        usual: ['s.ss.s', 's.ss.s', 's.s..s'],
        walls: { 2: ['s.ss.ss.s.s.ss.s', 'ns.ns.ns.ns.ns.n', 's.s.D.ss.s.s.s.s'] },
        paths: false,
      },
    ],
    // Two storeys and a steep tiled mansard with rooms in it. Red-brown wings on both sides of the older
    // gault house. The file under `blocks` adds what stands in front.
    [
      'w137148787',
      'mansardFlats',
      {
        front: 4,
        floors: 2,
        eaves: 5.9,
        ridge: 9.2,
        knee: [2.8, 0.95],
        cover: 'plain:#4f443d',
        crest: '#4f443d',
        wall: 'brick:#806656',
        lintel: 'brick:#806656',
        finishes: { g: 'gault:#a99b77' },
        clad: { 4: ['....ggg...', '....ggg...'] },
        trim: '#e9e6dc',
        gutter: '#e9e6dc',
        frame: '#f1efe8',
        sill: '#ddd7c8',
        glazing: 'bars',
        dormers: [3.2, 1.15, 1.2],
        dormerWall: 'board:#e4e1d6',
        rail: '#2b2e31',
        canopy: 'none',
        sizes: { J: [1.2, 1.95, 2], w: [1.15, 1.6, 2], F: [1.3, 2.1, 2] },
        walls: {
          4: ['JJJJwwwJJJ', 'wwwwFDFwww'],
          3: ['www', 'www'],
          5: ['w.w.w.w', 'w.w.w.w'],
          1: ['wwww', 'wwww'],
        },
        usual: ['w.w', 'w.w'],
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
