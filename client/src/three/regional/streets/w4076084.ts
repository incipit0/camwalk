import type { StreetStudy } from '../streetStudies'

// Richmond Road, where it bends into Nursery Walk. The north-west row
// starts beside St Augustine’s. Use the long front to Richmond Road for the
// corner terrace too. Its deep returns face Nursery Walk.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// Council appraisal, pp. 27–28 (2012, amended 2013), matching gault brick,
// bays, slate, low walls. The November 2003 Development Control Forum
// distinguishes narrow Victorian fronts and later infill at the bend.
// https://democracy.cambridge.gov.uk/Data/Development%20Control%20Forum/20031112/Agenda/2003-minutes-1112DCF2.pdf
// OSM outlines, EA 1 m ranges at 60b48e4c. Divisions under each long roof
// estimated against the paired rear wings, also porch styles, paint,
// planting, roof lights, corner entrances and the newer houses beyond.
const richmond = 'w4076083'
const gault = 'gault:#b7a17b'
const pale = 'gault:#ceb88f'
const slate = 'slate:#615f61'

export default {
  tarmac: true,
  homes: [
    // The two long fronts keep the gaps at the ends of the blocks.
    {
      type: 'redArchRow',
      road: richmond,
      edge: 0,
      depth: 7.9,
      eaves: 5.35,
      ridge: 7.7,
      garden: 'wall',
      gardenWall: gault,
      wall: gault,
      paving: 'flags',
      scraper: true,
      outrigger: false,
      rear: [
        [3.6, [4.7, 5.55, 'cross']],
        [3.5, [2.4, 3.15, 'lean']],
      ],
      homes: [
        [
          'w161719512',
          'RLRLR',
          {
            each: {
              0: { paint: '#364d47', garden: 'privet' },
              1: { paint: '#6e3435', paving: 'tiles' },
              2: { paint: '#343539', coat: 'painted:#ded7c6' },
              3: { paint: '#283f54', loft: ['light'] },
              4: { paint: '#4f5244', garden: 'rail' },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      road: richmond,
      edge: 0,
      depth: 7.95,
      eaves: 5.9,
      ridge: 8.1,
      garden: 'wall',
      wall: gault,
      gardenWall: gault,
      paving: 'tiles',
      outrigger: false,
      rear: [
        [3.5, [5, 6.1, 'cross']],
        [4.2, 2.6],
      ],
      homes: [
        [
          'w161719996',
          'RLRLRLRL',
          {
            each: {
              0: { paint: '#33383a', garden: 'hedge', paving: 'flags' },
              1: { paint: '#734138', loft: ['box'] },
              2: { paint: '#304d49', garden: 'privet' },
              3: { paint: '#344656', coat: 'painted:#e0dccd' },
              4: { paint: '#34302e', garden: 'rail', paving: 'flags' },
              5: { paint: '#6f3833', loft: ['light'] },
              6: { crossing: 6.07, paint: '#2c4638', garden: 'beds', drive: 'front', paving: 'gravel' },
              7: { paint: '#476473', garden: 'privet' },
            },
          },
        ],
      ],
    },
    // The OSM height tags at the bend give one storey and no attic.
    // Keep the projecting wing against the cut-through single storey too.
    {
      type: 'lowBungalow',
      road: richmond,
      edge: 5,
      depth: 11.2,
      eaves: 3,
      ridge: 4.85,
      roof: 'hip',
      wall: pale,
      cover: 'concrete:#61544b',
      porch: 'hood',
      garden: 'hedge',
      drive: 'front',
      paving: 'block',
      plot: 3.5,
      lower: [
        [0.15, 1.85, 3],
        [0.33, 1.1, 2],
        [0.73, 1.45, 2],
        [0.92, 1.25, 2],
      ],
      side: { eaves: 2.9, ridge: 4.1, roof: 'gable' },
      front: [2.9, 4.1, 'gable'],
      homes: [['w161720008', 'C', { paint: '#3c4747' }]],
    },
    // South-east, returning past the lane. Two rear projections show
    // clearly behind the corner frontage. The third house faces the road.
    {
      type: 'bandedRow',
      road: richmond,
      edge: 6,
      depth: 9.7,
      eaves: 6.05,
      ridge: 8.5,
      garden: 'wall',
      gardenWall: gault,
      paving: 'flags',
      wall: 'gault:#ae9b79',
      outrigger: false,
      rear: [
        [4.15, [5, 6.1, 'cross']],
        [5.4, [2.5, 3.2, 'lean']],
      ],
      homes: [
        [
          'w161720068',
          'LRL',
          {
            each: {
              0: {
                crossing: 5.68,
                paint: '#2d4039',
                garden: 'privet',
                walls: {
                  left: {
                    lower: [[0.33, 1, 1]],
                    upper: [
                      [0.33, 0.9, 1],
                      [0.75, 0.9, 1],
                    ],
                  },
                },
              },
              1: { paint: '#633934', paving: 'tiles' },
              2: { paint: '#314554', loft: ['lights'] },
            },
          },
        ],
      ],
    },
    {
      type: 'lintelRow',
      road: richmond,
      edge: 2,
      depth: 9,
      eaves: 5.8,
      ridge: 8.15,
      wall: gault,
      outrigger: false,
      rear: [
        [3, [4.85, 6, 'cross']],
        [2.45, 2.65],
      ],
      garden: 'privet',
      paving: 'tiles',
      homes: [['w161720080', 'R', { paint: '#39605d' }]],
    },
    {
      type: 'redBayRow',
      road: richmond,
      edge: 6,
      depth: 9,
      eaves: 5.7,
      ridge: 8.1,
      wall: gault,
      outrigger: false,
      rear: [
        [2.8, [4.8, 5.9, 'cross']],
        [2.4, 2.7],
      ],
      garden: 'wall',
      gardenWall: gault,
      paving: 'flags',
      homes: [
        [
          'w161720086',
          'LRL',
          {
            each: {
              0: { paint: '#314657', garden: 'hedge' },
              1: { paint: '#413936', loft: ['light'] },
              2: { paint: '#6e332e', paving: 'tiles' },
            },
          },
        ],
      ],
    },
    // Set back behind the small projecting wing on the east side of
    // the cut-through. The close and the cycleway keep separate routes.
    {
      type: 'infill',
      edge: [5, 1],
      depth: 8,
      eaves: 5.55,
      ridge: 8,
      wall: pale,
      cover: 'concrete:#625148',
      front: [5.4, 7.1, 'gable'],
      garden: 'beds',
      drive: 'front',
      paving: 'block',
      door: 1.4,
      lower: [[0.36, 1.4, 2]],
      upperWindows: [
        [0.19, 1.35, 2],
        [0.4, 0.9, 1],
      ],
      homes: [['w161720040', 'R', { paint: '#344743' }]],
    },
    {
      type: 'buffHouse',
      edge: 3,
      depth: 10.25,
      eaves: 5.5,
      ridge: 7.55,
      garden: 'open',
      drive: 'none',
      paving: 'block',
      porch: 'hood',
      homes: [['w161828239', 'L', { paint: '#48392f', plot: 2.38 }]],
    },
    {
      type: 'infill',
      edge: 5,
      depth: 7.45,
      eaves: 5.5,
      ridge: 7.5,
      garden: 'wall',
      drive: 'front',
      paving: 'gravel',
      wall: pale,
      rear: [2.5, 3.25, 'lean'],
      porch: 'gable',
      homes: [['w161828240', 'R', { crossing: 4.14, paint: '#375055' }]],
    },
  ],
} satisfies StreetStudy
