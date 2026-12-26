import type { StreetStudy } from '../streetStudies'

// Bandon Road, Girton. The 2010 application behind No. 17 St Margaret's
// Road describes the estate's hipped pairs, brick, render, concrete plain
// tiles and open fronts. Its projected timber and glass corner informs the
// new detached house nearest the bend, subject to as-built changes.
// https://scambs.moderngov.co.uk/documents/s50276/1848.10%20-%20Girton.pdf#page=5
// Red brick and render on the 1930s pair at No. 4 and the slate and render
// of the replacement No. 14 are further guides (checked 26 Dec 2026).
// https://www.onthemarket.com/details/14734694/
// https://media.onthemarket.com/properties/7299641/1046205252/document-0.pdf
// Building outlines and EA 1 m roof ranges at 60b48e4c. Eaves and ridges
// shared across party walls. Unfitted heights, matching numbers to plots,
// doors, garden materials, additions and the rear windows are estimates.
// places/margaretRoad paints the verges and drive crossings. The western
// footway narrows by the service road and widens at the shared-use path.
// The last paving strips follow the narrowing verge and the actual ends
// of the footways. At the last western house they reach the shared path.
const west = 6.65
const east = 5.45
const red = 'brick:#92583f'
const cream = 'render:#e7e0cf'
const tile = 'concrete:#655348'
const white = '#edece5'
const green = '#354f44'

