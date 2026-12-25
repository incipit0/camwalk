import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Vinery Road from Coldham's Lane to Mill Road, all homes from the north to the
// south. The part from Romsey Road on has its own notes and finishes below. The
// flats, the Christadelphian hall and the hut on the east side have models of
// their own.
//
// Eaves, ridges, stacks, wings, dormers and the unmapped garages and sheds are
// measured on the Environment Agency 1 m height survey flown on 11 December
// 2019. The terraces of the east side read as one design: roof planes meet the
// front wall at 5.3 to 5.5 m and the ridge at 7.6 m. Most outlines are too
// short, so the survey runs up to 4.6 m past the south ends.
//
// Photographs on https://www.geograph.org.uk/photo/ by number:
// 743128 (29 March 2008), 147, 149 and the brick pair beyond. Cars stood on the
// W side and double yellow lines ran along the E side.
// 7818874 (20 December 2017), 151 to 159.
// 8033698 (30 April 2025) and 4337258 (4 February 2015), 95 to 113: bays, twin
// sashes, stacks, the white lintel across each pair of doors and the cream front
// of 95. The doors north of 99 follow the pairs of bays.
// 6004250 (19 December 2018) and 5694580 (28 February 2018), 89 to 93. The front
// of 89 stands about 3 m behind the other two, in the survey as well. The map
// draws all three in one line.
// 4337267 (4 February 2015), 130 to 144, clear at the south end.
// 7540740 (2023) and 2195831 (12 December 2010), 118 to 128 beside the crossing.
// 6031052 (2019), 94 to 116 from the recreation ground.
// 7086705 (2022) and 6330608 (2019), 74 to 92 beside the allotment track.
// 7828482 (2024), 6330608, 4828397 (2016) and 3002193 (2012), the west row with
// its bands, battlements and the gable on Romsey Road. Its stacks and doors give
// ten homes. 8248784 (2026) shows the flat porch at the south end of 74 to 92.
//
// Council reports: 151 to 155, 14/1634/FUL of 7 January 2015,
// https://democracy.cambridge.gov.uk/documents/g2606/Public%20reports%20pack%2007th-Jan-2015%2013.00%20Planning.pdf?T=10
// 127 to 133, drawings in 11/1321/FUL,
// https://democracy.cambridge.gov.uk/documents/s8885/11-1321-FUL%20Vinery%20Rd.pdf
// 115 and 117, 12/1621/FUL of 25 April 2013: double bays, and six flats in place of 117,
// https://democracy.cambridge.gov.uk/documents/s18913/121621FUL%20-%20Report.pdf
//
// Estimates: the ground floors of 135 to 145, the fronts of 176 to 182 and of
// 119 to 125, the finish of 117, the colours of most doors, every window at the
// back, garden edges and paving outside the photographs, the finish of the sheds
// and the place of each car. Photo 8248784 shows a red-brown fence beside the
// garden of the south end from a distance. Its line and height are estimates.
// The recreation ground opposite 130 to 94 is in ../vineryParkPlan.ts.

type Add = NonNullable<HomeChange['add']>
/** Half of a rear wing. Its high side is the party wall between two doors. */
const wing = (left: number, right: number, from: number, to: number): Add[number] => ({
  at: [left, right, from, to],
  wing: { eaves: 5.2, ridge: 6.7, roof: 'shed' },
})
/** Low room behind a home. */
const room = (left: number, right: number, from: number, to: number, high = 2.9): Add[number] => ({
  at: [left, right, from, to],
  wing: high,
})
/** The same change for every second home from the left. */
const alternate = (homes: number, even: HomeChange, odd: HomeChange) =>
  Object.fromEntries(Array.from({ length: homes }, (_, i) => [i, i % 2 ? odd : even]))

const band = 'brick:#94573f'
/** Tall wing behind the hall, against that of the next house. */
const outrigger = (door: 'L' | 'R', wide: number, from: number, to: number, ridge: number, low?: number) => {
  const at = (f: number, k: number): [number, number, number, number] =>
    door === 'L' ? [0, 2.6, f, k] : [wide - 2.6, wide, f, k]
  const yard = door === 'L' ? 'right' : 'left'
  return [
    {
      at: at(from, to),
      wing: {
        eaves: 5.4,
        ridge,
        roof: 'shed' as const,
        walls: {
          [yard]: { lower: [[0.45, 1, 1]], upper: [[0.5, 0.8, 1]] },
          [yard === 'left' ? 'right' : 'left']: {},
        } as HomeChange['walls'],
      },
    },
    ...(low ? [{ at: at(to, low), wing: [2.4, 3.2] as [number, number] }] : []),
  ]
}
/** The back room looks out beside the outrigger. */
const behind = (door: 'L' | 'R', others: HomeChange['walls'] = {}): HomeChange['walls'] => {
  const at = door === 'L' ? 0.22 : 0.78
  return { ...others, rear: { lower: [[at, 1.2, 2]], upper: [[at, 0.9, 1]] } }
}
const bayTerrace = (door: 'L' | 'R', low?: number, change: HomeChange = {}): HomeChange => ({
  walls: behind(door),
  add: outrigger(door, 4.6, 9, 12.8, 7.1, low),
  ...change,
})
const tallTerrace = (door: 'L' | 'R', low?: number, change: HomeChange = {}): HomeChange => ({
  walls: behind(door),
  add: outrigger(door, 4.54, 7.5, 12, 7, low),
  ...change,
})
const cream = 'render:#ece4c4'
const creamBay = { paint: '#dccfae', base: 'render:#dccfae' } as const
const whiteBay = { paint: '#eceae3', base: 'render:#eceae3' } as const
const ochre = 'render:#cc9a5c'

// From Romsey Road to Mill Road, with the courts and garages behind it.
//
// Eaves, ridges, hipped ends, rear wings, box dormers and stacks come from the
// Environment Agency 1 m height survey flown on 11 December 2019 (2022
// composite). The new houses at 18 to 34 and the court behind them are missing,
// so their heights are read from photographs, to about half a metre.
//
// Seen in photographs at https://www.geograph.org.uk/photo/<number>:
//   62 to 69    8037795 (May 2025)
//   51 to 65    7278213 (September 2022)
//   70 and 72   4828398 (February 2016)
//   1 to 37     6923023 (October 2020), 4805802 (November 2015)
//   2 and 4     6944679 (August 2021)
//   14 and 16   6972880 (September 2021), 6559907 (August 2020)
//   18 to 34    6793201, 6972880 (2021), 7086714 (February 2022)
// and 61 to 65 at https://capturingcambridge.org/romsey/vinery-road/63-vinery-road/
// (undated).
//
// Estimated: 28, the doors and brick tones of 29 to 47, everything but the
// massing of 6 to 12, the garage beside 12, 1A Seymour Street, the sides of the
// court houses away from the road, the sheds, and gardens out of those views.

const plaster = 'render:#eceae3',
  ivory = 'render:#dfd6c0',
  white = 'render:#e6e2d6'
const red = 'brick:#8f5644'
// Old gault brick, darker on the shaded fronts of 55 to 65.
const sooty = 'gault:#8d7f69',
  stock = 'gault:#a89d80',
  soft = 'gault:#a3927a',
  soot = 'gault:#9c8f74',
  brown = 'gault:#8d7a62',
  pale = 'gault:#dacaa4'
