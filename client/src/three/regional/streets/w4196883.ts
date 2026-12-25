import { boards, gardenEnd } from '../gardenEnd'
import type { StreetStudy } from '../streetStudies'

// Perne Avenue between Perne Road and the bend towards Radegund Road.
// Two house types of the 1930s line this end: pairs with two tall canted bays
// side by side, and two pairs with a hipped wing at each outer end.
//
// Measured: eaves, ridges, hips, gables and rear wings, from the Environment
// Agency 1 m height survey flown on 11 December 2019. Pieces under `add` stand
// beyond the mapped outline or on top of a lower extension. A tall one over a
// low roof keeps to its side and ends 0.27 m behind it, which hides the low
// gutter.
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
//
// Grass islands with silver birches lie at the kerb between the drives in every
// view, with tarmac behind them. The survey gives seven of the birches with
// their heights and their places along the road. Three marked with an E stand
// for those the survey missed. The gaps follow the drawn paths and drives. The width of the footway is the one of Langham Road next door.
//
// The rear gardens of the south side end at the open ground beside the hall. A
// photograph of 2014 has mossy boards with ivy over them behind the building
// there, and one of 2024 a new orange-brown fence further west. The line follows
// low traces in the survey. The other boards along it are estimates.
// https://www.geograph.org.uk/photo/3858537
// https://www.geograph.org.uk/photo/7729869
//
// Cars stand on both sides in the photographs. Their places here are estimates,
// clear of the drives.
const mossy = boards('#79755c'),
  tawny = boards('#9c623e', 2)
