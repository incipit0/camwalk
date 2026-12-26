import type { StreetStudy } from '../streetStudies'

// Warwick Road. The 24 February 2011 West Central Area Committee report
// describes the 1960s cul-de-sac and the short terraces of four and three
// opposite the school, immediately beside the cycle link to Windsor Road.
// https://democracy.cambridge.gov.uk/documents/g386/Public%20reports%20pack%2024th-Feb-2011%2019.30%20West%20Central%20Area%20Committee.pdf?T=10#page=89
// OSM outlines, names, paths and EA 1 m roofs at 60b48e4c. Roof heights
// of the two small unsurveyed houses, porch positions, cladding, drives
// and divisions of both terraces are estimated. OSM records street
// lighting. Lamp positions are estimated clear of the two access roads.
const warm = 'brick:#9f7156'
const grey = 'concrete:#554e47'
const buff = 'gault:#b39e7a'
export default {
  tarmac: true,
  posts: [
    [0, -1, 25, 'lamp'],
    [2, -1, 10, 'lamp'],
    [3, 1, 14, 'lamp'],
    [4, -1, 10, 'lamp'],
    [6, 1, 11, 'lamp'],
  ],
  homes: [
    // The school bungalow faces the independent service drive rather
    // than presenting a second public entrance on Carisbrooke Road.
    {
      type: 'lowBungalow',
      edge: 3,
      road: 'w126289949',
      depth: 9.15,
      eaves: 2.85,
      ridge: 4.4,
      wall: buff,
      cover: grey,
      porch: 'hood',
      garden: 'beds',
      drive: 'none',
      paving: 'concrete',
      homes: [['w1234018757', 'L', { crossing: 2, paint: '#36494b' }]],
    },
    // Small end against the older corner block. Leave the joined wall
    // clear and open towards the path off Warwick Road.
    {
      type: 'lowSemi',
      edge: 1,
      depth: 6.05,
      eaves: 5.35,
      ridge: 6.65,
      wall: buff,
      cover: grey,
      porch: 'canopy',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      lower: [
        [0.45, 1.5, 2],
        [0.79, 2.05, 3],
      ],
      upperWindows: [
        [0.16, 1.25, 2],
        [0.45, 1.45, 2],
        [0.79, 2.1, 3],
      ],
      homes: [['w136276434', 'L', { crossing: 4.51, paint: '#343e42' }]],
    },
    {
      type: 'lowBungalow',
      edge: 1,
      depth: 10.6,
      eaves: 3.1,
      ridge: 4.6,
      wall: buff,
      cover: 'concrete:#69554b',
      roof: 'hip',
      porch: 'hood',
      lower: [
        [0.13, 1.8, 3],
        [0.32, 1.3, 2],
        [0.69, 1.25, 2],
        [0.87, 2.25, 3],
      ],
      garden: 'hedge',
      drive: 'front',
      plot: 4.7,
      paving: 'block',
      homes: [['w162923915', 'C', { paint: '#355453' }]],
    },
    // Three towards Carisbrooke Road. A crop of the EA 1 m surface
    // (TL4060, 2022 composite) shows a continuous ridge. Rebuild the
    // three steps on the OSM outline as ground floor projections.
    // Both terraces meet w932155234, the footway by the school.
    {
      type: 'steppedRow',
      edge: [2, 8],
      fill: true,
      setBack: 3.86,
      depth: 7.14,
      ridgeAt: 4.21,
      eaves: 5.3,
      ridge: 6.5,
      wall: warm,
      cover: grey,
      panels: 'board:#e0ddd5',
      porch: 'hood',
      drive: 'none',
      garden: 'open',
      paving: 'flags',
      flatBacks: true,
      homes: [
        [
          'w126946567',
          'RLL',
          {
            crossing: 6.01,
            at: [6.3, 12.36],
            each: {
              0: { paint: '#394a54', garden: 'beds' },
              1: {
                paint: '#624135',
                door: 1.02,
                lower: [],
                add: [{ at: [2.04, 6.03, -1.07, 0], wing: [2.72, 3.1, 'lean'] }],
              },
              2: {
                paint: '#45433e',
                porch: 'glazed',
                lower: [],
                add: [{ at: [2.6, 6.78, -3.8, 0], wing: [2.67, 3.72, 'lean'] }],
                garden: 'hedge',
              },
            },
          },
        ],
      ],
    },
    // Four to the south, with two broad low rear extensions.
    {
      type: 'steppedRow',
      edge: 10,
      depth: 8.2,
      eaves: 5.4,
      ridge: 6.5,
      wall: warm,
      cover: grey,
      panels: 'board:#ddd9cd',
      porch: 'hood',
      rear: [2.45, 3.05, 'lean'],
      drive: 'none',
      garden: 'open',
      paving: 'flags',
      flatBacks: true,
      homes: [
        [
          'w126946674',
          'RLRL',
          {
            crossing: 6.07,
            each: {
              0: { paint: '#314d45', garden: 'beds' },
              1: { paint: '#6a3735', panels: 'board:#684d42' },
              2: { paint: '#4f514e', porch: 'glazed' },
              3: { paint: '#283b47', garden: 'hedge', flank: 'fence' },
            },
          },
        ],
      ],
    },
  ],
  // Separate L-shaped teaching block by the Windsor gardens. The
  // 13 December 2007 committee report describes a prefabricated
  // timber preschool with a shallow pitch here. The group records a
  // September 2008 move. Keep the shorter mapped footprint and fit
  // shallow gables to the two perpendicular TL4060 peaks. Window bays,
  // timber stain and door positions are estimates.
  // https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20071213/Agenda/Agenda.pdf#page=48
  // https://underfivesroundabout.org.uk/wp-content/uploads/2022/09/WP-22-23.pdf#page=4
  blocks: [
    [
      'w366456253',
      'store',
      {
        front: 1,
        eaves: 2.62,
        ridge: 3.47,
        roof: 'gable',
        wall: 'board:#b38b66',
        cover: 'felt:#696e70',
        frame: '#ecede7',
        glazing: 'top',
        trim: '#466274',
        walls: { 0: ['wW'], 1: ['WWdWW'], 2: ['s'], 3: ['wW'], 4: ['WWs'], 5: ['WWwWWwW'] },
        sizes: { W: [2.35, 1.5, 3], w: [1.65, 1.5, 2] },
        piers: 0.085,
      },
    ],
  ],
} satisfies StreetStudy
