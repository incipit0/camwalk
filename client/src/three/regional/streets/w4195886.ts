import type { StreetStudy } from '../streetStudies'

// Buckingham Road, the houses of Murray Edwards College behind it and the two
// houses at the end of Fuller Way.
//
// Huntingdon Road Surgery, No. 1 Huntingdon Road, was built as Rolleston about 1910: red brick,
// neo-Georgian, six bays with the middle two set back, a doorcase with a curved
// hood, sashes with glazing bars, a timber cornice, hipped tiled roofs with a
// dormer in the middle and large brick stacks. Modern additions stand on both
// sides, the left one of 2003 to 2004 by Simon J. Wilson.
// "Cambridge Suburbs and Approaches: Huntingdon Road", March 2009, pages 27 to 28.
// https://www.greatercambridgeplanning.org/media/td5ddzww/suburbs-and-approaches-huntingdon-road.pdf
// https://www.cambridge2000.com/cambridge2000/html/0007/P7201709.html
// Buckingham House, 2000 to 2001, and Canning and Eliza Fok House, 2004 to 2006,
// are by R H Partnership. The second is two blocks joined by a stair, one half a
// floor lower, in colours that follow the older college buildings.
// https://www.cambridge2000.com/cambridge2000/html/2002/P3135282.html
// https://www.cambridge2000.com/cambridge2000/html/2006/P60617520.html
// Clover House (one storey, six rooms) and Hammond House (twelve rooms), 1976, by
// John Meunier with David Handlin. Their garden side is part of a circle.
// https://www.cambridge2000.com/cambridge2000/html/2009/P62734818e.html
// 69 Storey's Way, about 1931, is college housing now.
// https://www.cambridge2000.com/cambridge2000/html/0003/P3310394.html
// The lodge of The Grove is of red brick, neo-Tudor, late 19th century.
//
// Measured: eaves and ridges, Environment Agency 1 m height survey of 11 December
// 2019. It has none for Clover House. The descriptions above were read, but no
// photograph could be opened: the bricks and roofs of the college buildings, all
// windows and doors, and everything about the last two houses are estimates.
const white = 'gault:#d3ccba',
  red = 'brick:#97573f',
  tile = 'plain:#74483a',
  lead = '#8b9095'