export default {
  tarmac: true,
  footway: 2.5,
  verges: [
    [0, 1, 7.5, 34],
    [0, 1, 36, 52.4, 5.7, 45.2],
    [0, 1, 54, 62.1],
    [0, 1, 69.4, 74.2],
    [0, -1, 7.5, 28],
    [0, -1, 30, 50.5, 8, 41], // E
    [0, -1, 53.8, 57.4],
    [0, -1, 62.4, 70.1, 5.8, 63.8],
    [1, 1, 0.4, 2.8],
    [1, 1, 11.2, 14.9],
    [1, -1, 10.9, 15, 8.4, 14.1],
    [2, 1, 0.4, 4.3],
    [2, -1, 0.4, 2.1],
    [2, -1, 10.8, 12.9],
    [3, 1, 0.3, 7.5, 7, 2.6],
    [3, 1, 9.1, 11.8],
    [3, 1, 13.4, 21],
    [3, 1, 27.7, 35.3],
    [3, 1, 39.7, 41.8],
    [3, 1, 43.4, 51.6, 6, 45.6],
    [3, 1, 60.5, 67.9, 8, 64.5], // E
    [3, 1, 75.2, 83.3],
    [3, -1, 0.3, 3.7, 5.7, 0.9],
    [3, -1, 12.5, 18.9],
    [3, -1, 27.8, 35.7, 7.2, 29.9],
    [3, -1, 43.7, 52],
    [3, -1, 59.3, 66.9, 7, 62.5], // E
    [3, -1, 76.1, 83.5],
  ],
  // The lamp in the view of 2014 and the pole in the one of 2009, read off
  // against the houses to a few metres.
  posts: [
    [0, 1, 73.2, 'lamp'],
    [2, -1, 1.2, 'pole'],
  ],
  parking: [
    [0, 58, 1.9, 2],
    [3, 17.2, 1.91, 6],
    [3, 31.6, 1.9, 1],
    [3, 47.8, -1.91, 4],
    [3, 64.2, 1.92, 0],
    [3, 80.6, -1.9, 3],
  ],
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

    // South side, from the west. Seen from the road the right-hand house of a
    // pair comes first. w172791760 completes the first pair.
    {
      type: 'baySemi',
      edge: 1,
      depth: 7.2,
      cover: 'plain:#5a4b3d',
      crest: '#745c48',
      upper: 'dash:#9d8863',
      tall: [1.5, 1.25],
      heads: [2.32, 4.88],
      bay: { at: 0.73, lights: 2 },
      homes: [
        ['w172791760', 'R', { drive: 'none', rear: 2.8, add: [{ at: [0.4, 5.2, 9.1, 12.5], wing: 2.8 }] }],
        [
          'w172922023',
          'L',
          {
            fences: gardenEnd([-1.2, 36.8], [6.6, 36.8]),
            rear: { eaves: 2.4, ridge: 3.5, walls: { left: {}, rear: { lower: [[0.3, 1.8, 3]] } } },
            add: [{ at: [0.05, 2.8, 7.2, 9.47], wing: [5.1, 6.1, 'hip'] }],
          },
        ],
        [
          'w172791851',
          'R',
          {
            fences: gardenEnd([-0.1, 35.8], [7.3, 35.9]),
            rear: { eaves: 2.7, ridge: 3.5, walls: { right: {}, rear: { lower: [[0.76, 1.5, 2]] } } },
            add: [{ at: [3, 6.03, 7.2, 9.1], wing: [5.1, 6.1, 'hip'] }],
          },
        ],
        [
          'w172922020',
          'L',
          {
            fences: gardenEnd([-2, 35.6], [6.2, 35.8]),
            upper: 'render:#e8e2cf',
            rear: { eaves: 2.6, ridge: 3.5, walls: { left: {}, rear: { lower: [[0.28, 1.6, 2]] } } },
            add: [{ at: [0, 2.8, 7.2, 9.1], wing: [5.1, 6.1, 'hip'] }],
          },
        ],
        [
          'w172791771',
          'R',
          {
            fences: gardenEnd([-0.2, 36.2], [8, 36.2]),
            edge: 3,
            depth: 7.6,
            upper: 'render:#eae7dc',
            rear: [
              [1.4, { eaves: 2.9, walls: { right: {} } }],
              [9, { eaves: 2.9, walls: { rear: { lower: [[0.5, 1.7, 2]] } } }],
            ],
            add: [
              { at: [3.1, 5.88, 7.6, 9.02], wing: [5.1, 6.1, 'hip'] },
              { at: [-0.2, 2.1, 7.6, 9.3], wing: [2.1, 3] },
            ],
          },
        ],
        ['w172922017', 'L', { fences: gardenEnd([-2.4, 36.3], [6.4, 36.2]), depth: 7.6, rear: 3 }],
        [
          'w172791788',
          'R',
          {
            fences: gardenEnd([0.3, 37.6], [8.2, 37.5]),
            depth: 7.8,
            add: [{ at: [0.2, 5, 7.75, 9.3], wing: [1.9, 2.6] }],
          },
        ],
        [
          'w172922012',
          'L',
          { fences: gardenEnd([-1.5, 37.6], [5.5, 37.6]), depth: 7.8, upper: 'render:#ebe8dd' },
        ],
        // Cream pair with a hedge between the drives, 2023. The left-hand loft
        // is built up to a gable.
        [
          'w172791846',
          'R',
          {
            fences: gardenEnd([-0.3, 37.2], [7.3, 37.4]),
            depth: 7.5,
            upper: 'render:#dccfa9',
            gutter: '#3a3836',
            garden: 'open',
            drive: 'front',
            paving: 'gravel',
          },
        ],
        [
          'w172922011',
          'L',
          {
            fences: gardenEnd([-3.1, 37.3], [2.8, 37.2], [5.6, 37.2]),
            depth: 7.5,
            roof: 'gable',
            loft: ['box', 'light'],
            upper: 'render:#e0d6b4',
            frame: '#a4aa98',
            gutter: '#3a3836',
            garden: 'hedge',
            drive: 'side',
            rear: { eaves: 2.3, ridge: 3.3, walls: { left: {}, rear: { lower: [[0.2, 1.3, 2]] } } },
            add: [{ at: [0.03, 3.2, 7.5, 10.78], wing: [5.1, 6, 'hip'] }],
          },
        ],
        // New orange-red tiles, 2019. The roof was still brown in 2009.
        [
          'w172791720',
          'R',
          {
            fences: gardenEnd([0, 37.7], [8.8, 37.2]),
            cover: 'plain:#955744',
            crest: '#9a5a48',
            upper: 'render:#e2dabd',
            garden: 'open',
            drive: 'front',
            rear: { eaves: 2.7, walls: { right: {}, rear: { lower: [[0.76, 1.6, 2]] } } },
            add: [{ at: [2.7, 5.81, 7.2, 10.3], wing: [5.1, 6.2, 'hip'] }],
          },
        ],
        [
          'w172922010',
          'L',
          {
            fences: tawny([-4.5, 38.4], [6.3, 37.7]),
            cover: 'plain:#955744',
            crest: '#9a5a48',
            upper: 'render:#e2dabd',
            bay: { apron: 'tile:#7b4e44' },
            garden: 'open',
            drive: 'front',
            rear: 2.7,
          },
        ],
        // Tiled brick porch at the side, 2009 and 2023.
        [
          'w172791782',
          'R',
          {
            fences: gardenEnd([0.1, 40], [10.3, 38]),
            bay: { apron: 'tile:#77493f' },
            gutter: '#3a3836',
            porch: 'lean',
            hood: 'plain:#5a4b3d',
            garden: 'open',
            drive: 'front',
            paving: 'block',
            rear: { eaves: 2.6, ridge: 3.7, walls: { right: {}, rear: { lower: [[0.76, 1.7, 2]] } } },
            add: [
              { at: [3.7, 5.88, 7.2, 10.06], wing: [5.1, 6, 'hip'] },
              // Brick side walls. Their tops stay inside the porch roof.
              {
                at: [4.17, 4.32, -0.55, 0],
                wing: { eaves: 2.55, ridge: 2.85, walls: { left: {}, right: {}, front: {} } },
              },
              {
                at: [5.39, 5.54, -0.55, 0],
                wing: { eaves: 2.55, ridge: 2.85, walls: { left: {}, right: {}, front: {} } },
              },
            ],
          },
        ],
        // The upper wall beside the bay is painted red, 2019.
        [
          'w172922007',
          'L',
          {
            fences: [...mossy([-0.7, 41.3], [6.5, 40]), ['hedge', [-0.6, 40.9], [6.4, 39.6], 2]],
            upper: 'render:#b06459',
            bay: { apron: 'tile:#6f453c' },
            gutter: '#3a3836',
            garden: 'hedge',
            drive: 'side',
            rear: { eaves: 2.3, ridge: 3.2, walls: { left: {}, rear: { lower: [[0.28, 1.9, 3]] } } },
            add: [{ at: [-0.05, 3, 7.2, 10.06], wing: [5.1, 6, 'hip'] }],
          },
        ],
      ],
    },

    // Two pairs with wings, 2017, 2019 and 2023. Pale brick over red, red
    // corners, no bays. The windows look narrow in the photographs because
    // they are seen along the wall: about 1.5 m measured from the 2019 one.
    {
      type: 'wingPair',
      depth: 11.15,
      ridgeAt: 6.9,
      cover: 'plain:#5a4b3d',
      crest: '#745c48',
      gutter: '#3a3836',
      stackWall: 'gault:#8d7755',
      homes: [
        [
          'w172791823',
          'L',
          { fences: mossy([0.1, 40.6], [7, 39.5]), edge: [1, 3], garden: 'hedge', drive: 'side' },
        ],
        [
          'w172922003',
          'R',
          {
            fences: [...mossy([-1.2, 41.4], [1.2, 41.3], [6.1, 40.6]), ['hedge', [-1.2, 41], [6, 40.2], 2]],
            edge: [1, 3],
            garden: 'hedge',
            drive: 'side',
          },
        ],
        // The survey shows no stack on this pair.
        [
          'w172791802',
          'L',
          {
            fences: gardenEnd([-0.4, 41.9], [0.9, 41.7], [7.8, 41.4]),
            edge: [1, 3],
            garden: 'wall',
            drive: 'side',
            stack: 'none',
          },
        ],
        [
          'w172922002',
          'R',
          {
            fences: gardenEnd([-1.7, 43.3], [7.2, 41.9]),
            edge: [1, 3],
            garden: 'wall',
            drive: 'side',
            stack: 'none',
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
