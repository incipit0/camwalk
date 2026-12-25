import type { StreetStudy } from '../streetStudies'

// Wilberforce Road, the east side from 7 to 21 in large gardens, and the groundsman's
// house behind the pavilion of Emmanuel College. The pavilion has a model of its own in
// ../../blocks. The place `wilberforce` draws the hedges, the drives, the fence of the
// sports ground and the open loggia on the roof of 9.
//
// Measured: ridges, flat roofs, wings and roof storeys, from the Environment Agency 1 m
// height survey flown on 11 December 2019. It lies about 1.4 m north-east of the map here.
//
// Seen:
//   7, c1938, June 2000, April 2015 and April 2026:
//   https://www.cambridge2000.com/cambridge2000/html/0006/P6181401.html
//   https://www.geograph.org.uk/photo/4483201 https://www.geograph.org.uk/photo/8297973
//   9 by Dora Cosens, 1937, listed grade II, July 2000 and October 2021:
//   https://www.cambridge2000.com/cambridge2000/html/0007/P7211841.html
//   https://commons.wikimedia.org/wiki/File:9_Wilberforce_Road,_Cambridge.jpg
//   19 by H C Hughes, 1934, from the garden in March 2003, with one gable of 17 behind it:
//   https://www.cambridge2000.com/cambridge2000/html/2003/P31310649.html
//   The groundsman's house, 1910, July 2012, and its listing 1422595:
//   https://www.geograph.org.uk/photo/3024687
// Read: 11 by Tim Bond, 2007, "shallow monopitches (metal), render, metal cladding", 17 by
//   David Roberts, 1953, and 21 by T F Morris and Partners, 1965, in the lists of
//   https://www.ukmoho.co.uk/html/town/Cambridge_Cambridgeshire.html
//
// Estimates: the street fronts of 11, 17, 19 and 21, everything about the wide house between
// 11 and 17 apart from its roofs, all garden sides, and which outline is 17 and which is 21,
// from the order of the numbers.
const red = 'brick:#a67a5e',
  dun = 'brick:#966a56',
  buff = 'gault:#c0a67e',
  white = 'render:#ebe8de',
  brown = 'concrete:#5d4a40',
  slates = 'slate:#6d6f73',
  black = '#33373a',
  cream = '#eceae2'

