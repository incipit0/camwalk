import type { StreetStudy } from '../streetStudies'

// Murdoch House, Garlic Row, approached from the block-paved spur off Oyster
// Row. Cambridge City Council 10/0298, 2010, describes a two-storey 2000
// office / light industrial building clad in metal with a shallow curved roof.
// https://democracy.cambridge.gov.uk/documents/s1533/10-0298%20Report.pdf#page=1
// Approximate the curve in four planes using the 2022 EA composite eaves
// and ridge. Glazing rhythm, doors at the two shorter drives and colours
// estimated. Keep the Stourbridge Common side quieter.
export default {
  blocks: [
    [
      'w137334529',
      'store',
      {
        front: 0,
        floors: 2,
        ground: 3.45,
        eaves: 6.9,
        ridge: 7.8,
        roof: 'mansard',
        knee: [0.64, 3.18],
        wall: 'zinc:#a5afb5',
        cover: 'zinc:#77858b',
        trim: '#506067',
        frame: '#344958',
        door: '#294558',
        gutter: '#36474d',
        canopy: 'slab',
        bands: [
          [0.1, 0.56, 'brick:#a17157'],
          [3.3, 0.15, 'zinc:#62747d'],
        ],
        sizes: { W: [3.01, 1.56, 4], w: [1.97, 1.56, 2] },
        head: 2.45,
        glazing: 'top',
        walls: {
          0: ['WWWWWWWWgWWWWgW', 'WWWWWWWWDWWWWDW'],
          1: ['w.W', 'w.L'],
          2: ['.WWWW..WWWW..WW', '..s.s..ss.s...d'],
          3: ['WwW', 'WwL'],
        },
        // Carry the flags just into the ends of the two mapped service
        // drives. Their axes turn slightly east of the wall normal.
        paths: [
          [
            [30.21, 0],
            [30.43, -2.74],
          ],
          [
            [47.96, 0],
            [48.24, -3.21],
          ],
        ],
        fences: [
          ['beds', [1.04, -1.37], [8.02, -1.4], 0.69],
          ['hedge', [15.8, -1.27], [25.32, -1.26], 0.87],
          ['beds', [34.04, -1.23], [43.52, -1.24], 0.68],
        ],
      },
    ],
  ],
} satisfies StreetStudy
