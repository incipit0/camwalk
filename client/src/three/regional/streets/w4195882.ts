import type { StreetStudy } from '../streetStudies'

// Benians Court, homes of St John's College round one loop of paving, with the college sheds
// on Churchill Road which belong to the same blocks of the map.
//
// Measured: eaves, ridges, chimneys and flat roofs, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
// Seen: the terrace on the north side in buff brick and the flats on the south side in red,
//   both with low brown roofs, brown frames and pale lintels:
//   https://www.geograph.org.uk/photo/8297969 (9 April 2026)
// Estimates: the number of homes in the terrace, all doors, the west flats apart from their
// form, and the walls of the college sheds.
const buff = 'gault:#d0b17f',
  red = 'brick:#a06a54',
  tiles = 'concrete:#5f4a40',
  pale = 'render:#d9ccb0',
  brown = '#4a342a',
  // The brick of the courts and the Dining Hall in churchillCollegeParts.ts
  college = 'gault:#84725e'

export default {
  homes: [
    // The terrace. Every other home is a mirror of the one before.
    {
      type: 'leanPorch',
      edge: 3,
      eaves: 5.2,
      ridge: 6.9,
      wall: buff,
      cover: tiles,
      crest: '#54423a',
      hood: tiles,
      lintel: pale,
      sill: '#d9ccb0',
      frame: brown,
      trim: brown,
      gutter: '#2d2826',
      porch: 'none',
      doorStyle: 'plank',
      paint: '#5a3d2c',
      lower: [[0.68, 1.3, 2, 2.25, 1.2]],
      upperWindows: [
        [0.2, 0.7, 1],
        [0.7, 1.3, 2],
      ],
      flatBacks: true,
      garden: 'hedge',
      drive: 'none',
      paving: 'block',
      // The loop turns away from the last front.
      each: { 5: { plot: 7 } },
      homes: [['w148315490', 'RLRLRL']],
    },
  ],
  blocks: [
    // The flats opposite, with a round window over each way in.
    [
      'w148315505',
      'courtFlats',
      {
        front: 6,
        floors: 2,
        eaves: 5.3,
        ridge: 7.9,
        wall: red,
        cover: tiles,
        crest: '#54423a',
        lintel: pale,
        sill: '#d9ccb0',
        frame: brown,
        trim: brown,
        gutter: '#2d2826',
        bands: [],
        gablePosts: false,
        canopy: 'slab',
        slab: '#7f8b94',
        door: '#5a3d2c',
        bars: [
          { edge: 6, deep: 15.9 },
          { edge: 3, deep: 5, eaves: 5.2, ridge: 6.7, ridges: 'across', roof: 'gable' },
        ],
        sizes: { W: [1.75, 1.05, 3], w: [1.2, 1.05, 2], s: [0.7, 0.7, 1] },
        walls: {
          6: ['wsWWWsw', 'wDWwWDw'],
          0: ['WwWWwW', 'WwWWwW'],
        },
        usual: ['w'],
      },
    ],
    // Three floors in one long bent range on the west side of the loop.
    [
      'w148315471',
      'courtFlats',
      {
        front: 11,
        floors: 3,
        eaves: 7.9,
        ridge: 10.4,
        wall: buff,
        cover: tiles,
        crest: '#54423a',
        lintel: pale,
        sill: '#d9ccb0',
        frame: brown,
        trim: brown,
        gutter: '#2d2826',
        bands: [],
        gablePosts: false,
        canopy: 'slab',
        slab: '#7f8b94',
        door: '#5a3d2c',
        sizes: { W: [1.75, 1.15, 3], w: [1.2, 1.15, 2], s: [0.7, 0.7, 1] },
        bars: [
          // Hips at the bends keep the gables of one part out of the roof of the next.
          { edge: 7, deep: 9.7, more: [2, 0], roof: 'hip', gableEnd: 'right' },
          { edge: 3, deep: 10, more: [2, 2], roof: 'hip' },
          { edge: 18, deep: 10, more: [2, 2], roof: 'hip' },
          { edge: 14, deep: 9.9, more: [0, 2], roof: 'hip', gableEnd: 'left' },
        ],
        walls: {
          9: ['WwsWWswW', 'WwsWWswW', 'WwDWWDwW'],
          10: ['WsWW', 'WsWW', 'WDWW'],
          11: ['WWsW', 'WWsW', 'WWDW'],
          12: ['WsW', 'WsW', 'WDW'],
          7: ['WwWWwWWw'],
          3: ['WwWWw'],
          18: ['WwWWw'],
          14: ['WwW'],
        },
        usual: ['s'],
        stackWall: buff,
      },
    ],
    // Churchill College. High halls with flat roofs in steps, perhaps its squash courts.
    [
      'w148247745',
      'store',
      {
        front: 0,
        eaves: 7.4,
        wall: college,
        cover: 'felt:#77736a',
        trim: '#6f675c',
        overhang: 0.05,
        bars: [
          { at: [-0.2, 10, 0, 13.8], roof: 'flat', eaves: 8.1 },
          { at: [10, 12.5, 0, 13.8], roof: 'flat', eaves: 5.9 },
          { at: [12.5, 22.5, 0, 13.8], roof: 'flat', eaves: 7.4 },
          { at: [22.5, 30.3, 0, 13.8], roof: 'flat', eaves: 2.6 },
        ],
        walls: { 0: ['....d...sss'] },
      },
    ],
    // The model of the entrance range is in ../../blocks/w148247738.ts. This row only opens its
    // portal to walkers, as far as the doors.
    [
      'w148247738',
      'store',
      {
        front: 24,
        floors: 3,
        eaves: 8.5,
        parking: 9.4,
        sizes: { U: [3.3, 2.6, 1] },
        widths: { 24: [3.96, 3.64, 3.26] },
        walls: { 24: ['...', '...', '.U.'] },
        usual: ['.'],
        paths: false,
      },
    ],
    // Its cycle shed on Storey's Way, open all round.
    [
      'w148247755',
      'store',
      {
        front: 1,
        eaves: 2.4,
        street: ['U'],
        usual: ['U'],
        wall: 'board:#5c5348',
        cover: 'felt:#6d706f',
        trim: '#4a4d50',
      },
    ],
    // A plant house, by its shape.
    [
      'w148247759',
      'store',
      {
        front: 7,
        eaves: 5.5,
        wall: college,
        cover: 'felt:#77736a',
        trim: '#6f675c',
        overhang: 0.05,
        bars: [
          { at: [-0.1, 15, -0.1, 6.15], roof: 'flat', eaves: 5.5 },
          { at: [-0.1, 15, 6.15, 11.1], roof: 'flat', eaves: 3.1 },
        ],
        walls: { 7: ['L..L'], 6: ['.L.'] },
        plant: [[8, 8.8, 2.4, 1.6, 1.3]],
      },
    ],
    [
      'w148248184',
      'store',
      { front: 1, eaves: 2.1, street: ['U'], wall: 'board:#6b5a47', cover: 'felt:#6d706f' },
    ],
    // The garages of No. 76 Storey's Way.
    [
      'w148247811',
      'store',
      {
        front: 1,
        eaves: 2.6,
        ridge: 3.7,
        roof: 'gable',
        wall: 'gault:#8f7b5e',
        cover: 'plain:#64533f',
        crest: '#5d4d3c',
        street: ['GGGd'],
        garageDoor: '#4d5650',
      },
    ],
    [
      'w1471800265',
      'store',
      {
        front: 3,
        eaves: 2.5,
        ridge: 3.4,
        roof: 'gable',
        wall: 'board:#6b5a47',
        cover: 'felt:#5f615f',
        walls: { 3: ['L'] },
      },
    ],
  ],
} satisfies StreetStudy
