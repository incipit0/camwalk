import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wellbrook Way behind Thornton Road, including the western court and the
// detached houses either side of the cross street. Lines and frontages from
// OpenStreetMap, read 26 December 2026. The regional 1 m EA roof ranges show
// a repeating pattern of higher eaves, plain houses and steeper attic houses.
// The low eaves on the latter are retained below two gabled dormers.
// Wall and tile colours follow the adjacent estate studies, particularly
// places/wellbrookBays.ts. Keith Edkins, 9 May 2010, at this end of the estate
// https://www.geograph.org.uk/photo/1849491 and Hugh Venables, 1 September
// 2012, https://www.geograph.org.uk/photo/3154134
// Individual door positions, tints, side openings, planting and the entrance
// of the detached house behind the western court are estimates.
const stock = {
  edge: 1,
  wall: 'gault:#cdb58a',
  cover: 'concrete:#59534e',
  gutter: '#292928',
  trim: '#eeeae0',
  porch: 'hood',
  hood: '#eeeae4',
  doorStyle: 'panel',
  glazing: 'top',
  lintel: 'gault:#b49368',
  garden: 'beds',
  drive: 'none',
  paving: 'block',
  flatBacks: true,
  tall: [1.28, 1.2],
} satisfies HomeChange
const pair = {
  ...stock,
  lower: [[0.69, 1.35, 2]],
  upperWindows: [
    [0.23, 0.88, 1],
    [0.69, 1.24, 2],
  ],
} satisfies HomeChange
const broad = {
  ...stock,
  lower: [
    [0.21, 1.5, 2],
    [0.79, 1.5, 2],
  ],
  upperWindows: [
    [0.21, 1.5, 2],
    [0.5, 0.8, 1],
    [0.79, 1.5, 2],
  ],
  garden: 'hedge',
} satisfies HomeChange
const attic = {
  ...stock,
  heads: [2.2, 4.46],
  loft: [],
  garden: 'hedge',
  drive: 'front',
  door: 1.65,
  lower: [[0.67, 1.8, 3]],
  upperWindows: [
    [0.24, 1.1, 2],
    [0.7, 1.42, 2],
  ],
  dormerRoof: 'gable',
  dormerWall: 'board:#ece9e2',
  dormers: [
    [0.26, 1.1, 2, 6.87],
    [0.7, 1.1, 2, 6.87],
  ],
} satisfies HomeChange

