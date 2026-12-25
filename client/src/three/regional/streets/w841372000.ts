import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// South side of Victoria Road from Beaconsfield Terrace to Albert Street, and
// Albert Street itself. The file bears a way of Carlyle Road, round the corner.
//
// From the conservation area appraisal of June 2012: Beaconsfield Terrace has
// three storeys and two over two sashes. 45 and 47 are of about 1850, in grey gault
// brick with one window on each floor to the road, round-headed doors in the
// end walls and a hipped slate roof. The office at the corner of Albert Street is a
// house of 1850 with an extension of 1911 that held two shops. The terraces of
// Albert Street stand on the edge of the road, in gault brick and slate, with
// small panes and round or blank arches over the doors.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Eaves and ridges come from the Environment Agency 1 m height survey flown on
// 11 December 2019. It has none for w166456178, w176491754 and the higher end of
// Albert Street, which take those of the next house. No photograph of these
// fronts was found. The number of homes in each long outline, the order of the doors, all
// colours, shopfronts and front gardens are estimates.
const gault = 'gault:#a3916d',
  stone = 'render:#e6e1d5',
  arch = 'gault:#c0ac88'
const victoria = 'w421621267',
  albert = 'w53238700'
const doors = ['#2f6a45', '#3a3d40', '#6f2f2c', '#2b3a55', '#94ab98', '#e8e5dc'] as const

// The west side of Albert Street falls 2.6 m within one outline. Its floors,
// windows and roofs step down together at every third party wall.
const steps = 6,
  terrace: Record<number, HomeChange> = {}
for (let i = 0; i < 18; i++) {
  const up = -1.27 + (Math.floor(i / 3) * 2.2) / (steps - 1)
  terrace[i] = {
    eaves: 5.05 + up,
    ridge: 6.95 + up,
    heads: [2.2 + up, 4.6 + up],
    paint: doors[(i * 5 + (i >> 2)) % 6],
    ...([3, 10, 11].includes(i) && { coat: 'painted:#ece8dc' as const }),
    ...(i === 14 && { coat: 'render:#e6ddc8' as const }),
    // The yards of the top three lie a metre over the lowest floors, so their rooms behind rise as well.
    ...(i > 14 && { rear: [2.5 + up, 3.6 + up, 'lean'] as const }),
  }
}

