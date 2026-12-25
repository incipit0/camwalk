import type { Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Langham Road, Coleridge. Hipped semis with tall canted bays, and two pairs
// with a gablet over each bay. The 1930s are an estimate by type. No record of
// the builder or the year was found.
//
// Measured: roofs, hipped or rebuilt ends and rear wings, from the Environment
// Agency 1 m height survey flown on 11 December 2019. Seen: finishes, bays, loft
// conversions and gardens, from
// https://www.geograph.org.uk/photo/4759073 (December 2015, south side),
// https://www.geograph.org.uk/photo/5302634 (March 2017, north side),
// https://www.geograph.org.uk/photo/6741957 (January 2021, west end) and
// https://www.geograph.org.uk/photo/7518209 (June 2023, west end).
// The houses in the 2015 view were matched by their chimneys.
// Estimated: door colours, rear windows and some gardens. The fronts named
// `common` below are in none of the views and keep the usual finish. The map
// has the outlines 2.5 to 3 m too far north for the road, so the front gardens
// come out deeper on the north side and shallower on the south side than the
// 5 m of the real ones. Cars on the drives are left out.
const white = 'render:#e9e7de'
const cream = 'render:#d6d3bd'
const greyTiles = 'plain:#5f5a57'
const mossy = 'plain:#484133'
const darkGutter = '#2b2c2c'
// Walls of a dormer or a hidden wing without windows.
const blank = { front: {}, left: {}, right: {}, rear: {} }
// Rear wings of two storeys.
const two = [5.1, 5.9, 'hip'] as const
const high = [5.1, 6.2, 'hip'] as const
// Low wing across the whole back, with its one window clear of the wing of two
// storeys which stands on it.
const beside = (eaves: number, at: number): Wing => ({
  eaves,
  walls: { rear: { lower: [[at, 1.7, 2]] } },
})

export default {
  tarmac: true,
  // Verge and footway scale to 2.0 to 3 m in the views of 2015, 2017 and 2021,
  // and the survey shows about 10.7 m between the hedges. The kerbs here are a
  // little further apart than the real ones.
  footway: 2.5,
  // Short verges with silver birches, about one for each pair, in all four
  // views. The gaps follow the drawn paths and drives. Lengths, places and
  // heights are estimates.
  verges: [
    [0, -1, 52.6, 55.5, 8.4],
    [0, -1, 64.2, 69.4, 9.2],
    [0, -1, 72.1, 75.3],
    [0, -1, 78, 83.6, 8.8],
    [0, -1, 86.8, 90.2],
    [0, -1, 94.6, 100, 9.4],
    [0, -1, 102.9, 106.2],
    [0, -1, 108.2, 111.4, 7.6],
    [0, 1, 62, 68, 9.6],
    [0, 1, 73.6, 75.6],
    [0, 1, 78.5, 84, 8.2],
    [0, 1, 87, 88.9],
    [0, 1, 94.2, 99.8, 9],
    [0, 1, 109, 111.5],
    [1, -1, 1.5, 5.8],
    [1, -1, 7.8, 10.8, 8.6],
    [1, -1, 14, 19.6, 9.3],
    [1, -1, 22.8, 26.3],
    [1, -1, 30.6, 35.6, 8.8],
    [1, -1, 39.8, 43, 9],
    [1, -1, 45.2, 51.6],
    [1, -1, 61, 67.5, 8.4],
    [1, 1, 0.6, 4.5, 8.8],
    [1, 1, 13.5, 19, 9.2],
    [1, 1, 28, 33.8, 8.4],
    [1, 1, 37, 39.2],
    [1, 1, 42, 47.8, 5.2],
    [1, 1, 55.2, 61.2, 7.2],
    [1, 1, 68.5, 74.6, 9],
    [2, -1, 1.5, 5.3, 8.6],
    [2, 1, 5.2, 11.4, 8.2],
  ],
  // Poles on the south side and lamps on both, in the same views. Their places
  // are read off against the houses, to a metre or two.
  posts: [
    [0, 1, 58.2, 'pole'],
    [0, 1, 56.9, 'limit'],
    [0, 1, 110.2, 'pole'],
    [1, 1, 51.6, 'pole'],
    [1, 1, 49.7, 'limit'],
    [1, -1, 24.4, 'lamp'],
  ],
  // Cars at the kerb as in every view. These are examples, clear of the drives.
  parking: [
    [0, 65, 1.9, 3],
    [0, 80.9, -1.9, 2],
    [0, 97, 1.9, 1],
    [1, 16.7, -1.9, 4],
    [1, 31.3, 1.9, 5],
    [1, 48.3, -1.9, 0],
    [1, 58.1, 1.9, 6],
  ],
  homes: [
    // North side, from the west.
    {
      type: 'baySemi',
      edge: 3,
      depth: 7.2,
      cover: 'plain:#494138',
      crest: '#5a463c',
      stackWall: 'gault:#ab9e7a',
      homes: [
        [
          'w172788341',
          'L',
          {
            garden: 'hedge',
            add: [
              { at: [0.6, 3, 7.2, 11.6], wing: 2.7 },
              { at: [3, 5.8, 7.2, 9], wing: [2.2, 2.8, 'lean'] },
            ],
          },
        ],
        [
          'w172927401',
          'R',
          { garden: 'wall', drive: 'front', add: [{ at: [0.2, 5.7, 7.2, 9], wing: [2.1, 2.7, 'lean'] }] },
        ],
        [
          'w172788373',
          'L',
          {
            wall: white,
            upper: white,
            sides: white,
            quoins: false,
            bay: { base: white },
            gutter: darkGutter,
            garden: 'wall',
            gardenWall: 'brick:#8d6351',
            drive: 'front',
            add: [{ at: [0.8, 5.6, 7.2, 9], wing: [1.9, 2.4, 'lean'] }],
          },
        ],
        [
          'w172927404',
          'R',
          {
            garden: 'hedge',
            drive: 'none',
            add: [
              { at: [5.66, 8.3, 2.3, 8.8], wing: 2.6 },
              { at: [0.6, 5.7, 7.2, 10.8], wing: 2.7 },
            ],
          },
        ],
        [
          'w172788331',
          'L',
          {
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [0.2, 5.5, 7.2, 9.2], wing: [2.2, 2.8, 'lean'] }],
          },
        ],
        ['w172927394', 'R', { garden: 'hedge', drive: 'none' }],
        // Common front.
        [
          'w172788329',
          'L',
          {
            walls: {
              rear: {
                lower: [],
                upper: [
                  [0.25, 0.8, 1],
                  [0.7, 1.3, 2],
                ],
              },
            },
            add: [
              { at: [1, 6.2, 7.2, 9], wing: { eaves: 1.9, ridge: 2.3, roof: 'lean', walls: { front: {} } } },
            ],
          },
        ],
        // Hipped in 2017. The survey shows the later gable and dormer.
        [
          'w172927400',
          'R',
          {
            upper: white,
            roof: 'gable',
            loft: ['box'],
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [0.6, 7.2, 7.2, 11.9], wing: 3.3 }],
          },
        ],
        [
          'w172788332',
          'L',
          {
            edge: 5,
            upper: white,
            gutter: darkGutter,
            garden: 'hedge',
            drive: 'none',
            rear: [
              [2.1, [2.1, 2.9, 'lean']],
              [9, 2.9],
            ],
            add: [{ at: [-0.08, 3.4, 7.2, 9.35], wing: [...high] }],
          },
        ],
        [
          'w172927407',
          'R',
          {
            upper: white,
            gutter: darkGutter,
            garden: 'hedge',
            drive: 'none',
            rear: [2, 2.8, 'lean'],
            add: [{ at: [5.91, 7.5, 2, 8], wing: [2.3, 3, 'lean'] }],
          },
        ],
        ['w172788330', 'L', { rear: 2.7, garden: 'open', drive: 'front', paving: 'gravel' }],
        ['w172927395', 'R', { rear: 2.7, garden: 'open', drive: 'front', paving: 'gravel', bins: true }],
        [
          'w172788371',
          'L',
          {
            depth: 8.05,
            trim: '#5f8266',
            gutter: '#35443a',
            porch: 'lean',
            hood: 'plain:#5b463c',
            paint: '#5a2e26',
            garden: 'wall',
            gardenWall: 'gault:#ab9e7a',
            drive: 'none',
            add: [{ at: [2.6, 5.8, 8.05, 10.2], wing: 2.6 }],
          },
        ],
        [
          'w172927396',
          'R',
          {
            depth: 8.05,
            cover: mossy,
            upper: white,
            garden: 'wall',
            gardenWall: 'gault:#ab9e7a',
            drive: 'front',
            paving: 'concrete',
            add: [
              { at: [3.4, 5.95, 8.05, 10], wing: [5.1, 5.8, 'hip'] },
              { at: [0, 3.4, 8.05, 10.2], wing: 2.6 },
            ],
          },
        ],
        // Common fronts from here to the east end. Their hedges are in the 2015 view.
        ['w172788360', 'L', { rear: [2.2, 2.8, 'lean'], garden: 'hedge' }],
        ['w172927406', 'R', { rear: 2.8, garden: 'hedge', add: [{ at: [0.3, 5.6, 8.15, 10.2], wing: 2.8 }] }],
        ['w172927399', 'R', { rear: 2.7, garden: 'hedge', add: [{ at: [0.3, 6.3, 7.85, 9.2], wing: 2.7 }] }],
        [
          'w172788339',
          'L',
          {
            rear: 2.7,
            garden: 'hedge',
            add: [
              { at: [-0.05, 2.5, 7.2, 9.2], wing: [5.1, 5.8, 'hip'] },
              { at: [2.5, 6.2, 7.85, 9], wing: 2.7 },
            ],
          },
        ],
      ],
    },
    {
      type: 'gabletSemi',
      edge: 3,
      ridge: 7.9,
      depth: 8.5,
      cover: 'plain:#494138',
      crest: '#5a463c',
      stackWall: 'gault:#ab9e7a',
      garden: 'hedge',
      drive: 'none',
      homes: [
        ['w172788383', 'L', { edge: 5, bay: { apron: white }, frame: '#4d352c', rear: [5.1, 6, 'hip'] }],
        [
          'w172927402',
          'R',
          {
            upper: white,
            bay: { gable: white },
            roof: 'gable',
            cover: 'plain:#653630',
            crest: '#653630',
            loft: ['box'],
            rear: 3.4,
            add: [{ at: [3, 6.75, 8.5, 9.4], wing: [...two] }],
          },
        ],
      ],
    },
    // South side, from the west.
    {
      type: 'baySemi',
      edge: 1,
      depth: 7.2,
      cover: 'plain:#494138',
      crest: '#5a463c',
      stackWall: 'gault:#ab9e7a',
      homes: [
        [
          'w172788351',
          'R',
          { upper: white, sides: white, gutter: darkGutter, rear: 3, garden: 'fence', drive: 'none' },
        ],
        [
          'w172928894',
          'L',
          {
            upper: white,
            gutter: darkGutter,
            garden: 'open',
            drive: 'side',
            rear: { eaves: 2.7, ridge: 3.8, roof: 'lean', cover: 'concrete' },
            add: [{ at: [-0.08, 2.6, 7.2, 9], wing: [...high] }],
          },
        ],
        [
          'w172788372',
          'R',
          {
            roof: 'gable',
            cover: greyTiles,
            wall: 'render:#d3cfc0',
            upper: 'render:#d3cfc0',
            sides: 'render:#d3cfc0',
            quoins: false,
            bay: { base: 'render:#d3cfc0' },
            gutter: darkGutter,
            loft: ['box', 'light'],
            rear: 3.2,
            add: [
              { at: [2.9, 7, 7.2, 10.9], wing: [5, 6, 'hip'] },
              { at: [0, 7, 9.6, 12.9], wing: 3.1 },
              { at: [5.36, 7, 3, 7.2], wing: 2.6 },
            ],
          },
        ],
        [
          'w172928896',
          'L',
          { cover: greyTiles, upper: 'render:#e2dfd2', gutter: darkGutter, loft: ['light'], rear: 2.7 },
        ],
        ['w172788370', 'R', { garden: 'hedge', rear: [2, 2.7, 'lean'] }],
        [
          'w172928887',
          'L',
          {
            upper: cream,
            sides: cream,
            cover: 'plain:#6b4a3b',
            garden: 'hedge',
            bins: true,
            rear: [2, 2.7, 'lean'],
            add: [{ at: [2.4, 5.6, 8.8, 11.2], wing: 2.7 }],
          },
        ],
        [
          'w172788384',
          'R',
          {
            bay: { apron: 'tile:#4a4d50' },
            rear: beside(2.8, 0.71),
            add: [{ at: [3.6, 6.55, 7.2, 11.05], wing: [...two] }],
          },
        ],
        [
          'w172928885',
          'L',
          {
            bay: { apron: white },
            rear: beside(2.3, 0.23),
            add: [{ at: [-0.08, 3.7, 7.2, 11.05], wing: [...high] }],
          },
        ],
        [
          'w172788381',
          'R',
          {
            depth: 7.7,
            upper: white,
            rear: beside(3.2, 0.73),
            add: [{ at: [3.2, 5.95, 7.7, 11], wing: [...high] }],
          },
        ],
        [
          'w172928883',
          'L',
          {
            depth: 7.7,
            walls: {
              rear: {
                lower: [],
                upper: [
                  [0.25, 0.8, 1],
                  [0.7, 1.3, 2],
                ],
              },
            },
            add: [{ at: [0, 6.4, 7.8, 11], wing: { eaves: 3.2, walls: { front: {} } } }],
          },
        ],
        [
          'w172788361',
          'R',
          {
            roof: 'gable',
            cover: mossy,
            loft: ['box', 'light'],
            garden: 'hedge',
            rear: beside(3, 0.71),
            add: [{ at: [3.6, 6.25, 7.2, 10.2], wing: [...two] }],
          },
        ],
        [
          'w172928910',
          'L',
          {
            cover: mossy,
            garden: 'hedge',
            bins: true,
            rear: beside(2.6, 0.29),
            add: [{ at: [-0.08, 2.5, 7.2, 10.2], wing: [...two] }],
          },
        ],
        [
          'w172788326',
          'R',
          {
            depth: 7.5,
            wall: cream,
            upper: cream,
            bay: { base: cream },
            garden: 'open',
            drive: 'front',
            loft: ['light'],
            add: [
              { at: [0, 5.2, 7.5, 9], wing: 5.15 },
              { at: [0, 5.9, 7.5, 12], wing: 3 },
            ],
          },
        ],
        // Common fronts from here to the east end.
        [
          'w172928901',
          'L',
          {
            depth: 7.5,
            garden: 'open',
            add: [
              { at: [0.1, 4.9, 7.5, 10.7], wing: [...high] },
              { at: [4.9, 5.85, 7.5, 9], wing: 5.15 },
            ],
          },
        ],
        ['w172788357', 'R', { depth: 7.4, add: [{ at: [0, 5.95, 7.4, 14.9], wing: 2.75 }] }],
        [
          'w172928905',
          'L',
          {
            depth: 7.4,
            loft: ['box'],
            add: [
              // Front of the dormer where it rises beside the hip.
              { at: [0.42, 3.6, 3.8, 4.3], wing: { eaves: 7.7, wall: 'tile:#53565b', walls: blank } },
              { at: [-0.05, 3.5, 7.4, 10.9], wing: [5, 5.7, 'hip'] },
              { at: [3.5, 6.05, 7.4, 10.9], wing: 3 },
              { at: [1.6, 6.05, 10.9, 15.2], wing: 3.1 },
            ],
          },
        ],
        [
          'w172788378',
          'R',
          {
            edge: 3,
            depth: 7,
            garden: 'fence',
            rear: [5.1, 6.1, 'hip'],
            add: [{ at: [0, 2.9, 7, 10.3], wing: 2.75 }],
          },
        ],
        ['w172928902', 'L', { depth: 7, add: [{ at: [0.2, 5.4, 7, 10.4], wing: 2.7 }] }],
      ],
    },
    {
      type: 'gabletSemi',
      edge: 1,
      ridge: 7.9,
      depth: 7.2,
      cover: 'plain:#494138',
      crest: '#5a463c',
      stackWall: 'gault:#ab9e7a',
      garden: 'hedge',
      homes: [
        [
          'w172788325',
          'R',
          {
            bay: { gable: white, apron: cream },
            rear: [5.1, 6.3, 'hip'],
            add: [
              { at: [3.6, 6.9, 8.87, 11.6], wing: [5, 6, 'hip'] },
              { at: [0, 3.6, 8.87, 12.8], wing: 3.1 },
            ],
          },
        ],
        // Large rear dormer over a flat-roofed wing behind the hipped front.
        [
          'w172928914',
          'L',
          {
            bay: { gable: white, apron: cream },
            rear: 3.1,
            add: [
              // The dormer starts behind the ridge and runs on over the upper wing,
              // where its tiles stand just inside the bricks.
              { at: [0.15, 4, 5.1, 10.4], wing: { eaves: 7.95, wall: 'tile:#494138', walls: blank } },
              { at: [4, 5.7, 5.1, 7.1], wing: { eaves: 7.95, wall: 'tile:#494138', walls: blank } },
              { at: [-0.1, 4.1, 7.2, 10.5], wing: 5.15 },
              { at: [0, 6.1, 8.9, 13], wing: 3.1 },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
