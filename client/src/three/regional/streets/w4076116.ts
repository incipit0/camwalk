import type { StreetStudy } from '../streetStudies'

// Cliveden Close and two plots on either side of its eastern approach.
// The estate housing and detached Carisbrooke Road plans are described at
// https://www.onthemarket.com/details/17164150/ (undated) and
// https://fs-03.apex27.co.uk/data_cd43/listing_493633_0034_9458d7fc.pdf (2025).
// Rear dormer and roof-light precedent, February 2021, not evidence of
// completion at a specific house:
// https://planindex.co.uk/planning-applications/cambridge/20-04865-cl2pd
// EA 1 m ranges, OSM street names, level and roof tags at 60b48e4c.
// The six gabled houses by the school have a storey in the roof, unlike
// the two full floors opposite. Their low eaves, dormer forms, brick
// and panel colours, doors and individual drives are estimates.
const buff = 'gault:#bba47f'
const brick = 'brick:#9d6d52'
const tiles = 'concrete:#584d45'
const dormer = 'board:#5e5954'

export default {
  tarmac: true,
  homes: [
    // Set the entrance path back from the separate footway on Tavistock.
    {
      type: 'lowBungalow',
      road: 'w4076114',
      edge: 1,
      depth: 8.7,
      eaves: 3.95,
      ridge: 7.5,
      wall: buff,
      cover: tiles,
      porch: 'hood',
      drive: 'side',
      garden: 'open',
      plot: 5.8,
      paving: 'concrete',
      lower: [[0.64, 2.55, 4]],
      dormers: [[0.62, 2.35, 3, 5.5, 1.25]],
      dormerWall: dormer,
      homes: [['w190437201', 'R', { paint: '#354650' }]],
    },
    // This offset frontage faces the curved part of Carisbrooke Road.
    {
      type: 'lowSemi',
      road: 'w4076110',
      edge: [1, 3],
      depth: 8.7,
      eaves: 5.4,
      ridge: 6.9,
      wall: brick,
      cover: tiles,
      porch: 'canopy',
      front: [5.35, 6.35, 'gable'],
      lower: [[0.3, 2.4, 3]],
      upperWindows: [
        [0.12, 1.45, 2],
        [0.34, 1.85, 3],
      ],
      garden: 'beds',
      drive: 'side',
      paving: 'gravel',
      homes: [['w162923892', 'L', { crossing: 4.63, paint: '#3a5050' }]],
    },
    // Western terrace, from the Tavistock end. Keep the pavement clear
    // at the service branch opposite the second pair of doors.
    {
      type: 'steppedRow',
      edge: 0,
      depth: 8.2,
      eaves: 5.65,
      ridge: 6.7,
      wall: buff,
      cover: tiles,
      porch: 'hood',
      panels: 'board:#dedbd1',
      drive: 'none',
      garden: 'open',
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w162923893', 'R', { paint: '#475453', garden: 'beds', flank: 'hedge' }],
        ['w906588837', 'L', { paint: '#3b3937', garden: 'hedge' }],
        ['w906588836', 'R', { paint: '#693e35', panels: 'board:#746054' }],
        ['w906588835', 'L', { paint: '#304659', garden: 'beds', porch: 'glazed' }],
        ['w906588834', 'R', { paint: '#323d3b', garden: 'open' }],
        ['w906588833', 'L', { paint: '#344c46', garden: 'beds' }],
        ['w906588832', 'R', { paint: '#5e403c', flank: 'fence' }],
      ],
    },
    // Extend the individual drives to w126289967 or the back of the
    // pavement where the separate path swings away.
    // Across w126289967 the front projection and flat-topped dormer
    // distinguish each pair. The Environment Agency 1 m surface in
    // TL4060 (2022 composite) has an uninterrupted ridge behind the
    // centre of each plan and a long slope at the front. The outer
    // line of the two larger pairs includes a low area before the doors.
    // A front roof light and windows on the first floor are described at
    // https://www.onthemarket.com/details/16641749/ (undated).
    {
      type: 'lowBungalow',
      edge: 2,
      depth: 7.15,
      ridgeAt: 4.47,
      rearEaves: 4.72,
      eaves: 3.85,
      ridge: 7.25,
      wall: brick,
      cover: 'concrete:#674e43',
      garden: 'beds',
      drive: 'side',
      paving: 'concrete',
      lower: [[0.63, 2.6, 4]],
      dormers: [[0.62, 2.5, 3, 5.4, 1.22]],
      dormerWall: dormer,
      homes: [
        ['w162923921', 'L', { crossing: 4, paint: '#314e51', garden: 'hedge', roofLights: [0.21], plot: 5.98 }],
        ['w190436082', 'R', { crossing: 4.51, paint: '#514038', paving: 'block' }],
      ],
    },
    {
      type: 'lowBungalow',
      edge: 2,
      depth: 7,
      ridgeAt: 4.28,
      crossing: 4.32,
      rearEaves: 4.7,
      eaves: 3.8,
      ridge: 7.2,
      wall: brick,
      cover: 'concrete:#604e46',
      garden: 'open',
      drive: 'side',
      paving: 'block',
      lower: [[0.63, 2.65, 4]],
      dormers: [[0.61, 2.7, 3, 5.4, 1.2]],
      dormerWall: dormer,
      homes: [
        [
          'w190436083',
          'L',
          { crossing: 4.43, setBack: 1.62, paint: '#364749', garden: 'beds', roofLights: [0.22] },
        ],
        [
          'w162923889',
          'R',
          {
            edge: [2, 4],
            paint: '#673834',
            drive: 'none',
            front: [2.8, 3.65, 'lean'],
            lower: [[0.36, 1.1, 2]],
            garden: 'hedge',
          },
        ],
        ['w190436084', 'L', { setBack: 1.86, paint: '#43413a', paving: 'concrete', garden: 'beds' }],
        [
          'w162923925',
          'R',
          {
            edge: [2, 4],
            paint: '#283837',
            drive: 'none',
            front: [2.8, 3.6, 'lean'],
            lower: [[0.36, 1.15, 2]],
            garden: 'beds',
          },
        ],
      ],
    },
    // The broad green before the western row is shared open ground.
    // Join the short flags to the shared path in clivedenApproaches.
    {
      type: 'steppedRow',
      edge: 1,
      depth: 8.35,
      eaves: 5.75,
      ridge: 6.7,
      wall: buff,
      cover: tiles,
      porch: 'hood',
      panels: 'board:#dcd7c9',
      plot: 6.8,
      crossing: 4.53,
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w162797854', 'L', { paint: '#355354', garden: 'beds' }],
        ['w906588847', 'R', { paint: '#553c36', porch: 'glazed' }],
        ['w906588846', 'L', { paint: '#3a4250', panels: 'board:#736351' }],
        ['w906588845', 'R', { paint: '#405342', garden: 'beds' }],
        ['w906588844', 'L', { paint: '#4b433a', garden: 'hedge' }],
        ['w906588843', 'R', { paint: '#2e4146', garden: 'beds' }],
      ],
    },
    // The angled return beside the footpath to Stratfield Close.
    {
      type: 'steppedRow',
      edge: 0,
      depth: 9.4,
      eaves: 5.75,
      ridge: 7,
      wall: brick,
      cover: tiles,
      panels: 'board:#e5e1d7',
      porch: 'canopy',
      garden: 'open',
      drive: 'none',
      plot: 6.5,
      crossing: 4.53,
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w906588871', 'R', { paint: '#435254', garden: 'beds' }],
        ['w906588872', 'L', { paint: '#603732', porch: 'glazed' }],
        ['w906588873', 'R', { paint: '#3c4551', garden: 'beds' }],
        ['w906588874', 'L', { paint: '#30524c', panels: 'board:#6d5951' }],
        ['w162797874', 'R', { paint: '#383937', rear: [2.45, 3.05, 'lean'], garden: 'hedge' }],
      ],
    },
  ],
} satisfies StreetStudy
