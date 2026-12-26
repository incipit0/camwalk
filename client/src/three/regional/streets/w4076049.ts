import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wellbrook Way, Girton. The cross streets looking towards Girton Green.
// EA 1 m regional survey and OpenStreetMap outlines read 26 December 2026.
// Eaves over 8 m and ridges at 10.3 to 10.7 m distinguish these rows from
// the lower corners. Keep the step down at the south end of w220488077.
// The mixed two- and three-storey street, pale brick, white-framed windows
// and bays follow places/wellbrookTown.ts and places/wellbrookBays.ts,
// Hugh Venables, 1 September 2012, https://www.geograph.org.uk/photo/3154134
// and the operator's view over the street from a balcony at Girton Green
// https://www.abbeyfieldliving.org.uk/independent-living/girton-green-in-cambridge-at-cb3-0gq/
// Door positions, garden paths, the window pattern, end elevations and
// the height of the westernmost of the three broad fronts are estimated.
const stock = {
  wall: 'gault:#cdb38a',
  cover: 'concrete:#5b554e',
  gutter: '#2c3031',
  trim: '#edece5',
  porch: 'hood',
  hood: '#f0eee7',
  doorStyle: 'panel',
  glazing: 'top',
  lintel: 'gault:#af9067',
  garden: 'beds',
  drive: 'none',
  paving: 'block',
  flatBacks: true,
  tall: [1.26, 1.18],
} satisfies HomeChange
const tall = {
  ...stock,
  floors: 3,
  eaves: 8.5,
  ridge: 10.4,
  heads: [2.24, 4.96],
  loft: [],
  door: 1.62,
  lower: [[0.66, 1.72, 3]],
  upperWindows: [
    [0.22, 1.16, 2],
    [0.66, 1.7, 3],
  ],
  garden: 'rail',
} satisfies HomeChange
const corner = {
  ...stock,
  eaves: 5.5,
  ridge: 7.4,
  garden: 'open',
  lower: [
    [0.21, 1.5, 2],
    [0.79, 1.5, 2],
  ],
  upperWindows: [
    [0.21, 1.45, 2],
    [0.5, 0.8, 1],
    [0.79, 1.45, 2],
  ],
} satisfies HomeChange

export default {
  homes: [
    // Looking across to the pair on the other side of the cross street.
    {
      type: 'townHouse',
      ...tall,
      edge: 0,
      depth: 6.45,
      wall: 'gault:#d4be95',
      homes: [
        ['w486142364', 'L', { paint: '#344755', garden: 'hedge' }],
        ['w1098930197', 'R', { paint: '#7b3430' }],
      ],
    },
    {
      type: 'townHouse',
      ...tall,
      edge: 2,
      depth: 7.4,
      cover: 'concrete:#645c55',
      homes: [
        ['w1098930198', 'R', { paint: '#475b54', garden: 'beds' }],
        ['w486142389', 'L', { paint: '#3b4545', garden: 'beds' }],
      ],
    },
    // A street elevation on both arms of the corner. Keep a full-height
    // pitched return on each of the four L-shaped footprints.
    {
      type: 'infill',
      ...corner,
      homes: [
        [
          'w486142377',
          'C',
          {
            edge: 2,
            depth: 6.5,
            rear: [5.5, 7.4, 'gable'],
            paint: '#5e4035',
            walls: { right: { lower: [[0.46, 1.58, 2]], upper: [[0.46, 1.3, 2]] } },
          },
        ],
        [
          'w486142388',
          'C',
          {
            edge: 4,
            depth: 5.5,
            rear: [5.4, 7.3, 'gable'],
            paint: '#283d41',
            garden: 'rail',
            walls: { left: { lower: [[0.52, 1.4, 2]], upper: [[0.52, 1.4, 2]] } },
          },
        ],
        [
          'w1098930189',
          'C',
          {
            edge: 4,
            road: 'w220488077',
            depth: 5.9,
            eaves: 5.7,
            ridge: 7.8,
            rear: [5.7, 7.8, 'gable'],
            paint: '#344f42',
            walls: { left: { lower: [[0.42, 1.65, 3]], upper: [[0.42, 1.45, 2]] } },
          },
        ],
      ],
    },
    // The little court on the west. The survey fits the eaves on the
    // opposite edges, parallel to the kerb.
    {
      type: 'townHouse',
      ...tall,
      road: 'w220488077',
      edge: 2,
      depth: 7.65,
      eaves: 7.2,
      ridge: 10.65,
      heads: [2.16, 4.2],
      tall: [1.22, 1.05],
      garden: 'open',
      paving: 'flags',
      cover: 'concrete:#625950',
      homes: [
        ['w237854768', 'L', { paint: '#314958' }],
        ['w1098930191', 'R', { paint: '#7a3532' }],
      ],
    },
    {
      type: 'infill',
      ...stock,
      edge: 2,
      road: 'w220488077',
      eaves: 4.45,
      ridge: 7.1,
      depth: 7.65,
      garden: 'open',
      heads: [2.1, 4.02],
      tall: [1.2, 1.02],
      door: 1.6,
      lower: [[0.68, 1.62, 3]],
      upperWindows: [
        [0.21, 1.06, 2],
        [0.68, 1.5, 2],
      ],
      homes: [['w1098930190', 'R', { paint: '#48594a' }]],
    },
    // Set back from the spine road with clipped garden boundaries and drives.
    {
      type: 'townHouse',
      ...tall,
      edge: 1,
      road: 'w587504520',
      depth: 8.45,
      ridge: 10.3,
      drive: 'front',
      garden: 'hedge',
      door: 1.85,
      wall: 'gault:#c7ad81',
      lower: [],
      bay: {
        shape: 'square',
        at: 0.69,
        storeys: 1,
        wide: 2.84,
        out: 0.76,
        base: 'render:#eee7d6',
        top: 'hood',
      },
      homes: [
        ['w1098930192', 'R', { paint: '#323f42', paving: 'flags', bay: { base: 'render:#d1d6ba' } }],
        ['w1098930193', 'L', { paint: '#723b35', garden: 'open' }],
        ['w486142365', 'R', { paint: '#344950', bay: { base: 'render:#d4cfc3' } }],
      ],
    },
    {
      type: 'infill',
      ...stock,
      edge: 1,
      road: 'w1369947957',
      depth: 9.6,
      eaves: 5.95,
      ridge: 8.05,
      garden: 'hedge',
      drive: 'front',
      lower: [[0.7, 1.38, 2]],
      upperWindows: [
        [0.22, 0.8, 1],
        [0.7, 1.28, 2],
      ],
      homes: [
        ['w1098930182', 'R', { paint: '#23464a' }],
        ['w486142347', 'L', { paint: '#703833', paving: 'gravel' }],
      ],
    },
  ],
} satisfies StreetStudy
