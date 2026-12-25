import type { StreetStudy } from '../streetStudies'

// Covent Garden from Mill Street to the drama studio at its closed end.
//
// Measured: eaves, ridges, chimneys and rear wings, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// Seen: 22 to 58 and Reuben House on geograph.org.uk 1162711 and 1162714 (about
// 2009), 6426583 and 6456046 (27 April 2020). Dates and door positions of 22 to 40
// from the Hicks Houses report, Mill Road History Society 20, 2024.
// https://capturingcambridge.org/wp-content/uploads/2024/04/HICKS_HOUSES_REPORT.pdf
// The Six Bells corner and the hall behind the end of the street in views of the
// 1970s on https://capturingcambridge.org/petersfield/covent-garden/
//
// Estimates: the four small houses and the offices on the east side north of Cross
// Street, 21 to 31, all backs and most door colours there. The map names tenants for
// two of the offices. No recent source confirms them, so they carry no name.
const brown = 'gault:#94846a',
  gault = 'gault:#ab9a76',
  slate = 'slate:#66686c',
  white = 'painted:#ebe8de'

export default {
  homes: [
    // 30 down to 22: early brown row with round door heads.
    {
      type: 'roundDoorRow',
      wall: brown,
      stackWall: brown,
      cover: slate,
      eaves: 5.4,
      ridge: 7,
      ridgeAt: 3,
      rearEaves: 4.8,
      outrigger: false,
      divider: 'wall',
      gardenWall: brown,
      homes: [
        [
          'w134817982',
          'LLLLL',
          {
            edge: 0,
            each: {
              0: { paint: '#31455c' },
              1: { paint: '#33493d' },
              2: { paint: '#31455c' },
              3: { paint: '#7b2d28' },
              4: { paint: '#33493d' },
            },
          },
        ],
      ],
    },
    // 40 to 32: three builds, white and straight on the pavement.
    {
      type: 'plainRow',
      wall: brown,
      stackWall: brown,
      cover: slate,
      coat: white,
      eaves: 6.2,
      ridge: 7.4,
      heads: [2.3, 5.1],
      tall: [1.4, 1.3],
      outrigger: false,
      homes: [
        [
          'w134817992',
          'LLRLR',
          {
            edge: 0,
            at: [4, 7, 10, 14.6],
            each: {
              0: { eaves: 5.9, ridge: 7.2, stack: 'far', paint: '#33493d' },
              1: { eaves: 5.4, ridge: 5.9, heads: [2.2, 4.7], stack: 'none', paint: '#31455c' },
              2: { eaves: 5.4, ridge: 5.9, heads: [2.2, 4.7], stack: 'none', paint: '#e2ded2' },
              3: {
                paint: '#7b2d28',
                upperWindows: [
                  [0.24, 0.8, 1],
                  [0.74, 0.8, 1],
                ],
              },
              4: {
                paint: '#33493d',
                upperWindows: [
                  [0.24, 0.8, 1],
                  [0.74, 0.8, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    // 50 to 42: plain white lintels and brick teeth under the eaves. The mapped front
    // leaves no room for the narrow walled strip of the photographs.
    {
      type: 'lintelRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 6.1,
      ridge: 7.7,
      dentil: gault,
      cogged: 'eaves',
      outrigger: { two: 5, eaves: 4.4, ridge: 5.4 },
      homes: [
        [
          'w134817975',
          'LRLRL',
          {
            edge: 0,
            at: [5.1, 9.7, 14.2, 18.8],
            each: {
              0: { paint: '#e2ded2', outrigger: { one: 2.5 } },
              1: { paint: '#b0762f' },
              2: { paint: '#e2ded2' },
              3: { paint: '#31455c' },
              4: { paint: '#8b9896' },
            },
          },
        ],
      ],
    },
    // 58 to 52: two houses under pale green paint, then two brown ones.
    {
      type: 'plainRow',
      wall: brown,
      stackWall: brown,
      cover: slate,
      eaves: 5.4,
      ridge: 7,
      heads: [2.2, 4.75],
      tall: [1.45, 1.4],
      panes: [4, 2],
      outrigger: false,
      depth: 5.9,
      rear: [4.6, 5.5, 'cross'],
      homes: [
        [
          'w134817984',
          'LRRL',
          {
            edge: 0,
            each: {
              0: { ridge: 7.6, coat: 'painted:#c9c7a4', doorStyle: 'half', paint: '#33493d', stack: 'door' },
              1: { ridge: 7.6, coat: 'painted:#c9c7a4', doorStyle: 'half', paint: '#33493d' },
              2: { lintel: 'render:#e4ded0', paint: '#e2ded2' },
              3: { lintel: 'render:#e4ded0', paint: '#e2ded2' },
            },
          },
        ],
      ],
    },
    // East side north of Cross Street.
    {
      type: 'lintelRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 5.6,
      ridge: 8,
      outrigger: false,
      homes: [
        ['w134817972', 'R', { edge: 2, roof: ['hip', 'gable'], paint: '#33493d', stack: 'door' }],
        ['w134817973', 'L', { edge: 2, coat: white, paint: '#31455c' }],
        [
          'w134817974',
          'R',
          {
            edge: 4,
            depth: 8.4,
            ridge: 7,
            rear: [4.4, 5.9, 'shed'],
            upperWindows: [[0.5, 0.95, 1]],
            paint: '#7b2d28',
          },
        ],
        [
          'w134817977',
          'L',
          {
            edge: 4,
            depth: 8.4,
            ridge: 7,
            rear: [4.4, 5.9, 'shed'],
            lower: [[0.72, 0.75, 1]],
            upperWindows: [[0.55, 0.85, 1]],
            paint: '#26282a',
          },
        ],
      ],
    },
    // 21 to 31: low early row behind small walled gardens.
    {
      type: 'plainRow',
      wall: brown,
      stackWall: brown,
      cover: slate,
      eaves: 4.9,
      ridge: 6.2,
      heads: [2.2, 4.35],
      tall: [1.4, 1.2],
      lintel: 'render:#e4ded0',
      arch: 'flat',
      garden: 'wall',
      divider: 'wall',
      gardenWall: brown,
      outrigger: false,
      homes: [
        [
          'w134818282',
          'RLRLRL',
          {
            edge: [3, 4],
            each: {
              0: { paint: '#33493d' },
              1: { coat: white, paint: '#31455c' },
              2: { paint: '#7b2d28' },
              3: { ridge: 5.7, coat: white, paint: '#26282a' },
              4: { ridge: 5.7, paint: '#e2ded2' },
              5: { ridge: 5.7, coat: white, paint: '#33493d' },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Reuben House, offices of the 1980s: black frame and glass to the street,
    // brown brick at the corner with a tall glazed box under the gable.
    [
      'w134818284',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.3,
        ridge: 6.9,
        wall: 'gault:#b08a5f',
        cover: slate,
        frame: '#26282a',
        trim: '#26282a',
        gutter: '#26282a',
        overhang: 0.5,
        walls: { 2: ['XXXXXXX', 'XXXXXdX'], 3: ['.'], 1: ['.'] },
        usual: ['w'],
        door: '#26282a',
        sizes: { X: [2.3, 2.35, 3] },
        canopy: 'none',
        add: [
          {
            at: [17.3, 17.9, 3.1, 4.6],
            type: 'oriel',
            above: 1.5,
            eaves: 5.6,
            wall: 'board:#26282a',
            walls: { 0: ['X'], 1: ['X'], 2: ['X'] },
            sizes: { X: [1.35, 3.7, 2] },
          },
        ],
        // Low brick bed along Cross Street.
        fences: [
          ['wall', [19, 0.6], [19, 7.3], 0.4],
          ['beds', [18.35, 0.9], [18.35, 7.1]],
        ],
      },
    ],
    // Office in a former workshop with its gable to the street.
    [
      'w134817989',
      'councilFlats',
      {
        front: 2,
        floors: 1,
        eaves: 4.4,
        ridge: 5.8,
        ridges: 'across',
        wall: white,
        cover: 'pantile:#8f5a43',
        frame: '#26282a',
        canopy: 'none',
        walls: { 2: ['wd'] },
        usual: ['w'],
        sizes: { w: [1.5, 1.5, 2] },
        door: '#26282a',
      },
    ],
    // Flat-roofed studio of two storeys behind it.
    [
      'w134817991',
      'councilFlats',
      {
        front: 1,
        floors: 2,
        eaves: 6.2,
        roof: 'flat',
        ridge: 6.2,
        parapet: 0.25,
        wall: gault,
        frame: '#26282a',
        trim: '#4a4d50',
        canopy: 'none',
        walls: { 1: ['WW', 'WD'] },
        usual: ['W'],
        door: '#26282a',
      },
    ],
    // Hut beside the cricket ground.
    [
      'w108047590',
      'store',
      { eaves: 3, wall: gault, walls: { 1: ['wLw'] }, usual: ['w'], sizes: { w: [1.2, 0.9, 2] } },
    ],
    // Hall of 1906 with a lower wing. Doors and their arch stand in the model of that ID.
    [
      'w108047600',
      'councilFlats',
      {
        front: 4,
        floors: 1,
        eaves: 5,
        ridge: 7.3,
        head: 3.4,
        wall: gault,
        cover: slate,
        gutter: '#2f3132',
        bars: [
          { at: [-5.75, 4.85, 0, 18.7], roof: 'gable', ridges: 'across', eaves: 5, ridge: 7.3 },
          { at: [-5.75, 4.85, 18.7, 23.75], roof: 'flat', eaves: 3 },
          { at: [-11.95, 0, -5.15, 0.95], roof: 'flat', eaves: 4.2 },
        ],
        walls: { 2: ['w.w.w'], 3: ['.'], 4: ['w'] },
        usual: ['w'],
        sizes: { w: [1.1, 1.9, 2] },
        lintel: 'brick:#94604c',
      },
    ],
  ],
} satisfies StreetStudy
