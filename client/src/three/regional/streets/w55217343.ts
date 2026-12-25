import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Barton Road between Archway Court and 79, and the west side of Grantchester Road
// down to 6. The street itself keeps its standard ribbon.
//
// Measured: eaves, ridges, front gables, wings and low parts, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Described: Cambridge Suburbs and Approaches, Barton Road, Architectural History
// Practice for the City Council, March 2009. Nos. 55A to 73 are detached and
// semi-detached houses of the early 20th century, 71 and 73 a red brick pair. No. 40
// is of the 1930s, brick, with a swept copper roof over its porch. No. 77 is recent,
// of red brick. West Cambridge Conservation Area Appraisal, 2011, on 38 to 42.
// The houses of Wolfson College have two rooms on the ground floor and four above:
// https://www.wolfson.cam.ac.uk/sites/default/files/2025-08/wolfson_accommodation_guide_2025-2026.pdf
//
// Seen: the end gable of 40 with its red tiles, https://www.geograph.org.uk/photo/6829486
// (no date noted). The white gables of 6 Grantchester Road, the flat roofs and pale frame of
// 4, and the pair with two bays across the road stand at the edges of sales
// photographs of 2A, https://www.rightmove.co.uk/properties/168223925 (about autumn 2025).
// That pair seems to have replaced the low house of the survey. Its place and height
// are estimates.
//
// Estimates: every other front. Doors, windows, bays, colours and gardens follow
// houses of the same years in Newnham.
const red = 'brick:#935d4a'
const cast = '#ebe8de'
const tiles = 'plain:#66473c'
/** The road axis to the hedge and to the back of the cycleway behind the north verge. */
const [north, cycleway] = [13.2, 12.7]

/** Large houses of about 1910. Brick, plain tiles, white casements over small panes. */
const edwardian: HomeChange = {
  wall: red,
  upper: red,
  cover: tiles,
  crest: '#7a4a3b',
  trim: cast,
  gutter: '#2f3132',
  stackWall: red,
  flatBacks: true,
  finial: '#7a4a3b',
  gables: [],
  garden: 'privet',
  gardenWall: red,
  drive: 'front',
  paving: 'gravel',
  bins: false,
}
/** Roughcast above brick, as many of these houses are. */
const roughcast: HomeChange = { ...edwardian, upper: 'render:#dfd9c8', sides: 'render:#dfd9c8', split: 2.8 }
/** Between the wars: brick, metal windows in small panes, tiled roof. */
const thirties: HomeChange = {
  wall: 'brick:#935d4a',
  upper: 'brick:#935d4a',
  cover: 'pantile:#7b4a3a',
  crest: '#7b4a3a',
  trim: cast,
  gutter: '#e4e2da',
  frame: '#eeece4',
  glazing: 'bars',
  flatBacks: true,
  stackWall: 'brick:#935d4a',
  porch: 'hood',
  doorStyle: 'panel',
  garden: 'hedge',
  drive: 'front',
  paving: 'gravel',
  bins: false,
}
const lime = 'render:#cfcac0'
/** House of a college with rooms for students: the same brick and tiles. */
const college: BlockOptions = {
  floors: 2,
  roof: 'hip',
  wall: 'brick:#935d4a',
  cover: 'pantile:#7b4a3a',
  crest: '#7b4a3a',
  trim: cast,
  gutter: '#e4e2da',
  frame: '#eeece4',
  glazing: 'bars',
  overhang: 0.4,
  canopy: 'slab',
  slab: '#dcd8cc',
  door: '#2f4a3e',
  stackWall: 'brick:#935d4a',
  sizes: { W: [1.9, 1.3, 4], w: [1.2, 1.25, 2], n: [0.6, 1.1, 1] },
}

