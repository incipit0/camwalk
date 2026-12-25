import type { StreetStudy } from '../streetStudies'

// Mowbray Road, Queen Edith's, from the Perne Road roundabout to the footpath to
// Hulatt Road, with the three homes behind it at the head of Courtland Avenue.
// The nearest home stands 57 m beyond the walk and the last one 330 m, so they
// drop their gardens and small parts.
//
// Measured: roof forms, heights, stacks, dormers and extensions, from the
// Environment Agency 1 m height survey flown on 11 December 2019. Its roofs stand
// 2 to 5 m south of the map outlines, so extensions are placed from the houses.
// The homes keep the map's place. Seen in photographs: materials, bays, windows
// and stacks where a row says so.
// https://www.geograph.org.uk/photo/998663 (October 2008, top of the road, east side)
// https://www.geograph.org.uk/photo/7321153 (October 2022, top of the road, west side)
// https://www.geograph.org.uk/photo/8216289 (December 2025, looking north)
// https://www.geograph.org.uk/photo/7893361 (October 2024, looking south)
// https://www.geograph.org.uk/photo/7749831 (April 2024, looking south)
// https://www.geograph.org.uk/photo/7660516 (November 2023, looking north)
// https://www.geograph.org.uk/photo/6964103 (September 2021, west side)
// https://www.geograph.org.uk/photo/1410853 (July 2009, Courtland Avenue)
// https://www.geograph.org.uk/photo/5693007 (February 2018, looking north)
// https://www.geograph.org.uk/photo/3296569 (January 2013, looking south)
// https://www.geograph.org.uk/photo/5348397 (April 2017, looking south)
// https://www.geograph.org.uk/photo/5170523 (October 2016, looking north)
// https://www.geograph.org.uk/photo/795552 (April 2008, looking north)
// https://www.geograph.org.uk/photo/7905589 (October 2024, looking north)
// https://www.geograph.org.uk/photo/7714534 (February 2024, looking north)
// Door sides follow the pairs. Rear walls, door colours and any colour noted
// below are estimates throughout.
const brick = 'brick:#6f4e42'
/** The same render from the ground to the eaves, without corner bricks. */
const plain = (colour: `render:#${string}`) => ({ wall: colour, upper: colour, quoins: false as const })