export default {
  blocks: [
    [
      'w130065907',
      'councilFlats',
      {
        front: 3,
        floors: 2,
        eaves: 6.2,
        ridge: 9.4,
        roof: 'hip',
        overhang: 0.4,
        wall: red,
        cover: tile,
        crest: '#7d4a3a',
        lintel: 'brick:#a5634a',
        frame: '#f1efe8',
        glazing: 'bars',
        gutter: '#e9e6dc',
        trim: '#efece3',
        sill: '#d9d1c0',
        canopy: 'hood',
        door: '#26353a',
        sizes: { w: [1.05, 1.75, 2], D: [1.5, 2.4, 2], F: [1.8, 2.2, 3], W: [1.8, 1.4, 3] },
        bars: [
          { at: [0, 5.95, 0, 12.9], ridge: 8.7 },
          { at: [9.1, 14.25, 0, 12.9], ridge: 8.7 },
          { at: [-0.1, 14.3, 1.1, 12.9], ridge: 9.4 },
          { at: [14.2, 21.3, -1.25, 12.9], eaves: 5.6, ridge: 7.6 },
          { at: [21.2, 26.6, 0, 16.2], roof: 'flat', eaves: 3.4, parapet: 0.3 },
        ],
        walls: {
          3: ['ww', 'ww'],
          5: ['ww', '.D'],
          7: ['ww', 'ww'],
          9: ['WW', 'FF'],
          11: ['.', 'F'],
          2: ['w.w', 'w.w'],
          12: ['....', 'W.WW'],
          1: ['w.w.w', 'w.w.w'],
        },
        widths: { 5: [1, 1.4] },
        dormers: undefined,
        stacks: [
          [1.4, 6.4, 4],
          [12.9, 6.4, 4],
        ],
        stackWall: red,
      },
    ],
    [
      'w130065915',
      'boxFlats',
      {
        front: 11,
        eaves: 10.1,
        parapet: 0.4,
        wall: white,
        base: undefined,
        trim: lead,
        frame: '#4b5256',
        slab: '#d6d2c6',
        canopy: 'slab',
        door: '#4b5256',
        sizes: { F: [1.05, 2.1, 1], w: [1.05, 1.4, 1] },
        walls: {
          11: ['FwFwFw', 'FwFwFw', 'wF.DXX'],
          6: ['wwwwwww', 'wwwwwww', 'wFwwFww'],
          2: ['..', '..', 'XX'],
          3: ['..', '..', 'XX'],
          4: ['..', '..', 'XX'],
        },
        widths: { 11: [1, 1, 1, 1, 1.1, 1.1] },
        top: {
          back: 1.7,
          high: 2.8,
          wall: 'zinc:#7b8286',
          usual: ['Fw'],
          overhang: 0.45,
        },
      },
    ],
    [
      'w155165974',
      'boxFlats',
      {
        front: 4,
        eaves: 10.2,
        parapet: 0.35,
        wall: white,
        base: undefined,
        trim: lead,
        frame: '#4b5256',
        top: undefined,
        canopy: 'slab',
        sizes: { P: [1, 1.7, 1], F: [1.5, 2.15, 2] },
        panel: 'zinc:#7b8286',
        bars: [
          { edge: 4, deep: 13.2, roof: 'flat', eaves: 10.4 },
          { edge: 6, deep: 12.5, roof: 'flat', eaves: 9.4, more: [0.1, 0] },
          { edge: 5, deep: 6.6, roof: 'flat', eaves: 12.4, more: [-0.6, 0.2] },
        ],
        walls: {
          4: ['PPPPPPPP', 'PPPPPPPP', 'PPPPPPPP'],
          6: ['PPPPPPP', 'PPPPPPP', 'FFFPPPP'],
          0: ['PPPPPPPP', 'PPPPPPPP', 'PPPPPFFF'],
          2: ['PPPPPPP', 'PPPPPPP', 'PPPPPPP'],
          5: ['g.', 'g.', 'D.'],
          3: ['.F.', '.F.', '.F.'],
          7: ['.F.', '.F.', '.F.'],
          1: ['gg', 'gg', 'gg'],
        },
      },
    ],
    [
      'w155165975',
      'store',
      {
        front: 24,
        floors: 1,
        eaves: 3.2,
        parapet: 0.25,
        wall: white,
        trim: '#8f8d85',
        frame: '#5d4a3c',
        pitch: 2.6,
        usual: ['w'],
        street: ['w.w'],
        sizes: { w: [1.05, 1.35, 1], F: [1.5, 2.15, 2] },
        walls: { 0: ['FFF'], 1: ['F'], 25: ['FF'], 3: ['.d'] },
        door: '#5d4a3c',
        roofLights: undefined,
      },
    ],
    [
      'w155165978',
      'store',
      {
        front: 25,
        floors: 2,
        eaves: 5.7,
        parapet: 0.25,
        wall: white,
        trim: '#8f8d85',
        frame: '#5d4a3c',
        pitch: 2.6,
        usual: ['w', 'w'],
        street: ['w.w', 'w.w'],
        sizes: { w: [1.05, 1.35, 1], F: [1.5, 2.15, 2] },
        walls: { 22: ['F', 'F'], 23: ['FFF', 'FFF'], 24: ['FF', 'FF'], 20: ['.w', 'd.'] },
        door: '#5d4a3c',
      },
    ],
    [
      'w155165985',
      'councilFlats',
      {
        front: 9,
        floors: 2,
        eaves: 5.9,
        ridge: 8.9,
        roof: 'hip',
        overhang: 0.45,
        wall: 'brick:#97573f',
        cover: tile,
        crest: '#7d4a3a',
        frame: '#f1efe8',
        glazing: 'bars',
        gutter: '#e9e6dc',
        lintel: 'brick:#a5634a',
        canopy: 'hood',
        door: '#33413c',
        sizes: { w: [1.05, 1.35, 2], W: [1.75, 1.35, 3] },
        walls: {
          9: ['WwW', 'WDW'],
          1: ['wWwWw', 'WWwWW'],
        },
        stacks: [
          [-1.5, 5, 3],
          [8.6, 5, 3],
        ],
        stackWall: 'brick:#97573f',
      },
    ],
    [
      'w155165984',
      'councilFlats',
      {
        front: 3,
        floors: 2,
        eaves: 4.6,
        ridge: 7.4,
        roof: 'gable',
        overhang: 0.3,
        wall: red,
        cover: tile,
        crest: '#7d4a3a',
        lintel: 'render:#e4ded0',
        frame: '#ece6d8',
        glazing: 'bars',
        canopy: 'gable',
        door: '#4a3527',
        sizes: { W: [1.7, 1.3, 3], w: [0.95, 1.2, 2] },
        bars: [
          { edge: 7, deep: 6.55, ridge: 7.2 },
          { edge: 3, deep: 6.2, ridges: 'across', ridge: 7.4 },
        ],
        walls: {
          3: ['.', 'W', 'W'],
          2: ['.', 'D'],
          0: ['w', 'W'],
          6: ['w', 'W'],
          7: ['w.w', 'W.W'],
        },
        // The railing of the college crosses the straight line to the road.
        paths: false,
        stacks: [[2.5, 6.2, 4]],
        stackWall: red,
      },
    ],
    [
      'w148315500',
      'courtFlats',
      {
        front: 7,
        floors: 2,
        eaves: 5.6,
        ridge: 8.9,
        wall: 'gault:#c9b07f',
        cover: 'slate:#66686c',
        bands: [[2.75, 0.15, 'brick:#a5634a']],
        gablePosts: false,
        sizes: { W: [1.75, 1.3, 3], w: [1.05, 1.3, 2] },
        bars: [
          { edge: 7, deep: 9 },
          { edge: 1, deep: 18.3, ridges: 'across' },
        ],
        walls: {
          7: ['WwW', 'WdW'],
          1: ['W.W', 'GG.'],
          0: ['w.w', 'W.w'],
          2: ['w.w.w', 'w.W.w'],
          5: ['WwwW', 'FwwF'],
        },
        door: '#33413c',
      },
    ],
    [
      'w169837088',
      'courtFlats',
      {
        front: 7,
        floors: 2,
        eaves: 5.5,
        ridge: 8.5,
        wall: red,
        bands: undefined,
        lintel: 'brick:#a5634a',
        cover: tile,
        crest: '#7d4a3a',
        gablePosts: false,
        sizes: { W: [1.75, 1.3, 3], w: [1.05, 1.3, 2] },
        bars: [
          { at: [-7.7, 8, -0.1, 8.4] },
          { at: [-7.7, -0.1, -4.7, 8.4], ridges: 'across' },
          { at: [-9.3, -3, 0.5, 9.9], ridges: 'across', eaves: 5, ridge: 7.6 },
        ],
        walls: {
          7: ['WwW', 'WdW'],
          5: ['W.W', 'WwW'],
          9: ['WwwW', 'FwWF'],
        },
        door: '#33413c',
        stacks: [[1.2, 4, 3]],
        stackWall: red,
      },
    ],
  ],
} satisfies StreetStudy
