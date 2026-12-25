import type { StreetStudy } from '../streetStudies'

// Mill Street: 1 to 27 on the north side, 2 to 10 and the row to Glisson Road on
// the south side, and the Six Bells at the corner of Covent Garden.
//
// Measured: eaves, ridges, chimneys and rear wings, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// Seen: the eastern end of 1 to 27 and the corner row at Glisson Road in sale
// photographs of 2026. The pub on a view of the 1970s.
// https://capturingcambridge.org/petersfield/covent-garden/
//
// Estimates: the western houses, 2 to 8, all backs and most door colours, and the
// colours and the garden rooms of the pub today.
const gault = 'gault:#ab9a76',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0',
  white = 'painted:#ebe8de'

export default {
  homes: [
    {
      type: 'plainRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 5.9,
      ridge: 7.1,
      heads: [2.35, 4.95],
      lintel: stone,
      arch: 'flat',
      outrigger: { two: 3.4, one: 2.2, eaves: 4.2, ridge: 5.4 },
      homes: [
        // 1 to 27 from the Covent Garden end. The first five are a little lower.
        [
          'w134821066',
          'RLRLRLRLRLRLRL',
          {
            edge: 3,
            each: {
              0: { eaves: 5.6, ridge: 6.6, paint: '#33493d' },
              1: { eaves: 5.6, ridge: 6.6, paint: '#26282a' },
              2: { eaves: 5.6, ridge: 6.6, paint: '#7b2d28', coat: white },
              3: { eaves: 5.6, ridge: 6.6, paint: '#31455c' },
              4: { eaves: 5.6, ridge: 6.6, paint: '#e2ded2' },
              5: { paint: '#33493d' },
              6: { paint: '#26282a' },
              7: { paint: '#e2ded2' },
              8: { paint: '#7b2d28' },
              9: { paint: '#26282a', coat: white },
              10: { paint: '#31455c' },
              11: { paint: '#e2ded2' },
              12: { paint: '#7b2d28' },
              13: { paint: '#8b9896' },
            },
          },
        ],
        // 8 to 2.
        [
          'w134821070',
          'RLRL',
          {
            edge: 1,
            eaves: 5.6,
            ridge: 7,
            depth: 6.4,
            rear: [4, 5.2, 'shed'],
            outrigger: false,
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#e2ded2', coat: white },
              2: { paint: '#31455c' },
              3: { paint: '#26282a' },
            },
          },
        ],
        // To the corner of Glisson Road, whose pavement runs along the west gable.
        [
          'w134821064',
          'LRLRLRL',
          {
            edge: 3,
            eaves: 5.8,
            ridge: 7.3,
            depth: 7.4,
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#7b2d28' },
              2: { paint: '#26282a' },
              3: { paint: '#e2ded2' },
              4: { paint: '#33493d', coat: white },
              5: { paint: '#8b9896' },
              6: {
                paint: '#31455c',
                outrigger: false,
                rear: [4.6, 5.8, 'lean'],
                walls: {
                  right: {
                    lower: [[0.7, 0.8, 1]],
                    upper: [[0.7, 0.8, 1]],
                  },
                },
              },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Six Bells: two roofs behind each other, a low rendered front to Covent Garden
    // and flat rooms towards the garden. Joinery and signs stand in its model.
    [
      'w372486548',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        ground: 2.85,
        eaves: 4.9,
        ridge: 6,
        wall: 'render:#e6ddc8',
        cover: slate,
        frame: '#eeece4',
        gutter: '#2f3132',
        bands: [[0, 0.7, 'render:#3a3b3d']],
        bars: [
          { at: [-0.1, 7.95, 0, 1], roof: 'flat', eaves: 2.95 },
          { at: [-0.1, 7.95, 1, 4.9], roof: 'gable', ridges: 'along', eaves: 4.9, ridge: 5.9 },
          { at: [-0.1, 7.95, 4.9, 8.6], roof: 'gable', ridges: 'along', eaves: 4.9, ridge: 6 },
          { at: [-0.1, 7.95, 8.6, 15.1], roof: 'flat', eaves: 2.75 },
        ],
        walls: { 0: ['...', 'www'], 1: ['.....', 'w.D..'], 2: ['.....', 'w.w.w'], 3: ['.'] },
        usual: ['.'],
        widths: { 1: [1.2, 1, 1.1, 1.6, 1.6] },
        sizes: { w: [1.15, 1.3, 1], D: [1, 2.1, 1] },
        door: '#33493d',
        canopy: 'none',
      },
    ],
  ],
} satisfies StreetStudy
