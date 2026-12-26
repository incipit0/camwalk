import type { StreetStudy } from '../streetStudies'

// Falmouth Avenue, L-shaped block on the Jenyns Drive corner. The
// OSM service way runs 7.1 m under the building, meeting w1450145315
// in front and w1450145316 in the yard. The passage centre varies
// from 10.7 to 10.8 m along the long front. Keep it clear at both ends.
// The neighbouring blocks under w1493422832 repeat this arrangement.
// Estimate the height and finish from those blocks and the Darwin Green
// palette. The July 2022 pack shows adjacent BDW2, so window spacing,
// roof, flat entrances and the two flights of stairs here are estimates.
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
const buff = 'gault:#d4bd96'
export default {
  blocks: [
    [
      'w1300725120',
      'gardenCourt',
      {
        front: 7,
        roof: 'hip',
        eaves: 8.65,
        ridge: 11.55,
        ground: 3.08,
        overhang: 0.22,
        bars: [
          { edge: 7, deep: 7.18 },
          { edge: 3, deep: 20.56 },
        ],
        wall: buff,
        cover: 'slate:#59575a',
        gutter: '#393d3f',
        trim: '#515352',
        sill: '#736e64',
        frame: '#424547',
        door: '#385056',
        rail: 'bars',
        canopy: 'slab',
        slab: '#635c54',
        glazing: 'plain',
        piers: 0.08,
        head: 2.38,
        sizes: {
          T: [3.96, 2.75, 0],
          n: [0.68, 1.94, 1],
          F: [1.76, 2.25, 2],
          J: [1.55, 2.23, 2],
          w: [1.21, 1.54, 2],
        },
        bands: [
          [2.82, 0.12, 'gault:#e2d9c6'],
          [5.68, 0.12, 'gault:#e2d9c6'],
        ],
        widths: { 7: [2.85, 2.8, 2.8, 4.6, 3.05, 3.05, 3.05, 3, 3], 5: [3, 2.9, 4.2, 2.8, 2.9, 2.8] },
        walls: {
          7: ['RFJwgnJFR', 'FFwTDnwFF'],
          0: ['Jw', 'Fw'],
          1: ['.'],
          2: ['JgFJ', 'FDFF'],
          3: ['wn'],
          4: ['wFww', 'wwFw'],
          5: ['FwJnwF', 'Fw.nwF'],
          6: ['nF'],
        },
        stacks: [
          [6.15, 3.55, 1],
          [22.05, 3.55, 1],
        ],
        stackWall: buff,
        paths: [
          [
            [14.58, -0.05],
            [14.58, -3.55],
          ],
          [
            [25.58, 12.13],
            [31.43, 12.13],
          ],
        ],
        fences: [
          ['beds', [0.85, -1.2], [7.4, -1.2], 0.56],
          ['beds', [16.8, -1.2], [26.4, -1.2], 0.59],
          ['beds', [26.85, 14.1], [26.85, 19.5], 0.58],
        ],
      },
    ],
  ],
} satisfies StreetStudy
