import type { StreetStudy } from '../streetStudies'

// West of Histon Road, beyond the supermarket yard. OSM outlines and
// EA 2022 regional composite heights. The plans identify the
// detached student block and a dual-pitch workshop. Later redevelopment
// affects the rear ATS land. Keep the mapped buildings and omit signage.
// https://democracy.cambridge.gov.uk/documents/g2781/Public%20reports%20pack%2006th-Jan-2016%2010.00%20Planning.pdf?T=10#page=124
// https://democracy.cambridge.gov.uk/documents/s65601/2023-03-21%2BMembers%2BBriefing_compressed.pdf#page=10
// https://cambridge.gov.uk/news/2024/09/05/cambridge-investment-partnership-secures-planning-permission-for-the-redevelopment-of-ats-and-murketts-site-on-histon-road
// Heights of the small yard structures, opening patterns, roof details
// and colours are estimated. Masters House remains a private residence.

export default {
  blocks: [
    // Central range with the two chamfered ends running back from it.
    [
      'w136200501',
      'studentRooms',
      {
        front: 8,
        floors: 3,
        eaves: 8.6,
        ridge: 10,
        roof: 'hip',
        cover: 'concrete:#505252',
        bars: [
          { edge: 8, deep: 11.65, more: [4.85, 4.85] },
          { edge: 6, deep: 10.3, more: [0, 5.1] },
          { edge: 10, deep: 10.5, more: [5, 0] },
        ],
        parapet: 0,
        wall: 'brick:#a3634d',
        frame: '#4e5254',
        panel: 'zinc:#76787a',
        walls: {
          0: ['ww'],
          2: ['PwwPggPwwP', 'PwwPDDPwwP'],
          4: ['ww'],
          5: ['wPw'],
          6: ['PwwPw'],
          7: ['Fg', 'FD'],
          8: ['PwwPwwPgPwwPwwP', 'PwwPwwPDPwwPwwP'],
          9: ['gF', 'DF'],
          10: ['wPwwP'],
          11: ['wPw'],
        },
        canopy: 'slab',
        slab: '#b6b0a8',
        sizes: { P: [1, 1.64, 1], w: [1.33, 1.55, 2] },
      },
    ],
    ['w215391357', 'store', { front: 1, eaves: 2.65, wall: 'brick:#9a5e4b', street: ['L.L'], door: '#646769' }],
    // The old workshop opens onto the south-west concrete yard.
    [
      'w136200505',
      'store',
      {
        front: 5,
        roof: 'gable',
        ridges: 'along',
        eaves: 4.5,
        ridge: 7.2,
        cover: 'zinc:#787978',
        wall: 'painted:#e3dfd2',
        bands: [[3.76, 0.32, 'board:#55584e']],
        trim: '#555850',
        garageDoor: '#686961',
        door: '#45504b',
        frame: '#b8b6ac',
        walls: { 5: ['GGGwdGGGGG'], 2: ['swwD'], 3: ['..s..s..s..'], 4: ['.s..'] },
        sizes: { G: [3.55, 3.34, 1], s: [1.6, 0.58, 3], w: [2.3, 1.55, 3] },
      },
    ],
  ],
  homes: [
    // The path in histonApproaches bends to the closer of the two lane ends.
    {
      type: 'cottage',
      road: 'w334473983',
      edge: 1,
      eaves: 5.45,
      ridge: 7.2,
      depth: 4,
      wall: 'gault:#b8a687',
      cover: 'slate:#696768',
      garden: 'none',
      stack: 'none',
      homes: [['w334473980', 'L', { paint: '#393f46' }]],
    },
  ],
} satisfies StreetStudy