export default {
  blocks: [
    // Chadwick House, 42 Barton Road. A store closes its east end.
    [
      'w117302165',
      'councilFlats',
      {
        ...college,
        front: 5,
        eaves: 5.9,
        ridge: 8.3,
        roof: 'gable',
        bars: [
          { at: [0, 14.3, 0, 8.3], eaves: 5.9, ridge: 8.3, roof: 'gable' },
          { at: [14.2, 16.5, 0, 3.9], roof: 'flat', eaves: 2.45, parapet: 0.1 },
        ],
        walls: {
          5: ['W.nn.W.', 'W.wD.WL'],
          4: ['.w.', '.w.'],
          3: ['w.w.w', 'W.n.W'],
          2: ['...', '.w.'],
          1: ['.', '.'],
          0: ['.', '.'],
        },
        stacks: [
          [1.2, 4.2, 3],
          [13, 4.2, 3],
        ],
      },
    ],
    // Williams House, 74 Barton Road. The south wing ends in a hip of its own.
    [
      'w117302489',
      'councilFlats',
      {
        ...college,
        front: 5,
        eaves: 5.9,
        ridge: 8.4,
        bars: [
          { edge: 3, deep: 8.2, eaves: 5.9, ridge: 8.4 },
          { edge: 1, deep: 7.5, eaves: 5.9, ridge: 7.6 },
        ],
        walls: {
          5: ['w.w', 'D.w'],
          0: ['.', '.'],
          1: ['W', 'W'],
          2: ['w.n.w', 'W...w'],
          3: ['w.n.w', 'w.d.W'],
          4: ['w.w', 'W.w'],
        },
        stacks: [[2.6, 4.2, 4]],
      },
    ],
    // 4 Grantchester Road: one floor behind pale piers, higher at the garden end.
    [
      'w1262962176',
      'boxFlats',
      {
        front: 2,
        floors: 1,
        roof: 'flat',
        eaves: 3,
        ridge: 3,
        parapet: 0.2,
        wall: lime,
        base: lime,
        upper: lime,
        top: undefined,
        trim: '#bdb8ad',
        frame: '#33373a',
        slab: '#bdb8ad',
        bars: [
          { at: [-0.1, 4.4, 0, 13], roof: 'flat', eaves: 3 },
          { at: [-4.2, 4.4, 13, 21.5], roof: 'flat', eaves: 3.5 },
        ],
        walls: {
          2: ['.d.'],
          3: ['..n..w..F..'],
          4: ['XXX'],
          5: ['FFF.'],
          0: ['w.n.w.'],
          1: ['.'],
        },
        door: '#3d4649',
        balcony: [1.2],
        roofLights: 6,
      },
    ],
  ],
  homes: [
    // 71 and 73. One broad gable stands over the party wall. Each house draws half of it.
    {
      type: 'roughcastVilla',
      ...edwardian,
      eaves: 6.4,
      ridge: 10.8,
      depth: 11.8,
      tall: [1.6, 1.5],
      bay: { at: 0.76, top: 'flat', wide: 2.7, apron: red, base: red, skirt: false },
      lower: [],
      upperWindows: [[0.48, 0.95, 1]],
      stack: 'far',
      homes: [
        [
          'w175292540',
          'R',
          {
            edge: 3,
            door: 4.7,
            rear: 3.6,
            loft: ['box'],
            add: [
              {
                at: [6.5, 9.72, -0.45, 0],
                under: [6.5, 12.94],
                wing: {
                  eaves: 7,
                  ridge: 10.3,
                  roof: 'gable',
                  wall: red,
                  walls: {
                    front: { lower: [[0.46, 1.9, 3]], upper: [[0.46, 1.9, 3]], gable: [[0.62, 0.9, 1]] },
                  },
                },
              },
            ],
          },
        ],
        [
          'w175292544',
          'L',
          {
            edge: 1,
            door: 4.85,
            add: [
              {
                at: [0, 3.22, -0.45, 0],
                under: [-3.22, 3.22],
                wing: {
                  eaves: 7,
                  ridge: 10.3,
                  roof: 'gable',
                  wall: red,
                  walls: {
                    front: { lower: [[0.54, 1.9, 3]], upper: [[0.54, 1.9, 3]], gable: [[0.38, 0.9, 1]] },
                  },
                },
              },
            ],
          },
        ],
      ],
    },
    // 67 and 69 mirror each other. The front range runs along the street, a higher one behind it
    // to the garden.
    {
      type: 'roughcastVilla',
      ...roughcast,
      eaves: 6,
      ridge: 9.2,
      depth: 7.3,
      side: false,
      rear: false,
      stack: 'door',
      homes: [
        [
          'w175292539',
          'R',
          {
            edge: 5,
            main: [0.8, 10.4],
            gables: [{ wide: 4.5, top: 9, wall: 'render:#dfd9c8', timber: '#4a3c33', window: [1.4, 3, 0.95] }],
            bay: { at: 0.72, skirt: true },
            add: [
              { at: [1.1, 8.4, 7.3, 16], wing: [5.8, 10.1, 'gable'] },
              { at: [8.4, 11.8, 10, 16], wing: 3.1 },
              { at: [-1.5, 0.8, 2.4, 7.3], wing: [2.6, 4.4, 'lean'] },
            ],
          },
        ],
        [
          'w175292536',
          'L',
          {
            edge: 5,
            main: [0, 9.6],
            gables: [{ wide: 4.5, top: 9, wall: 'render:#dfd9c8', timber: '#4a3c33', window: [1.4, 3, 0.95] }],
            bay: { at: 0.7, skirt: true },
            add: [
              { at: [2.6, 9.6, 7.3, 16.1], wing: [5.8, 9.9, 'gable'] },
              { at: [9.6, 11.5, 7.3, 11], wing: [5.8, 8.8, 'cross'] },
              { at: [9.6, 11.5, 3.9, 7.3], wing: 2.6 },
            ],
          },
        ],
      ],
    },
    // 63 and 65. A gable over the bay of each, beside the party wall.
    {
      type: 'roughcastVilla',
      ...roughcast,
      wall: red,
      eaves: 5.6,
      ridge: 9,
      depth: 10,
      bay: { wide: 2.6, skirt: true },
      gables: [{ wide: 3.9, top: 8.8, wall: 'render:#dfd9c8', timber: '#4a3c33', window: [1.2, 3, 0.9] }],
      stack: 'door',
      homes: [
        [
          'w175292545',
          'L',
          {
            edge: 3,
            rear: [
              [4.7, [4.7, 6.1, 'gable']],
              [9, 3.3],
            ],
          },
        ],
        ['w175292542', 'R', { edge: 3, rear: [4.7, 6.1, 'gable'] }],
      ],
    },
    // 59 and 61, under one wide gable.
    {
      type: 'roughcastVilla',
      ...edwardian,
      eaves: 5.8,
      ridge: 8.8,
      depth: 8.6,
      bay: false,
      lower: [],
      upperWindows: [[0.18, 0.9, 2]],
      porch: 'arch',
      loft: ['box'],
      stack: 'door',
      homes: [
        [
          'w175292554',
          'L',
          {
            edge: 3,
            rear: [4.9, 6.4, 'gable'],
            add: [
              {
                at: [2.2, 6.22, -0.5, 0],
                under: [2.2, 10.24],
                wing: {
                  eaves: 5.8,
                  ridge: 8.6,
                  roof: 'gable',
                  wall: 'render:#dfd9c8',
                  walls: { front: { lower: [[0.48, 2.2, 4]], upper: [[0.48, 2, 4]] } },
                },
              },
            ],
          },
        ],
        [
          'w175292537',
          'R',
          {
            edge: 3,
            rear: [
              [6.6, [5.2, 6.7, 'gable']],
              [9, 2.8],
            ],
            add: [
              {
                at: [0, 4.02, -0.5, 0],
                under: [-4.02, 4.02],
                wing: {
                  eaves: 5.8,
                  ridge: 8.6,
                  roof: 'gable',
                  wall: 'render:#dfd9c8',
                  walls: { front: { lower: [[0.52, 2.2, 4]], upper: [[0.52, 2, 4]] } },
                },
              },
            ],
          },
        ],
      ],
    },
    // 55 and 57, a pair under one long hipped roof with low rooms in front.
    {
      type: 'detached',
      ...roughcast,
      roof: 'hip',
      eaves: 6.3,
      ridge: 10.2,
      depth: 9.4,
      bay: false,
      glazing: 'top',
      porch: 'none',
      front: [2.9, 3.7, 'lean'],
      lower: [],
      upperWindows: [
        [0.07, 0.7, 1],
        [0.36, 1.7, 3],
        [0.8, 1.7, 3],
      ],
      stack: 'far',
      stackHigh: 1.3,
      // The two doors stand side by side, where the low rooms leave a gap.
      homes: [
        ['w175292551', 'R', { edge: [9, 11], door: 0.67, side: [3.4, 5.4, 'lean'] }],
        ['w175292546', 'L', { edge: [3, 9], door: 1, side: 3.3, footway: 6.25 }],
      ],
    },
    // 40 and the two houses east of Barton Close.
    {
      type: 'detached',
      ...thirties,
      footway: north,
      crossing: cycleway,
      bay: false,
      tall: [1.35, 1.2],
      lower: [
        [0.17, 1.8, 4],
        [0.83, 1.8, 4],
      ],
      upperWindows: [
        [0.17, 1.7, 4],
        [0.5, 0.9, 2],
        [0.83, 1.7, 4],
      ],
      homes: [
        [
          'w192972948',
          'C',
          {
            edge: 3,
            roof: 'gable',
            eaves: 5.9,
            ridge: 8.2,
            hood: 'zinc:#7fa08c',
            porch: 'gable',
            cover: 'pantile:#93503d',
            crest: '#93503d',
            stack: 'both',
            add: [{ at: [-2.6, 0, 0.6, 5.8], wing: { eaves: 2.5, garage: true } }],
          },
        ],
        [
          'w175888405',
          'C',
          {
            edge: [7, 3],
            roof: 'hip',
            eaves: 5.7,
            ridge: 7.4,
            front: [5.7, 7.2, 'hip'],
            lower: [],
            upperWindows: [[0.5, 1.1, 2]],
            stack: 'far',
          },
        ],
        [
          'w175888439',
          'R',
          {
            edge: [7, 3],
            door: 3.3,
            roof: 'hip',
            eaves: 5.8,
            ridge: 7.9,
            front: [5.8, 6.9, 'hip'],
            lower: [
              [0.1, 1.3, 3],
              [0.87, 1.9, 4],
            ],
            upperWindows: [
              [0.17, 1.7, 4],
              [0.87, 1.7, 4],
            ],
            add: [{ at: [12.8, 15.4, 1.2, 6.6], wing: { eaves: 2.5, garage: true } }],
          },
        ],
      ],
    },
    // 77, a large house of recent years. The front range crosses a deeper one.
    {
      type: 'detached',
      ...edwardian,
      wall: red,
      upper: red,
      roof: 'hip',
      eaves: 5.8,
      ridge: 8.7,
      depth: 7.2,
      bay: false,
      porch: 'none',
      side: false,
      rear: false,
      paving: 'block',
      homes: [
        [
          'w175888441',
          'L',
          {
            edge: 5,
            main: [0, 10.8],
            door: 1.3,
            gables: [{ wide: 5.2, at: 0.57, top: 8.5, wall: red, window: [1.2, 2, 1] }],
            lower: [
              [0.57, 2.6, 4],
              [0.9, 0.8, 1],
            ],
            upperWindows: [
              [0.57, 2.2, 3],
              [0.12, 0.9, 1],
              [0.9, 0.8, 1],
            ],
            front: { eaves: 5.6, ridge: 7.3, roof: 'gable', garage: true },
            add: [
              { at: [10.8, 13.8, 0, 6], wing: [5.6, 7.3, 'gable'] },
              { at: [2.2, 10.4, 7.2, 20.1], wing: [5.8, 8.9, 'gable'] },
              { at: [10.4, 13.9, 7.2, 15.5], wing: 3.6 },
            ],
          },
        ],
      ],
    },
    // 79, the east half of a pair of the 1920s.
    {
      type: 'baySemi',
      upper: 'render:#dfd9c8',
      wall: red,
      roof: 'gable',
      eaves: 5.6,
      ridge: 7.9,
      depth: 7.9,
      flatBacks: true,
      drive: 'front',
      garden: 'hedge',
      homes: [
        [
          'w192941361',
          'L',
          {
            edge: 3,
            rear: [
              [5.4, [5.6, 7.1, 'gable']],
              [9, 3.2],
            ],
          },
        ],
      ],
    },
    // Grantchester Road. No. 6 has white gables to the street and to the garden.
    {
      type: 'detached',
      road: 'w3997886',
      wall: 'render:#e6e2d6',
      upper: 'render:#e6e2d6',
      cover: 'plain:#5c4a40',
      crest: '#5c4a40',
      gutter: '#2f3132',
      flatBacks: true,
      roof: 'gable',
      eaves: 5.5,
      ridge: 8.2,
      depth: 7.6,
      bins: false,
      homes: [
        [
          'w176008984',
          'R',
          {
            edge: 2,
            gables: [{ wide: 4, top: 8, wall: 'render:#e6e2d6', window: [0.9, 2, 0.8] }],
            bay: { at: 0.7 },
            side: false,
            rear: false,
            add: [{ at: [5.6, 8.9, 7.6, 9.7], wing: [5.5, 7.2, 'gable'] }],
            garden: 'hedge',
            drive: 'front',
            paving: 'gravel',
          },
        ],
      ],
    },
    // Two houses built after the survey, on the ground of a lower one.
    {
      type: 'gabledVilla',
      road: 'w3997886',
      wall: 'brick:#a97c5f',
      upper: 'brick:#a97c5f',
      cover: 'plain:#5c4a40',
      crest: '#5c4a40',
      flatBacks: true,
      crested: false,
      finial: undefined,
      band: undefined,
      eaves: 5.7,
      ridge: 9.7,
      depth: 10.4,
      stack: 'none',
      frame: '#efeee8',
      lintel: 'render:#ddd8ca',
      porch: 'none',
      doorStyle: 'panel',
      paint: '#23272b',
      bay: {
        shape: 'square',
        top: 'flat',
        out: 0.35,
        wide: 3.2,
        lights: 3,
        paint: '#dfd9c8',
        base: 'render:#dfd9c8',
        apron: 'render:#dfd9c8',
        moulded: false,
        pier: 0.2,
      },
      gables: [{ wide: 4.4, top: 9.4, wall: 'brick:#a97c5f' }],
      upperWindows: [[0.16, 0.95, 1]],
      dormers: [{ at: 0.2, wide: 1.3, lights: 2, roof: 'gable', wall: 'render:#e6e2d6' }],
      garden: 'wall',
      gardenWall: 'brick:#a97c5f',
      drive: 'full',
      paving: 'block',
      bins: false,
      homes: [['w176009011', 'RL', { edge: 2 }]],
    },
  ],
} satisfies StreetStudy
