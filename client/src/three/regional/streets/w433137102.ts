import type { Finish, HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// East end of Penarth Place, on the Gough Way estate. The houses date from about 1972.
//
// Measured: eaves, ridges, wings and garages, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Seen in photographs of a sale in April 2025: the front, back and roofs of w176193858,
// and parts of its neighbour w176193813 with the garage across the drive.
// https://www.rightmove.co.uk/properties/158819777
//
// Estimates: the windows and door of w176193813, whose front is behind its garage.
const hung: Finish = 'tile:#4f3f39'
const white = '#ecebe5'
const red: Finish = 'brick:#84584a'
const estate: HomeChange = {
  wall: red,
  cover: 'concrete:#67594d',
  crest: '#5f5247',
  trim: white,
  gutter: '#dedcd5',
  frame: '#f0efea',
  thrift: true,
  flatBacks: true,
  eaves: 5.35,
  ridge: 7,
  heads: [2.15, 5],
  tall: [1.3, 1.15],
  garden: 'open',
  drive: 'none',
  paving: 'block',
  bins: false,
}
const garage = (left: number) => ({
  at: [left, left + 3, -2.36, -2.26] as [number, number, number, number],
  wing: { eaves: 2.36, garage: true, wall: red, trim: white, paint: white } as const,
})

export default {
  tarmac: true,
  homes: [
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176193858',
          'L',
          {
            edge: [7, 1],
            depth: 9.3,
            ridge: 7.1,
            // Just apart, so that a drive runs from the footway to each garage door.
            footway: 4.44,
            crossing: 4.43,
            door: 8.5,
            paint: white,
            porch: 'canopy',
            hood: white,
            lower: [
              [0.69, 1.7, 3],
              [0.89, 2.4, 3, 2.15, 1.85],
            ],
            upperWindows: [
              [0.12, 1.9, 3],
              [0.4, 2.4, 3],
              [0.68, 1.7, 3],
              [0.89, 2.4, 3],
            ],
            patches: [[0.285, 8.89, 2.6, 5.15, hung]],
            front: { eaves: 2.5, trim: white, walls: { front: {} } },
            add: [garage(0.45), garage(3.45)],
            rear: { eaves: 5.3, ridge: 6.1, roof: 'gable', wall: hung },
          },
        ],
        // Dark tiles all over the first floor and brown boards under the verges.
        [
          'w176193813',
          'L',
          {
            edge: 3,
            depth: 8.1,
            wall: 'brick:#7d5a4a',
            upper: hung,
            split: 2.6,
            trim: '#5a4232',
            road: 'w3997823',
            footway: 1.9,
            door: 1.6,
            paint: '#e9e7df',
            porch: 'canopy',
            hood: white,
            lower: [
              [0.38, 1.8, 3],
              [0.77, 2.6, 4],
            ],
            upperWindows: [
              [0.13, 1.8, 3],
              [0.4, 1.2, 2],
              [0.78, 2.4, 4],
            ],
          },
        ],
      ],
    },
    // Its doors look back at the end of the road.
    {
      type: 'garage',
      wall: red,
      paint: white,
      trim: white,
      homes: [['w432814616', 'C', { edge: 2, eaves: 2.45, ridge: 2.45, road: 'w3997823' }]],
    },
  ],
} satisfies StreetStudy
