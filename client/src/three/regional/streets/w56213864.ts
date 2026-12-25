import type { StreetStudy } from '../streetStudies'

// Mowbray Road between Courtland Avenue and Hulatt Road, Queen Edith's, and the
// three homes behind it at the head of Courtland Avenue. All of it lies more
// than 100 m beyond the walk, so the homes drop their gardens and small parts.
//
// Measured: roof forms, heights and extensions, from the Environment Agency 1 m
// height survey of 2022. Its roofs stand about 4.5 m south of the map outlines
// on Mowbray Road and 2 m south on Courtland Avenue. The homes keep the map's.
// Seen in photographs: materials, bays, windows and stacks where a row says so.
// https://www.geograph.org.uk/photo/8216289 (December 2025, looking north)
// https://www.geograph.org.uk/photo/7893361 (October 2024, looking south)
// https://www.geograph.org.uk/photo/7749831 (April 2024, looking south)
// https://www.geograph.org.uk/photo/7660516 (November 2023, looking north)
// https://www.geograph.org.uk/photo/6964103 (September 2021, west side)
// https://www.geograph.org.uk/photo/1410853 (July 2009, Courtland Avenue)
// Door sides follow the pairs, and rear walls are estimates throughout.
export default {
  homes: [
    // West side. Plain brick pairs of the 1950s under one gabled roof, with two
    // short stacks. Upstairs a single wide window and a small one or none.
    {
      type: 'postWarSemi',
      edge: 0,
      depth: 7.8,
      wall: 'brick:#97654f',
      cover: 'concrete:#6b5e52',
      crest: '#62564c',
      hood: '#8a9094',
      stackWall: 'brick:#8f5a48',
      homes: [
        // The door stands beside the taller wing next door, with a small-paned
        // window over it (8216289). The survey has a lean-to at the other end.
        [
          'w177351272',
          'R',
          {
            depth: 6.4,
            glazing: 'bars',
            stack: 'none',
            door: 2.8,
            lower: [[0.53, 1.4, 2]],
            upperWindows: [
              [0.35, 0.9, 1],
              [0.64, 1.8, 3],
            ],
            add: [{ at: [0, 3, -2.3, 0], wing: [2.4, 3.2] }],
          },
        ],
        ['w172667463', 'R', { edge: 2, ridge: 7.4, stack: 'middle', rear: [5.3, 6.3, 'gable'] }],
        ['w177351293', 'L', { ridge: 7.4, loft: ['box'] }],
        // The strip along the north side is one storey high.
        [
          'w172667464',
          'R',
          {
            main: [-1, 5.2],
            side: 2.9,
            door: 2.1,
            stack: 'middle',
            add: [{ at: [2.4, 6.4, 7.8, 9.6], wing: 2.7 }],
          },
        ],
        [
          'w177351260',
          'L',
          {
            upperWindows: [
              [0.34, 2, 3],
              [0.8, 0.9, 1],
            ],
          },
        ],
        // Tiled front extension with a wide window and a brick porch (6964103).
        [
          'w172667567',
          'R',
          {
            edge: 2,
            stack: 'middle',
            porch: 'none',
            paint: '#7a2b24',
            lower: [[0.78, 1.8, 3]],
            upperWindows: [[0.58, 2.4, 4]],
            rear: [5.2, 6.1, 'gable'],
            add: [
              {
                at: [3, 5.5, -1.7, 0],
                wing: { eaves: 2.5, ridge: 3.6, walls: { front: { lower: [[0.5, 2, 2]] } } },
              },
              { at: [5.5, 7.2, -1.7, 0], wing: { eaves: 2.5, ridge: 3.6, open: 2.35 } },
            ],
          },
        ],
        ['w177351268', 'L', { lower: [[0.62, 2.4, 4]], upperWindows: [[0.55, 2.5, 4]] }],
      ],
    },
    // The same type on Courtland Avenue, where such pairs close the view with a
    // single stack (1410853).
    {
      type: 'postWarSemi',
      road: 'w4235909',
      edge: 2,
      ridge: 7.2,
      depth: 7.1,
      wall: 'brick:#97654f',
      cover: 'concrete:#6b5e52',
      crest: '#62564c',
      stackWall: 'brick:#8f5a48',
      homes: [
        ['w172667472', 'L'],
        ['w173453754', 'R', { main: [-1, 5.9], side: 2.6, door: 2.5 }],
        // Turned end-on, with the ridge running back from the road.
        [
          'w172667471',
          'R',
          { ridges: 'across', eaves: 5.4, ridge: 7, depth: 12, stack: 'none', porch: 'hood' },
        ],
      ],
    },
    // Larger rendered house joined to the brick one, with a hipped front, an old
    // tile roof and a tall buff stack (8216289). The survey has a second, lower
    // ridge along the back, which is left out.
    {
      type: 'detached',
      edge: 2,
      eaves: 5.5,
      ridge: 8.3,
      depth: 10.4,
      ridges: 'across',
      wall: 'render:#c9bf9f',
      cover: 'plain:#6e6459',
      crest: '#6e6459',
      stack: 'middle',
      stackWall: 'gault:#9f947c',
      bay: false,
      porch: 'hood',
      lower: [[0.6, 2.4, 4]],
      upperWindows: [
        [0.28, 1.1, 2],
        [0.7, 1.9, 3],
      ],
      homes: [['w177351274', 'L']],
    },
    // Hipped semi, the south half of a pair with w172667456. It has a loft box
    // level with the ridge and two-storey additions to the south and west. No
    // photograph shows its walls.
    {
      type: 'paleSemi',
      edge: 0,
      eaves: 5.5,
      ridge: 8.1,
      depth: 7.4,
      homes: [
        [
          'w177351258',
          'L',
          {
            loft: ['box'],
            add: [
              { at: [-2.2, 0, 1, 7.4], wing: { eaves: 5, ridge: 6.1 } },
              { at: [-2.2, 2.2, 7.4, 10.4], wing: [5, 6, 'gable'] },
              { at: [2.2, 7.4, 7.4, 10.2], wing: 3 },
            ],
          },
        ],
      ],
    },
    // Buff house with a grouped window over a leaded bay (7893361).
    {
      type: 'detached',
      homes: [
        [
          'w172667569',
          'R',
          {
            edge: 0,
            eaves: 5.3,
            ridge: 7.3,
            depth: 8.4,
            ridges: 'across',
            wall: 'dash:#c2a274',
            sides: 'brick:#a1694b',
            cover: 'plain:#5b4d44',
            crest: '#5b4d44',
            hood: 'slate:#8c9094',
            porch: 'gable',
            glazing: 'bars',
            sill: '#7a4236',
            stack: 'none',
            bay: { top: 'hip', wide: 2, at: 0.74, apron: 'render:#e9e7df', base: 'render:#e9e7df' },
            upperWindows: [
              [0.7, 1, 2],
              [0.54, 0.5, 1],
              [0.38, 1, 2],
            ],
          },
        ],
        // Gable towards the road, hip behind it. Walls not seen in a photograph.
        [
          'w172667572',
          'R',
          {
            edge: 0,
            eaves: 5.3,
            ridge: 7.5,
            depth: 9,
            ridges: 'across',
            roof: ['gable', 'hip'],
            wall: 'render:#ddd6c4',
            cover: 'plain:#65513f',
            crest: '#65513f',
            stack: 'none',
          },
        ],
      ],
    },
    // Large pair under a brown roof with one broad stack. Rounded bays with
    // weatherboards between the windows, and a plain white wall with a narrow
    // window beside the door (7893361, 7660516). The back is flat-roofed.
    {
      type: 'tallBaySemi',
      edge: 0,
      eaves: 5.5,
      ridge: 8.4,
      depth: 8.2,
      ridgeAt: 4.4,
      rear: 5.7,
      wall: 'render:#eceae3',
      quoins: 'render:#eceae3',
      cover: 'plain:#5a463b',
      crest: '#5a463b',
      stackWall: 'brick:#5f4a3f',
      stackBand: 'brick:#5f4a3f',
      pots: 5,
      porch: 'hood',
      bay: { shape: 'bow', wide: 2.6, lights: 4, apron: 'board:#8b8a84' },
      lower: [[0.34, 0.7, 1]],
      upperWindows: [],
      homes: [
        ['w172667573', 'R'],
        ['w177351286', 'L', { bay: { apron: 'board:#474542' } }],
      ],
    },
    // Red-tiled pair with a white gablet over each square bay and red-brick
    // corners (7660516). Low extensions cover the whole back.
    {
      type: 'tallBaySemi',
      edge: 2,
      eaves: 5.6,
      ridge: 8,
      depth: 8.2,
      rear: 2.9,
      wall: 'render:#eeece6',
      cover: 'plain:#94604a',
      crest: '#94604a',
      stackWall: 'brick:#6d5a4c',
      porch: 'hood',
      bay: { shape: 'square', wide: 2.1, lights: 2, top: 'gable', gable: 'render:#e6e2d6' },
      upperWindows: [[0.2, 0.8, 1]],
      homes: [
        ['w172667473', 'R'],
        ['w177351270', 'L', { edge: 0 }],
      ],
    },

    // East side. Hipped pair with brick corners.
    {
      type: 'tallBaySemi',
      edge: 2,
      ridge: 7.6,
      depth: 8.1,
      cover: 'plain:#67564a',
      crest: '#67564a',
      homes: [
        ['w172667518', 'L'],
        ['w177303046', 'R'],
      ],
    },
    // Red-brick pair with white bays and a buff stack (8216289). The south half
    // has a loft box and its own gable.
    {
      type: 'tallBaySemi',
      edge: 2,
      eaves: 5.5,
      ridge: 8.1,
      depth: 7.6,
      roof: ['hip', 'gable'],
      wall: 'brick:#96644e',
      quoins: 'brick:#96644e',
      cover: 'plain:#6a5a4b',
      crest: '#6a5a4b',
      stackWall: 'gault:#94826a',
      bay: { apron: 'render:#e9e7df', base: 'render:#e9e7df' },
      homes: [
        ['w177303045', 'L', { add: [{ at: [1.5, 5.5, 7.6, 9.6], wing: 2.6 }] }],
        ['w177303047', 'R', { edge: 4, loft: ['box'], rear: [2.7, 3.6] }],
      ],
    },
    // Two homes in one outline, white under red tiles with a gablet over each
    // bay (8216289). The survey has no set-back at the south front, and the main
    // ridge stands two thirds of the way back.
    {
      type: 'tallBaySemi',
      edge: [4, 0],
      fill: true,
      eaves: 5.3,
      ridge: 7.9,
      depth: 12,
      ridgeAt: 8,
      wall: 'render:#e8e4d3',
      cover: 'plain:#98634b',
      crest: '#98634b',
      stackWall: 'brick:#7d5a49',
      bay: { top: 'gable', gable: 'render:#eceae4' },
      homes: [
        [
          'w172667566',
          'LR',
          { each: { 1: { wall: 'render:#eceae4', porch: 'gable', loft: ['light', 'solar'] } } },
        ],
      ],
    },
    // Pair with gabled ends and loft boxes the whole way along the back. In
    // December 2025 it stood in scaffolding, so its bays follow its neighbours.
    {
      type: 'tallBaySemi',
      edge: 2,
      eaves: 5.5,
      ridge: 8.2,
      depth: 7.8,
      roof: 'gable',
      wall: 'dash:#ad9c84',
      cover: 'plain:#6a5a4b',
      crest: '#6a5a4b',
      loft: ['box'],
      homes: [
        ['w172667547', 'L', { add: [{ at: [2.4, 5, 7.8, 10], wing: 4.7 }] }],
        [
          'w177303048',
          'R',
          {
            add: [
              { at: [7.6, 10.2, 0.6, 7.8], wing: [2.5, 3.6] },
              { at: [2.6, 10.2, 7.8, 10.2], wing: 2.9 },
            ],
          },
        ],
      ],
    },
    // The outline runs 7 m out into the front garden, which the kit can only
    // draw as a low walled lawn. The house behind it has a red-brick front wing
    // and white sides, matched to photo 8216289 by position alone. The plan is
    // read from the back garden, so the street front is the first rear wing.
    {
      type: 'detached',
      homes: [
        [
          'w172927827',
          'L',
          {
            edge: 0,
            eaves: 5.4,
            ridge: 7.3,
            depth: 10.2,
            ridgeAt: 5.6,
            wall: 'render:#e7e4da',
            cover: 'plain:#52473f',
            crest: '#52473f',
            frame: '#54443a',
            bay: false,
            porch: 'none',
            stack: 'none',
            lower: [[0.6, 1.8, 3]],
            rear: [
              [
                3.2,
                {
                  eaves: 5.4,
                  ridge: 6.9,
                  roof: 'hip',
                  wall: 'brick:#93604a',
                  walls: {
                    rear: {
                      door: 0.86,
                      lower: [
                        [0.25, 2.2, 3],
                        [0.62, 1.2, 2],
                      ],
                      upper: [
                        [0.25, 1.8, 3],
                        [0.72, 0.9, 2],
                      ],
                    },
                  },
                },
              ],
              [9, { eaves: 0.6, wall: 'render:#e4e2da', cover: 'felt:#2c3420', walls: { rear: {} } }],
            ],
          },
        ],
      ],
    },
    // Rendered pairs of about 1930 with low bays under flat hoods, two narrow
    // windows upstairs, dark tiles, black downpipes and red stacks (7749831,
    // 7660516).
    {
      type: 'paleSemi',
      edge: 2,
      eaves: 5.5,
      depth: 8.4,
      wall: 'render:#e3dcc8',
      cover: 'concrete:#4c4641',
      crest: '#4c4641',
      gutter: '#2f3132',
      hood: '#4d4b48',
      upperWindows: [
        [0.24, 0.75, 1],
        [0.7, 0.75, 1],
      ],
      homes: [
        [
          'w177306012',
          'L',
          {
            add: [
              { at: [-2.6, 0, 0, 8.4], wing: 3 },
              { at: [-2.6, 4.4, 8.4, 11.4], wing: [2.6, 3.5] },
            ],
          },
        ],
        ['w177306013', 'R', { edge: 6, wall: 'render:#e8dda9', side: [2.3, 3.4], rear: 2.9 }],
        // White, with a grey side wall and a garage between it and the next pair.
        ['w172927776', 'L', { ridge: 8.3, depth: 7.6, wall: 'render:#eae8e1', sides: 'render:#bfc0bb' }],
        [
          'w177306014',
          'R',
          {
            ridge: 8.3,
            depth: 7.6,
            wall: 'render:#eae8e1',
            add: [
              {
                at: [4.9, 7.2, 1.5, 7.2],
                wing: { eaves: 2.3, garage: true, wall: 'brick:#7d5546' },
              },
            ],
          },
        ],
        ['w172927749', 'L', { eaves: 5.4, depth: 8.5, wall: 'render:#cdc9bb' }],
        ['w172927771', 'R', { eaves: 5.4, depth: 8.5, wall: 'render:#d6d0be' }],
      ],
    },
  ],
} satisfies StreetStudy
