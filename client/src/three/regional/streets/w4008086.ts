import type { StreetStudy } from '../streetStudies'

// The old pair by the rec and the much taller Church Street edge of Vie.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2017%20-%20CHESTERTON%20CONSERVATION%20AREA%20APPRAISAL_2.pdf
// Appendix 2 (June 2009) describes the shared stack, red arches and 3/3 sashes
// of Manor Cottages. w878027581 continues the pair in the neighbouring study.
// EA 2022 composite + the mapped service passage set the other levels and
// opening. The materials, panes, doors and garden widths at Vie are estimates.
// https://media.onthemarket.com/properties/1185666/doc_0_2.pdf
const buff = 'gault:#c3ac82'
const frame = '#4b5152'
const timber = 'board:#715746'
export default {
  posts: [
    [0, -1, 14.7, 'limit'],
    [1, -1, 14.2, 'lamp'],
  ],
  homes: [
    {
      type: 'redArchRow',
      road: 'w4008080',
      edge: 1,
      eaves: 5.6,
      ridge: 7.3,
      depth: 10.3,
      wall: 'gault:#b8ab8f',
      cover: 'slate:#646971',
      porch: 'gable',
      outrigger: false,
      panes: [3, 1],
      garden: 'wall',
      footway: 4.92,
      crossing: 4.64,
      stack: 'far',
      stackBand: 'brick:#915843',
      paving: 'flags',
      lower: [
        [0.57, 1.18, 1],
        [0.839, 1.1, 1],
      ],
      upperWindows: [
        [0.19, 0.834, 1],
        [0.57, 1.133, 1],
        [0.839, 1.1, 1],
      ],
      homes: [['w131300430', 'L', { paint: '#293e45' }]],
    },
    {
      type: 'flushRow',
      floors: 3,
      eaves: 9.114,
      ridge: 11.15,
      depth: 8.4,
      edge: 2,
      wall: buff,
      frame,
      cover: 'zinc:#697074',
      porch: 'hood',
      hood: '#525a5d',
      garden: 'beds',
      juliet: 'bars',
      lower: [
        [0.476, 1.504, 2],
        [0.789, 1.493, 2],
      ],
      upperWindows: [
        [0.21, 1.027, 1],
        [0.478, 1.41, 2, 5.31, 2.02],
        [0.791, 1.524, 2],
      ],
      homes: [
        ['w853003479', 'R', { depth: 8.9, paint: '#424646' }],
        ['w853003478', 'L', { depth: 8.13, paint: '#5a4841' }],
        [
          'w853003477',
          'R',
          {
            edge: [2, 3],
            depth: 7.93,
            paint: '#303c42',
            walls: {
              right: {
                lower: [[0.37, 1.48, 2]],
                upper: [
                  [0.37, 1.43, 2],
                  [0.75, 1.37, 2],
                ],
              },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // w853003474 and w853003473 join in the opening under the missing
    // roof fit. T carries it right through to the shared rear yard.
    [
      'w853003476',
      'slopeFlats',
      {
        front: 2,
        roof: 'gable',
        ridges: 'along',
        eaves: 9.114,
        ridge: 11.15,
        wall: buff,
        frame,
        cover: 'zinc:#697074',
        overhang: 0.08,
        canopy: 'none',
        walls: { 2: ['wJw', 'wJw', '.T.'], 0: ['wWw', '...'] },
        widths: { 2: [1, 3.63, 1] },
        sizes: { T: [3.414, 2.58, 0] },
      },
    ],
    // Short gable to the street, long return on the first shared drive.
    [
      'w853003480',
      'slopeFlats',
      {
        front: 2,
        floors: 3,
        eaves: 8.27,
        ridge: 11.1,
        roof: 'gable',
        wall: buff,
        panel: timber,
        frame,
        canopy: 'hood',
        walls: { 2: ['wJ', 'wd'], 1: ['FPwPFw', 'FFwFFw'], 3: ['FwwFww'], 0: ['wF', 'wF'] },
      },
    ],
  ],
} satisfies StreetStudy
