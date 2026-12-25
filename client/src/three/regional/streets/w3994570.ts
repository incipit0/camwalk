import type { StreetStudy } from '../streetStudies'

// Hilda Street with the houses whose back gardens it serves: the west half of the
// north side of Searle Street, and Victoria Road from St Luke's Terrace to the
// terrace opposite Garden Walk.
//
// The conservation area appraisal of June 2012, pages 21 to 25, dates St Luke's Terrace
// to 1878 and the west end of Searle Street to 1878 and 1881: two storeys of gault
// brick under slate, on the edge of the pavement in Searle Street.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Seen, all at https://www.geograph.org.uk/photo/ :
// 5116213 (April 2016): three houses of St Luke's Terrace, cream, white and brown, slate
//   hips over the bays, white heads, the plaque and the stacks between two bays.
// 5116174 (April 2016): the terrace opposite Garden Walk with its two steps in the roof,
//   the sunk discs over the first bay, the tall stack and the taller pair.
// 6452456 (April 2020): the coach house in Hilda Street.
// 6867594 and 6867589 (June 2021): red brick garages, fences and bins along the lane.
//
// Measured: eaves, ridges, stacks, party lines, back wings and the line of the fronts,
// from the Environment Agency 1 m height survey flown on 11 December 2019. In Searle
// Street the map has the fronts up to 1 m too far forward.
//
// Estimates: doors, colours and coats except on the houses named above, all of
// Searle Street but its measures, the pair and the villa between the two terraces,
// and the two small houses of the late twentieth century at the west end.
const searle = 'w45075887',
  victoria = 'w386808585'
const gault = 'gault:#a3916d',
  pale = 'gault:#b9a676',
  stone = 'render:#e6e1d5',
  white = 'painted:#ece8dc',
  cream = 'render:#e6ddc8'
const ink = '#26282a',
  navy = '#2c3b52',
  green = '#39513f',
  oxblood = '#6b2c27',
  sage = '#7e9180'

