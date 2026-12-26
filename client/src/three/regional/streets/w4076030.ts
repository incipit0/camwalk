import type { StreetStudy } from '../streetStudies'

// Harvey Goodwin Gardens. Red-brown brick, white joinery, tiled roof,
// paired stacks and the sunny lawn along the south wing after nos 2 and 6
// https://media.onthemarket.com/properties/7934292/1213196468/document-0.pdf (2019)
// https://media.onthemarket.com/properties/11637442/1398560954/document-0.pdf (2022).
// The view from Akeman is discussed in §8.9 of the 2019 report
// https://democracy.cambridge.gov.uk/documents/s46525/190261FUL%20-%20Report.pdf
// The OSM projections set the width of each little cross roof. Three
// levels fitted to the EA regional 1 m profile (60b48e4c). Attic use,
// openings, colours, shape of the inner valleys and paths estimated.

export default {
  tarmac: true,
  blocks: [
    [
      'w167062618',
      'courtFlats',
      {
        front: 1,
        eaves: 8,
        ridge: 9.15,
        roof: 'hip',
        overhang: 0.28,
        wall: 'brick:#975d48',
        cover: 'plain:#634839',
        lintel: 'brick:#874d3f',
        bands: [
          [2.65, 0.12, 'brick:#854937'],
          [5.35, 0.12, 'brick:#854937'],
        ],
        trim: '#deded4',
        frame: '#f4f2e8',
        glazing: 'top',
        sill: '#dcd4ba',
        gutter: '#302e2d',
        door: '#3d543e',
        gablePosts: false,
        canopy: 'hood',
        pitch: 2.7,
        stacks: [
          [8.7, 8.15, 4],
          [24.5, 8, 4],
        ],
        stackWall: 'brick:#905341',
        gablets: [
          [1, 0.5, 5.5, 1.22],
          [5, 0.5, 5.7, 1.24],
          [9, 0.5, 6.45, 1.32],
          [27, 0.5, 5.7, 1.24],
          [31, 0.5, 5.92, 1.24],
          [35, 0.5, 5.6, 1.22],
        ],
        sizes: { W: [2.05, 1.53, 3], w: [1.38, 1.53, 2], n: [0.88, 1.5, 1] },
        walls: {
          1: ['WW'],
          3: ['wnw', 'wDw'],
          5: ['WW'],
          7: ['wn', 'Dn'],
          9: ['WwW'],
          11: ['nw'],
          12: ['WwwWwn'],
          13: ['WW'],
          15: ['WwnwW', 'WwDwW'],
          17: ['WwW'],
          18: ['WwwnwwW'],
          19: ['WwwW'],
          20: ['ns'],
          23: ['wWw'],
          24: ['WnwwnwW'],
          25: ['WwwwwW'],
          27: ['WW'],
          29: ['ww'],
          31: ['WW'],
          33: ['wnw'],
          35: ['WW'],
          37: ['n'],
          38: ['WwnnwW'],
        },
        mitrePaths: true,
        paths: [
          [
            [8.75, 1.2],
            [8.75, -4.9],
            [4.35, -4.9],
          ],
          [
            [18.75, 0.9],
            [18.75, -4.9],
            [8.75, -4.9],
          ],
          [
            [45.45, -14.45],
            [45.45, -20.7],
            [28.8, -20.7],
            [28.8, -4.9],
            [18.75, -4.9],
          ],
        ],
      },
    ],
  ],
} satisfies StreetStudy
