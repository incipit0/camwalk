import type { StreetStudy } from '../streetStudies'

// Perne Avenue between Perne Road and the bend towards Radegund Road.
// Two house types of the 1930s line this end: pairs with two tall canted bays
// side by side, and two pairs with a hipped wing at each outer end.
//
// Measured: eaves, ridges, hips, gables and rear wings, from the Environment
// Agency 1 m height survey of 2022. Pieces under `add` stand beyond the mapped
// outline or on top of a lower extension. A tall one over a low roof keeps to
// its side and ends 0.27 m behind it, which hides the low gutter.
//
// Seen in photographs: colours of walls, frames and tiles from w172791848 to
// w172926422 on the north side and from w172791846 to w172922002 on the south
// side. A single house could be one pair out. The pink w172791753 and the red
// tiles of w172791720 fix the rest.
// https://www.geograph.org.uk/photo/1417438 (July 2009)
// https://www.geograph.org.uk/photo/4278988 (December 2014)
// https://www.geograph.org.uk/photo/5609980 (November 2017)
// https://www.geograph.org.uk/photo/6348119 (December 2019)
// https://www.geograph.org.uk/photo/7518200 (June 2023)
// Window heights and the gap between the bays follow a straight-on view of the
// type further west: https://www.carterjonas.co.uk/house/for-sale/cambridge/cah250249
//
// Estimates: the fronts of the thirteen houses west of those, the front doors,
// the open front of the brick porch, the recess of the wing-fronted pairs, and
// garden edges which name no year.
export default {
  homes: [
    // North side, from the west. Doors stand at the outer ends of each pair.
    {
      type: 'baySemi',
      edge: 3,
      depth: 7.2,
      cover: 'plain:#5a4b3d',
      crest: '#745c48',
      upper: 'dash:#9d8863',
      tall: [1.5, 1.25],
      heads: [2.32, 4.88],
      bay: { at: 0.73, lights: 2 },
      homes: [
        [
          'w172791815',
          'L',
          {
            add: [
              { at: [0.08, 3.3, 7.2, 11.7], wing: [5.1, 6.3, 'hip'] },
              { at: [3.3, 6.15, 7.2, 11.7], wing: 2.7 },
            ],
          },
        ],
        [
          'w172926429',
          'R',
          {
            add: [
              { at: [3.3, 5.85, 7.2, 9.4], wing: [5.1, 6.1, 'hip'] },
              { at: [0, 3.3, 7.2, 11.7], wing: 2.9 },
              { at: [3.3, 5.85, 9.4, 11.7], wing: 2.9 },
            ],
          },
        ],
        [
          'w172791715',
          'L',
          {
            depth: 7.1,
            upper: 'render:#e6dfc9',
            add: [
              { at: [0.1, 2.7, 7.05, 8.7], wing: [5.1, 6.1, 'hip'] },
              { at: [2.7, 6.05, 7.05, 9.4], wing: [2.3, 3.4] },
            ],
          },
        ],
        [
          'w172926444',
          'R',
          {
            depth: 7.1,
            add: [
              { at: [3.5, 5.87, 7.05, 9.4], wing: [5.1, 6.1, 'hip'] },
              { at: [0, 3.5, 7.05, 10], wing: [2.2, 3.4] },
            ],
          },
        ],
        ['w172791827', 'L', { add: [{ at: [0.2, 5.65, 7.25, 8.9], wing: [2.1, 2.8] }] }],
        ['w172926423', 'R', { upper: 'render:#eae7dc', rear: [2.6, 3.4] }],
        // White fronts, 2009 and 2019.
        [
          'w172791848',
          'L',
          {
            depth: 7,
            upper: 'render:#eceae2',
            gutter: '#3a3836',
            rear: { eaves: 2.3, ridge: 3.2, walls: { left: {}, rear: { lower: [[0.25, 1.7, 2]] } } },
            add: [{ at: [-0.03, 2.6, 7, 10.5], wing: [5.1, 6.2, 'hip'] }],
          },
        ],
        [
          'w172926430',
          'R',
          {
            depth: 7,
            upper: 'render:#eceae2',
            gutter: '#3a3836',
            rear: { eaves: 2.3, ridge: 3.2, walls: { right: {}, rear: { lower: [[0.74, 1.7, 2]] } } },
            add: [{ at: [2.7, 5.61, 7, 10.5], wing: [5.1, 6.2, 'hip'] }],
          },
        ],
        // Old pebbledash. The survey draws the two rear wings, with one flat
        // roof between them.
        [
          'w172791727',
          'L',
          {
            edge: 5,
            depth: 6.78,
            rear: { eaves: 2.9, walls: { left: {}, rear: {} } },
            add: [
              { at: [0.03, 3, 6.8, 10.45], wing: [5.1, 6.2, 'hip'] },
              { at: [3.9, 5.6, 6.8, 10.15], wing: 2.9 },
            ],
          },
        ],
        [
          'w172926425',
          'R',
          {
            edge: 5,
            depth: 6.78,
            rear: { eaves: 2.8, walls: { right: {}, rear: {} } },
            add: [
              { at: [2.9, 5.99, 6.8, 11.09], wing: [5.1, 6.2, 'hip'] },
              { at: [0, 1.8, 6.8, 9.9], wing: 2.9 },
            ],
          },
        ],
        // 2023: pale and pebbledash fronts behind open drives.
        [
          'w172791723',
          'L',
          {
            depth: 7,
            upper: 'render:#ded3b8',
            garden: 'open',
            drive: 'side',
            paving: 'tarmac',
            rear: { eaves: 2.3, ridge: 3.3, walls: { left: {}, rear: { lower: [[0.2, 1.5, 2]] } } },
            add: [{ at: [-0.08, 3.1, 7, 10.67], wing: [5.1, 6.2, 'hip'] }],
          },
        ],
        ['w172926446', 'R', { depth: 7, garden: 'open', drive: 'side', paving: 'tarmac' }],
        // The pink house. Its loft is built up to a gable, with a box behind.
        [
          'w172791753',
          'L',
          {
            depth: 7.45,
            roof: 'gable',
            loft: ['box', 'light'],
            upper: 'render:#c4877f',
            frame: '#4b392f',
            trim: '#d9d6cc',
            gutter: '#3a3836',
            bay: { apron: 'tile:#7f5145' },
            porch: 'lean',
            hood: 'plain:#4c4038',
            garden: 'wall',
            drive: 'side',
            rear: [
              [3.1, { eaves: 3.1, walls: { left: {} } }],
              [9, 2.5],
            ],
            add: [{ at: [0.05, 2.9, 7.45, 10.82], wing: [5.1, 6, 'hip'] }],
          },
        ],
        [
          'w172926448',
          'R',
          {
            depth: 7.45,
            upper: 'dash:#9a8057',
            gutter: '#3a3836',
            garden: 'hedge',
            drive: 'side',
            add: [{ at: [0, 5.92, 7.5, 11.1], wing: 3.4 }],
          },
        ],
        // Greenish cream with sage frames. The right-hand house has had white
        // windows since 2019. Its red fence stood there in 2014 and 2019.
        [
          'w172791718',
          'L',
          {
            depth: 7,
            upper: 'render:#dbd9bd',
            frame: '#929a85',
            garden: 'hedge',
            drive: 'side',
            rear: { eaves: 2.4, walls: { left: {}, rear: {} } },
            add: [
              { at: [0.07, 2.6, 7, 8.5], wing: [5.1, 6, 'hip'] },
              { at: [2.6, 5.75, 7, 9.9], wing: 2.8 },
              { at: [0.07, 2.6, 8.5, 9.9], wing: 2.7 },
            ],
          },
        ],
        [
          'w172926439',
          'R',
          {
            edge: 5,
            depth: 7,
            upper: 'render:#e4e0cb',
            garden: 'fence',
            drive: 'side',
            rear: { eaves: 3, walls: { right: {}, rear: {} } },
            add: [
              { at: [2.6, 5.88, 7, 11.54], wing: [5.1, 6.2, 'hip'] },
              { at: [0, 1.65, 7, 9.9], wing: 3 },
            ],
          },
        ],
        // Large hedges, 2014.
        [
          'w172791745',
          'L',
          {
            depth: 7.7,
            upper: 'render:#eeece4',
            bay: { apron: 'tile:#86534a', lights: 3 },
            garden: 'hedge',
            drive: 'side',
          },
        ],
        [
          'w172926422',
          'R',
          {
            depth: 7.7,
            upper: 'render:#e6dcb9',
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [0.5, 3.3, 7.7, 10.6], wing: 2.8 }],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
