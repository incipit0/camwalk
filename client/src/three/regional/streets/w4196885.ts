import type { StreetStudy } from '../streetStudies'

// Langham Road, Coleridge. Hipped semis of the 1930s with tall canted bays.
//
// Roofs, hipped or rebuilt ends and rear wings come from the Environment
// Agency 1 m height survey of 2022. Finishes follow
// https://www.geograph.org.uk/photo/5302634 (2017) and photos 4739155 (2015),
// 6936049 (2021) and 7470022 (2023). Fronts out of those views use the
// common finish and stay estimates. Gardens vary by house without a record.
const white = 'render:#e9e7de'
const drop = [5.1, 6.4, 'hip'] as const

export default {
  homes: [
    {
      type: 'baySemi',
      edge: 3,
      homes: [
        ['w172927401', 'R'],
        ['w172788373', 'L', { upper: white, sides: white, quoins: 'brick' }],
        ['w172927404', 'R', { rear: 2.7 }],
        ['w172788331', 'L', { upper: 'render:#d9cfb8' }],
        ['w172927394', 'R'],
        ['w172788329', 'L'],
        ['w172927400', 'R', { roof: 'gable', loft: ['box'] }],
        [
          'w172788332',
          'L',
          {
            edge: 5,
            upper: white,
            rear: [
              [2.4, [...drop]],
              [9, 2.7],
            ],
          },
        ],
        ['w172927407', 'R', { upper: white }],
        ['w172788330', 'L', { rear: 2.7 }],
        ['w172927395', 'R', { rear: 2.7 }],
        ['w172788371', 'L', { porch: 'lean', hood: 'plain:#5b463c', trim: '#6f9470' }],
        ['w172927396', 'R', { upper: white }],
        ['w172788360', 'L'],
        ['w172927406', 'R', { rear: 2.8 }],
        ['w172788339', 'L'],
      ],
    },
    {
      type: 'gabletSemi',
      edge: 3,
      ridge: 7.9,
      depth: 7,
      homes: [
        ['w172788383', 'L', { edge: 5, bay: { apron: 'tile:#5b4238' }, rear: [...drop] }],
        [
          'w172927402',
          'R',
          {
            roof: 'gable',
            cover: 'plain:#80493b',
            loft: ['box'],
            rear: [
              [1.6, [...drop]],
              [9, 3.2],
            ],
          },
        ],
      ],
    },
    {
      type: 'baySemi',
      edge: 1,
      homes: [
        ['w172788351', 'R', { upper: white, rear: 3 }],
        ['w172928894', 'L', { upper: white, rear: 3.6 }],
        [
          'w172788372',
          'R',
          {
            roof: 'gable',
            cover: 'plain:#5f5a57',
            sides: 'render:#dcd8cc',
            upper: white,
            loft: ['box', 'light'],
          },
        ],
        ['w172928896', 'L', { cover: 'plain:#5f5a57', upper: 'render:#ddd8ca', rear: 2.7 }],
        ['w172788370', 'R', { rear: 2.7 }],
        ['w172928887', 'L', { rear: 2.7 }],
        ['w172788325', 'R'],
        ['w172928914', 'L', { roof: 'gable', loft: ['box'] }],
        ['w172788384', 'R'],
        ['w172928885', 'L'],
        ['w172788381', 'R'],
        ['w172928883', 'L', { upper: 'render:#e4d8b8', sides: 'render:#e4d8b8', cover: 'plain:#7d4b39' }],
        ['w172788326', 'R', { bay: { apron: 'tile:#4e5358' } }],
        ['w172928901', 'L', { bay: { apron: white } }],
        ['w172788357', 'R', { upper: white }],
        ['w172928905', 'L', { loft: ['box'] }],
        ['w172788378', 'R', { edge: 3, rear: [...drop] }],
        ['w172928902', 'L'],
      ],
    },
    {
      type: 'gabletSemi',
      edge: 1,
      ridge: 7.9,
      depth: 7,
      homes: [
        ['w172788361', 'R', { roof: 'gable', loft: ['box'], bay: { apron: 'render:#e6dcc0' } }],
        ['w172928910', 'L', { bay: { apron: 'render:#e6dcc0' } }],
      ],
    },
  ],
} satisfies StreetStudy