export default {
  // Limes on both verges, 6.4 m from the middle of the road. The survey shows
  // where they stand. In its bare crowns the thin ones read too low. Those are
  // drawn 9.5 m high, and the first two on each side follow photographs:
  // https://www.geograph.org.uk/photo/7781379 (25 May 2024, east side)
  // https://www.geograph.org.uk/photo/7321153 (25 October 2022, west side)
  // The survey also has a dense tree in a garden on each side, which are left out.
  limes: [
    [2, 56.8, 6.4, 11],
    [2, 25.3, 6.4, 9.5],
    [1, 182.1, 6.4, 9.5],
    [1, 146.6, 6.4, 9.5],
    [1, 115.1, 6.4, 9.5],
    [1, 77.1, 6.4, 9.5],
    [1, 43.1, 6.4, 9.5],
    [1, 12.6, 6.4, 11.5],
    [0, 150.1, 6.4, 9.5],
    [0, 122.1, 6.4, 9.5],
    [0, 93.1, 6.4, 9.5],
    [0, 42.1, 6.4, 9.5],
    [0, 12.1, 6.4, 9.5],
    [2, 41.8, -6.4, 11],
    [2, 5.8, -6.4, 11],
    [1, 162.1, -6.4, 12.5],
    [1, 129.1, -6.4, 10.5],
    [1, 58.1, -6.4, 9.5],
    [1, 25.1, -6.4, 9.5],
    [0, 169.6, -6.4, 13],
    [0, 138.6, -6.4, 10.5],
    [0, 111.1, -6.4, 11.5],
    [0, 70.1, -6.4, 9.5],
    [0, 55.1, -6.4, 9.5],
    [0, 25.6, -6.4, 9.5],
  ],
  homes: [
    // The top of the road. New flats, one block over two outlines on the site of an older pair.
    // https://www.geograph.org.uk/photo/7649535 (12 November 2023). Heights and
    // the depth of 9 m are from the council report on 17/1615/FUL (25 April
    // 2018). The survey still shows the old pair. The outlines run 2 m deeper,
    // which is drawn as a low terrace. Each half has half of the small gable.
    {
      type: 'newGabled',
      edge: 0,
      eaves: 5.1,
      ridge: 9.5,
      depth: 9,
      rear: { eaves: 0.55, roof: 'flat', cover: 'felt:#8f8b83', walls: { rear: {} } },
      cover: 'slate:#50545c',
      crest: '#4b5058',
      wall: 'gault:#c0b196',
      trim: '#33363a',
      gutter: '#2c2f32',
      porch: 'none',
      doorStyle: 'tall',
      paint: '#33373b',
      lower: [[0.72, 1.55, 2]],
      upperWindows: [[0.72, 1.55, 2]],
      homes: [
        [
          'w177351283',
          'R',
          {
            roofLights: [0.29, 0.52, 0.75],
            add: [
              {
                at: [5.07, 6.67, -0.25, 0],
                wing: {
                  eaves: 5.1,
                  ridge: 6.35,
                  roof: 'shed',
                  walls: { front: { upper: [[0.55, 0.72, 1]], door: 0.55 } },
                },
              },
            ],
          },
        ],
        [
          'w172667454',
          'L',
          {
            roofLights: [0.45],
            add: [
              {
                at: [0, 1.6, -0.25, 0],
                wing: {
                  eaves: 5.1,
                  ridge: 6.35,
                  roof: 'shed',
                  walls: { front: { upper: [[0.45, 0.72, 1]], lower: [[0.4, 1, 1]] } },
                },
              },
            ],
          },
        ],
      ],
    },
    // Pair with red-brown pantiles, pebbledash and one tiled canopy on brick ends.
    // https://www.geograph.org.uk/photo/7425841 (7 March 2023)
    {
      type: 'paleSemi',
      edge: 0,
      eaves: 5.4,
      ridge: 8.3,
      depth: 8.8,
      cover: 'pantile:#634334',
      crest: '#634334',
      hood: 'pantile:#744935',
      wall: 'brick:#7f5143',
      upper: 'dash:#a5916f',
      sides: 'dash:#a5916f',
      quoins: 'brick:#7f5143',
      porch: 'lean',
      stackWall: 'brick:#7a4c3f',
      paint: '#eceae4',
      bay: { wide: 2.1 },
      upperWindows: [
        [0.2, 0.75, 1],
        [0.66, 1.4, 3],
      ],
      homes: [
        ['w177351262', 'L'],
        ['w172667510', 'R'],
      ],
    },
    // Large white house. The survey shows a slope to the road, a flat top at
    // ridge level and a lower two-storey wing behind. Windows are estimates.
    {
      type: 'detached',
      edge: 2,
      eaves: 5.6,
      ridge: 8.5,
      depth: 11.6,
      ridgeAt: 5.2,
      rearEaves: 8.4,
      roof: 'half',
      wall: 'render:#e9e7df',
      cover: 'plain:#4d423b',
      crest: '#463b35',
      rear: [5.5, 6.9, 'hip'],
      porch: 'arch',
      bay: { storeys: 2, wide: 2.8 },
      lower: [[0.45, 2.1, 3]],
      upperWindows: [
        [0.1, 0.9, 1],
        [0.45, 2.1, 3],
      ],
      homes: [['w172667480', 'L']],
    },
    // White pair with a cream side wall. The south half ends in a gable with a
    // box dormer at the back. Bay form is an estimate.
    {
      type: 'tallBaySemi',
      eaves: 5.5,
      ridge: 8.1,
      depth: 8.5,
      sides: 'render:#d9cba6',
      crest: '#5c463b',
      homes: [
        ['w177303050', 'L', { edge: 2, add: [{ at: [0.4, 4.8, 8.5, 11.5], wing: 2.9 }] }],
        [
          'w177303049',
          'R',
          {
            edge: 4,
            roof: 'gable',
            loft: ['box'],
            lower: [[0.44, 1.2, 2]],
            upperWindows: [
              [0.15, 0.95, 1],
              [0.44, 1.2, 2],
            ],
            rear: [5.2, 6.4, 'hip'],
            add: [{ at: [2.4, 8.6, 12, 15.4], wing: 2.9 }],
          },
        ],
      ],
    },
    // Pair with a small gable over each bay.
    {
      type: 'tallBaySemi',
      edge: 2,
      eaves: 5.3,
      ridge: 7.8,
      depth: 7.7,
      bay: { top: 'gable' },
      crest: '#5c463b',
      homes: [
        ['w177303051', 'L', { rear: [4.5, 5.7, 'hip'] }],
        ['w177303052', 'R', { add: [{ at: [4.4, 7.2, 7.7, 10.6], wing: [5.1, 6.4, 'hip'] }] }],
      ],
    },
    // White over brick, with a hipped wing towards the road. The survey carries
    // the back 4 m further west than the outline.
    {
      type: 'detached',
      edge: [0, 2],
      eaves: 5.4,
      ridge: 7.2,
      depth: 5.7,
      front: [5.4, 7.2, 'hip'],
      wall: 'brick:#80574a',
      upper: 'render:#ebe9e2',
      split: 2.5,
      sides: 'render:#ebe9e2',
      cover: 'plain:#453d38',
      crest: '#443a35',
      door: 5.1,
      porch: 'hood',
      bay: false,
      homes: [['w172667552', 'L', { add: [{ at: [0, 6.6, 5.7, 9.6], wing: [5.4, 7, 'hip'] }] }]],
    },
    // Bungalow and outbuildings in the back gardens. Only the survey shows
    // them. Walls, doors and windows are estimates.
    {
      type: 'bungalow',
      edge: 3,
      eaves: 3.3,
      ridge: 6.4,
      roof: 'gable',
      garden: 'none',
      homes: [['w172667490', 'C', { add: [{ at: [0.4, 4.6, -1.6, 0], wing: [2.3, 2.8, 'lean'] }] }]],
    },
    {
      type: 'garage',
      edge: 0,
      doorStyle: 'plank',
      homes: [
        ['w172667532', 'L', { eaves: 3.2, ridge: 3.4 }],
        ['w172667459', 'C', { eaves: 2.9, ridge: 2.9, doorStyle: 'garage' }],
      ],
    },

    // West side between Courtland Avenue and Hulatt Road. Plain brick pairs of the
    // 1950s under one gabled roof, with two short stacks. Upstairs a single wide
    // window and a small one or none.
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
    // Hipped pair. The south half has a loft box level with the ridge and
    // two-storey additions to the south and west. No photograph shows either, so
    // the finish is an estimate by type.
    {
      type: 'paleSemi',
      edge: 0,
      eaves: 5.5,
      ridge: 8.1,
      depth: 7.4,
      homes: [
        [
          'w172667456',
          'R',
          {
            add: [
              { at: [6.4, 8.9, 1.4, 7], wing: 2.6 },
              { at: [0.3, 6.2, 7.4, 10], wing: 2.7 },
            ],
          },
        ],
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
    // Buff house with a grouped window over a leaded bay (7893361). Its north side has
    // the same finish as the front (6964102, 6964103).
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
      quoins: false,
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

    // The same stretch, east side. Hipped pair with brick corners.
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
    // The outline runs 7 m out into the front garden, where the survey has open
    // ground. The house behind it has a red-brick front wing and white sides,
    // matched to photo 8216289 by position alone. The plan is read from the back
    // garden, so the street front is the first rear wing. The photo also shows the
    // brown frames and eaves. The place of the front door is an estimate.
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
            trim: '#54443a',
            gutter: '#3a302a',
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
              [9, false],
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

    // East side from the terraces to the footpath. Long terrace, eight homes. The
    // survey has a stack on every other party wall and the bays stand in pairs
    // below them, which gives the count. The bays have small tiled roofs with dark
    // brick above (5693007, 3296569).
    {
      type: 'hoodedRow',
      edge: 2,
      eaves: 5.5,
      ridge: 8.3,
      depth: 7.7,
      wall: brick,
      sides: 'render:#d9d3c5',
      quoins: 'brick:#8f5a49',
      cover: 'concrete:#62554b',
      crest: '#5b4e45',
      stackWall: 'brick:#7d5647',
      pots: 6,
      gutter: '#4a4744',
      panels: brick,
      upperWindows: [
        [0.2, 0.9, 2],
        [0.66, 1.5, 3],
      ],
      homes: [
        [
          'w172927770',
          'LRLRLRLR',
          {
            each: {
              // The first four from the north follow the photograph of 2018.
              0: {
                upper: 'render:#cdc5b4',
                add: [{ at: [0, 3, 7.7, 13], wing: [3, 3.9] }],
              },
              1: { upper: 'render:#ebe9e3', porch: 'glazed', cover: 'concrete:#695a4e' },
              2: {
                wall: 'render:#d8cdb3',
                upper: 'render:#d8cdb3',
                sill: '#7c4a3d',
                loft: ['box', 'light'],
                cover: 'concrete:#5a5049',
                add: [{ at: [0.7, 5.5, 7.7, 11.5], wing: 3 }],
              },
              3: { upper: 'render:#ebe8e1', add: [{ at: [0.3, 5.5, 7.7, 11], wing: 3 }] },
              // The south half follows the photographs of 2013 and 2017.
              4: { upper: 'render:#dccbb6', cover: 'concrete:#66584d' },
              5: { upper: 'render:#e9e6dd', add: [{ at: [0.8, 5.5, 7.7, 11], wing: 3 }] },
              6: { upper: 'render:#c9bd84' },
              7: { upper: 'render:#d2bfa4', cover: 'concrete:#5d5149' },
            },
          },
        ],
      ],
    },

    // Two shallow rows of four. Each pair of bays stands on a part which comes
    // forward under its own hip with a stack on the party wall, and the doors
    // are in the plain wall beside it (survey, 5170523).
    {
      type: 'hoodedRow',
      eaves: 5.3,
      ridge: 7.3,
      cover: 'concrete:#62554b',
      crest: '#5b4e45',
      stackWall: 'brick:#7d5647',
      gutter: '#4a4744',
      hood: '#4b433d',
      lower: [],
      upperWindows: [[0.2, 0.7, 1]],
      // The kit places bays on the main wall, so these reach through the part
      // in front of it.
      bay: { shape: 'square', wide: 2.1, top: 'hood', at: 0.81 },
      homes: [
        // North row. The outline lacks the forward parts. The photograph of 2018
        // shows its south end. The survey has a two-storey addition behind that
        // end and a long garage behind the addition.
        [
          'w172927825',
          'LRLR',
          {
            edge: 4,
            depth: 6.26,
            bay: { out: 2.2 },
            each: {
              0: {
                ...plain('render:#e4e0d5'),
                add: [
                  {
                    at: [3.7, 10.8, -1.6, 0],
                    wing: {
                      eaves: 5.3,
                      ridge: 7.6,
                      roof: 'hip',
                      walls: {
                        front: {
                          upper: [
                            [0.27, 0.95, 2],
                            [0.73, 0.95, 2],
                          ],
                        },
                      },
                    },
                  },
                ],
              },
              1: { ...plain('render:#e4e0d5') },
              // The two homes at the south end share the second forward part. Only the last
              // home is yellow, with its half of that part.
              2: {
                ...plain('render:#d9d2c5'),
                add: [
                  {
                    at: [3.7, 7.28, -1.6, 0],
                    under: [3.7, 10.8],
                    wing: {
                      eaves: 5.3,
                      ridge: 7.6,
                      roof: 'hip',
                      walls: { front: { upper: [[0.54, 0.95, 2]] } },
                    },
                  },
                ],
              },
              3: {
                ...plain('render:#cdbf7e'),
                add: [
                  {
                    at: [0, 3.52, -1.6, 0],
                    under: [-3.58, 3.52],
                    wing: {
                      eaves: 5.3,
                      ridge: 7.6,
                      roof: 'hip',
                      walls: { front: { upper: [[0.46, 0.95, 2]] } },
                    },
                  },
                ],
                rear: [
                  [2.4, [5.2, 6.4, 'hip']],
                  [9, [2.7, 3.3, 'gable']],
                ],
              },
            },
          },
        ],
        // South row, whose outline shows both forward parts.
        [
          'w177306020',
          'LRLR',
          {
            edge: [6, 0],
            depth: 5.9,
            at: [7.5, 14.8, 21.5],
            bay: { out: 2.5 },
            front: {
              eaves: 5.3,
              ridge: 7.7,
              roof: 'hip',
              walls: { front: { upper: [[0.5, 0.95, 2]] } },
            },
            each: {
              0: { ...plain('render:#e7e5de'), add: [{ at: [3.6, 7.2, 5.9, 9.4], wing: 2.9 }] },
              1: { ...plain('render:#dcd6c8'), add: [{ at: [0.3, 6, 5.9, 8.9], wing: 2.9 }] },
              2: { ...plain('render:#d3ccbc') },
              3: { ...plain('render:#cdc6b5') },
            },
          },
        ],
      ],
    },

    // Three hipped pairs of about 1930 with one stack each. The bays meet at
    // the party wall under flat dark hoods, and each home has two narrow
    // casements upstairs (5170523, 7905589).
    {
      type: 'paleSemi',
      edge: 2,
      eaves: 5.5,
      ridge: 8.4,
      depth: 8.1,
      cover: 'concrete:#64554b',
      crest: '#5f4f45',
      gutter: '#c9c5ba',
      hood: '#45474a',
      bay: { top: 'hood', wide: 2.2 },
      upperWindows: [
        [0.24, 0.75, 1],
        [0.68, 0.9, 2],
      ],
      homes: [
        ['w172927753', 'L', { wall: 'render:#e8e7e1', stackWall: 'gault:#b3a07c' }],
        // Buff pebbledash. The survey has something 2.3 m high along its south
        // side, where the photograph of 2016 shows a side garage.
        [
          'w172927787',
          'R',
          {
            wall: 'dash:#b3a07c',
            stackWall: 'gault:#b3a07c',
            add: [{ at: [5.75, 7.8, 0.5, 6.8], wing: { eaves: 2.4, garage: true } }],
          },
        ],
        // Both cream in the photograph of 2008.
        [
          'w172927733',
          'L',
          {
            ridge: 8.2,
            depth: 7.7,
            wall: 'render:#e2dbc6',
            add: [{ at: [0.3, 5.2, 7.7, 11.6], wing: [2.8, 3.4] }],
          },
        ],
        // The loft box with its brown side is in the photograph of 2024.
        [
          'w172927768',
          'R',
          {
            ridge: 8.2,
            depth: 7.7,
            wall: 'render:#e6e0cf',
            loft: ['box'],
            add: [
              { at: [0.3, 5.9, 7.7, 13], wing: 3.1 },
              { at: [5.95, 7.4, 1, 7.7], wing: 2.9 },
            ],
          },
        ],
        ['w172927731', 'L', { depth: 7.4, wall: 'dash:#cdbd94' }],
        ['w172927723', 'R', { depth: 7.4, wall: 'render:#efeeea' }],
      ],
    },

    // Rendered house with plain gables and a timber hood near the middle
    // (7905589, 7714534). The addition beside its south gable is in the second
    // photograph and in the survey. Its ridge height is read from the picture.
    {
      type: 'cottage',
      edge: 2,
      eaves: 5.4,
      ridge: 8.3,
      depth: 8.7,
      wall: 'render:#e6decb',
      cover: 'concrete:#67594c',
      crest: '#5f5146',
      gutter: '#e3e0d8',
      porch: 'gable',
      hood: 'plain:#6b5a4a',
      door: 5.3,
      doorStyle: 'plank',
      paint: '#7a5236',
      stack: 'none',
      lower: [
        [0.15, 1, 2],
        [0.82, 1.3, 3],
      ],
      upperWindows: [
        [0.15, 1, 2],
        [0.5, 1, 2],
        [0.85, 1.3, 3],
      ],
      homes: [
        [
          'w172927778',
          'C',
          {
            walls: { right: { lower: [[0.17, 0.6, 1]] } },
            add: [
              {
                at: [11.4, 13.4, 3.4, 8.7],
                wing: {
                  eaves: 5.3,
                  ridge: 7.2,
                  roof: 'gable',
                  walls: { front: { upper: [[0.5, 0.8, 2]] }, right: {} },
                },
              },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