export default {
  homes: [
    // A six-house row stands well back from the block-paved spur. The
    // plots step away from the footway by 5 to 30 cm towards the end.
    // The last drive and the corner door meet the paving in wellbrookCourts.
    {
      type: 'infill',
      ...pair,
      road: 'w220488078',
      edge: 0,
      eaves: 6.05,
      ridge: 7.85,
      depth: 8.5,
      cover: 'concrete:#675a4e',
      drive: 'front',
      garden: 'open',
      divider: 'beds',
      plot: 12.25,
      homes: [
        // Wellbrook Way ends beside this door before the rest of the row.
        [
          'w1098930183',
          'R',
          { paint: '#794235', road: 'w1369947965', plot: 1.35, garden: 'paved', drive: 'none' },
        ],
        ['w1098930184', 'L', { paint: '#344c41', crossing: 4.53 }],
        ['w1098930185', 'R', { paint: '#374654', garden: 'beds', crossing: 4.49 }],
        ['w1098930186', 'L', { paint: '#e7e3d9', garden: 'beds', crossing: 4.38 }],
        ['w1098930187', 'R', { paint: '#385353', crossing: 4.38 }],
        ['w237854458', 'L', { paint: '#7d352b', crossing: 4.34 }],
      ],
    },
    // The footprint at the back of the spur lacks a reliable height.
    {
      type: 'detached',
      ...broad,
      road: 'w220488078',
      edge: 4,
      eaves: 5.5,
      ridge: 8.35,
      depth: 9.4,
      plot: 5.5,
      wall: 'brick:#9a6e52',
      cover: 'plain:#5b483f',
      porch: 'gable',
      hood: 'plain:#5b483f',
      bay: false,
      garden: 'open',
      drive: 'front',
      paving: 'gravel',
      rear: [
        [4, 2.9],
        [2.95, 2.6],
      ],
      homes: [['w1368846477', 'C', { paint: '#2c413f' }]],
    },
    {
      type: 'infill',
      ...pair,
      road: 'w1369947965',
      eaves: 6.1,
      ridge: 8,
      depth: 9.1,
      garden: 'hedge',
      drive: 'front',
      homes: [
        ['w1098930188', 'R', { paint: '#3b514c' }],
        ['w486138206', 'L', { paint: '#79342c', paving: 'flags' }],
      ],
    },
    // Attic fronts and full-height bays on the south-west side.
    {
      type: 'townHouse',
      ...attic,
      eaves: 4.9,
      ridge: 8.85,
      depth: 9.9,
      homes: [
        ['w486138183', 'R', { road: 'w1369947965', paint: '#343735' }],
        ['w486138239', 'L', { paint: '#475643', paving: 'gravel', wall: 'gault:#d4bf94' }],
      ],
    },
    {
      type: 'townHouse',
      ...broad,
      floors: 3,
      tall: [1.22, 1.08],
      heads: [2.16, 4.28],
      loft: [],
      eaves: 7.25,
      ridge: 9.2,
      cover: 'concrete:#5e554e',
      garden: 'rail',
      bay: {
        shape: 'square',
        storeys: 1,
        wide: 2.65,
        out: 0.74,
        at: 0.79,
        apron: 'render:#e6e3d5',
        base: 'render:#e6e3d5',
        top: 'hood',
      },
      lower: [[0.21, 1.5, 2]],
      homes: [
        ['w486138205', 'C', { road: 'w1369947965', paint: '#293840', garden: 'hedge' }],
        ['w486138194', 'C', { paint: '#742e29', wall: 'gault:#c4a975', bay: { base: 'render:#c5d1b2' } }],
        ['w486138223', 'C', { paint: '#385453', garden: 'beds', bay: { base: 'render:#cdc8d0' } }],
        ['w486138236', 'C', { road: 'w1369947967', paint: '#344954', garden: 'hedge' }],
      ],
    },
    {
      type: 'infill',
      ...broad,
      eaves: 5.2,
      ridge: 8.4,
      homes: [
        [
          'w486138193',
          'C',
          {
            road: 'w1369947965',
            paint: '#6a352d',
            garden: 'open',
            dormers: [
              [0.25, 1.1, 2],
              [0.75, 1.1, 2],
            ],
            dormerRoof: 'gable',
            dormerWall: 'board:#eee9dd',
          },
        ],
        [
          'w486138229',
          'C',
          {
            eaves: 6.1,
            ridge: 8.3,
            paint: '#384749',
            garden: 'rail',
            porch: 'gable',
            hood: 'concrete:#61574e',
          },
        ],
      ],
    },
    {
      type: 'infill',
      ...stock,
      eaves: 5.85,
      ridge: 8.55,
      garden: 'hedge',
      drive: 'front',
      door: 1.65,
      bay: { shape: 'canted', storeys: 1, wide: 2.7, at: 0.69, out: 0.65, top: 'hip', base: 'render:#e7dfc4' },
      upperWindows: [
        [0.23, 1.18, 2],
        [0.69, 1.65, 3],
      ],
      lower: [],
      homes: [
        ['w486138209', 'L', { paint: '#2b4549', paving: 'block' }],
        ['w486138207', 'R', { paint: '#807c67', paving: 'gravel', cover: 'concrete:#67574d' }],
      ],
    },
    // Low continuous roof opposite, with the return facing the short cross street.
    {
      type: 'infill',
      ...pair,
      edge: 3,
      eaves: 5.25,
      ridge: 8.15,
      depth: 9.95,
      heads: [2.18, 4.67],
      paving: 'flags',
      homes: [
        ['w1098930194', 'R', { paint: '#3c4e4b', garden: 'rail' }],
        ['w1098930195', 'L', { paint: '#8d4737' }],
        ['w1098930196', 'R', { paint: '#303844' }],
        ['w486142326', 'L', { paint: '#354d39', garden: 'rail' }],
      ],
    },
    {
      type: 'infill',
      ...broad,
      edge: 5,
      eaves: 5.4,
      ridge: 7.5,
      depth: 5,
      rear: [5.4, 7.5, 'gable'],
      garden: 'paved',
      homes: [
        [
          'w486142339',
          'C',
          { paint: '#5a2825', walls: { right: { lower: [[0.48, 1.45, 2]], upper: [[0.48, 1.35, 2]] } } },
        ],
      ],
    },
  ],
} satisfies StreetStudy
