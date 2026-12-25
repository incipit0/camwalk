import type { StreetStudy } from '../streetStudies'

// Glenoven Court at the north end of Hale Street, in the angle of Searle Street. The
// terraces of Hale Street stand in w3994578.ts.
//
// Seen: the front to Hale Street at the edge of agents' photographs of 75 Searle Street and
//   of 5a and 11 Hale Street, on the sold prices pages of rightmove.co.uk, looked up in
//   December 2026. Pale mottled brick, brown timber oriels under the eaves, brown
//   doors, a row of bricks on end under the windows, roof lights, a car entrance.
// Measured: 6.5 m eaves, 8.5 m ridge and the shape of the roof, Environment Agency 1 m
//   height survey flown on 11 December 2019.
//
// Estimates: the front to Searle Street, which repeats the other, and the back.
const oak = '#54352c'
const bay = (left: number, right: number, front = -0.55, back = 0) => ({
  type: 'oriel' as const,
  at: [left, right, front, back] as [number, number, number, number],
  above: 3.25,
  eaves: 5.25,
  ridge: 5.25,
  wall: `board:${oak}` as const,
  frame: oak,
  trim: oak,
  walls: { 0: ['X'], 1: ['X'], 3: ['X'] },
})

export default {
  blocks: [
    [
      'w144223445',
      'councilFlats',
      {
        front: 5,
        floors: 2,
        eaves: 5.6,
        ridge: 8.4,
        overhang: 0.35,
        wall: 'gault:#c6b18c',
        cover: 'concrete:#6d6354',
        lintel: 'brick:#7b5a4c',
        sill: '#7b5a4c',
        frame: oak,
        trim: '#4a3a33',
        gutter: '#3a2c27',
        door: '#7a2f2c',
        garageDoor: '#7a2f2c',
        canopy: 'none',
        roofLights: 2.7,
        bars: [
          { edge: 5, deep: 10 },
          { edge: 3, deep: 10.1, more: [6, 0] },
        ],
        walls: {
          5: ['n...n....', 'wwdd.Udd.'],
          4: ['n.n', 'wdw'],
          3: ['n..n', 'wddw'],
        },
        sizes: { w: [1.2, 1.15, 2], n: [0.7, 1.35, 1] },
        add: [bay(3.1, 5.4), bay(6.2, 8.5), bay(12.6, 14.9), bay(15.7, 18), bay(20, 22.3)],
      },
    ],
  ],
} satisfies StreetStudy
