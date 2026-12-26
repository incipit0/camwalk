import type { StreetStudy } from '../streetStudies'

// Windsor Road, from Oxford Road to the Nursery Walk cut-through and
// the next pair in the survey area. The Windsor Road setting and 1930s
// semis are described in the September 2006 council report:
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20060928/Agenda/Item%208.1%20-%2045%20Windsor%20Road%20%28Castle%29.pdf
// OSM footprints and regional EA 1 m ranges at 60b48e4c. Pair averages
// take precedence over a single flat sample. Bays, casements, rendering,
// planting and drives are estimated from the building type. Paths either
// side of the road and the cycle route have their own mapped lines.
const red = 'brick:#975d46'
const clay = 'plain:#674b3c'
// Meet the separately mapped paths w969940790 and w1204501395.
// Their line bends away at the corner by the cycle cut-through.
const pairs = {
  crossing: 4.93,
  edge: 1,
  wall: red,
  cover: clay,
  stackWall: red,
  garden: 'wall',
  drive: 'side',
  paving: 'block',
  flatBacks: true,
  quoins: false,
} as const

export default {
  tarmac: true,
  footway: 2.1,
  // Verge parking was discussed by the council on 13 December 2007.
  // https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20071213/Agenda/2007-minutes-1213AREAW.pdf#page=6
  // OSM records lighting. Grass lengths, birches and lamp positions
  // are estimated between drives, clear of the junctions.
  verges: [
    [0, 1, 14, 18],
    [0, 1, 31.5, 35, 5.8],
    [0, 1, 47, 51],
    [0, 1, 65, 69, 5.4],
    [0, -1, 8, 12, 5.2],
    [0, -1, 27, 31],
  ],
  posts: [
    [0, 1, 16, 'lamp'],
    [0, 1, 49, 'lamp'],
  ],
  homes: [
    // South-west frontage, starting at the corner. The mapped party
    // wall and the next bay pair agree on the frontage to Windsor Road.
    {
      type: 'tallBaySemi',
      ...pairs,
      depth: 9.35,
      eaves: 6.1,
      ridge: 8.25,
      bay: { wide: 2.8, apron: 'tile:#8c523e' },
      homes: [
        [
          'w161828815',
          'R',
          {
            paint: '#34414b',
            garden: 'privet',
            flank: 'hedge',
            paving: 'gravel',
            walls: {
              right: {
                lower: [[0.34, 1.35, 2]],
                upper: [
                  [0.34, 1.35, 2],
                  [0.72, 0.85, 1],
                ],
              },
            },
          },
        ],
        ['w886042262', 'L', { paint: '#283839', loft: ['lights'] }],
      ],
    },
    {
      type: 'baySemi',
      ...pairs,
      upper: 'dash:#d7cdb7',
      sides: red,
      depth: 7.85,
      eaves: 6.15,
      ridge: 8.25,
      homes: [
        ['w161828810', 'R', { paint: '#59403a', paving: 'concrete', loft: ['box'] }],
        ['w886042263', 'L', { paint: '#2d4f4c', garden: 'hedge' }],
        ['w161828817', 'R', { paint: '#334659', garden: 'privet', paving: 'gravel' }],
        ['w886042265', 'L', { paint: '#3e3934', garden: 'open', drive: 'front' }],
      ],
    },
    {
      type: 'tallBaySemi',
      ...pairs,
      depth: 8.6,
      eaves: 6.1,
      ridge: 8.2,
      homes: [
        ['w161828809', 'R', { paint: '#2e4841', garden: 'hedge' }],
        ['w886042266', 'L', { paint: '#693e34', flank: 'fence', paving: 'concrete' }],
      ],
    },
    {
      type: 'tallBaySemi',
      ...pairs,
      depth: 8.25,
      eaves: 6.25,
      ridge: 8.3,
      bay: { apron: red, wide: 2.6 },
      homes: [
        ['w886042267', 'R', { paint: '#273d4a', loft: ['lights'], garden: 'privet', flank: 'hedge' }],
        ['w161828814', 'L', { crossing: 4.76, paint: '#4c473e', paving: 'gravel' }],
        [
          'w161828808',
          'R',
          { crossing: 4.86, paint: '#302d2d', loft: ['box'], drive: 'front', garden: 'open' },
        ],
        ['w886042268', 'L', { paint: '#41564f', garden: 'hedge', porch: 'glazed' }],
      ],
    },
    // North-east side, beside the link to Warwick Road.
    {
      type: 'baySemi',
      ...pairs,
      edge: 3,
      upper: red,
      sides: red,
      bay: { wide: 2.85, apron: 'tile:#854d3c' },
      depth: 9.05,
      eaves: 6.05,
      ridge: 8.25,
      homes: [
        ['w161828964', 'L', { crossing: 4.76, paint: '#334841', garden: 'beds', flank: 'fence' }],
        ['w886042288', 'R', { paint: '#753e34', paving: 'concrete', garden: 'privet' }],
        ['w161828960', 'L', { edge: 5, paint: '#262f35', rear: [2.45, 3.3, 'lean'], garden: 'hedge' }],
        ['w886042289', 'R', { paint: '#344150', paving: 'gravel' }],
      ],
    },
    {
      type: 'detached',
      ...pairs,
      edge: 3,
      eaves: 6.1,
      ridge: 7.8,
      porch: 'arch',
      homes: [
        ['w161828962', 'L', { paint: '#47443e', depth: 9.4, garden: 'privet' }],
        [
          'w161828965',
          'R',
          { paint: '#405658', depth: 8.8, wall: 'render:#e1dccc', garden: 'beds', paving: 'concrete' },
        ],
      ],
    },
    {
      type: 'tallBaySemi',
      ...pairs,
      edge: 3,
      depth: 8.8,
      eaves: 6.1,
      ridge: 8.3,
      homes: [
        ['w161828966', 'L', { paint: '#2d3940', loft: ['box'], garden: 'privet' }],
        ['w886042290', 'R', { paint: '#633834', loft: ['lights'], garden: 'hedge', paving: 'gravel' }],
      ],
    },
    // Its partner w886042291 continues in the next study to Histon Road.
    {
      type: 'gabletSemi',
      crossing: 4.91,
      edge: 3,
      depth: 8.8,
      eaves: 6.3,
      ridge: 8.4,
      cover: 'plain:#644a3a',
      wall: 'brick:#9d5f4c',
      upper: 'brick:#a86c54',
      bay: { wide: 2.86 },
      flatBacks: true,
      garden: 'privet',
      drive: 'side',
      paving: 'concrete',
      homes: [['w161828957', 'L', { paint: '#2c4945', loft: ['lights'] }]],
    },
  ],
} satisfies StreetStudy
