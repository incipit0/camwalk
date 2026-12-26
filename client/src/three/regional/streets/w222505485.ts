import type { StreetStudy } from '../streetStudies'

// St George's Court, accessed from the north side of Cavendish Avenue.
// The garages to the west belong to Lady Jane Court. A photograph and
// floor plan of St George's show pale courses in red brick, dark frames,
// a central entrance under cover and balconies with glass and metal rails.
// https://alto5-alto-media.s3.amazonaws.com/y6_Suj0kCc4nv7yu36B4hAo_u3c/o-wS838Euj_oLa7_Nr2UXu5FaC8/Brochure/%5B0%5D/_CkAFJhMjUaYcjhgwWbgAg.pdf
// EA range 8.1–9.8 m. The two low roofs follow the bend. Bay widths,
// frame colours and entrance position on the approach are estimates.
const pale = 'gault:#d6bf94'
export default {
  blocks: [
    [
      'w172294573',
      'gardenCourt',
      {
        front: 0,
        floors: 3,
        eaves: 8.14,
        ridge: 9.79,
        roof: 'hip',
        cover: 'concrete:#644e48',
        overhang: 0.24,
        bars: [
          { edge: 0, deep: 10.91, more: [0.79, 2.21], ridge: 9.79 },
          { edge: 1, deep: 10.98, more: [2.15, 0.43], ridge: 9.76 },
        ],
        wall: 'brick:#a05a45',
        frame: '#514237',
        trim: '#533f36',
        gutter: '#564a40',
        door: '#464139',
        glazing: 'plain',
        bands: [
          [0.52, 0.115, pale],
          [2.55, 0.162, pale],
          [5.23, 0.162, pale],
          [7.84, 0.151, pale],
        ],
        balcony: [1.34],
        rail: 'glass:#887463',
        slab: '#d6d1c1',
        canopy: 'slab',
        walls: {
          0: ['wBg', 'wFD'],
          1: ['BBw', 'FFw'],
          2: ['w.sW'],
          3: ['WwwB', 'WwwF'],
          4: ['BwwW', 'FwwW'],
          5: ['ws.W'],
        },
        widths: {
          0: [3.11, 5.22, 3.79],
          1: [4.42, 4.18, 2.83],
          3: [3.82, 2.89, 2.29, 4.54],
          4: [4.68, 2.8, 2.84, 3.37],
        },
        sizes: {
          B: [3.04, 2.17, 3],
          F: [2.96, 2.12, 3],
          w: [1.49, 1.33, 2],
          g: [2.04, 2.41, 2],
          D: [2.04, 2.39, 2],
        },
        paths: [
          [
            [10.25, 0],
            [10.25, -3.53],
          ],
        ],
      },
    ],
  ],
} satisfies StreetStudy
