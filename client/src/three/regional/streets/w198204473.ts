import type { StreetStudy } from '../streetStudies'
import type { BlockOptions, Picture } from '../homeBlocks'

// Sherlock Close. Four of the five James & Bywaters blocks, dated 1960
// in Cambridge Suburbs and Approaches, Huntingdon Road, March 2009 p.15.
// The fifth (w158294033) is across the batch line.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2018%20-%20SUBURBS%20AND%20APPROACHES%20STUDIES_1.pdf
// Central garden aspect, brick, blue panels, white frames and communal
// entrances from the listing photographs and descriptions, undated,
// consulted 26 December 2026
// https://www.onthemarket.com/details/15764708/
// https://www.onthemarket.com/details/16497015/
// https://www.onthemarket.com/details/16336136/
// Heights and flat decks from the EA 2022 regional composite. The long slab
// w158293885 has a house tag but the address, height and plan match its
// neighbours. Stair positions, glazing rhythm, colours, shrubs and door
// connections to the two mapped private walks are estimates. The spiral
// stairs photographed in 2010 are simplified to glazed stair bays.
// https://www.cambridge2000.com/gallery2/html/2010/P52340525e.html
const court = {
  roof: 'flat',
  eaves: 8,
  ridge: 8,
  parapet: 0.23,
  wall: 'brick:#895d47',
  panel: 'board:#406787',
  door: '#355c80',
  frame: '#f2f1ea',
  trim: '#e4e1d9',
  sill: '#d8d8d1',
  slab: '#d8d6cc',
  cover: 'felt:#535351',
  gutter: '#4b4c4b',
  canopy: 'slab',
  sizes: { W: [2.35, 1.5, 3], w: [1.75, 1.45, 2], P: [1.55, 1.5, 2], g: [1.85, 2, 3], D: [1.8, 2.25, 2] },
  bands: [
    [2.62, 0.11, 'render:#d7d3c8'],
    [5.2, 0.11, 'render:#d7d3c8'],
  ],
} satisfies BlockOptions
const stairs: Picture = ['WwPgnWwWngPwW', 'WwPDnWwWnDPwW']
const rooms: Picture = ['WwwWPwwPWwwW', 'FwwWPwwPWwwF']
const end: Picture = ['.s.', '...']

export default {
  blocks: [
    // Parallel to Sherlock Road. The access paths turn to meet the
    // footways round the ends of the building.
    [
      'w158293792',
      'councilFlats',
      {
        ...court,
        front: 0,
        eaves: 8.1,
        ridge: 8.1,
        walls: { 0: stairs, 1: end, 2: rooms, 3: end },
        mitrePaths: true,
        paths: [
          [
            [10.3, -0.1],
            [10.3, -3.2],
            [-2.7, -3.2],
          ],
          [
            [28, -0.1],
            [28, -3.7],
            [39.4, -3.7],
          ],
        ],
        fences: [
          ['beds', [0.6, -0.9], [7.8, -0.9], 0.58],
          ['beds', [12.1, -0.9], [18.3, -0.9], 0.73],
          ['beds', [30, -0.9], [37.4, -0.9], 0.64],
          ['hedge', [0.2, 13.7], [14.3, 13.7], 0.85],
          ['hedge', [17.1, 13.7], [35.3, 13.7], 0.85],
        ],
      },
    ],
    // Short links to the transverse path on the south-west side.
    [
      'w158293885',
      'councilFlats',
      {
        ...court,
        front: 1,
        eaves: 8.1,
        ridge: 8.1,
        walls: { 0: end, 1: stairs, 2: end, 3: rooms },
        paths: [
          [
            [10.4, -0.05],
            [10.4, -2.6],
          ],
          [
            [28.3, -0.05],
            [28.3, -2.5],
          ],
        ],
        fences: [
          ['beds', [12, -1], [18, -1], 0.55],
          ['beds', [20.8, -1], [26.7, -1], 0.65],
          ['hedge', [0.6, 11.5], [16.4, 11.5], 1.1],
        ],
      },
    ],
    // The two halves step around the turn in the garden path.
    [
      'w158293833',
      'councilFlats',
      {
        ...court,
        front: 7,
        walls: {
          0: ['.'],
          1: ['WwPgPwW', 'WwPDPwW'],
          2: end,
          3: ['WwwPwW', 'FwwPwW'],
          4: ['.'],
          5: ['WwPwwW', 'WwPwwF'],
          6: end,
          7: ['WwPgPwW', 'WwPDPwW'],
        },
        mitrePaths: true,
        paths: [
          [
            [9.7, -0.05],
            [9.7, -5.4],
          ],
          [
            [29.3, 2.7],
            [29.3, -7.6],
            // Meet the diagonal section of w198204474 squarely.
            [24.86, -14.13],
          ],
        ],
        fences: [
          ['beds', [1.3, -1.25], [7.4, -1.25], 0.5],
          ['beds', [11.2, -1], [17.8, -1], 0.7],
          ['beds', [21, 1.5], [27.4, 1.5], 0.6],
          ['beds', [31, 1.4], [37.9, 1.4], 0.55],
        ],
      },
    ],
    // Northern return behind the parking court, opposite w158294033.
    // Access follows the end of the private drive w126289959.
    [
      'w158294193',
      'councilFlats',
      {
        ...court,
        front: 3,
        walls: { 0: end, 1: rooms, 2: end, 3: stairs },
        mitrePaths: true,
        paths: [
          [
            [10.4, -0.1],
            [10.4, -4],
            [2.2, -4],
            [2.2, -24.02],
          ],
          [
            [28.2, -0.1],
            [28.2, -4],
            [10.4, -4],
          ],
        ],
        fences: [
          ['beds', [3.4, -1.5], [8.4, -1.5], 0.6],
          ['beds', [12.6, -1.5], [21, -1.5], 0.62],
          ['beds', [30.5, -1], [36.8, -1], 0.7],
        ],
      },
    ],
  ],
} satisfies StreetStudy
