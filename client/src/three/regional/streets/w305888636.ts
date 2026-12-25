import type { StreetStudy } from '../streetStudies'

// The yard behind 127 to 133 Vinery Road, with a pair of houses.
//
// Fronts, round-headed doors, the bay on the S wall and the box dormers follow
// the drawings of March 2011 in planning report 11/1321/FUL:
// https://democracy.cambridge.gov.uk/documents/s8885/11-1321-FUL%20Vinery%20Rd.pdf
// Heights and the rear wings are measured on the Environment Agency 1 m height
// survey flown on 11 December 2019, where the pair stands about 4 m W of its
// mapped outline.
//
// Estimates: no photograph of the finished pair was found. Brick and slate
// follow the front terrace. Door colours and gardens are estimates.
export default {
  homes: [
    {
      type: 'townHouse',
      edge: 1,
      wall: 'gault:#cbbd9f',
      cover: 'slate:#6a6d70',
      eaves: 5.9,
      ridge: 8.9,
      depth: 8.45,
      porch: 'round',
      heads: [2.2, 5.2],
      lower: [[0.66, 1.8, 3]],
      upperWindows: [[0.66, 1.8, 3]],
      loft: ['box'],
      homes: [
        ['w305888633', 'L', { add: [{ at: [0, 3.7, 8.45, 14.4], wing: [5.1, 6.2, 'gable'] }] }],
        [
          'w305888634',
          'R',
          {
            add: [{ at: [3.5, 7.2, 8.45, 14.4], wing: [5.1, 6.2, 'gable'] }],
            walls: {
              left: { bay: { shape: 'canted', storeys: 1, wide: 2.2, out: 0.7, top: 'hip', at: 0.5 } },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
