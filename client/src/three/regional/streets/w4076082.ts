import type { StreetStudy } from '../streetStudies'

// Wentworth Road. The 2012 conservation appraisal (addendum 2013, p. 28)
// records a short road of flank walls with only one house at that date.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf#page=29
// OSM now shows two small homes, opposite each other, and no other plots
// facing this way. The EA 1 m regional survey resolves the 3.1 m flat roof
// on the west side only. Flight date, age of the opposite infill, openings,
// finishes and boundaries are uncertain. Leave the ends of the lane clear.
export default {
  tarmac: true,
  posts: [[2, -1, 24, 'lamp']],
  homes: [
    {
      type: 'lowBungalow',
      edge: 1,
      eaves: 3.1,
      ridge: 3.1,
      cover: 'felt:#615f5b',
      parapet: 0.14,
      wall: 'gault:#b5a584',
      garden: 'beds',
      drive: 'none',
      stack: 'none',
      homes: [
        [
          'w161719133',
          'C',
          {
            paint: '#3c564c',
            porch: 'hood',
            lower: [
              [0.22, 1.82, 3],
              [0.78, 1.82, 3],
            ],
          },
        ],
      ],
    },
    {
      type: 'infill',
      edge: 3,
      eaves: 5.25,
      ridge: 7.05,
      depth: 7.9,
      rear: 2.7,
      cover: 'slate:#65686a',
      wall: 'gault:#bcad8d',
      garden: 'none',
      drive: 'none',
      porch: 'hood',
      homes: [['w162304969', 'R', { paint: '#344558', frame: '#565752' }]],
    },
  ],
} satisfies StreetStudy
