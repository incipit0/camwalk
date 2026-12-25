import type { StreetStudy } from '../streetStudies'
import { cream, doors, gault, pale, parkVilla, red, stone, victoria } from '../victoriaParkParts'

// Victoria Park from Victoria Road to the green, west side, and the north side
// of Victoria Road between Garden Walk and Victoria Park.
//
// Seen: one pair of Victoria Park with its neighbours, in an agent's photographs
// (No. 32, not dated, online in December 2026,
// https://rah.co.uk/property/victoria-park-cambridge/). They show the brown
// gault, both red courses, the cogged eaves, circles in the parapets of the bays,
// a wide sash over the bay and a narrow one over the door, a black and a green
// door, hedges, and roof lights.
// The conservation area appraisal of June 2012 describes the rest: pairs of
// villas with detached houses between them, built at the end of the nineteenth
// century, plate glass sashes, paired round-headed doors with stone keystones and
// low brick walls to the front gardens.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Measured: eaves, ridges, the depth of the main roofs, the box dormers behind
// and the rear wings, from the Environment Agency 1 m height survey flown on
// 11 December 2019. The mapped outlines of Victoria Park lie about 2 m west of the
// roofs in the survey. The houses follow the map.
// Its small peaks over the terrace beside the stonemasons are drawn as gablets, and
// a line 2 to 3 m high before the corner villas as a hedge.
//
// Hibbitt Masonry give 126-128 Victoria Road as their address
// (https://hibbittmasonry.co.uk/contactus/, read in December 2026). No
// photograph of any front on Victoria Road was found: windows, doors, colours, the
// office front and the gardens there are estimates, and so are the colours of
// doors and the kind of each garden in Victoria Park.
export default {
  homes: [
    // From Victoria Road up to the green. The left house of each pair comes first.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      wall: 'gault:#94846a',
      homes: [
        ['w176482050', 'R', { ridge: 7.9, paint: doors[3] }],
        ['w176482054', 'L', { ridge: 7.9, paint: doors[2], loft: ['box'], garden: 'privet' }],
        ['w176482043', 'R', { ridge: 8.3, paint: doors[1], loft: ['box'] }],
        ['w176482060', 'L', { ridge: 8.3, paint: doors[0], loft: ['light'], garden: 'hedge' }],
        ['w176482052', 'R', { depth: 7.4, ridge: 7.8, paint: doors[4], loft: ['light'] }],
        ['w176482046', 'L', { depth: 7.4, ridge: 7.8, paint: doors[1], loft: ['box'], garden: 'privet' }],
        ['w176482033', 'R', { ridge: 8.4, paint: doors[1], loft: ['light', 'box'], garden: 'hedge' }],
        ['w176482045', 'L', { ridge: 8.4, paint: '#7fa58a', loft: ['light'], garden: 'hedge' }],
        ['w176482061', 'R', { paint: doors[2], loft: ['box'] }],
        ['w176482031', 'L', { paint: doors[3], loft: ['box'] }],
        ['w166588839', 'L', { ridge: 8.4, paint: doors[0], loft: ['box'], garden: 'privet' }],
        ['w176482038', 'R', { paint: doors[5], loft: ['light'] }],
        ['w176482058', 'L', { paint: doors[1], loft: ['box'], garden: 'hedge' }],
      ],
    },
    // The larger pair at the corner looks across the junction.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      road: victoria,
      edge: 0,
      eaves: 5.9,
      ridge: 8.2,
      depth: 7.4,
      plot: 9.8,
      garden: 'open',
      bay: { ...parkVilla.bay, wide: 2.8 },
      upperWindows: [
        [0.14, 0.8, 1],
        [0.42, 0.8, 1],
        [0.76, 1.1, 1],
      ],
      homes: [
        [
          'w176482057',
          'R',
          {
            paint: doors[0],
            // Tall hedge along Victoria Road, open at the two paths, and the wall of the side garden.
            fences: [
              ['hedge', [-4.4, -0.6], [6, -8.5], 2.2],
              ['hedge', [9.6, -11.3], [18.2, -17.8], 2],
              ['wall', [18.3, -17.7], [29.2, -2.9], 0.8],
            ],
          },
        ],
        ['w176482049', 'L', { paint: doors[1], roof: 'hip' }],
      ],
    },
    // Villas between the yard and the corner.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      road: victoria,
      edge: 5,
      eaves: 6,
      ridge: 8.4,
      depth: 7.9,
      heads: [2.6, 5.35],
      homes: [['w136655351', 'L', { paint: doors[2] }]],
    },
    {
      type: 'redArchRow',
      road: victoria,
      eaves: 6,
      ridge: 8.4,
      depth: 8.4,
      wall: gault,
      lintel: red,
      band: red,
      dentil: red,
      cogged: 'eaves',
      heads: [2.6, 5.3],
      tall: [1.75, 1.6],
      lower: [[0.66, 1.7, 2]],
      upperWindows: [
        [0.18, 0.9, 1],
        [0.7, 1.1, 1],
      ],
      rear: [6, 7.2, 'gable'],
      garden: 'paved',
      homes: [['w136655345', 'RL', { edge: 7, each: { 0: { paint: doors[3] }, 1: { paint: doors[4] } } }]],
    },
    // Terrace on the pavement with the stonemasons at the entrance to their yard.
    {
      type: 'lintelRow',
      road: victoria,
      eaves: 5.8,
      ridge: 7.9,
      depth: 6.8,
      wall: gault,
      lintel: stone,
      gables: [{ at: 0.68, wide: 1.7, top: 7.5, wall: gault }],
      upperWindows: [[0.68, 0.98, 1]],
      rear: false,
      outrigger: { side: 'both', two: 5.3, roof: 'gable', eaves: 5.5, ridge: 6.5 },
      homes: [
        [
          'w136655344',
          'LRLR',
          {
            edge: 3,
            each: {
              0: { paint: doors[1] },
              1: { paint: doors[2], coat: cream },
              2: { paint: doors[0] },
              3: {
                paint: doors[5],
                outrigger: { side: 'left', wide: 3.4, two: 5.3, roof: 'gable', eaves: 5.5, ridge: 6.5 },
              },
            },
          },
        ],
      ],
    },
    {
      type: 'shopRow',
      road: victoria,
      eaves: 5.8,
      ridge: 7.9,
      depth: 6.8,
      wall: gault,
      lintel: stone,
      doorStyle: 'none',
      upperWindows: [
        [0.27, 0.98, 1],
        [0.73, 0.98, 1],
      ],
      shop: { paint: '#33383b', door: 'left', stall: 0.5 },
      rear: [4.9, 5.7, 'shed'],
      outrigger: false,
      gardenWall: pale,
      homes: [['w136655348', 'L', { edge: 5 }]],
    },
  ],
  // Workshop at the back of the yard.
  blocks: [
    [
      'w136655346',
      'store',
      {
        front: 5,
        eaves: 5,
        ridge: 6.2,
        roof: 'gable',
        ridges: 'along',
        wall: gault,
        cover: 'zinc:#7d8487',
        walls: { 5: ['.L.w.w.'], 0: ['.L.'] },
        usual: ['.'],
        door: '#4a4d50',
      },
    ],
  ],
} satisfies StreetStudy
