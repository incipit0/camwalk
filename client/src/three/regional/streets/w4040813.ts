import type { StreetStudy } from '../streetStudies'

// Brooklands Court and the bowling club on the edge of the Botanic Garden, both
// reached from Brooklands Avenue.
//
// Measured: eaves, ridges, the low links and the direction of each roof, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: the entrance of the flats in April 2000 with its tall round-headed window in a
// gable, lead hood, pale grey brick, orange timber frames, red brick sills and red tiles.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4060494.html
// The flats stand 2 to 4 m further south than the mapped outline, which is kept here.
//
// Estimates: on which side that entrance stands, the other windows, and every wall of
// the club and the pavilion, of which no photograph was found.
const brick = 'gault:#bdb39b' as const,
  tile = 'plain:#8f5442' as const,
  timber = '#b0733c'

export default {
  blocks: [
    [
      'w171042095',
      'courtFlats',
      {
        front: 14,
        wall: brick,
        cover: tile,
        frame: timber,
        gutter: '#2b2d2f',
        trim: '#3b3a38',
        crest: '#7d4636',
        sill: '#97543f',
        lintel: undefined,
        bands: [],
        roof: 'hip',
        eaves: 8.8,
        ridge: 10.6,
        gablePosts: false,
        canopy: 'hood',
        door: timber,
        overhang: 0.5,
        bars: [
          { at: [-5.6, 22, -0.4, 12.4] },
          { at: [-5.6, 22, 34.7, 48] },
          { at: [25.2, 37.6, 7, 40.2], ridges: 'across' },
          { at: [21.5, 35.6, 0.9, 12], roof: 'flat', eaves: 4.2 },
          { at: [21.5, 35.6, 35.5, 45.6], roof: 'flat', eaves: 4.2 },
        ],
        gablets: [[14, 0.5, 4.6, 2.3]],
        walls: { 14: ['wwFww', 'wwFww', 'wsDsw'] },
        widths: { 14: [1, 1, 1.1, 1, 1] },
        usual: ['wWw'],
        pitch: 3.1,
        sizes: { w: [0.75, 0.95, 1], W: [1.9, 0.95, 3], s: [0.55, 0.9, 1], F: [1.6, 2.4, 2], D: [2, 2.3, 2] },
      },
    ],
    // Clubhouse: the hall for the indoor rinks and a lower range along its east end.
    [
      'w210068650',
      'councilFlats',
      {
        front: 0,
        floors: 1,
        eaves: 2.8,
        ridge: 6.2,
        wall: 'brick:#a98a6c',
        cover: 'concrete:#6a5d52',
        frame: '#e8e7e1',
        trim: '#e4e2d8',
        bars: [{ at: [-0.3, 37, -0.3, 17.2] }, { edge: 3, deep: 10.4, eaves: 2.7, ridge: 4.9 }],
        gablets: [
          [0, 0.53, 4.4, 2.1],
          [6, 0.5, 4.4, 2.1],
        ],
        walls: {
          0: ['WWWWDWWW'],
          3: ['WWDWWWWW'],
          2: ['WWW'],
          6: ['wwwwwwww'],
        },
        usual: ['w'],
        sizes: { W: [2, 1.2, 3], w: [1.1, 0.9, 2], D: [1.6, 2.1, 2] },
        head: 2.15,
      },
    ],
    // Pavilion beside the lawn of the flats, a hall with a wing at either end.
    [
      'w210068656',
      'councilFlats',
      {
        front: 0,
        floors: 1,
        eaves: 3.2,
        ridge: 6.2,
        wall: 'board:#e2ded1',
        cover: 'concrete:#6b5a4d',
        frame: '#f0efe9',
        trim: '#f0efe9',
        bars: [
          { at: [-0.2, 17.1, 4, 11.8] },
          { at: [-0.2, 5.1, -0.2, 9], ridges: 'across', ridge: 5 },
          { at: [12.3, 17.1, -0.2, 9], ridges: 'across', ridge: 5 },
          { at: [4.9, 12.5, -0.2, 6], roof: 'flat', eaves: 3 },
        ],
        walls: { 0: ['WFFFW'], 1: ['w.w'], 2: ['wwwww'], 3: ['w.w'] },
        sizes: { W: [1.9, 1.2, 3], F: [1.6, 2.05, 2], w: [1.1, 0.8, 2], D: [1.6, 2.1, 2] },
        head: 2.25,
        door: '#33493d',
      },
    ],
  ],
} satisfies StreetStudy
