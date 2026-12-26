import type { StreetStudy } from '../streetStudies'

// Stanley Road. The 2011 appraisal describes the two short terraces (143–155)
// and modern end house. The April 2011 report gives the opposite pair, a narrow
// older house and two flat-roofed homes at the Riverside end.
// https://democracy.cambridge.gov.uk/documents/s6065/Riverside%20CA%20Appendix%202%20-%20Appraisal.pdf#page=17
// https://democracy.cambridge.gov.uk/documents/g280/Public%20reports%20pack%2014th-Apr-2011%2019.00%20East%20Area%20Committee.pdf?T=10#page=73
// The borough built housing here by 1920. The precise limits are uncertain.
// https://capturingcambridge.org/explore-by-theme/social-and-charitable-housing-cambridge/
// EA 2022 composite eaves, ridges and NE roof axes. The shallow-eaved bank
// has lower upper lights. Estimate divisions, end returns, colours, lamp sites
// and garden treatments. The southern rows still face w3875398 beyond the bend.
export default {
  tarmac: true,
  // Looking towards Riverside in September 2020, cars stand on the terrace
  // side. Estimate occupancy and colours. Leave the drive w120447117 clear.
  // The lamps stand close to the kerb. See places/plans/stanleyRoad.ts.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=gJDy7QihxjRzqvU_NMtaBw&heading=311.72
  parking: [
    [0, 49.7, -1.91, 4],
    [0, 56.35, -1.9, 5],
    [0, 67.12, -1.92, 0],
    [0, 79.4, -1.91, 1],
  ],
  homes: [
    {
      type: 'gardenHip',
      edge: 1,
      eaves: 5.3,
      ridge: 8.3,
      wall: 'gault:#c8b181',
      stack: 'none',
      garden: 'hedge',
      drive: 'front',
      paving: 'block',
      glazing: 'top',
      heads: [2.25, 4.74],
      lower: [[0.25, 1.21, 2]],
      upperWindows: [
        [0.2, 1.31, 2],
        [0.5, 0.91, 1],
        [0.77, 1.6, 3],
      ],
      homes: [['w137332144', 'C', { door: 4.76, bay: { at: 0.78 }, paint: '#30454a' }]],
    },
    {
      type: 'lintelRow',
      edge: 1,
      wall: 'gault:#b19d75',
      cover: 'slate:#555960',
      garden: 'wall',
      divider: 'wall',
      gardenWall: 'gault:#aa9772',
      drive: 'none',
      paving: 'tiles',
      panes: [2, 1],
      outrigger: { two: 2.8, one: 2.16 },
      pots: 6,
      homes: [
        [
          'w137332133',
          'RLR',
          {
            eaves: 6.1,
            ridge: 7.7,
            each: { 0: { paint: '#3d4e59' }, 1: { paint: '#33483b' }, 2: { paint: '#6c392c', crossing: 4.58 } },
          },
        ],
        [
          'w137332142',
          'LRLR',
          {
            eaves: 5.6,
            ridge: 7.6,
            depth: 7.4,
            // The same view shows shallow arches and a narrow red course on
            // this recessed row. Estimate two courses just above the heads.
            arch: 'segment',
            lintel: 'brick:#9f5a43',
            band: 'brick:#a35c45',
            bandOn: 'front',
            bandAt: [2.88],
            bandHigh: 0.15,
            rear: [4.7, 5.55, 'lean'],
            each: {
              0: { paint: '#2e4044' },
              1: { paint: '#733831' },
              2: { paint: '#333540' },
              3: { paint: '#526450' },
            },
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: 3,
      eaves: 5.5,
      ridge: 5.5,
      parapet: 0.14,
      cover: 'felt:#646360',
      overhang: 0.03,
      wall: 'brick:#ac755c',
      upper: 'board:#d6d5ca',
      split: 2.82,
      porch: 'canopy',
      garden: 'open',
      drive: 'front',
      homes: [['w137334526', 'LR', { each: { 0: { paint: '#2b3942' }, 1: { paint: '#5c3629' } } }]],
    },
    {
      type: 'plainRow',
      edge: 3,
      depth: 7.7,
      eaves: 5.62,
      ridge: 7.72,
      wall: 'gault:#b49b73',
      doorStyle: 'fan',
      rear: [
        [2.76, [4.7, 5.8, 'shed']],
        [2.6, 2.84],
      ],
      garden: 'paved',
      homes: [['w137334539', 'R', { paint: '#343e48' }]],
    },
    {
      type: 'postWarSemi',
      edge: 3,
      eaves: 5.6,
      ridge: 7.2,
      depth: 7.5,
      wall: 'brick:#ac7655',
      drive: 'none',
      paving: 'flags',
      garden: 'privet',
      divider: 'wall',
      cover: 'concrete:#61544a',
      homes: [
        [
          'w137334541',
          'RL',
          { each: { 0: { rear: 5.22, paint: '#475c51' }, 1: { rear: 2.74, paint: '#303c48' } } },
        ],
      ],
    },
    // The one long front with a deep return at the northern end.
    {
      type: 'councilPlain',
      edge: 3,
      roof: 'gable',
      eaves: 6,
      ridge: 7.8,
      depth: 5.88,
      wall: 'gault:#b9a17c',
      cover: 'slate:#57575a',
      porch: 'hood',
      garden: 'hedge',
      divider: 'picket',
      drive: 'none',
      paving: 'concrete',
      rear: [4.89, 5.79, 'gable'],
      homes: [
        [
          'w137332140',
          'RLRLRL',
          {
            at: [5.3, 10.61, 15.9, 21.19, 26.47],
            each: {
              0: { paint: '#404f5b', garden: 'wall' },
              1: { paint: '#425543' },
              2: { drive: 'front' },
              3: { garden: 'beds' },
              4: { paint: '#733e32' },
              5: { drive: 'front', garden: 'open', upper: 'render:#d8d2bd' },
            },
          },
        ],
      ],
    },
    // Four regular, shallow-plan rows facing the deeper houses across the road.
    {
      type: 'councilPlain',
      road: 'w3875398',
      edge: 1,
      roof: 'gable',
      eaves: 5.7,
      ridge: 7.6,
      wall: 'gault:#baa27d',
      stackWall: 'gault:#ac9269',
      cover: 'slate:#5c5a58',
      porch: 'hood',
      garden: 'hedge',
      divider: 'picket',
      drive: 'none',
      paving: 'concrete',
      pipe: '#383a38',
      stack: 'far',
      homes: [
        [
          'w137332131',
          'RLRLRL',
          {
            paint: '#304747',
            each: {
              0: { garden: 'wall' },
              1: { paint: '#693d33' },
              2: { upper: 'render:#ded7be' },
              3: { drive: 'front' },
              4: { paint: '#373b46', garden: 'privet' },
              5: { garden: 'open' },
            },
          },
        ],
        [
          'w137332138',
          'RLRLRL',
          {
            wall: 'gault:#b29d7f',
            paint: '#3c4650',
            each: {
              0: { drive: 'front', garden: 'open' },
              1: { garden: 'picket' },
              2: { paint: '#536040' },
              3: { paint: '#80493c' },
              4: { drive: 'front', garden: 'wall' },
              5: { paint: '#5a4a3d' },
            },
          },
        ],
        [
          'w137332148',
          'RLRLRL',
          {
            eaves: 5.9,
            ridge: 7.7,
            paint: '#404d5a',
            each: {
              0: { garden: 'open' },
              1: { paint: '#674339', drive: 'front' },
              2: { garden: 'picket' },
              3: { paint: '#435048' },
              4: { paint: '#6b3841', garden: 'beds' },
              5: { garden: 'wall' },
            },
          },
        ],
        [
          'w137332130',
          'RLRLRL',
          {
            eaves: 5.9,
            ridge: 7.7,
            wall: 'gault:#b5a07e',
            paint: '#38473d',
            each: {
              0: { drive: 'front' },
              1: { garden: 'wall' },
              2: { paint: '#643530' },
              3: { upper: 'render:#e3dac6', garden: 'privet' },
              4: { paint: '#314659' },
              5: { garden: 'open', drive: 'front' },
            },
          },
        ],
      ],
    },
    {
      type: 'councilPlain',
      road: 'w3875398',
      edge: 3,
      roof: 'gable',
      eaves: 4.7,
      ridge: 7.1,
      wall: 'brick:#96583f',
      upper: 'render:#ddd1b5',
      split: 2.39,
      cover: 'plain:#674938',
      porch: 'hood',
      heads: [2.12, 4.22],
      tall: [1.23, 1.01],
      gutter: '#383838',
      stack: 'door',
      garden: 'privet',
      divider: 'hedge',
      drive: 'none',
      paving: 'flags',
      homes: [
        [
          'w137336287',
          'RLR',
          {
            paint: '#3e4f56',
            each: { 1: { garden: 'wall', paint: '#71382b' }, 2: { drive: 'front', garden: 'open' } },
          },
        ],
        [
          'w137336285',
          'LRLRLRL',
          {
            eaves: 4.5,
            paint: '#455345',
            heads: [2.08, 4.13],
            each: {
              0: { garden: 'hedge' },
              1: { paint: '#693932' },
              2: { garden: 'wall', drive: 'front' },
              3: { upper: 'render:#e9dcc4' },
              4: { paint: '#333e4a', garden: 'picket' },
              5: { garden: 'open', drive: 'front' },
              6: { paint: '#4e3940' },
            },
          },
        ],
        [
          'w137336284',
          'LRLR',
          {
            eaves: 5,
            ridge: 7.3,
            heads: [2.15, 4.5],
            paint: '#344950',
            each: {
              0: { drive: 'front', garden: 'open' },
              1: { paint: '#5e3434' },
              2: { garden: 'wall' },
              3: { paint: '#41463f' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