export default {
  tarmac: true,
  // Lamps on the garden side and poles beyond them, read off the views of 2014 and 2026.
  posts: [
    [1, -1, 12, 'lamp'],
    [1, -1, 52, 'lamp'],
    [1, -1, 70, 'pole'],
    [1, -1, 92, 'lamp'],
    [1, -1, 118, 'pole'],
    [1, -1, 132, 'lamp'],
    [2, -1, 14, 'pole'],
    [2, -1, 34, 'lamp'],
    [2, -1, 62, 'pole'],
    [2, -1, 74, 'lamp'],
    [2, -1, 101, 'lamp'],
  ],
  // Marked bays along the hedges, 2015 to 2019.
  parking: [
    [1, 62, -1.9, 2],
    [1, 68.4, -1.9, 5],
    [1, 88, -1.9, 1],
    [1, 103, -1.9, 6],
    [1, 109.4, -1.9, 0],
    [2, 52, -1.9, 3],
    [2, 58.4, -1.9, 7],
    [2, 71, -1.9, 4],
  ],
  blocks: [
    // 7: a hipped wing comes forward with the door below a tall stair window.
    [
      'w153058580',
      'gardenCourt',
      {
        front: 2,
        floors: 2,
        eaves: 5.2,
        ridge: 9.1,
        wall: red,
        cover: brown,
        crest: '#5d4a40',
        gutter: cream,
        glazing: 'bars',
        canopy: 'none',
        lintel: red,
        door: '#2f4b86',
        sizes: { W: [1.7, 1.6, 3], w: [1.15, 1.5, 2], F: [2.6, 2.15, 4], n: [0.8, 1.1, 1] },
        walls: {
          2: ['WW...w', 'wW...w'],
          0: ['w.WW.w', 'W.FF.w'],
          1: ['.w.', '.w.'],
          3: ['w..', 'w..'],
        },
        widths: { 2: [3, 2.9, 1.5, 1.5, 1.5, 4.2] },
        stackWall: red,
        stacks: [
          [4.6, 5.6, 3],
          [14.1, 3.2, 2],
        ],
        add: [
          {
            at: [6.1, 10.4, -2.1, 2.6],
            floors: 2,
            eaves: 5.2,
            ridge: 7.6,
            roof: 'hip',
            ridges: 'across',
            wall: red,
            cover: brown,
            walls: { 0: ['W', 'D'], 1: ['w', '.'], 3: ['w', 'w'] },
            sizes: { W: [1.25, 2.1, 3], D: [1.3, 2.4, 1], w: [0.9, 1.2, 2] },
            // Panels beside the stair window, pale green in 2026 and white in 2000
            clad: { 0: ['p', '.'] },
            finishes: { p: 'board:#b9c9ba' },
            glazing: 'bars',
            door: '#2f4b86',
            canopy: 'slab',
            slab: '#e9e7df',
            gutter: cream,
          },
          {
            type: 'store',
            at: [-3.3, 0, 2.2, 8.4],
            eaves: 2.6,
            wall: red,
            trim: cream,
            door: '#a9bba9',
            walls: { 0: ['G'] },
            garageDoor: '#a9bba9',
          },
        ],
        paths: false,
      },
    ],
    // 9: whitewashed brick, steel windows and a room at the front below the canopy.
    [
      'w153058577',
      'deckFlats',
      {
        front: 4,
        floors: 2,
        eaves: 5.5,
        ridge: 5.5,
        parapet: 0.12,
        wall: 'painted:#efeee8',
        trim: '#d9d8d2',
        frame: '#5b666b',
        sill: '#5b666b',
        lintel: 'painted:#efeee8',
        door: '#3f5a55',
        slab: '#eeede7',
        canopy: 'none',
        sizes: { W: [2.5, 1.35, 5], w: [2, 1.2, 4], n: [0.75, 1.1, 1], F: [2.6, 2.2, 4], X: [1.5, 2.1, 2] },
        walls: {
          4: ['.W.w.n', '...D.w'],
          3: ['w..w', 'w...'],
          5: ['W.w', 'F.w'],
          2: ['W.W', 'W.F'],
          0: ['w', 'w'],
          1: ['n', 'F'],
        },
        widths: { 4: [1.6, 2.7, 1.1, 2.7, 1.8, 2.8] },
        add: [
          {
            type: 'store',
            at: [0.3, 5.7, -1.7, 0],
            eaves: 2.75,
            wall: 'painted:#efeee8',
            trim: '#e4e3dd',
            frame: '#5b666b',
            sill: '#5b666b',
            walls: { 0: ['.W'], 3: ['w'] },
            sizes: { W: [2.8, 1.35, 5], w: [0.9, 1.35, 2] },
          },
          // The canopy runs on over the door
          {
            type: 'oriel',
            at: [5.7, 9.3, -1.35, 0],
            above: 2.55,
            eaves: 2.75,
            wall: 'painted:#efeee8',
            street: ['.'],
          },
        ],
        paths: false,
      },
    ],
    // 11: two metal roofs which fall towards the garden. The map fills the corner between
    // the wings, where the survey has lower ground.
    [
      'w153058586',
      'slopeFlats',
      {
        front: 4,
        floors: 2,
        eaves: 5.85,
        ridge: 6.55,
        ground: 3,
        wall: 'render:#e4e1d6',
        cover: 'zinc:#7c8286',
        bars: [
          { at: [-0.2, 21.3, -0.1, 10.4], roof: 'lean', eaves: 5.85, ridge: 6.55 },
          { at: [-0.2, 6, 10, 17.6], roof: 'flat', eaves: 6, ridge: 6 },
          { at: [6, 14.6, 10.3, 17.3], roof: 'flat', eaves: 2.9, ridge: 2.9 },
        ],
        frame: '#4a4f52',
        trim: '#6a7074',
        sill: '#6a7074',
        canopy: 'none',
        door: '#7a5a3c',
        sizes: { W: [2.4, 1.2, 3], w: [1.2, 1.2, 1], F: [2.8, 2.3, 3], n: [0.7, 2.2, 1] },
        walls: {
          4: ['w.W..W.w', '...D.n.w'],
          0: ['.W.', '.F.'],
          2: ['....', 'F.FF'],
          3: ['w..w', 'w..w'],
          5: ['.W.', '.F.'],
          1: ['.', 'F'],
        },
        clad: { 4: ['..mm.mm.', '........'], 0: ['mmm', '...'] },
        finishes: { m: 'zinc:#5f676b' },
        add: [
          { type: 'store', at: [0.6, 9.2, -1.8, 0], eaves: 3.2, wall: 'zinc:#5f676b', walls: { 0: ['GG.'] } },
        ],
        garageDoor: '#8b9093',
        paths: false,
      },
    ],
    // A wide house with two wings at the back and a small gable over the door.
    [
      'w153058579',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.5,
        ridge: 7.8,
        wall: buff,
        cover: brown,
        crest: '#5d4a40',
        gutter: '#4a4744',
        lintel: buff,
        bars: [
          { at: [0, 18.9, 0, 9.8], roof: 'hip', eaves: 5.5, ridge: 7.8, ridges: 'along' },
          { at: [0, 5.6, 7, 15.4], roof: 'hip', eaves: 5.5, ridge: 7.3, ridges: 'across' },
          { at: [13.3, 18.9, 7, 15.4], roof: 'hip', eaves: 5.5, ridge: 7.3, ridges: 'across' },
          { at: [0, 18.9, 15.2, 18.4], roof: 'flat', eaves: 3.2, ridge: 3.2 },
          { at: [5.4, 13.5, 9.6, 15.4], roof: 'flat', eaves: 3.2, ridge: 3.2 },
        ],
        sizes: { W: [2.2, 1.25, 3], w: [1.4, 1.2, 2], F: [2.6, 2.1, 3], n: [0.8, 1.2, 1] },
        walls: {
          2: ['W.w..w.W', 'W.w..W.W'],
          0: ['.....', 'F.F.F'],
          1: ['.w..w', '.w..W'],
          3: ['w..w.', 'W..w.'],
        },
        stackWall: buff,
        stacks: [[17.2, 4.9, 2]],
        add: [
          {
            at: [7.5, 11.5, -1.2, 1.6],
            floors: 2,
            eaves: 5.5,
            ridge: 6.9,
            roof: 'gable',
            ridges: 'across',
            wall: buff,
            cover: brown,
            bands: [],
            gablePosts: false,
            lintel: buff,
            sizes: { w: [1.8, 1.25, 3], D: [1.9, 2.3, 2] },
            walls: { 0: ['w', 'D'], 1: ['.', '.'], 3: ['.', '.'] },
            canopy: 'none',
            door: '#5a3f2e',
            gutter: '#4a4744',
          },
        ],
        paths: false,
      },
    ],
    // 17: brown brick and slates, with small gables across the ridge.
    [
      'w153058585',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.6,
        ridge: 9,
        wall: dun,
        cover: slates,
        crest: '#6d6f73',
        gutter: cream,
        lintel: dun,
        door: '#33453b',
        canopy: 'slab',
        slab: cream,
        bars: [
          { at: [0, 16.4, 0, 10.6], ridges: 'along' },
          { at: [0, 16.4, 10.4, 13.4], roof: 'flat', eaves: 2.8, ridge: 2.8 },
        ],
        sizes: { W: [2.4, 1.3, 4], w: [1.3, 1.3, 2], F: [2.6, 2.1, 4], n: [0.7, 1.1, 1] },
        walls: {
          2: ['W.w.n.W', 'W.w.D.W'],
          0: ['W.w.W', 'F.w.F'],
          1: ['..w..', 'w...w', 'w...w'],
          3: ['..w..', '.w.w.', '.....'],
        },
        // The survey has four cross gables of uneven strength along the ridge.
        gablets: [
          [2, 0.15, 3.2, 2.6],
          [2, 0.42, 3.2, 2.6],
          [2, 0.67, 3.2, 2.6],
          [2, 0.89, 3.2, 2.6],
          [0, 0.12, 3.2, 2.6],
          [0, 0.36, 3.2, 2.6],
          [0, 0.61, 3.2, 2.6],
          [0, 0.86, 3.2, 2.6],
        ],
        stackWall: dun,
        stacks: [[12.6, 5.7, 3]],
        paths: false,
      },
    ],
    // 19: white walls below a tiled coping. The room on the roof opens to the west.
    [
      'w153058582',
      'deckFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.7,
        ridge: 5.7,
        parapet: 0.12,
        wall: white,
        trim: '#7b4c3b',
        frame: '#5a3f35',
        sill: '#d9d6cb',
        lintel: white,
        canopy: 'slab',
        slab: '#e4e1d6',
        door: '#5a3f35',
        bars: [
          { at: [0, 9.2, 0, 16.4], roof: 'flat', eaves: 5.7, ridge: 5.7 },
          { at: [0, 5.4, 3.4, 15.4], roof: 'flat', eaves: 8.3, ridge: 8.3 },
        ],
        sizes: { X: [3, 1.35, 5], w: [1.2, 1.3, 2], n: [0.62, 1.1, 1], F: [2.6, 2.2, 4], W: [2.9, 1.35, 5] },
        walls: {
          2: ['.X.', 'D.W'],
          0: ['w.w', 'F.w'],
          3: ['n.nn.nn.nn', '..........'],
          1: ['.w.w..w.', '.w....w.'],
        },
        widths: { 2: [2.6, 3.6, 3] },
        add: [
          {
            type: 'store',
            at: [9.2, 12, 1.4, 9.6],
            eaves: 2.6,
            wall: 'board:#eceae2',
            trim: cream,
            frame: cream,
            sill: cream,
            walls: { 0: ['X'], 1: ['X'], 2: ['X'] },
            sizes: { X: [9, 1.9, 8] },
          },
        ],
        paths: false,
      },
    ],
    // 21: one low gable towards the road and a garage beside it.
    [
      'w153058578',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.2,
        ridge: 7.5,
        ridges: 'across',
        wall: buff,
        upper: 'board:#8b8f8d',
        cover: brown,
        crest: '#5d4a40',
        gutter: cream,
        lintel: buff,
        door: '#33453b',
        canopy: 'slab',
        slab: cream,
        sizes: { W: [3, 1.3, 4], w: [1.3, 1.2, 2], F: [3, 2.1, 4], n: [0.7, 1.1, 1] },
        walls: {
          2: ['.W.w', '.W.D'],
          0: ['.W.w', 'F..F'],
          1: ['w..n..w', '.......'],
          3: ['w..n..w', '.......'],
        },
        stackWall: buff,
        stacks: [[4.9, 8.4, 2]],
        add: [
          {
            type: 'store',
            at: [9.6, 14.2, 2.8, 12.2],
            eaves: 2.9,
            wall: buff,
            trim: cream,
            walls: { 0: ['.G'] },
            garageDoor: '#e4e2da',
          },
        ],
        paths: false,
      },
    ],
    // The groundsman's house: pale pink roughcast, one gable to the road and one to the south.
    [
      'w1263795824',
      'gardenCourt',
      {
        front: 7,
        floors: 2,
        eaves: 4.8,
        ridge: 7.7,
        wall: 'dash:#dcc5c0',
        cover: 'plain:#5d463b',
        crest: '#6b4a3c',
        gutter: black,
        trim: cream,
        glazing: 'bars',
        canopy: 'gable',
        lintel: 'dash:#dcc5c0',
        door: '#2f4b86',
        bars: [
          { at: [-0.3, 10.2, 0, 5.4], eaves: 4.8, ridge: 7.7, roof: 'hip', gableEnd: 'left', ridges: 'along' },
          { at: [4.4, 10, 0.4, 10], eaves: 4.8, ridge: 7.5, roof: 'gable', ridges: 'across' },
          { at: [9.8, 15.4, 0, 9.6], roof: 'flat', eaves: 2.8, ridge: 2.8 },
          { at: [1.8, 4.8, 5, 9.6], roof: 'lean', eaves: 2.5, ridge: 4.2 },
        ],
        sizes: { w: [1.1, 1.1, 2], W: [2.1, 1.5, 4], n: [0.8, 0.95, 2], C: [2.4, 1.4, 3] },
        walls: {
          7: ['..n...', '.w..n.'],
          5: ['.', '.'],
          6: ['w', 'W'],
          15: ['w...', 'C..w'],
          1: ['.', 'D'],
          2: ['.', '.'],
          3: ['.', '.'],
        },
        stackWall: 'brick:#8f5b47',
        stacks: [[6.9, 3.4, 2]],
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
