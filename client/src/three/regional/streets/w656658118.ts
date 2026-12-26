import type { StreetStudy } from '../streetStudies'

// Darwin Green BDW1, western detached plots facing NIAB and the short
// parallel street by Whitehouse Lane. March 2021 photographs, pp 9–10,
// show the red and brown gables, dark vertical windows and planted margins.
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf#page=9
// A local listing confirms side parking and three levels on the NIAB side.
// https://www.onthemarket.com/details/17064849/
// EA 1 m ranges (2022 composite) fix ridges near 10 m. Treat the upper
// room as a loft, between the slopes. Eaves, doors, lamps, small returns
// and individual colours are estimates, as are both roofs on the spur.
const clay = 'brick:#a96851'
const russet = 'brick:#915643'
const iron = '#393f43'

export default {
  footway: 1.65,
  posts: [
    [0, 1, 16, 'lamp'],
    [2, -1, 21.7, 'lamp'],
    [3, 1, 36.3, 'lamp'],
    [6, -1, 22.4, 'lamp'],
  ],
  homes: [
    // The southern side turns with the bend. At each end of the run
    // the garden stops short of the unbuilt plot.
    {
      type: 'ownGable',
      edge: 2,
      depth: 9.45,
      wall: clay,
      eaves: 7.22,
      ridge: 9.9,
      garden: 'beds',
      drive: 'side',
      paving: 'block',
      screen: true,
      porch: 'hood',
      hood: iron,
      doorStyle: 'tall',
      lower: [[0.68, 1.55, 2, 2.31, 1.76]],
      upperWindows: [
        [0.24, 0.77, 1],
        [0.68, 1.55, 2, 5.07, 1.82],
      ],
      gableWindows: [[0.51, 1.28, 2, 8.29, 1.94]],
      walls: {
        rear: {
          lower: [
            [0.27, 1.15, 1],
            [0.69, 1.79, 2, 2.24, 2.18],
          ],
          upper: [
            [0.27, 1.16, 2],
            [0.7, 1.39, 2],
          ],
          gable: [[0.5, 1.19, 2, 8.04, 1.6]],
        },
      },
      homes: [
        ['w860344362', 'R', { eaves: 7.55, ridge: 10, wall: russet }],
        ['w860344363', 'R', { eaves: 7.2, ridge: 9.6 }],
        ['w860344364', 'R', { ridge: 9.8, paint: '#4b5455' }],
        ['w860344365', 'R', { eaves: 6.59, ridge: 9.7, wall: russet, garden: 'open' }],
        ['w860344366', 'L', { eaves: 7.35, paint: '#48575e' }],
        ['w860344367', 'L', { eaves: 7.6, wall: russet, garden: 'open' }],
        ['w860344368', 'L', { eaves: 7.76, ridge: 10, wall: russet }],
        ['w860344369', 'L', { ridge: 10 }],
        ['w860344370', 'L', { eaves: 7.34, ridge: 10, paint: '#414847' }],
        ['w860344371', 'L', { eaves: 6.78, ridge: 10, wall: russet }],
        // Extend the straight aprons to meet the flags on both sides
        // of the bend.
        ['w860344372', 'L', { eaves: 6.8, ridge: 10, crossing: 4.61 }],
        ['w860344373', 'L', { eaves: 7.3, wall: russet, garden: 'open', crossing: 4.7 }],
      ],
    },
    {
      type: 'ownGable',
      edge: 0,
      depth: 9.45,
      wall: russet,
      eaves: 6.46,
      ridge: 9.61,
      garden: 'beds',
      drive: 'side',
      paving: 'block',
      screen: true,
      porch: 'recess',
      doorStyle: 'tall',
      upperWindows: [
        [0.25, 0.82, 1],
        [0.67, 1.44, 2, 5.11, 1.92],
      ],
      gableWindows: [[0.5, 1.07, 1, 8.15, 1.88]],
      homes: [
        ['w860344378', 'R', { eaves: 6.14, ridge: 9.15, wall: clay }],
        ['w860344375', 'R', { ridge: 9.43 }],
        ['w860344374', 'R', { eaves: 6.3, wall: clay, paint: '#384d56' }],
        ['w860344377', 'R', { eaves: 6.99, ridge: 9.79, crossing: 4.61 }],
        ['w860344376', 'R', { eaves: 6.12, wall: clay, crossing: 4.7 }],
      ],
    },
    // The two close-set gables on the unnamed arm of Randal Way.
    // Keep the dropped end by w693642726. The next apron reaches
    // under the taper towards the flats at Randal Way.
    {
      type: 'ownGable',
      road: 'w656658119',
      edge: 2,
      wall: clay,
      eaves: 6.76,
      ridge: 9.62,
      depth: 8.86,
      porch: 'recess',
      garden: 'paved',
      drive: 'none',
      homes: [
        ['w693642725', 'L', { footway: 3.49 }],
        ['w693642726', 'R', { wall: russet }],
      ],
    },
  ],
  blocks: [
    ['w963499809', 'store', { front: 0, wall: russet, street: ['L'], usual: ['.'], eaves: 2.79, door: iron }],
  ],
} satisfies StreetStudy
