import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// No. 5 Chapel Street and the 1963 Chesterton Towers gardens.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2017%20-%20CHESTERTON%20CONSERVATION%20AREA%20APPRAISAL_2.pdf
// 2009, §§6.1.18–19 and appendix 2. Gault, the round doorway and hipped tile
// roof are recorded at the junction. EA 2022 composite and OSM levels fix
// the height of the three staggered blocks. Brick colour, garage bays, stair
// positions, fenestration and balcony dimensions are estimates.
// Garden views show recessed balconies, white boards and amber brick.
// https://alto2-live.s3.amazonaws.com/-NcvpeeQkXR7MS1L3zpTaNK_h7M/8jJZjmwrz52WGETBNFhsED5PAyM/Brochure/%5B0%5D/EL8xP0LrP0mNnySYBj4wiQ.pdf#page=4
const towers = {
  floors: 3,
  roof: 'flat',
  parapet: 0.189,
  overhang: 0.115,
  cover: 'felt:#6c6a67',
  wall: 'gault:#bc9e76',
  trim: '#ded9ca',
  panel: 'board:#625044',
  finishes: { p: 'board:#e5e3da' },
  bands: [
    [2.62, 0.127, 'render:#d6d2c7'],
    [5.25, 0.127, 'render:#d6d2c7'],
  ],
  glazing: 'top',
  frame: '#ece9db',
  slab: '#c6b8a5',
  rail: '#edece3',
  balcony: [0.97],
  canopy: 'slab',
  pitch: 3.25,
  usual: ['Ww', 'ww'],
  sizes: { W: [2.23, 1.48, 3] },
} satisfies BlockOptions

export default {
  tarmac: true,
  footway: 1.31,
  homes: [
    {
      type: 'roundDoorRow',
      edge: 3,
      eaves: 6.49,
      ridge: 8.56,
      depth: 6.37,
      wall: 'gault:#ab997a',
      roof: 'hip',
      cover: 'plain:#77574a',
      garden: 'paved',
      outrigger: false,
      panes: [3, 2],
      lower: [
        [0.109, 1.23, 1],
        [0.291, 1.31, 1],
        [0.718, 1.31, 1],
        [0.891, 1.23, 1],
      ],
      upperWindows: [
        [0.109, 1.23, 1],
        [0.291, 1.31, 1],
        [0.502, 1.18, 1],
        [0.718, 1.31, 1],
        [0.891, 1.23, 1],
      ],
      porch: 'round',
      doorHead: 'render:#e5d9c3',
      dentil: 'gault:#c4af85',
      cogged: 'eaves',
      stack: 'both',
      paint: '#283e36',
      homes: [['w878027597', 'C']],
    },
  ],
  blocks: [
    // East of the medieval tower, then the two blocks across the lawn.
    [
      'w131311024',
      'councilFlats',
      {
        ...towers,
        front: 8,
        eaves: 8.3,
        ridge: 8.3,
        walls: {
          5: ['RW', 'Fw'],
          6: ['wPW', 'wWw'],
          8: ['WgW', 'WDW'],
          9: ['WwW'],
          10: ['WPw'],
          11: ['RW', 'Fw'],
          12: ['wPW'],
          13: ['WwW'],
          14: ['WRW', 'WFW'],
          15: ['WRP', 'WFw'],
        },
        clad: {
          5: ['p.', '..'],
          9: ['.p.', '...'],
          11: ['p.', '..'],
          13: ['.p.', '...'],
          14: ['.p.', '...'],
          15: ['.p.', '...'],
        },
      },
    ],
    [
      'w131312102',
      'councilFlats',
      {
        ...towers,
        front: 14,
        eaves: 8.2,
        ridge: 8.2,
        wall: 'gault:#b69873',
        walls: {
          0: ['wWW'],
          1: ['WR', 'WF'],
          3: ['RPW', 'FPW'],
          4: ['WRw', 'WFw'],
          5: ['WwW'],
          10: ['WRW', 'WFW'],
          11: ['wRw', 'WFW'],
          12: ['wWgW', 'wWDW'],
          14: ['WPw'],
        },
        clad: { 1: ['.p', '..'], 3: ['p..', '...'], 4: ['.p.', '...'], 10: ['.p.', '...'], 11: ['.p.', '...'] },
      },
    ],
    [
      'w131312104',
      'councilFlats',
      {
        ...towers,
        front: 1,
        eaves: 8.4,
        ridge: 8.4,
        walls: {
          0: ['WPW'],
          1: ['RW', 'FW'],
          2: ['WwPW'],
          7: ['WRW', 'WFW'],
          8: ['WRw', 'WFw'],
          9: ['WwWw'],
          11: ['wPW'],
          12: ['WgW', 'WDW'],
          14: ['WPw'],
        },
        clad: {
          1: ['p.', '..'],
          2: ['.p..', '....'],
          7: ['.p.', '...'],
          8: ['.p.', '...'],
          9: ['..p.', '....'],
        },
      },
    ],
  ],
} satisfies StreetStudy
