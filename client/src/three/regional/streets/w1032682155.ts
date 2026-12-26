import { doors, red } from '../canterburyParts'
import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Huntingdon Road north-east side, including the two returns to Marion
// Close. Council character survey (2009), pp. 17–19, on the change of
// scale from rows to wide garden plots with gables, stacks and casements.
// https://files.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-180/HUNTINGDON%20SAS.pdf
// OSM gives Huntingdon Road for the houses even where the closest frontage
// is on the side road. Heights follow the EA regional composite except for
// the L plan in the garden, the east wing at Marion Close and both garages.
// Detail, including access to the backland houses, is estimated. The small
// flat-roofed building west of the close has no reliable use or name.
const marion = 'w4076080'
const eastSide: BlockOptions = {
  roof: 'hip',
  cover: 'plain:#775045',
  wall: 'brick:#925741',
  gutter: '#3d3733',
  door: '#413b35',
  frame: '#e4dfd0',
  canopy: 'hood',
  bands: [[2.78, 0.18, 'brick:#7d4436']],
  sizes: { w: [1.23, 1.52, 2], W: [1.81, 1.52, 3] },
}
export default {
  homes: [
    // Small detached house first, then the large gable-fronted house
    // deeper in the garden. Keep their side drives and steps separate.
    {
      type: 'detached',
      edge: 3,
      crossing: 5.78,
      eaves: 5.5,
      ridge: 7.5,
      depth: 9.9,
      roof: 'half',
      wall: 'brick:#92523c',
      upper: 'dash:#d6ccbb',
      split: 2.95,
      stackWall: red,
      stackHead: 'corbel',
      stackIn: 2.95,
      cover: 'plain:#764b3c',
      glazing: 'top',
      panes: [2, 2],
      garden: 'hedge',
      paving: 'gravel',
      drive: 'side',
      bay: { shape: 'square', wide: 3.35, at: 0.68, lights: 4, top: 'hip' },
      upperWindows: [
        [0.23, 1.36, 2],
        [0.68, 2.35, 3],
      ],
      porch: 'lean',
      homes: [['w166944065', 'L', { paint: doors[3], door: 1.76 }]],
    },
    {
      type: 'detached',
      edge: 5,
      eaves: 6.1,
      ridge: 9.3,
      depth: 13,
      wall: 'brick:#834a39',
      cover: 'plain:#7b5746',
      stack: 'both',
      stackIn: 4.2,
      stackHead: 'corbel',
      stackHigh: 1.8,
      stackWall: red,
      garden: 'privet',
      plot: 9.6,
      // The longer approach beyond the privet is in huntingdonDrive.
      drive: 'side',
      paving: 'gravel',
      piers: 'cap',
      bay: { shape: 'canted', twin: true, at: 0.81, wide: 4, lights: 4, out: 0.92, storeys: 1, top: 'hip' },
      porch: 'recess',
      paint: '#5b4030',
      doorStyle: 'stained',
      gables: [{ at: 0.5, wide: 5.15, wall: 'dash:#e2d8c4', timber: '#463424', window: [1.36, 2] }],
      glazing: 'bars',
      panes: [2, 2],
      upperWindows: [
        [0.19, 2.88, 4],
        [0.39, 1.26, 2],
        [0.5, 1.26, 2],
        [0.61, 1.26, 2],
        [0.81, 2.88, 4],
      ],
      rear: [5.54, 7.79, 'gable'],
      flatBacks: true,
      homes: [['w161651900', 'C']],
    },
    // The deeper rectangular plan is screened from the main road by the
    // block in front. Put the entrance on the longer exposed side.
    {
      type: 'detached',
      edge: 0,
      road: marion,
      eaves: 5.4,
      ridge: 8,
      depth: 14.9,
      wall: 'brick:#95654d',
      upper: 'dash:#cfbf9f',
      split: 2.9,
      cover: 'plain:#665044',
      roof: 'hip',
      stack: 'both',
      stackWall: red,
      stackIn: 6.85,
      glazing: 'top',
      panes: [2, 1],
      gutter: '#4e463e',
      frame: '#efe9d9',
      flatBacks: true,
      porch: 'gable',
      garden: 'beds',
      plot: 1.82,
      crossing: 3.66,
      drive: 'none',
      paving: 'flags',
      bay: false,
      lower: [
        [0.08, 2.1, 3],
        [0.24, 2.6, 4],
        [0.39, 1.48, 2],
        [0.61, 1.48, 2],
        [0.76, 2.6, 4],
        [0.92, 2.1, 3],
      ],
      upperWindows: [
        [0.08, 2.1, 3],
        [0.24, 2.6, 4],
        [0.39, 1.48, 2],
        [0.5, 1.3, 2],
        [0.61, 1.48, 2],
        [0.76, 2.6, 4],
        [0.92, 2.1, 3],
      ],
      homes: [['w158294317', 'C', { paint: doors[1] }]],
    },
  ],
  blocks: [
    // Shared doors away from the tightest part of the junction. The two
    // wings on the east side almost touch along their party wall.
    // Fit the short walks to Marion Close. Extend the two longer ones
    // separately to the footways either side of its mouth.
    [
      'w158292040',
      'councilFlats',
      {
        front: 3,
        roof: 'hip',
        cover: 'plain:#6a483e',
        eaves: 5.2,
        ridge: 7,
        floors: 2,
        wall: 'brick:#a36847',
        upper: 'dash:#e2daca',
        gutter: '#3f3937',
        frame: '#eee8dc',
        door: '#364c3d',
        canopy: 'slab',
        walls: { 3: ['WwnwW', 'WwDwW'], 0: ['wwsw'], 1: ['WwwwwW'], 2: ['swws'] },
        paths: [
          [
            [8.75, 0],
            [8.75, -16.21],
          ],
        ],
      },
    ],
    [
      'w166944066',
      'store',
      {
        front: 0,
        floors: 2,
        eaves: 5.4,
        ridge: 5.4,
        wall: 'brick:#93674d',
        gutter: '#4b4542',
        parapet: 0.12,
        walls: { 0: ['nwn', 'sdw'], 1: ['ss'], 2: ['sw'], 3: ['.'] },
        door: '#454f54',
        frame: '#d9d1bf',
        paths: [
          [
            [4.05, 0],
            [4.05, -1.83],
          ],
        ],
      },
    ],
    [
      'w158284081',
      'councilFlats',
      {
        ...eastSide,
        front: 3,
        eaves: 7.5,
        ridge: 10,
        floors: 3,
        walls: { 3: ['www', 'Wdw'], 2: ['.'], 0: ['WnwW'], 1: ['wsw'] },
        gablets: [[3, 0.5, 4.65, 2.13]],
        gablePosts: true,
        paths: [
          [
            [5.15, 0],
            [5.15, -16.86],
          ],
        ],
      },
    ],
    [
      'w1421973108',
      'councilFlats',
      {
        ...eastSide,
        front: 6,
        eaves: 5.85,
        ridge: 7.98,
        floors: 2,
        walls: {
          0: ['.'],
          1: ['ss'],
          2: ['wWnw'],
          3: ['ws'],
          4: ['nwWw'],
          5: ['.'],
          6: ['WwnW', 'WwdW'],
          7: ['ns'],
        },
        bars: [{ at: [-12.82, 0.2, -3.21, 3.08], ridge: 7.5 }, { at: [-1.53, 12.69, -0.08, 8.55] }],
        paths: [
          [
            [7.88, 0],
            [7.88, -2.16],
          ],
        ],
      },
    ],
    ['w1421972116', 'store', { front: 0, wall: 'brick:#955845', garageDoor: '#676959', walls: { 0: ['GGG'] } }],
    ['w166944071', 'store', { front: 1, wall: 'brick:#8e5844', garageDoor: '#4b605f', walls: { 1: ['GGG'] } }],
  ],
} satisfies StreetStudy