export default {
  homes: [
    // Beaconsfield Terrace, from the east. Every second party wall has a gap behind it.
    {
      type: 'tallTownRow',
      road: victoria,
      eaves: 8.9,
      ridge: 11.2,
      depth: 8.1,
      wall: gault,
      lintel: stone,
      raise: 0.3,
      cellar: [],
      heads: [2.9, 5.7],
      rear: [5.6, 6.8, 'shed'],
      garden: 'rail',
      homes: [
        ['w176486649', 'R', { edge: 1, paint: doors[3] }],
        ['w176486647', 'L', { edge: 3, paint: doors[1] }],
        ['w176486648', 'R', { edge: 1, paint: doors[2], depth: 7.2 }],
        ['w176486646', 'L', { edge: 1, paint: doors[0], depth: 7.2 }],
        ['w176486645', 'R', { edge: 3, paint: doors[1] }],
        ['w162154022', 'L', { edge: 3, paint: doors[4] }],
      ],
    },
    // 45 and 47.
    {
      type: 'roundDoorRow',
      road: victoria,
      edge: 1,
      eaves: 5,
      ridge: 7.2,
      roof: 'hip',
      depth: 10,
      crown: 3.4,
      wall: gault,
      lintel: arch,
      doorStyle: 'none',
      outrigger: false,
      heads: [2.4, 4.6],
      lower: [[0.5, 1.05, 1]],
      upperWindows: [[0.5, 1.05, 1]],
      homes: [
        ['w176491753', 'L', { walls: { left: { door: 0.6, upper: [[0.25, 0.8, 1]] } } }],
        ['w176491754', 'R', { walls: { right: { door: 0.4, upper: [[0.75, 0.8, 1]] } } }],
      ],
    },
    // From Albert Street up to them.
    {
      type: 'lintelRow',
      road: victoria,
      eaves: 5.8,
      ridge: 8.4,
      depth: 8.2,
      wall: gault,
      lintel: stone,
      rear: [2.6, 3.6, 'lean'],
      garden: 'wall',
      gardenWall: 'gault:#b9a676',
      homes: [
        [
          'w162154010',
          'RLRL',
          {
            edge: 8,
            at: [6.88, 12.06, 17.24],
            each: {
              0: { paint: doors[1] },
              1: { paint: doors[0] },
              2: { paint: doors[5] },
              3: { paint: doors[2] },
            },
          },
        ],
      ],
    },
    {
      type: 'shopRow',
      road: victoria,
      edge: 1,
      eaves: 5.7,
      ridge: 8,
      wall: gault,
      lintel: stone,
      doorStyle: 'none',
      outrigger: false,
      shop: { paint: '#2f3f4a', door: 'middle', stall: 0.5 },
      stack: 'none',
      homes: [['w176493193', 'C']],
    },
    {
      type: 'roundDoorRow',
      road: albert,
      edge: 0,
      eaves: 6.2,
      ridge: 9,
      wall: gault,
      lintel: arch,
      outrigger: false,
      heads: [2.5, 5.3],
      lower: [
        [0.18, 1, 1],
        [0.82, 1, 1],
      ],
      upperWindows: [
        [0.18, 0.95, 1],
        [0.5, 0.95, 1],
        [0.82, 0.95, 1],
      ],
      garden: 'paved',
      homes: [['w176493195', 'C', { paint: doors[0] }]],
    },
    // Low corner building at the end of Green's Road.
    {
      type: 'cornerShop',
      road: victoria,
      edge: 3,
      eaves: 4.6,
      ridge: 6.6,
      wall: gault,
      lintel: stone,
      heads: [2.4, 4.25],
      tall: [1.65, 1.15],
      upperWindows: [
        [0.3, 0.9, 1],
        [0.72, 0.9, 1],
      ],
      shop: { paint: '#41505c', door: 'none', round: 2.2, high: 2.7 },
      splay: { end: 'right', size: 1.1, door: true },
      outrigger: false,
      stack: 'middle',
      homes: [['w162211000', 'R', { paint: '#41505c' }]],
    },

    // Albert Street, west side.
    {
      type: 'roundDoorRow',
      road: albert,
      edge: 21,
      depth: 6.4,
      wall: gault,
      lintel: arch,
      rear: [2.5, 3.6, 'lean'],
      outrigger: false,
      garden: 'paved',
      stackRows: 1,
      pots: 4,
      scraper: true,
      homes: [['w166456182', 'RL'.repeat(9), { each: terrace }]],
    },
    // East side below Victoria Road.
    {
      type: 'roundDoorRow',
      road: albert,
      edge: 11,
      eaves: 5.2,
      ridge: 7.6,
      depth: 6.6,
      wall: gault,
      lintel: arch,
      rear: [4.2, 5.4, 'shed'],
      outrigger: false,
      garden: 'paved',
      scraper: true,
      homes: [
        [
          'w166456168',
          'RLRLRL',
          { each: Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [i, { paint: doors[(i * 5 + 1) % 6] }])) },
        ],
      ],
    },
    {
      type: 'roundDoorRow',
      road: albert,
      edge: 4,
      eaves: 5.2,
      ridge: 7.6,
      depth: 6.2,
      wall: gault,
      lintel: arch,
      rear: [2.6, 3.6, 'lean'],
      outrigger: false,
      gardenWall: 'gault:#b9a676',
      homes: [['w166456178', 'RL', { each: { 0: { paint: doors[3] }, 1: { paint: doors[2] } } }]],
    },
  ],
} satisfies StreetStudy