export default {
  homes: [
    {
      type: 'detached',
      edge: 0,
      footway: west,
      eaves: 5.4,
      ridge: 7.9,
      wall: 'render:#e8e4d8',
      cover: 'plain:#5c5450',
      trim: '#444843',
      gutter: '#373d3c',
      stack: 'none',
      frame: '#383e40',
      glazing: 'plain',
      porch: 'hood',
      bay: {
        shape: 'square',
        storeys: 2,
        at: 0.77,
        wide: 3.3,
        out: 1.1,
        top: 'flat',
        apron: 'plank:#926e4f',
        base: 'plank:#926e4f',
      },
      lower: [[0.4, 1.35, 2]],
      upperWindows: [
        [0.19, 1, 1],
        [0.41, 1.25, 2],
      ],
      homes: [
        [
          'w918489019',
          'R',
          { crossing: 6.5, door: 1.45, paint: '#624839', garden: 'hedge', drive: 'side', paving: 'block' },
        ],
      ],
    },
    // Three pairs. Work south from St Margaret's Road with doors at
    // the outer ends and deeper ground floors on the two northern pairs.
    {
      type: 'baySemi',
      edge: 0,
      footway: west,
      wall: red,
      upper: cream,
      sides: red,
      quoins: false,
      stackWall: red,
      stackBand: 'brick:#774332',
      cover: tile,
      glazing: 'top',
      bay: { at: 0.76, wide: 3.1, base: red, apron: cream, top: 'hip' },
      lower: [[0.42, 1.45, 2]],
      upperWindows: [
        [0.18, 1.2, 2],
        [0.43, 1.2, 2],
      ],
      drive: 'front',
      paving: 'gravel',
      eaves: 5.8,
      ridge: 8.1,
      depth: 8.7,
      homes: [
        [
          'w172912757',
          'R',
          { crossing: 6.05, door: 1.65, paint: green, garden: 'open', rear: [2.55, 3.6, 'lean'] },
        ],
        [
          'w172912832',
          'L',
          { door: 1.75, paint: '#7b362d', garden: 'beds', rear: [2.65, 3.4, 'hip'], paving: 'block' },
        ],
      ],
    },
    {
      type: 'paleSemi',
      edge: 0,
      footway: west,
      eaves: 5.7,
      ridge: 8,
      depth: 9.2,
      wall: red,
      upper: 'render:#e1d8c3',
      cover: 'plain:#695044',
      porch: 'arch',
      bay: { at: 0.75, wide: 3.05, top: 'hip', base: red },
      lower: [[0.43, 1.15, 2]],
      upperWindows: [
        [0.21, 1.35, 2],
        [0.45, 0.88, 1],
        [0.75, 2.1, 3],
      ],
      drive: 'front',
      paving: 'gravel',
      rear: [2.6, 3.5, 'lean'],
      homes: [
        ['w172912772', 'R', { door: 1.6, paint: '#354352', garden: 'hedge' }],
        [
          'w172912812',
          'L',
          { door: 1.75, paint: '#614536', garden: 'open', upper: cream, porch: 'glazed', paving: 'block' },
        ],
      ],
    },
    {
      type: 'tallBaySemi',
      edge: 0,
      footway: west,
      eaves: 5.85,
      ridge: 8.05,
      depth: 8.55,
      wall: cream,
      cover: 'concrete:#5c5148',
      quoins: false,
      stackWall: red,
      bay: { at: 0.74, wide: 2.85, base: red, apron: 'tile:#87503f' },
      lower: [[0.4, 1.25, 2]],
      upperWindows: [
        [0.2, 1.1, 2],
        [0.42, 0.95, 1],
      ],
      drive: 'side',
      homes: [
        ['w172912810', 'R', { garden: 'open', door: 1.65, paint: '#273d45', paving: 'gravel' }],
        [
          'w172912805',
          'L',
          { garden: 'beds', door: 1.5, paint: '#864231', drive: 'front', paving: 'concrete' },
        ],
      ],
    },
    // The houses by the change of bearing stand successively nearer the kerb.
    {
      type: 'detached',
      edge: 0,
      footway: 6.4,
      eaves: 6.2,
      ridge: 8,
      depth: 7.4,
      wall: 'brick:#9d6c50',
      upper: cream,
      cover: tile,
      porch: 'hood',
      rear: [2.75, 3.8, 'hip'],
      bay: { at: 0.72, wide: 2.7, top: 'hip' },
      lower: [[0.41, 1.15, 2]],
      homes: [
        ['w172912782', 'R', { garden: 'open', drive: 'side', door: 1.8, paint: green, paving: 'gravel' }],
      ],
    },
    {
      type: 'infill',
      edge: 2,
      footway: 5.1,
      eaves: 5.9,
      ridge: 7.9,
      depth: 8.1,
      wall: 'render:#e5e4da',
      cover: 'slate:#53575b',
      gutter: '#33383a',
      trim: '#44494a',
      frame: '#464a49',
      porch: 'hood',
      doorStyle: 'tall',
      rear: [2.7, 3.55, 'lean'],
      lower: [
        [0.42, 1.8, 2],
        [0.78, 2.25, 3],
      ],
      upperWindows: [
        [0.18, 1.1, 2],
        [0.48, 1.75, 2],
        [0.78, 1.75, 2],
      ],
      walls: {
        rear: {
          lower: [[0.5, 2.45, 3]],
          upper: [
            [0.24, 1.4, 2],
            [0.72, 1.45, 2],
          ],
        },
      },
      homes: [['w172912787', 'R', { garden: 'open', drive: 'full', paving: 'gravel', paint: '#3e4749' }]],
    },
    {
      type: 'lowSemi',
      edge: 2,
      footway: 4.75,
      eaves: 5.7,
      ridge: 7.5,
      depth: 9.3,
      wall: 'brick:#ab7653',
      cover: 'concrete:#514941',
      porch: 'canopy',
      side: { eaves: 2.55, ridge: 3.75, roof: 'gable', garage: true, paint: '#c6c4b4' },
      rear: 2.7,
      homes: [
        [
          'w172912798',
          'R',
          { crossing: 4.65, garden: 'open', drive: 'full', paint: '#654635', paving: 'block' },
        ],
      ],
    },
    // West of the path. A two-storey wing followed by two much lower houses.
    {
      type: 'detached',
      edge: [0, 2],
      footway: 4.75,
      eaves: 5.4,
      ridge: 8.2,
      depth: 7.4,
      wall: 'brick:#a57556',
      cover: tile,
      front: [5.2, 6.65, 'hip'],
      bay: false,
      lower: [],
      upperWindows: [[0.18, 1.4, 2]],
      porch: 'hood',
      homes: [
        [
          'w172912835',
          'L',
          { crossing: 4.65, door: 1.6, garden: 'beds', drive: 'none', paving: 'gravel', paint: green },
        ],
      ],
    },
    {
      type: 'bungalow',
      edge: [0, 2],
      footway: 4.85,
      eaves: 3.1,
      ridge: 5.3,
      wall: 'brick:#9d573d',
      cover: 'plain:#8a4935',
      frame: white,
      porch: 'recess',
      lower: [[0.69, 1.4, 2]],
      front: { eaves: 3, ridge: 4.35, roof: 'hip', walls: { front: { lower: [[0.5, 3.1, 4]] } } },
      homes: [
        [
          'w172912813',
          'R',
          { crossing: 4.65, door: 8.45, garden: 'hedge', drive: 'side', paving: 'concrete', paint: white },
        ],
      ],
    },
    {
      type: 'bungalow',
      edge: [2, 6],
      footway: 5.65,
      eaves: 3.1,
      ridge: 4.9,
      depth: 8.05,
      wall: 'brick:#a16a50',
      frame: white,
      cover: 'concrete:#604b40',
      porch: 'recess',
      lower: [],
      front: [2.95, 4.35, 'hip'],
      rear: [2.65, 3.55, 'gable'],
      homes: [
        [
          'w172912759',
          'C',
          { crossing: 4.35, door: 8.5, plot: 11.9, garden: 'open', drive: 'none', paint: '#45575b' },
        ],
      ],
    },

    // Eastern side, returning to the shared-use path. The first projection
    // fills the middle of the wall. Later ones face the street on the right.
    {
      type: 'lowSemi',
      edge: 4,
      footway: east,
      eaves: 5.2,
      ridge: 6.8,
      depth: 7.35,
      wall: 'brick:#a37962',
      cover: 'concrete:#594d43',
      rear: [2.45, 3.15, 'lean'],
      homes: [
        [
          'w172912818',
          'L',
          { crossing: 5.1, door: 2.2, garden: 'beds', drive: 'front', paint: '#603e32', paving: 'gravel' },
        ],
      ],
    },
    {
      type: 'infill',
      edge: [6, 0],
      footway: east,
      eaves: 5.1,
      ridge: 8.2,
      depth: 8,
      wall: 'gault:#c4aa85',
      gutter: '#443731',
      frame: '#4a3933',
      cover: 'concrete:#575356',
      front: [5.05, 6.9, 'gable'],
      rear: [2.65, 3.4, 'hip'],
      lower: [[0.86, 1.9, 3]],
      upperWindows: [
        [0.13, 1.25, 2],
        [0.86, 1.7, 2],
      ],
      porch: 'hood',
      homes: [
        [
          'w172912794',
          'R',
          { crossing: 5.25, door: 1.65, garden: 'open', drive: 'side', paving: 'block', paint: '#4c372b' },
        ],
      ],
    },
    {
      type: 'bungalow',
      edge: [4, 0],
      footway: east,
      eaves: 3.4,
      ridge: 5.1,
      wall: 'brick:#a46145',
      cover: 'plain:#7d4937',
      porch: 'hood',
      lower: [],
      front: { eaves: 3.1, ridge: 4.35, roof: 'hip', walls: { front: { lower: [[0.5, 2.95, 4]] } } },
      homes: [
        ['w172912786', 'R', { door: 1.15, garden: 'hedge', drive: 'front', paint: white, paving: 'concrete' }],
      ],
    },
    {
      type: 'detached',
      edge: 4,
      footway: east,
      eaves: 5.55,
      ridge: 7.7,
      depth: 11,
      wall: 'brick:#a17b5b',
      cover: tile,
      porch: 'gable',
      bay: { at: 0.76, wide: 3.25, top: 'hip' },
      lower: [[0.42, 2.35, 3]],
      upperWindows: [
        [0.18, 1.95, 3],
        [0.5, 1, 2],
        [0.76, 2.15, 3],
      ],
      rear: [2.65, 3.4, 'lean'],
      homes: [
        ['w172912827', 'L', { door: 1.45, garden: 'beds', drive: 'side', paving: 'gravel', paint: '#62463a' }],
      ],
    },
    {
      type: 'detached',
      edge: [5, 7],
      footway: east,
      eaves: 6.2,
      ridge: 8.3,
      depth: 6.7,
      wall: 'brick:#a47350',
      upper: cream,
      cover: tile,
      bay: false,
      front: [5.45, 6.9, 'hip'],
      rear: [5.15, 6.35, 'gable'],
      porch: 'hood',
      lower: [[0.35, 1.3, 2]],
      upperWindows: [
        [0.16, 1, 1],
        [0.36, 1.35, 2],
      ],
      homes: [
        ['w172912768', 'L', { door: 1.5, garden: 'open', drive: 'front', paving: 'block', paint: green }],
      ],
    },
    {
      type: 'lowSemi',
      edge: [4, 6],
      footway: east,
      wall: 'gault:#bea277',
      cover: 'concrete:#534d49',
      frame: '#574339',
      lower: [],
      upperWindows: [[0.19, 1.65, 2]],
      porch: 'recess',
      rear: [2.7, 3.6, 'hip'],
      drive: 'front',
      paving: 'gravel',
      homes: [
        [
          'w172912838',
          'L',
          {
            door: 1.65,
            eaves: 5.5,
            ridge: 7.3,
            depth: 9.8,
            front: [5.25, 6.5, 'hip'],
            garden: 'open',
            drive: 'none',
            paint: '#624639',
          },
        ],
        [
          'w172912764',
          'L',
          {
            door: 1.65,
            eaves: 5.1,
            ridge: 7,
            depth: 10.45,
            front: [5, 6.35, 'gable'],
            garden: 'beds',
            paint: '#385149',
            frame: white,
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: 4,
      footway: east,
      eaves: 5.1,
      ridge: 6.9,
      depth: 10.65,
      wall: 'brick:#a17457',
      cover: 'concrete:#5e5348',
      porch: 'hood',
      rear: [2.65, 3.55, 'hip'],
      homes: [
        [
          'w172912821',
          'L',
          {
            crossing: 4.95,
            door: 1.85,
            plot: 7,
            garden: 'open',
            drive: 'none',
            paving: 'block',
            paint: '#604132',
          },
        ],
      ],
    },

    // OSM assigns the three houses flanking the shared-use link to Bandon
    // Road. Turn the entrances towards the closed end of the road, leaving
    // the path open. The southern elevations look onto Huntingdon Road.
    {
      type: 'detached',
      edge: [0, 2],
      eaves: 5.45,
      ridge: 8.1,
      depth: 9.4,
      wall: 'brick:#874d3c',
      upper: cream,
      cover: 'plain:#674735',
      gutter: '#383c3a',
      porch: 'arch',
      bay: false,
      stack: 'both',
      glazing: 'bars',
      lower: [[0.86, 1.75, 3]],
      upperWindows: [
        [0.64, 1.3, 2],
        [0.85, 1.95, 3],
      ],
      front: { eaves: 2.9, ridge: 4.45, roof: 'hip', walls: { front: { lower: [[0.5, 2.85, 4]] } } },
      rear: [2.85, 4.45, 'hip'],
      homes: [
        [
          'w172912777',
          'C',
          {
            crossing: 2.48,
            door: 7.65,
            plot: 6.1,
            drive: 'none',
            garden: 'open',
            paving: 'gravel',
            paint: '#3f5749',
          },
        ],
      ],
    },
    {
      type: 'detached',
      edge: 3,
      eaves: 5.5,
      ridge: 8.3,
      depth: 6.45,
      wall: 'brick:#905845',
      upper: cream,
      cover: 'plain:#695146',
      gutter: '#383c3a',
      glazing: 'bars',
      porch: 'gable',
      bay: { at: 0.78, wide: 3.1, top: 'hip' },
      lower: [
        [0.13, 2.45, 3],
        [0.36, 2.1, 3],
      ],
      upperWindows: [
        [0.13, 2.1, 3],
        [0.36, 2, 3],
        [0.56, 1.25, 2],
        [0.78, 2.1, 3],
      ],
      rear: [2.7, 3.7, 'lean'],
      homes: [
        [
          'w923977838',
          'C',
          { door: 10.4, plot: 5.6, garden: 'open', drive: 'none', paving: 'block', paint: '#354e48' },
        ],
      ],
    },
    {
      type: 'detached',
      edge: [4, 6],
      eaves: 5.7,
      ridge: 8.2,
      depth: 9,
      wall: red,
      upper: cream,
      cover: 'plain:#664938',
      bay: false,
      porch: 'hood',
      lower: [[0.32, 1.45, 2]],
      upperWindows: [
        [0.13, 1.45, 2],
        [0.32, 1.4, 2],
      ],
      front: [5.3, 7, 'hip'],
      side: [2.8, 3.85, 'lean'],
      homes: [
        [
          'w374251738',
          'L',
          { door: 1.75, plot: 4.3, garden: 'open', drive: 'none', paving: 'gravel', paint: '#582d29' },
        ],
      ],
    },
  ],
} satisfies StreetStudy
