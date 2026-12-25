import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Danesbury Court with its garages, and the homes of Vinery Road from the
// recreation ground to the bend: 89 to 117 on the west side and 130 to 144 on
// the east. The two ranges of the court have models of their own.
//
// Rooflines, rear wings and dormers are measured in the Environment Agency 1 m
// height survey of 2022. The outlines of both terraces are too short, so the
// survey runs up to 4.6 m past their south ends.
//
// 95 to 113, about 1900: https://www.geograph.org.uk/photo/8033698 (30 April
// 2025) and https://www.geograph.org.uk/photo/4337258 (4 February 2015). Bays,
// windows, stacks and the cream front of 95 are photographed. The doors north
// of 99 follow the pairs of bays.
// 130 to 144: https://www.geograph.org.uk/photo/4337267 (4 February 2015) and
// https://www.geograph.org.uk/photo/2195831 (12 December 2010). Clear at the
// south end, seen at an angle further on.
// 89 to 93: https://www.geograph.org.uk/photo/6004250 (19 December 2018) and
// https://www.geograph.org.uk/photo/5694580 (28 February 2018). The front of 89
// really stands about 2.4 m behind the other two.
// 115 and 117: the council report on 12/1621/FUL describes the double bays of
// 115 and the six flats which replaced 117. The photograph of 2015 shows one
// bay, the walls and the roof of 115. The finish of 117 is an estimate.
// Garage doors: https://www.geograph.org.uk/photo/743121 (29 March 2008) shows
// their forecourt. The row is measured, moved clear of the mapped road.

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

export default {
  homes: [
    {
      type: 'gaultBay',
      edge: 0,
      road: 'w47185234',
      eaves: 5.5,
      ridge: 7.8,
      depth: 9,
      wall: 'gault:#c8b88e',
      stackWall: 'gault:#907f63',
      lintel: 'render:#e8e4d9',
      trim: '#c4baa2',
      sill: '#e8e4d9',
      bay: { wide: 2.25, out: 0.7, lights: 2, base: 'gault:#c4b48a', paint: '#ebe8df' },
      upperWindows: [[0.72, 1.35, 2]],
      pots: 5,
      homes: [
        ['w430553184', 'L', bayTerrace('L', 15.5, { garden: 'hedge', loft: ['box'] })],
        ['w430553183', 'R', bayTerrace('R', 15.5)],
        ['w430553175', 'L', bayTerrace('L', 15.5)],
        ['w133270433', 'R', bayTerrace('R', 15.5, { loft: ['box'], garden: 'open', drive: 'front' })],
        ['w430553173', 'L', bayTerrace('L', 15.5, { band, bandAt: [3.3] })],
        ['w430553170', 'R', bayTerrace('R', 15.5, { band, bandAt: [3.3], loft: ['box'] })],
        ['w430553169', 'L', bayTerrace('L', undefined, { band, bandAt: [3.3] })],
        ['w430553455', 'R', bayTerrace('R', undefined, { band, bandAt: [3.3] })],
        ['w430553454', 'L', bayTerrace('L', undefined, { band, bandAt: [3.3], paint: '#eceae4', bins: true })],
        [
          'w133270429',
          'R',
          {
            wall: cream,
            stackWall: cream,
            walls: behind('R'),
            bay: { base: cream },
            paint: '#2b2d30',
            garden: 'open',
            drive: 'front',
            paving: 'block',
            add: [
              ...outrigger('R', 4.6, 9, 12.8, 7.1, 15),
              // Nine lock-up garages along Danesbury Court.
              {
                at: [-3.2, 1.2, 15.4, 38.8],
                wing: {
                  eaves: 2.35,
                  wall: 'gault:#a78e6b',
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
      road: 'w47185234',
      eaves: 5.6,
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
        ['w133271136', 'L', { eaves: 5.1, ridge: 8.1, walls: { left: { upper: [[0.32, 0.6, 1]] } } }],
      ],
    },
    {
      type: 'tallBaySemi',
      edge: 0,
      road: 'w47185234',
      eaves: 5.7,
      ridge: 8.35,
      depth: 7.6,
      cover: 'plain:#a9512f',
      crest: '#a04a2c',
      wall: 'dash:#cdb283',
      quoins: 'dash:#cdb283',
      stackWall: 'gault:#b7a37a',
      bay: { shape: 'square', wide: 2.3, out: 0.7, lights: 3, twin: true, base: 'render:#ebe8df' },
      hood: 'plain:#a9512f',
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
      road: 'w47185234',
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
      bay: { shape: 'square', wide: 2.6, out: 0.7, lights: 3, at: 0.68, apron: 'gault:#c6b48f' },
      hood: '#5a5f62',
      porch: 'hood',
      doorStyle: 'tall',
      paint: '#5a5f62',
      garden: 'hedge',
      drive: 'none',
      upperWindows: [[0.12, 0.9, 2]],
      walls: {
        rear: {
          lower: [
            [0.25, 1.6, 2],
            [0.75, 1.6, 2],
          ],
          upper: [
            [0.25, 1.6, 2],
            [0.75, 1.6, 2],
          ],
        },
      },
      homes: [
        [
          'w430553187',
          'R',
          {
            add: [
              // Front roof over the north half, the second bay and the flat
              // third floor behind.
              {
                at: [7.38, 13.1, 0, 7.6],
                wing: { eaves: 5.7, ridge: 8.4, roof: 'gable', walls: { front: {}, right: {}, rear: {} } },
              },
              {
                at: [9.45, 12.05, -0.7, 0],
                wing: {
                  eaves: 5.35,
                  walls: { front: { lower: [[0.5, 2.3, 3]], upper: [[0.5, 2.3, 3]] }, left: {}, right: {} },
                },
              },
              {
                at: [6.9, 13, 3.8, 9.8],
                wing: {
                  eaves: 8.2,
                  walls: {
                    front: {},
                    left: {},
                    right: {
                      lower: [[0.45, 1.2, 2]],
                      upper: [[0.45, 1.2, 2]],
                    },
                    rear: {
                      lower: [[0.5, 1.8, 2]],
                      upper: [[0.5, 1.8, 2]],
                    },
                  },
                },
              },
              // Flat dormer in the middle of the front.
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
      road: 'w47185234',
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
  ],
  parking: [[0, 17, -1.9, 2]],
} satisfies StreetStudy
