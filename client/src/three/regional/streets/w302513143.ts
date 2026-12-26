import type { StreetStudy } from '../streetStudies'

// The 1963 garage ranges off Chapel Street and the High Street back row,
// reached on foot via w1381004777. All four roofs are tagged gabled with
// a loft storey. No reliable EA fits here. Heights, colours, door sides and
// garage divisions are inferred. The small detached roof uses the EA range.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2017%20-%20CHESTERTON%20CONSERVATION%20AREA%20APPRAISAL_2.pdf (§6.1.18, June 2009)
const stock = 'gault:#c1a378'
export default {
  homes: [
    {
      type: 'flushRow',
      road: 'w1381004777',
      edge: 3,
      roof: 'gable',
      depth: 6.17,
      eaves: 5.18,
      ridge: 8.17,
      ridgeAt: 3.1,
      dormers: [[0.492, 1.172, 2]],
      dormerRoof: 'gable',
      dormerWall: 'board:#dbd9cf',
      wall: stock,
      cover: 'slate:#656873',
      paving: 'flags',
      garden: 'open',
      // The first gate faces the straight section just past the bend.
      // The last one turns onto the return in chestertonApproaches.
      homes: [
        ['w1381004773', 'R', { paint: '#41565a', plot: 2.76 }],
        ['w1381004774', 'R', { paint: '#403632', crossing: 0.77 }],
        ['w1381004775', 'L', { paint: '#2f4743', crossing: 0.77 }],
        ['w1381004776', 'R', { paint: '#494245', depth: 8.36, plot: 1.65 }],
      ],
    },
  ],
  blocks: [
    ['w131312103', 'store', { front: 0, pitch: 2.96, street: ['G'], wall: stock, garageDoor: '#7f887c' }],
    ['w131312105', 'store', { front: 0, pitch: 3, street: ['G'], wall: stock, garageDoor: '#7e888d' }],
    [
      'w1379374869',
      'store',
      {
        front: 3,
        eaves: 3.7,
        ridge: 4.7,
        roof: 'gable',
        wall: 'gault:#b3a080',
        cover: 'slate:#616975',
        walls: { 3: ['sLs'], 1: ['sw'], 0: ['.'] },
      },
    ],
  ],
} satisfies StreetStudy