export default {
  homes: [
    // Searle Street, north side from the corner house down the hill.
    {
      type: 'stoneBayRow',
      road: searle,
      edge: 5,
      eaves: 5.9,
      ridge: 7.9,
      depth: 7.6,
      setBack: 0.6,
      footway: 4.75,
      bay: { wide: 1.9, out: 0.55 },
      rear: [4.8, 5.9, 'shed'],
      yard: { deep: 18, kind: 'fence', gate: 'right' },
      homes: [
        [
          'w175614797',
          'L',
          {
            paint: navy,
            // Round the corner of Hilda Street and St Luke's Street.
            fences: [
              ['fence', [0.8, 23.1], [5.02, 23.25], 1.75],
              ['fence', [0.8, 23.1], [-0.35, 13.7], 1.75],
            ],
          },
        ],
        ['w175614799', 'R', { eaves: 6.2, ridge: 8.6, paint: oxblood }],
      ],
    },
    // One taller house which stands behind the line of its neighbours.
    {
      type: 'stoneBayRow',
      road: searle,
      edge: 5,
      eaves: 7.1,
      ridge: 9.8,
      depth: 7.4,
      heads: [2.6, 6.1],
      tall: [1.8, 1.7],
      footway: 4.75,
      bay: { wide: 1.9 },
      rear: [5.2, 6.4, 'shed'],
      yard: { deep: 18, kind: 'fence', gate: 'right' },
      homes: [['w158220587', 'L', { paint: ink }]],
    },
    {
      type: 'lintelRow',
      road: searle,
      edge: 5,
      eaves: 5.8,
      ridge: 7.7,
      depth: 7.4,
      keys: false,
      rear: [5, 6.2, 'shed'],
      outrigger: { two: 3.4, eaves: 5, ridge: 6.2 },
      yard: { deep: 18, kind: 'fence', gate: 'right' },
      homes: [
        ['w158220623', 'R', { eaves: 6.3, ridge: 8.4, setBack: 0.9, porch: 'round', paint: green }],
        ['w158220607', 'L', { setBack: 0.4, porch: 'round', paint: oxblood }],
        ['w175576361', 'R', { setBack: 0.4, porch: 'round', paint: navy, loft: ['light'] }],
        ['w158220621', 'L', { setBack: 0.42, paint: sage }],
        ['w158220566', 'R', { setBack: 0.45, paint: ink, coat: white }],
        [
          'w158220582',
          'L',
          {
            edge: 3,
            setBack: 0.45,
            // The kit finds no room for a yard here, so the fence of the neighbours runs on.
            fences: [
              ['fence', [0.05, 11.4], [0.05, 23.8], 1.75],
              ['fence', [0, 23.92], [4.03, 23.92], 1.75],
            ],
            outrigger: { two: 3.9, eaves: 5, ridge: 6.2 },
            porch: 'round',
            paint: navy,
          },
        ],
        ['w158220610', 'R', { setBack: 0.5, porch: 'round', paint: oxblood }],
        [
          'w158220614',
          'L',
          { edge: 3, setBack: 0.55, outrigger: { two: 5, eaves: 5, ridge: 6.2 }, paint: green, loft: ['box'] },
        ],
        ['w158220578', 'R', { setBack: 0.58, paint: ink }],
        ['w158220606', 'L', { setBack: 0.62, porch: 'round', paint: sage, coat: white }],
        ['w158220575', 'R', { edge: 3, setBack: 0.66, porch: 'round', paint: oxblood }],
        ['w175576350', 'L', { setBack: 0.68, paint: navy }],
        ['w158220611', 'R', { setBack: 0.7, porch: 'round', paint: ink }],
      ],
    },

    // St Luke's Terrace, from the left as seen from Victoria Road.
    {
      type: 'stoneBayRow',
      road: victoria,
      edge: 1,
      eaves: 5.8,
      ridge: 7.7,
      depth: 7.4,
      wall: gault,
      lintel: stone,
      porch: 'none',
      panes: [2, 1],
      bay: { top: 'hip', wide: 2.4, paint: '#e6e1d5', base: gault },
      gardenWall: pale,
      rear: false,
      outrigger: { two: 3, one: 3, eaves: 5, ridge: 5.8 },
      yard: { deep: 20, kind: 'fence', gate: 'left' },
      homes: [
        [
          'w136620487',
          'LLRLRLRLRL',
          {
            at: [6.1, 11.5, 17, 22.2, 27.2, 32.2, 37.2, 42.2, 47.3],
            each: {
              0: { paint: oxblood, garden: 'open', drive: 'full' },
              1: { paint: ink },
              2: { paint: navy, coat: white, outrigger: { two: 5.4, one: 1.2, eaves: 5, ridge: 5.8 } },
              3: { paint: green, outrigger: { two: 5.4, one: 1.2, eaves: 5, ridge: 5.8 } },
              4: { paint: sage, garden: 'privet' },
              5: { paint: sage, coat: cream },
              6: { paint: '#2f5f66', coat: white, garden: 'privet' },
              7: { paint: navy, plaque: [-0.02, 4.75, 0.3, 0.3], garden: 'privet' },
              8: { paint: ink },
              9: { paint: oxblood, loft: ['light'] },
            },
          },
        ],
      ],
    },
    // Two houses in line with the terrace, but of the late twentieth century.
    {
      type: 'lowSemi',
      thrift: true,
      road: victoria,
      edge: 1,
      eaves: 5.3,
      ridge: 6.1,
      depth: 7.2,
      wall: 'gault:#b3a17c',
      upper: 'board:#7d685a',
      sides: 'gault:#b3a17c',
      cover: 'concrete:#5d4a40',
      garden: 'hedge',
      outrigger: false,
      homes: [
        ['w136620485', 'L', { paint: '#e4e2da' }],
        ['w136620483', 'R', { paint: navy }],
      ],
    },
    // Villa between two gardens, with a stack at each end.
    {
      type: 'stoneBayRow',
      road: victoria,
      edge: 3,
      eaves: 6,
      ridge: 8.6,
      depth: 7.5,
      wall: gault,
      lintel: stone,
      bay: { wide: 2.2, twin: true, at: 0.2, paint: '#e6e1d5', base: gault },
      upperWindows: [
        [0.2, 1, 1],
        [0.5, 0.8, 1],
        [0.8, 1, 1],
      ],
      stack: 'both',
      pots: 2,
      gardenWall: pale,
      rear: [5.2, 6.4, 'gable'],
      outrigger: false,
      yard: { deep: 20, kind: 'fence', gate: 'left' },
      homes: [['w136620478', 'C', { paint: green }]],
    },
    {
      type: 'stoneBayRow',
      road: victoria,
      edge: 5,
      eaves: 5.7,
      ridge: 7.5,
      depth: 7.4,
      wall: gault,
      lintel: stone,
      bay: { paint: '#e6e1d5', base: gault },
      gardenWall: pale,
      rear: [5, 6, 'gable'],
      outrigger: false,
      yard: { deep: 20, kind: 'fence', gate: 'left' },
      homes: [['w136620486', 'RL', { each: { 0: { paint: ink }, 1: { paint: sage, garden: 'privet' } } }]],
    },
    // Terrace opposite Garden Walk. The roof drops after the first house and rises for the last two.
    {
      type: 'stoneBayRow',
      road: victoria,
      edge: 1,
      eaves: 5.9,
      ridge: 7.5,
      depth: 7.7,
      wall: pale,
      lintel: stone,
      panes: [1, 1],
      bay: { paint: '#e6e1d5', base: pale },
      gardenWall: pale,
      rear: false,
      outrigger: { two: 3.4, one: 1, eaves: 5, ridge: 5.9 },
      yard: { deep: 20, kind: 'fence', gate: 'left' },
      homes: [
        [
          'w136620482',
          'LRLRL',
          {
            at: [5.3, 10.6, 16.1, 21.9],
            each: {
              0: {
                eaves: 6.1,
                ridge: 7.8,
                paint: oxblood,
                bay: { roundels: true },
                garden: 'open',
                drive: 'full',
              },
              1: { paint: ink, porch: 'none', bay: { top: 'hip' }, garden: 'privet' },
              2: { paint: navy, porch: 'none', bay: { top: 'hip' }, garden: 'privet' },
              3: {
                eaves: 6.6,
                ridge: 8.8,
                heads: [2.5, 5.7],
                paint: '#a5683a',
                garden: 'privet',
                stackHigh: 1.7,
              },
              4: { eaves: 6.6, ridge: 8.8, heads: [2.5, 5.7], paint: green, coat: white, bay: { top: 'hip' } },
            },
          },
        ],
      ],
    },
    // Small house in the gardens behind the workshop, younger than the survey. Its height is an estimate.
    {
      type: 'infill',
      thrift: true,
      road: victoria,
      edge: 3,
      roof: 'hip',
      eaves: 4.9,
      ridge: 6.5,
      wall: pale,
      cover: 'slate:#66686c',
      garden: 'none',
      stack: 'none',
      homes: [['w1445888350', 'C', { paint: ink }]],
    },

    // Coach house on the lane, brown brick with a boarded loft door and one stack.
    {
      type: 'lintelRow',
      road: 'w3994570',
      edge: 3,
      eaves: 4.2,
      ridge: 5.9,
      wall: gault,
      stackWall: gault,
      stack: 'door',
      stackRows: 1,
      pots: 2,
      door: 0.32,
      doorStyle: 'plank',
      heads: [2.2, 3.85],
      tall: [1.2, 0.9],
      lower: [],
      upperWindows: [[0.32, 0.6, 1]],
      outrigger: false,
      homes: [['w1267055940', 'L', { paint: '#a08d74' }]],
    },
    // Garages with their doors on the lane.
    {
      type: 'garage',
      road: 'w3994570',
      wall: 'brick:#94604c',
      homes: [
        ['w1267055936', 'C', { edge: 3, eaves: 2.7, ridge: 2.7, wall: gault, paint: '#8d9a9c' }],
        ['w1267055938', 'C', { edge: 3, eaves: 2.6, ridge: 2.6, paint: '#e4e2da' }],
        ['w1267055937', 'LR', { edge: 3, eaves: 2.8, ridge: 2.8, paint: '#6d7a80' }],
        [
          'w1267055941',
          'LR',
          { edge: 1, eaves: 2.9, ridge: 4.9, cover: 'slate:#66686c', wall: gault, paint: green },
        ],
        [
          'w1267055939',
          'C',
          { edge: 1, eaves: 2.9, ridge: 4.9, cover: 'slate:#66686c', wall: gault, paint: '#e4e2da' },
        ],
        ['w1267055934', 'C', { edge: 1, eaves: 2.7, ridge: 4.3, cover: 'slate:#66686c', paint: navy }],
      ],
    },
  ],
} satisfies StreetStudy
