import type { StreetStudy } from '../streetStudies'

// Bermuda Terrace from Spencer House to St David's House: one row of cottages on its
// footpath, opposite Histon Road Cemetery. The row further east is in w4076027, and
// place `bermudaFlats` draws the flats on both sides of this one.
//
// Measured: eaves, ridge, depth, rear wings and three stacks, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Seen: 26 and 27 at the east end, with red gauged arches, a red course below the
// upper windows, roof lights, stacks at every second party wall and at the end, and
// iron rails with hedges behind the path, in an undated photograph of a house sale,
// onthemarket.com/details/14898778. Its plan of 27 gives the width of the homes.
//
// Estimates: the fences of the back gardens, eight equal homes with a wider one at the
// west end, all doors except the blue and the red one, and the roof lights of 20 to 24.
const buff = 'gault:#c4b080'
const red = 'brick:#94604c'
export default {
  homes: [
    {
      type: 'bandedRow',
      edge: 17,
      eaves: 5.6,
      ridge: 7.7,
      depth: 7.6,
      wall: buff,
      stackWall: buff,
      lintel: red,
      arch: 'gauged',
      cogged: 'band',
      panes: [2, 1],
      lower: [[0.69, 1.35, 2]],
      upperWindows: [[0.69, 0.95, 1]],
      rear: [
        [3.4, [4.4, 5.5, 'lean']],
        [9, 2.7],
      ],
      garden: 'rail',
      paving: 'tiles',
      yard: { deep: 15, kind: 'fence', gate: 'left' },
      homes: [
        [
          'w167079845',
          'RLRLRLRL',
          {
            at: [5, 8.8, 12.6, 16.4, 20.2, 24, 27.8],
            each: {
              0: { paint: '#22304a' },
              1: { paint: '#3f5d4c', loft: ['light'] },
              2: { paint: '#26282b' },
              3: { paint: '#94302a', loft: ['light'] },
              4: { paint: '#22304a' },
              5: { paint: '#3f5d4c', loft: ['light'] },
              6: { paint: '#6f9fc0', loft: ['light'] },
              7: { paint: '#b02a35', loft: ['light'] },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