const slates = 'slate:#606267'
// One scheme built in 2021: 18 to 34 and the plainer houses in the court behind.
const buff = 'gault:#b5a27e'
const grey = '#a3a49d'
const scheme = {
  edge: 2,
  overhang: 0.02,
  cover: 'slate:#5d6269',
  wall: buff,
  stackWall: buff,
  pots: 1,
  frame: grey,
  paint: '#92958f',
  trim: '#2b2d2f',
  sill: '#d8cbb0',
  lintel: 'render:#d8cbb0',
} satisfies HomeChange
const terrace = {
  ...scheme,
  crest: '#a4523c',
  garden: 'rail',
  divider: 'rail',
  paving: 'flags',
} satisfies HomeChange
const court = {
  ...scheme,
  eaves: 5.2,
  ridge: 8.4,
  bay: false,
  lower: [[0.68, 1.7, 2]],
  garden: 'open',
  paving: 'block',
} satisfies HomeChange

// Two-storey outriggers in pairs, high at the party wall.
const pairedWing: Wing = [5.3, 6.6, 'shed']
// Upper part of a loft room, above the brick wing it stands on.
const loft: Wing = {
  eaves: 7.9,
  wall: 'tile:#5f463b',
  walls: { rear: {}, left: {}, right: {} },
}
// No windows of its own.
const blank = { front: {}, left: {}, right: {}, rear: {} }
// Rear dormers in dark boards. No photograph shows their backs. The window is an estimate.
const cladding: Wing = {
  eaves: 8.7,
  wall: 'board:#5a5e62',
  walls: { ...blank, rear: { lower: [[0.5, 2.1, 3, 8.35, 1.15]] } },
}

