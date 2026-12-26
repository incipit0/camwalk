import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Southern spurs of Cheddars Lane. Small stores and lock-ups behind the
// through road, with a higher pitched building at the end of w120447110.
// Cambridge SHLAA June 2010. EA 2022 composite except w697653708, estimated
// from its opposite number. The finishes, openings and individual uses
// are uncertain. Keep the yards open for access.
// https://democracy.cambridge.gov.uk/documents/s6693/Abbey.pdf#page=85
const shed = {
  front: 0,
  wall: 'brick:#a27457',
  cover: 'felt:#4e5352',
  trim: '#656765',
  door: '#46546a',
  garageDoor: '#708180',
  sizes: { G: [3.14, 2.69, 0], s: [1.31, 0.7, 2] },
} satisfies BlockOptions
export default {
  blocks: [
    [
      'w697653708',
      'store',
      { ...shed, eaves: 3.17, ridge: 3.17, wall: 'plank:#8a826e', walls: { 0: ['dW'], 3: ['L.'] } },
    ],
    [
      'w697653711',
      'store',
      { ...shed, eaves: 3.1, ridge: 3.1, walls: { 0: ['dG'], 1: ['s.s'] }, widths: { 0: [1.96, 3.98] } },
    ],
    [
      'w697653710',
      'store',
      { ...shed, eaves: 3.3, ridge: 3.3, wall: 'brick:#a76c53', walls: { 0: ['G'], 3: ['s.d'] } },
    ],
    [
      'w697653709',
      'store',
      {
        ...shed,
        eaves: 3.2,
        ridge: 4.8,
        roof: 'gable',
        wall: 'brick:#ac795c',
        cover: 'plain:#745747',
        garageDoor: '#4d625c',
        walls: { 0: ['Gwd'], 3: ['s'] },
        widths: { 0: [4.08, 3.8, 2.48] },
      },
    ],
  ],
} satisfies StreetStudy