export default {
  // North of the park. The rest stand along w47185234.
  parking: [
    [0, 17.2, 1.9, 4],
    [4, 9.5, 1.9, 1],
    [4, 21.8, 1.91, 6],
    [5, 5.6, -1.9, 0],
    [5, 11.4, -1.89, 3],
    [6, 13, -1.91, 5],
    [6, 46.8, -1.9, 2],
  ],
  homes: [
    // Bungalows
    {
      type: 'bungalow',
      edge: 0,
      garden: 'open',
      drive: 'front',
      homes: [
        [
          'w133271129',
          'L',
          {
            ridges: 'each',
            roof: 'gable',
            eaves: 2.9,
            ridge: 5.6,
            wall: 'brick:#876654',
            cover: 'plain:#5f5547',
            crest: '#7b5a4a',
            trim: '#4d3c35',
            gutter: '#4a3a33',
            door: 2.9,
            doorStyle: 'plank',
            paint: '#eceae4',
            porch: 'none',
            lower: [[0.72, 1.8, 3]],
            stack: 'door',
            pots: 1,
            fences: [['fence', [-0.36, -8.6], [-0.36, -0.9], 1.07]],
            drive: 'full',
            paving: 'gravel',
            bins: true,
          },
        ],
        // 159. Planning application 23/01014/FUL, before the committee in August 2023,
        // would replace this bungalow with four houses. Whether it did was not found out.
        [
          'w133271126',
          'C',
          {
            ridges: 'each',
            roof: 'hip',
            eaves: 3,
            ridge: 6,
            wall: 'brick:#876452',
            sides: 'gault:#c9bc98',
            cover: 'plain:#604e43',
            crest: '#6b5445',
            lower: [],
            bay: { shape: 'bow', storeys: 1, wide: 2.7, out: 0.35, top: 'flat', at: 0.77, twin: true },
            paint: '#5b3a28',
            add: [{ at: [0, 11, 21.8, 28], wing: { eaves: 2.7, wall: 'board:#8b7b68' } }],
            stack: 'both',
            stackWall: 'brick:#80594a',
            pots: 2,
            // Both rise from the side slopes, not far below the ridge.
            stackIn: 2.7,
            drive: 'full',
            paving: 'tarmac',
            // Panel fences beside the drive, 2017. The other one is with 161.
            fences: [['fence', [-0.83, -7.5], [-0.83, -0.9], 1.07]],
          },
        ],
      ],
    },
    // 151 to 155
    {
      type: 'infill',
      edge: 0,
      eaves: 5.6,
      ridge: 8.3,
      depth: 10,
      rear: 3,
      wall: 'gault:#aa967f',
      cover: 'plain:#6f5f5a',
      crest: '#6f5f5a',
      trim: '#958876',
      gutter: '#c2c3c0',
      frame: '#c6c7c3',
      glazing: 'plain',
      porch: 'recess',
      paint: '#474c4f',
      split: 2.74,
      panels: 'render:#a9b7ba',
      panelFrom: 0.8,
      heads: [2.12, 5.1],
      tall: [1.3, 1.5],
      lower: [[0.66, 1.75, 2]],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.66, 1.75, 2],
      ],
      // Low loose planting between three parking places
      garden: 'beds',
      drive: 'front',
      paving: 'block',
      homes: [
        ['w133271133', 'L', { walls: { right: { upper: [[0.54, 0.95, 1]] } } }],
        ['w552810605', 'L'],
        ['w1128275487', 'L', { walls: { left: { lower: [[0.5, 0.95, 1]] } } }],
      ],
    },
    // 147 and 149
    {
      type: 'cottage',
      edge: 0,
      eaves: 5.9,
      ridge: 7.9,
      depth: 8.85,
      wall: 'render:#efeee6',
      glazing: 'top',
      garden: 'fence',
      homes: [
        [
          'w430376268',
          'L',
          {
            cover: 'slate:#75787c',
            // The render runs up the shaft. Only the cap is brick.
            stackWall: 'render:#efeee6',
            stackBand: 'gault:#8f7b55',
            pots: 5,
            paint: '#a3262c',
            doorStyle: 'fan',
            gutter: '#e6e4dc',
            bay: { shape: 'square', storeys: 1, wide: 2.3, out: 0.65, top: 'hip', lights: 3, at: 0.68 },
            lower: [],
            upperWindows: [
              [0.32, 0.8, 2],
              [0.76, 0.8, 2],
            ],
            heads: [2.2, 5.35],
            tall: [1.5, 1.6],
            walls: { right: {} },
            add: [
              { at: [2.9, 6.4, 8.85, 13.4], wing: [4.9, 6, 'gable'] },
              { at: [3.6, 6.2, 13.4, 18], wing: 2.5 },
            ],
          },
        ],
        [
          'w133271128',
          'L',
          {
            wall: 'gault:#c6b083',
            upper: 'render:#ece9de',
            cover: 'slate:#625c5a',
            trim: '#5a342c',
            gutter: '#3c2d29',
            stack: 'none',
            door: 3,
            doorStyle: 'half',
            paint: '#e6e5df',
            porch: 'lean',
            lower: [
              [0.17, 0.85, 2],
              [0.77, 1.25, 2],
            ],
            upperWindows: [
              [0.18, 1.15, 2],
              [0.76, 1.15, 2],
            ],
            heads: [2.2, 5.5],
            tall: [1.5, 1.2],
            add: [
              { at: [1.2, 6.2, 8.85, 14.8], wing: [2.6, 3.7, 'gable'] },
              { at: [1.5, 5, 31, 36.5], wing: 2.6 },
            ],
            // The drive of the garage behind passes to the left.
            garden: 'open',
            fences: [
              ['fence', [-0.7, -4.26], [2.5, -4.53], 1.07],
              ['fence', [3.5, -4.61], [6.5, -4.86], 1.07],
              ['fence', [-0.7, -4.2], [-0.7, -0.9], 1.07],
            ],
          },
        ],
      ],
    },
    // 135 to 145
    {
      type: 'lowSemi',
      wall: 'brick:#845f50',
      cover: 'concrete:#4a433f',
      crest: '#4a433f',
      trim: '#f0efea',
      glazing: 'mixed',
      upperWindows: [
        [0.25, 1.45, 2],
        [0.75, 1.45, 2],
      ],
      garden: 'hedge',
      drive: 'garage',
      homes: [
        [
          'w133271131',
          'L',
          {
            edge: 0,
            ridges: 'each',
            roof: ['gable', 'hip'],
            eaves: 4.9,
            ridge: 7.2,
            add: [{ at: [3.9, 7.2, -10.6, -4.4], wing: { eaves: 2.6, garage: true } }],
            // Its front is turned towards the next garden, whose hedge serves both. On the
            // other side the drive runs along the house which stands at the road.
            garden: 'open',
            fences: [['hedge', [1.75, -26.97], [4.05, -27.21], 1.16]],
          },
        ],
        [
          'w430553211',
          'R',
          {
            edge: 1,
            ridges: 'across',
            pipe: '#7a584a',
            eaves: 5.4,
            ridge: 7.2,
            depth: 12.95,
            door: 3.15,
            lower: [[0.855, 1.2, 2]],
            paving: 'gravel',
            add: [{ at: [2.65, 5.2, -4.8, 0], wing: { eaves: 2.6, garage: true } }],
          },
        ],
        [
          'w133271127',
          'L',
          {
            edge: 1,
            ridges: 'across',
            pipe: '#7a584a',
            eaves: 5.4,
            ridge: 7.2,
            depth: 12.95,
            door: 3.15,
            lower: [[0.84, 1.3, 2]],
            paving: 'concrete',
            paint: '#e4e2da',
            add: [
              { at: [0, 2.6, -5.4, 0], wing: { eaves: 2.6, garage: true } },
              { at: [0.6, 5.2, 12.95, 15.4], wing: 2.6 },
            ],
          },
        ],
        [
          'w430553206',
          'R',
          {
            edge: 1,
            eaves: 5.6,
            ridge: 7.7,
            depth: 12.65,
            door: 3.4,
            lower: [[0.79, 1.6, 2]],
            add: [
              { at: [3.7, 6.5, -6.2, 0], wing: { eaves: 2.6, garage: true, paint: '#40699c' } },
              { at: [4, 6.4, 12.65, 15], wing: 2.5 },
            ],
          },
        ],
        [
          'w133271119',
          'L',
          {
            garden: 'open',
            edge: 1,
            eaves: 5.6,
            ridge: 7.7,
            depth: 12.65,
            door: 3.4,
            paving: 'tarmac',
            lower: [[0.79, 1.6, 2]],
            add: [
              { at: [0, 2.8, -6.2, 0], wing: { eaves: 2.6, garage: true } },
              { at: [0.6, 3.6, 12.65, 16.6], wing: 2.6 },
            ],
          },
        ],
      ],
    },
    // 127 to 133, the terrace at the front
    {
      type: 'townHouse',
      edge: 1,
      wall: 'gault:#cbbd9f',
      cover: 'slate:#6a6d70',
      eaves: 5.6,
      ridge: 8.2,
      depth: 6.5,
      rear: [[3, [4.9, 5.9, 'gable']]],
      heads: [2.2, 5.05],
      porch: 'hood',
      hood: '#cfc7b4',
      lower: [[0.7, 0.95, 2]],
      upperWindows: [[0.7, 0.95, 2]],
      loft: ['box'],
      garden: 'hedge',
      drive: 'none',
      homes: [
        [
          'w305888632',
          'L',
          {
            garden: 'open',
            walls: { right: { lower: [[0.57, 0.6, 1]], upper: [[0.88, 0.6, 1]] } },
            add: [{ at: [0, 4, 9.5, 13.4], wing: 3 }],
          },
        ],
        ['w305888631', 'L', { garden: 'open', add: [{ at: [0, 4.2, 9.5, 13.4], wing: 3 }] }],
        [
          'w305888635',
          'L',
          {
            // Clear of the footway round the corner of Vinery Park
            footway: 5.6,
            walls: { left: { lower: [[0.14, 0.6, 1]] } },
            add: [{ at: [0, 4.7, 9.5, 13.4], wing: 3 }],
          },
        ],
      ],
    },
    // 182 and 180
    {
      type: 'lowSemi',
      edge: 1,
      wall: 'brick:#8a6555',
      eaves: 5,
      door: 0.75,
      garden: 'hedge',
      drive: 'garage',
      lower: [[0.72, 1, 2]],
      homes: [
        [
          'w133271217',
          'L',
          {
            ridge: 7.1,
            depth: 7.4,
            main: [-3.7, 2.95],
            upperWindows: [
              [-0.66, 1.7, 3],
              [0.5, 1.3, 2],
            ],
            front: { eaves: 2.7, ridge: 3.4, roof: 'gable', garage: true },
          },
        ],
        [
          'w133271219',
          'L',
          {
            ridges: 'each',
            ridge: 7,
            depth: 11.4,
            main: [-4, 3.05],
            upperWindows: [
              [-0.66, 1.7, 3],
              [0.5, 1.3, 2],
            ],
            front: { eaves: 2.7, garage: true },
            add: [{ at: [-2.6, 0, 11.4, 14.5], wing: 2.6 }],
          },
        ],
      ],
    },
    // 178 and 176
    {
      type: 'baySemi',
      edge: 3,
      eaves: 5.6,
      ridge: 8.1,
      depth: 7.75,
      garden: 'hedge',
      drive: 'none',
      homes: [
        ['w430553253', 'L', { add: [{ at: [0, 2.8, 7.75, 11.8], wing: [4.9, 5.9, 'gable'] }] }],
        [
          'w133271220',
          'R',
          {
            roof: 'gable',
            loft: ['box'],
            add: [
              { at: [2.8, 5.8, 7.75, 11.2], wing: 5.4 },
              {
                at: [2.95, 5.65, 7.75, 11.05],
                wing: {
                  eaves: 7.7,
                  wall: 'tile:#53565b',
                  walls: { front: {}, right: {}, rear: {}, left: {} },
                },
              },
            ],
          },
        ],
      ],
    },
    // 123 and 125 share one low hipped roof. The wing behind 123 reaches a
    // little past its side wall.
    {
      type: 'paleSemi',
      edge: 1,
      eaves: 4.9,
      ridge: 7.6,
      depth: 8.1,
      wall: 'dash:#c6b696',
      cover: 'plain:#774f40',
      homes: [
        [
          'w133271134',
          'L',
          {
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [-0.9, 3.4, 8.1, 11.6], wing: [4.7, 5.9, 'gable'] }],
          },
        ],
        ['w430376250', 'R', { garden: 'hedge', drive: 'side' }],
      ],
    },
    // 119 and 121, a pair with plain gables.
    {
      type: 'cottage',
      edge: 1,
      eaves: 5.8,
      ridge: 7.8,
      depth: 7.1,
      wall: 'render:#ddd5c2',
      cover: 'plain:#5f5046',
      crest: '#5a463b',
      stackWall: 'gault:#b7a37a',
      lower: [[0.66, 1.6, 3]],
      upperWindows: [
        [0.24, 0.75, 1],
        [0.7, 1.2, 2],
      ],
      tall: [1.3, 1.15],
      homes: [
        [
          'w133271130',
          'L',
          { garden: 'fence', drive: 'side', add: [{ at: [-1.4, 4.4, 7.1, 13.2], wing: [2.6, 3.8, 'hip'] }] },
        ],
        ['w430376248', 'R', { garden: 'hedge', add: [{ at: [0, 5.24, 7.1, 10.4], wing: [2.6, 3.6] }] }],
      ],
    },
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 5.5,
      ridge: 7.8,
      depth: 9,
      wall: 'gault:#c8b88e',
      stackWall: 'gault:#907f63',
      lintel: 'render:#e8e4d9',
      doorHead: 'render:#e8e4d9',
      trim: '#c4baa2',
      sill: '#e8e4d9',
      bay: { wide: 2.25, out: 0.7, lights: 2, base: 'gault:#c4b48a', paint: '#ebe8df' },
      upperWindows: [[0.72, 1.35, 2]],
      pots: 5,
      gardenWall: 'gault:#b5a47c',
      divider: 'wall',
      homes: [
        ['w430553184', 'L', bayTerrace('L', 15.5, { garden: 'hedge', divider: 'hedge', loft: ['box'] })],
        ['w430553183', 'R', bayTerrace('R', 15.5)],
        ['w430553175', 'L', bayTerrace('L', 15.5, { divider: 'fence' })],
        ['w133270433', 'R', bayTerrace('R', 15.5, { loft: ['box'], garden: 'open', drive: 'front' })],
        ['w430553173', 'L', bayTerrace('L', 15.5, { band, bandAt: [3.3] })],
        ['w430553170', 'R', bayTerrace('R', 15.5, { band, bandAt: [3.3], loft: ['box'] })],
        ['w430553169', 'L', bayTerrace('L', undefined, { band, bandAt: [3.3], divider: 'hedge' })],
        ['w430553455', 'R', bayTerrace('R', undefined, { band, bandAt: [3.3] })],
        [
          'w430553454',
          'L',
          bayTerrace('L', undefined, {
            band,
            bandAt: [3.3],
            paint: '#eceae4',
            bins: true,
            // Low rendered wall towards 95, 2025
            gardenWall: 'render:#d8cdb4',
          }),
        ],
        [
          'w133270429',
          'R',
          {
            wall: cream,
            stackWall: cream,
            walls: behind('R'),
            bay: { base: cream },
            paint: '#2b2d30',
            plinth: 'render:#3a3d43',
            // The whole corner is paved. A tall boarded fence stands beside the
            // gable from the front of the house to the garages, 2015.
            garden: 'open',
            drive: 'full',
            paving: 'block',
            fences: [['fence', [-1.6, 0.15], [-1.6, 15.3], 1.8, '#8d7c62']],
            add: [
              ...outrigger('R', 4.6, 9, 12.8, 7.1, 15),
              // Nine lock-up garages along Danesbury Court.
              {
                at: [-3.2, 1.2, 15.4, 38.8],
                wing: {
                  eaves: 2.35,
                  wall: 'gault:#a78e6b',
                  paint: '#7d827d',
                  walls: {
                    left: {
                      lower: Array.from({ length: 9 }, (_, i): [number, number, number] => [
                        (i + 0.5) / 9,
                        2.2,
                        0,
                      ]),
                    },
                    right: {},
                    front: {},
                    rear: {},
                  },
                },
              },
            ],
          },
        ],
      ],
    },
    // 89 to 93, a late copy of the older terraces.
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 6,
      ridge: 8.7,
      depth: 8.4,
      wall: 'gault:#cbb487',
      cover: 'concrete:#59544e',
      crest: '#55504b',
      stack: 'none',
      lintel: 'gault:#c4ab7c',
      sill: '#e3dccb',
      trim: '#eceae3',
      bay: { wide: 2, out: 0.55, lights: 3, base: 'gault:#cbb487' },
      upperWindows: [[0.7, 0.95, 1]],
      loft: ['dormer'],
      drive: 'front',
      homes: [
        ['w430376635', 'R'],
        ['w430376634', 'L', { paint: '#2f4f7c' }],
        [
          'w133271136',
          'L',
          {
            // The survey has the front 3 m behind that of 91, and so does a
            // reckoning from photo 6004250. The outline does not show it.
            setBack: 3,
            depth: 6.8,
            eaves: 5.2,
            ridge: 8.2,
            walls: { left: { upper: [[0.32, 0.6, 1]] } },
            garden: 'open',
            drive: 'full',
            paving: 'tarmac',
            // From the gate pier of the park back past the house, 2018
            fences: [
              ['fence', [-1.15, -11.2], [-1.15, 6.8], 1.8, '#94855f'],
              ['fence', [-1.15, -12.7], [-1.15, -11.3], 0.95, '#94855f'],
            ],
          },
        ],
      ],
    },
    {
      type: 'tallBaySemi',
      edge: 0,
      eaves: 5.7,
      ridge: 8.35,
      depth: 7.6,
      cover: 'plain:#87503e',
      crest: '#7d4a3a',
      wall: 'dash:#cdb283',
      quoins: 'dash:#cdb283',
      stackWall: 'gault:#b7a37a',
      bay: { shape: 'square', wide: 2.3, out: 0.7, lights: 3, twin: true, base: 'render:#ebe8df' },
      hood: 'plain:#87503e',
      porch: 'lean',
      garden: 'hedge',
      homes: [
        [
          'w133270431',
          'C',
          {
            stack: 'middle',
            upperWindows: [[0.5, 0.8, 1]],
            drive: 'side',
            add: [{ at: [-4.8, -0.8, 6.8, 13], wing: { eaves: 2.7, ridge: 3.8, roof: 'hip', garage: true } }],
          },
        ],
      ],
    },
    // Flats of about 2014 with a front like the double bays of 115. The mapped
    // outline is the house they replaced, 5.7 m too short to the north.
    {
      type: 'tallBaySemi',
      edge: 0,
      floors: 3,
      eaves: 5.7,
      ridge: 8.4,
      ridgeAt: 3.8,
      rearEaves: 8.2,
      heads: [2.2, 5.25],
      depth: 9.2,
      cover: 'plain:#75503f',
      wall: 'gault:#c6b48f',
      quoins: 'gault:#c6b48f',
      roof: 'gable',
      stack: 'none',
      frame: '#5a5f62',
      gutter: '#3a3d3f',
      glazing: 'plain',
      bay: { shape: 'square', wide: 2.6, out: 0.7, lights: 3, at: 0.82, twin: true, apron: 'gault:#c6b48f' },
      hood: '#5a5f62',
      porch: 'hood',
      doorStyle: 'tall',
      paint: '#5a5f62',
      garden: 'hedge',
      drive: 'none',
      upperWindows: [[0.5, 0.9, 2]],
      walls: {
        right: { lower: [[0.7, 1.2, 2]], upper: [[0.7, 1.2, 2]] },
        rear: {
          lower: [
            [0.14, 1.6, 2],
            [0.38, 1.6, 2],
            [0.62, 1.6, 2],
            [0.86, 1.6, 2],
          ],
          upper: [
            [0.14, 1.6, 2],
            [0.38, 1.6, 2],
            [0.62, 1.6, 2],
            [0.86, 1.6, 2],
          ],
        },
      },
      homes: [
        [
          'w430553187',
          'C',
          {
            stretch: [0, 5.7],
            // One on either side of the dormer
            loft: ['lights'],
            // Behind the footway round the bend
            footway: 4.85,
            // Flat dormer in the middle of the front.
            add: [
              {
                at: [4.7, 8.5, 1, 3.8],
                wing: {
                  eaves: 8,
                  wall: 'tile:#75503f',
                  walls: {
                    front: {
                      upper: [
                        [0.28, 1.3, 2],
                        [0.72, 1.3, 2],
                      ],
                    },
                    left: {},
                    right: {},
                    rear: {},
                  },
                },
              },
            ],
          },
        ],
      ],
    },
    // East side. The row goes on to the north with the same bays.
    {
      type: 'gaultTallBay',
      edge: 2,
      eaves: 5.5,
      ridge: 7.6,
      depth: 7.5,
      wall: 'gault:#a8956f',
      sides: 'gault:#c0aa7b',
      stackWall: 'gault:#b9a67c',
      bay: { wide: 2.25, out: 0.65, lights: 2, apron: 'gault:#9d8a66', paint: '#e8e2d0' },
      lintel: 'gault:#b5a078',
      trim: '#d2cab7',
      pots: 5,
      homes: [
        ['w430553214', 'R', tallTerrace('R', undefined, { garden: 'hedge' })],
        ['w430553212', 'L', tallTerrace('L', 14.8, { garden: 'picket' })],
        ['w430553210', 'R', tallTerrace('R', 14.8, { garden: 'hedge', loft: ['box'] })],
        ['w430553207', 'L', tallTerrace('L', 14.8, { garden: 'fence', bins: true })],
        ['w430553204', 'R', tallTerrace('R', 14.8, { garden: 'hedge' })],
        ['w430553202', 'L', tallTerrace('L', undefined, { garden: 'picket' })],
        ['w430553200', 'R', tallTerrace('R', 14.8, { garden: 'hedge' })],
        ['w133618242', 'L', tallTerrace('L', undefined, { garden: 'hedge', wall: 'gault:#ab9872' })],
      ],
    },
    // Beside the crossing. One sash over each bay and a narrow one by the door.
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 5.5,
      ridge: 7.6,
      wall: 'gault:#a9966f',
      sides: 'gault:#bda271',
      lintel: 'gault:#99865f',
      stackWall: 'gault:#ab9770',
      trim: '#3d3a35',
      pots: 5,
      door: 0.75,
      bay: { at: 0.64, wide: 2.2 },
      upperWindows: [
        [0.14, 0.72, 1],
        [0.64, 0.9, 1],
      ],
      garden: 'hedge',
      each: alternate(6, { add: [wing(1.6, 4.9, 7.6, 12.3)] }, { add: [wing(0, 3.3, 7.6, 12.3)] }),
      homes: [
        [
          'w133618241',
          'RLRLRL',
          {
            each: {
              1: { add: [wing(0, 3.3, 7.6, 12.3), room(1.5, 4.9, 12.3, 15.8)] },
              3: { garden: 'rail' },
              4: { garden: 'wall', drive: 'front', paving: 'concrete' },
              // A lean-to with a dark verge closes the gap to 116 about 3 m
              // behind the fronts, 2023. The survey has a flat room behind it.
              // Its door and window are estimates.
              5: {
                add: [
                  wing(0, 3.3, 7.6, 12.3),
                  {
                    at: [4.9, 9.66, 3.2, 7.6],
                    wing: {
                      eaves: 2.5,
                      ridge: 3.7,
                      roof: 'shed',
                      walls: { front: { door: 0.3, lower: [[0.68, 1.3, 2]] }, rear: {}, right: {} },
                    },
                  },
                  { at: [4.9, 6.6, 7.6, 15.2], wing: { eaves: 2.5, walls: { front: {} } } },
                  room(3.3, 4.9, 7.6, 15.2),
                ],
                garden: 'wall',
              },
            },
          },
        ],
      ],
    },
    // Bays through both floors under hipped slate caps.
    {
      type: 'gaultTallBay',
      edge: 2,
      eaves: 5.5,
      ridge: 7.6,
      wall: 'gault:#a9966f',
      sides: 'gault:#bda271',
      lintel: 'gault:#99865f',
      stackWall: 'gault:#ab9770',
      trim: '#3d3a35',
      pots: 5,
      bay: { at: 0.61, wide: 2.4, apron: 'gault:#a08e69' },
      garden: 'hedge',
      porchBase: 'render:#e9e6dc',
      each: alternate(12, { add: [wing(1.575, 4.875, 7.9, 12.3)] }, { add: [wing(0, 3.3, 7.9, 12.3)] }),
      homes: [
        [
          'w133618247',
          'RLRLRLRLRLRL',
          {
            each: {
              // The two doors share a wide white porch.
              0: {
                porch: 'glazed',
                loft: ['box', 'light'],
                add: [
                  wing(1.575, 4.875, 7.9, 12.3),
                  room(0, 1.575, 7.9, 16.5, 3.2),
                  room(1.575, 4.875, 12.3, 16.5, 3.2),
                ],
                garden: 'open',
                drive: 'front',
                paving: 'block',
              },
              1: { porch: 'glazed', garden: 'open', drive: 'front', paving: 'block' },
              2: {
                porch: 'hood',
                hood: '#45433f',
                loft: ['box', 'light'],
                add: [wing(1.575, 4.875, 7.9, 12.3), room(1.575, 4.875, 12.3, 15)],
                garden: 'wall',
              },
              3: { loft: ['box', 'light'] },
              // Painted all over, the bay included.
              10: { wall: ochre, bay: { apron: ochre, base: ochre, paint: '#d3a468' } },
              // No stack on the south gable.
              11: { stack: 'none' },
            },
          },
        ],
      ],
    },
    // Beside the allotment track. The outline already has the rear wings.
    {
      type: 'gaultBay',
      edge: 22,
      eaves: 5.5,
      ridge: 7.6,
      depth: 7,
      rear: [5.2, 6.7, 'gable'],
      wall: 'gault:#aa9871',
      sides: 'gault:#b9a172',
      lintel: 'render:#e4dfd2',
      stackWall: 'gault:#ab9770',
      trim: '#3d3a35',
      pots: 5,
      door: 0.75,
      bay: { at: 0.64, wide: 2.2 },
      upperWindows: [
        [0.14, 0.72, 1],
        [0.64, 0.9, 1],
      ],
      garden: 'hedge',
      homes: [
        [
          'w133618246',
          'RLRLRLRLRL',
          {
            each: {
              3: { garden: 'wall', drive: 'front' },
              6: { drive: 'front' },
              7: { garden: 'fence' },
              8: { garden: 'picket', door: 0.95 },
              // Photo 8248784 (2026) has a flat grey porch at this door.
              9: {
                porch: 'cheeks',
                hood: '#6d716d',
                garden: 'fence',
                drive: 'front',
              },
            },
          },
        ],
      ],
    },
    // West row. Red-brown bands, a dentil course and two narrow sashes over
    // each home. The first one turns its gable and a second bay to Romsey Road.
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 5.8,
      ridge: 7.7,
      wall: 'gault:#b9ab84',
      lintel: 'render:#e2dbc8',
      doorHead: 'render:#e2dbc8',
      // Single dark courses. The gable has one more above the eaves.
      band: 'brick:#4d322b',
      bandAt: [0.45, 2.74, 3.48, 5.16, 5.54, 6.8],
      bandHigh: 0.075,
      dentil: 'brick:#7d5140',
      trim: '#37352f',
      overhang: 0,
      stackWall: 'gault:#b7a982',
      pots: 4,
      door: 0.8,
      heads: [2.55, 5.22],
      tall: [1.5, 1.48],
      bay: { ...whiteBay, wide: 2.15, out: 0.65, top: 'flat' },
      upperWindows: [
        [0.24, 0.8, 1],
        [0.76, 0.8, 1],
      ],
      gardenWall: 'gault:#b3a27a',
      divider: 'wall',
      each: alternate(10, { add: [wing(1.2, 4.45, 8.7, 11.4)] }, { add: [wing(0, 3.25, 8.7, 11.4)] }),
      homes: [
        [
          'w134018355',
          'RLRLRLRLRL',
          {
            each: {
              0: {
                bay: { ...creamBay, top: 'battlement' },
                walls: { left: { bay: { wide: 2.6, at: 0.27 }, upper: [[0.27, 1.05, 1]] } },
                // Low wall and hooped iron rail, round the corner as well.
                garden: 'rail',
                flank: 'rail',
                // Broad stack over the gable, 2024
                stackLong: 2.25,
                stackHigh: 1.5,
                stackIn: 0.17,
                // Boarded fence along Romsey Road as far as the next house. A
                // red-brown fence shows there at a distance in 8248784. Its
                // height and its line behind the footway are estimates.
                fences: [
                  ['fence', [-1.6, 8.75], [-0.95, 28.4], 1.8, '#6a5044'],
                  ['fence', [-0.95, 28.45], [0.15, 28.45], 1.8, '#6a5044'],
                ],
              },
              1: { garden: 'rail' },
              2: { bay: { top: 'parapet' } },
              3: { bay: { ...creamBay, top: 'parapet' }, garden: 'hedge' },
              4: { paint: '#8e2f2b' },
              5: { bay: { ...creamBay, top: 'battlement' } },
              6: { bay: { ...creamBay, top: 'battlement' }, paint: '#26282a' },
              7: { paint: '#6f7f6c' },
              8: { paint: '#33476b' },
              9: { garden: 'hedge' },
            },
          },
        ],
      ],
    },

    // From Romsey Road to Mill Road.
    // West side from the north. 67 and 69. Low roof and pinkish brick over a painted ground floor. The
    // photograph shows the door of 67 at its south end.
    {
      type: 'lowSemi',
      eaves: 5.4,
      ridge: 7.1,
      depth: 9,
      wall: 'render:#e6e3bd',
      upper: 'gault:#a99585',
      sides: 'gault:#a99585',
      split: 2.5,
      cover: 'concrete:#4f4641',
      overhang: 0.4,
      rear: 2.7,
      garden: 'wall',
      drive: 'front',
      homes: [
        [
          'w134016450',
          'L',
          { edge: 2, paint: '#e4e1bb', side: { eaves: 2.5, walls: { front: { door: 0.5 } } } },
        ],
        ['w430376565', 'R', { edge: 0 }],
      ],
    },
    // 55 to 65. Doors in pairs, a stack over each party wall between the bays.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.45,
      wall: sooty,
      stackWall: sooty,
      dentil: sooty,
      cover: slates,
      pots: 4,
      bay: { top: 'parapet', lights: 2, base: plaster, paint: '#eceae3' },
      rear: [5.2, 6.6, 'shed'],
      divider: 'wall',
      homes: [
        [
          'w1504752004',
          'L',
          { edge: 0, paint: '#4f8296', loft: ['light', 'box'], bins: true, walls: { right: {} } },
        ],
        ['w1504752005', 'R', { edge: 2, paint: '#26384d', loft: ['light'], bins: true }],
        [
          'w1504752006',
          'L',
          {
            edge: 0,
            loft: ['light'],
            bay: { base: ivory, paint: '#dfd6c0' },
            lintel: ivory,
            sill: '#dfd6c0',
          },
        ],
        ['w1504752007', 'R', { edge: 2 }],
        ['w1504752008', 'L', { edge: 0, bay: { base: ivory, paint: '#dfd6c0' }, lintel: ivory }],
        [
          'w1504752009',
          'R',
          {
            edge: 4,
            wall: stock,
            dentil: stock,
            rear: [
              [1.9, [5.2, 6.6, 'shed']],
              [9, 3.4],
            ],
          },
        ],
      ],
    },
    // 51 and 53. Two single sashes upstairs. Both lofts run on over the rear
    // wings in a hung box at the level of the ridge.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.6,
      wall: stock,
      stackWall: stock,
      dentil: stock,
      cover: slates,
      pots: 4,
      bay: { top: 'parapet', lights: 2, base: ivory, paint: '#d9ceb6' },
      upperWindows: [
        [0.22, 0.76, 1],
        [0.7, 0.76, 1],
      ],
      loft: ['light', 'box'],
      divider: 'wall',
      homes: [
        [
          'w1507376474',
          'L',
          {
            edge: 0,
            rear: 2.9,
            add: [
              {
                at: [0, 2.7, 7.6, 11.3],
                wing: { eaves: 5.3, walls: { rear: { lower: [[0.5, 1.5, 2]], upper: [[0.5, 1.1, 2]] } } },
              },
              { at: [0.08, 2.6, 7.6, 11.2], wing: loft },
            ],
            bay: { base: plaster, paint: '#eceae3' },
          },
        ],
        [
          'w134016449',
          'R',
          {
            edge: 2,
            rear: [
              [3.7, 5.3],
              [9, 2.7],
            ],
            add: [{ at: [1.1, 5.34, 7.6, 11.2], wing: loft }],
            walls: { left: {} },
          },
        ],
      ],
    },
    // Garages south of 51. The tall grey fence in front of them is in vineryRoadside.ts.
    {
      type: 'garage',
      edge: 0,
      cover: 'concrete:#45413f',
      homes: [
        [
          'w1504731644',
          'C',
          {
            eaves: 2.9,
            ridge: 3.9,
            trim: '#4a4c51',
            gutter: '#4a4c51',
          },
        ],
        ['w1504731645', 'C', { eaves: 4.5, ridge: 6, floors: 2, upperWindows: [[0.5, 1.1, 2]] }],
      ],
    },
    // 47 to 29, one row of ten under one roof. The photographs from Mill Road
    // show hipped slate bays and pale heads down to 29. They are too small to
    // tell the homes apart further north, which follow the same pattern.
    {
      type: 'gaultBay',
      eaves: 6,
      ridge: 8.2,
      depth: 7.5,
      wall: soft,
      dentil: soft,
      stackWall: soot,
      lintel: white,
      bay: { pier: 0.18 },
      rear: pairedWing,
      divider: 'wall',
      homes: [
        [
          'w926189508',
          'R',
          {
            edge: 2,
            depth: 8,
            rear: [
              [
                5.4,
                {
                  eaves: 5,
                  ridge: 6.1,
                  roof: 'gable',
                  walls: {
                    left: { upper: [[0.5, 0.9, 1]] },
                    right: {
                      lower: [[0.5, 0.9, 1]],
                      upper: [
                        [0.3, 0.9, 1],
                        [0.75, 0.9, 1],
                      ],
                    },
                  },
                },
              ],
              [
                12,
                {
                  eaves: 2.6,
                  ridge: 3.5,
                  roof: 'gable',
                  walls: { left: {}, right: { lower: [[0.2, 0.9, 1]], door: 0.45 } },
                },
              ],
            ],
            walls: { right: { lower: [[0.35, 0.9, 1]], upper: [[0.35, 0.9, 1]] } },
          },
        ],
        ['w1507376488', 'L', { edge: 0, depth: 8, rear: [5.2, 6.3, 'shed'] }],
        ['w1507376494', 'R', { edge: 2, loft: ['box'], rear: [5.2, 6.3, 'shed'] }],
        [
          'w1507376489',
          'L',
          {
            edge: 0,
            loft: ['box'],
            rear: [
              [4.6, [5.2, 6.3, 'shed']],
              [9, 2.9],
            ],
          },
        ],
        ['w1507376495', 'R', { edge: 2, rear: [5.2, 6.3, 'shed'] }],
        [
          'w1507376493',
          'R',
          {
            edge: 4,
            wall: 'gault:#7b6153',
            dentil: 'gault:#7b6153',
            rear: [
              [4.2, [5, 5.8, 'shed']],
              [16, 2.7],
            ],
          },
        ],
        ['w1507376492', 'R', { edge: 2 }],
        ['w1507376491', 'L', { edge: 0 }],
        ['w1507376496', 'R', { edge: 2, loft: ['box'] }],
        ['w1507376490', 'L', { edge: 0 }],
      ],
    },
    // 15 to 25, from the south.
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 6,
      ridge: 8.3,
      depth: 7.5,
      dentil: brown,
      stackWall: soot,
      lintel: white,
      bay: { pier: 0.18 },
      rear: [5.2, 6.4, 'shed'],
      divider: 'wall',
      homes: [
        [
          'w134015951',
          'LRLRLR',
          {
            each: {
              0: { wall: brown, sides: 'gault:#a08a63' },
              1: { wall: brown },
              2: { wall: pale },
              3: { wall: pale },
              4: { wall: 'gault:#b9a67f', loft: ['box'], stackWall: red },
              5: { wall: 'gault:#b9a67f', stackWall: red },
            },
          },
        ],
      ],
    },
    // 9 to 13 and 1 to 7, both from the south. Each has two single sashes upstairs.
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 6,
      ridge: 8.3,
      depth: 7.5,
      quoins: red,
      lintel: red,
      jambs: red,
      dentil: red,
      band: red,
      bandAt: [3.56, 4.86],
      stackWall: soot,
      upperWindows: [
        [0.22, 0.76, 1],
        [0.7, 0.76, 1],
      ],
      bay: { pier: 0.18 },
      rear: [5.2, 6.5, 'shed'],
      divider: 'wall',
      homes: [
        [
          'w134015972',
          'RLR',
          {
            each: {
              0: { wall: 'gault:#786d5b' },
              1: { wall: 'gault:#867964', rear: [5.7, 6.9, 'shed'] },
              2: { wall: pale, loft: ['box'] },
            },
          },
        ],
        [
          'w134015965',
          'RLRL',
          {
            each: {
              0: { wall: pale, loft: ['box'] },
              1: { wall: 'gault:#81755f', frame: '#9fb0bd', bay: { paint: '#dcdcdc' }, bins: true },
              2: { wall: pale, frame: '#e0d8c6', loft: ['light'], bins: true },
              3: { wall: pale, loft: ['box'], stack: 'none' },
            },
          },
        ],
      ],
    },
    // East side from the north. 70 and 72 with 1A Seymour Street, which continued the pair to the corner
    // after 2016. 72 is longer by one room to the north. Its bows are in the outline.
    {
      type: 'quoinedSemi',
      eaves: 5.8,
      ridge: 8.3,
      depth: 7.6,
      cover: 'plain:#66503f',
      crest: '#a9553d',
      wall: 'gault:#b6a985',
      stackWall: 'gault:#b6a985',
      bay: { shape: 'square', wide: 2.4, out: 0.5 },
      hood: '#55585a',
      gutter: '#3a3431',
      garden: 'hedge',
      drive: 'front',
      homes: [
        [
          'w430376578',
          'C',
          {
            // The front runs through the bows. Name the part which gives its line.
            edge: [8, 11],
            main: [-0.3, 10.25],
            door: 5,
            // This front bends away from that of 70 by two degrees. A ridge an inch higher keeps
            // the two roofs apart, so that both have level eaves.
            ridge: 8.325,
            roof: 'gable',
            bay: false,
            loft: ['light', 'box'],
            // The north room is an addition with plain corners.
            quoins: 'gault:#b6a985',
            front: { eaves: 2.5, glazed: true },
            rear: [4.9, 6.2, 'hip'],
            stack: 'none',
            upperWindows: [
              [0.25, 1.9, 3],
              [0.71, 1.2, 2],
              [1.17, 1.9, 3],
            ],
          },
        ],
        ['w133618251', 'R', { edge: 4, frame: '#5b4636', rear: [4.9, 6.9, 'shed'] }],
        // No photograph shows it. The main door goes in the end wall on Seymour
        // Street, which the address names. The west door on the garden path is an
        // assumption. `R` puts the high side of the rear wing at the party wall.
        [
          'w484549828',
          'R',
          {
            edge: 2,
            doorStyle: 'half',
            porch: 'none',
            stack: 'none',
            drive: 'none',
            bay: false,
            rear: [4.9, 6.9, 'shed'],
            lower: [[0.62, 1.5, 3]],
            upperWindows: [[0.5, 1.8, 3]],
            walls: {
              right: {
                door: 0.52,
                lower: [
                  [0.22, 1.5, 3],
                  [0.8, 1.2, 2],
                ],
                upper: [
                  [0.22, 1.5, 3],
                  [0.52, 0.6, 1],
                  [0.8, 1.2, 2],
                ],
              },
            },
          },
        ],
      ],
    },
    // 62 to 68. Canted bays in pairs under dark tiled roofs, plain gables.
    {
      type: 'infill',
      eaves: 5.6,
      ridge: 8.4,
      wall: 'gault:#cabe9e',
      cover: 'concrete:#46464a',
      hood: 'concrete:#414247',
      gutter: '#3b3936',
      bay: { shape: 'canted', storeys: 1, wide: 2.4, out: 0.6, top: 'hip', lights: 2 },
      sill: '#6d5a48',
      upperWindows: [
        [0.2, 0.7, 1],
        [0.7, 1.35, 2],
      ],
      garden: 'picket',
      drive: 'none',
      homes: [
        [
          'w134016447',
          'RLRL',
          {
            edge: 2,
            walls: { left: { lower: [[0.75, 1.05, 1]], upper: [[0.75, 1.05, 1]] } },
          },
        ],
      ],
    },
    // 34 to 30. The survey is older. Heights are read from the photographs
    // against the older houses beside them.
    {
      type: 'gaultBay',
      ...terrace,
      eaves: 5.4,
      ridge: 9.2,
      door: 1.95,
      lower: [[0.12, 0.45, 1]],
      upperWindows: [
        [0.2, 0.8, 1],
        [0.72, 1.7, 2],
      ],
      bay: { top: 'parapet', wide: 2.7, out: 0.75, pier: 0.2, base: buff, paint: '#cdbd9c' },
      homes: [
        ['w968252347', 'L'],
        ['w968252345', 'R'],
        ['w968252346', 'L'],
      ],
    },
    // 20 and 18, taller than 30 to 34.
    {
      type: 'gaultBay',
      ...terrace,
      eaves: 5.6,
      ridge: 9.6,
      depth: 8,
      door: 2.25,
      lower: [[0.12, 0.42, 1]],
      upperWindows: [
        [0.35, 0.85, 1],
        [0.76, 1.95, 2],
      ],
      bay: { wide: 2.7, out: 0.7, top: 'parapet', pier: 0.2, base: buff, paint: '#cdbd9c' },
      bins: false,
      homes: [
        ['w968252349', 'R', { add: [{ at: [1.6, 5.1, 4.6, 7.5], wing: cladding }] }],
        [
          'w968252348',
          'L',
          {
            walls: { right: {} },
            drive: 'side',
            add: [
              { at: [1.6, 5.1, 4.6, 7.5], wing: cladding },
              // Old garden wall towards 16.
              {
                at: [8.92, 9.14, -6.9, 0.88],
                wing: {
                  eaves: 1.1,
                  wall: 'gault:#8d7d66',
                  cover: 'felt:#8f8675',
                  trim: '#8f8675',
                  walls: blank,
                },
              },
            ],
          },
        ],
      ],
    },
    // 16 to 6, pair by pair.
    {
      type: 'quoinedSemi',
      edge: 4,
      eaves: 5.6,
      ridge: 8.3,
      depth: 7.6,
      cover: 'pantile:#85583f',
      crest: '#80452f',
      quoins: 'brick:#94674f',
      gutter: '#242628',
      trim: '#2b2c2d',
      bay: { base: 'brick:#8d5546' },
      upperWindows: [
        [0.18, 1, 2],
        [0.64, 1.85, 3],
      ],
      homes: [
        [
          'w430553237',
          'L',
          {
            porch: 'none',
            stack: 'none',
            paint: '#7b3a2c',
            garden: 'open',
            drive: 'front',
            paving: 'block',
            bins: true,
            add: [
              // Its front with the parapet and the timber doors is in vineryTerraces.ts.
              {
                at: [-2.8, 0, 0.76, 6],
                wing: { eaves: 2.55, wall: 'brick:#93543f', walls: { front: {}, left: {} } },
              },
            ],
          },
        ],
        ['w134015969', 'R', { porch: 'none', stack: 'none', garden: 'fence', drive: 'none' }],
        [
          'w430553192',
          'L',
          {
            paint: '#dcdad2',
            garden: 'hedge',
            drive: 'side',
            rear: [2.7, 3.5],
            upperWindows: [
              [0.12, 1, 2],
              [0.4, 1.2, 2],
              [0.78, 1.85, 3],
            ],
            add: [{ at: [-2.3, 0, 0.7, 5.1], wing: { eaves: 2.4, garage: true, paint: '#d9d7cf' } }],
          },
        ],
        ['w134015956', 'R', { garden: 'hedge', drive: 'front' }],
        [
          'w430553441',
          'L',
          {
            edge: 6,
            ridge: 8.5,
            garden: 'wall',
            drive: 'side',
            main: [-0.2, 7],
            rear: [2.8, 3.5],
            loft: ['box'],
            side: {
              eaves: 5.2,
              ridge: 6.6,
              roof: 'hip',
              walls: { front: { lower: [[0.5, 1.95, 0]], upper: [[0.5, 1, 2]] } },
            },
          },
        ],
        [
          'w134015963',
          'R',
          {
            edge: 2,
            ridge: 8.5,
            roof: 'gable',
            garden: 'hedge',
            drive: 'front',
            loft: ['box'],
            add: [
              {
                at: [6.28, 8.7, 3, 7.9],
                wing: {
                  eaves: 5.2,
                  ridge: 6.6,
                  roof: 'hip',
                  walls: { front: { lower: [[0.5, 1.2, 2]], upper: [[0.5, 1, 2]] } },
                },
              },
            ],
          },
        ],
      ],
    },
    // 4 and 2, on the edge of the pavement.
    {
      type: 'cottage',
      eaves: 6.1,
      ridge: 8,
      depth: 7.3,
      wall: 'gault:#8f765c',
      sides: 'gault:#a68b61',
      quoins: red,
      lintel: red,
      glazing: 'sash',
      garden: 'none',
      stackWall: 'gault:#a68b61',
      pots: 4,
      homes: [
        ['w430553370', 'R', { edge: 2, add: [{ at: [1.7, 5.12, 7.3, 10.9], wing: [5.2, 6.3, 'shed'] }] }],
        ['w134016455', 'L', { edge: 3, pots: 3, add: [{ at: [0, 3.4, 7.3, 10.9], wing: [5.2, 6.3, 'shed'] }] }],
      ],
    },
    // The court behind 18 to 34, with 28 at the end of its row.
    {
      type: 'gaultBay',
      road: 'w1512541786',
      ...court,
      homes: [
        ['w968252341', 'L', { road: 'w1512541785', stack: 'none' }],
        ['w968252342', 'L'],
        ['w968252344', 'L', { garden: 'none' }],
        // The garages stand against most of the north wall. The front door towards the
        // court fills the rest of it and is in vineryTerraces.ts. This side is the garden.
        ['w988132340', 'R', { edge: 3, stack: 'none', garden: 'none' }],
      ],
    },
    {
      type: 'garage',
      road: 'w1512541786',
      edge: 2,
      eaves: 2.5,
      ridge: 4,
      cover: 'slate:#5d6269',
      wall: buff,
      trim: '#2b2d2f',
      gutter: '#2b2d2f',
      paint: grey,
      homes: [
        ['w988410330', 'C'],
        // The strip against 24 is a part of its own under the same roof.
        ['w988132339', 'C', { main: [0, 2.6], side: [2.5, 4, 'gable'] }],
      ],
    },
    // Garden sheds behind Romsey Road and Vinery Road.
    {
      type: 'shed',
      edge: 1,
      ridges: 'across',
      homes: [
        ['w1504752013', 'C', { eaves: 1.75, ridge: 1.95 }],
        ['w1504752014', 'C', { eaves: 2.2, ridge: 3.1 }],
        ['w1504752015', 'C', { eaves: 2, ridge: 2.2, depth: 2.05 }],
        ['w1504752016', 'C', { eaves: 1.9, ridge: 2.1, depth: 2.05 }],
        ['w1504752017', 'C', { eaves: 1.9, ridge: 2.1, depth: 2.05 }],
        ['w1504752018', 'C', { eaves: 1.75, ridge: 1.95 }],
        ['w1504752019', 'C', { eaves: 2.1, ridge: 2.1, depth: 2.05 }],
      ],
    },
    {
      type: 'shed',
      edge: 0,
      homes: [
        ['w1504752020', 'C', { eaves: 2.3, ridge: 2.3 }],
        ['w1504752034', 'C', { eaves: 1.9, ridge: 2.7 }],
        ['w1504752035', 'C', { eaves: 2.8, ridge: 3.9, ridges: 'across' }],
        ['w1507376487', 'C', { eaves: 2.2, ridge: 2.5 }],
      ],
    },
  ],
} satisfies StreetStudy
