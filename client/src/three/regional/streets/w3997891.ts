import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Gough Way between Stukeley Close and Spens Avenue: the seven houses round the
// bend, the first one of Stukeley Close and the garage behind it. The file has the
// name of the short arm of Spens Avenue, so every row names its own street.
//
// Measured: eaves, ridges, their direction, front wings and garages, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen in photographs of houses of the same estate and street, whose numbers the
// adverts leave out: low tiled roofs with white verges, buff or red brick, half of
// each gable hung with brown tiles, white boards between the floors, white
// casements, flat or tiled double garages with white or blue doors, open lawns.
// - https://www.rightmove.co.uk/properties/120746582 (2022)
// - https://www.rightmove.co.uk/properties/121107134 (2022)
// - https://www.rightmove.co.uk/properties/169059482 (2025)
//
// Estimates: which house has which finish, all windows and doors, the backs, and
// the gardens. The estate dates from about 1965:
// https://capturingcambridge.org/newnham/gough-way/larchfield-gough-way-estate-newnham/
const buff = 'gault:#b09c7c'
const orange = 'brick:#a97c5d'
const brick = 'brick:#a8654c'
const hung = 'tile:#5b4138'
const boards = 'board:#e8e6de'
const white = '#e6e4dc'
const blue = '#5c7f96'
const sixties: HomeChange = {
  wall: buff,
  cover: 'concrete:#5f544a',
  crest: '#5a5047',
  trim: '#e8e6de',
  gutter: '#dedcd5',
  flatBacks: true,
  doorStyle: 'half',
  porch: 'canopy',
  hood: '#e8e6de',
  garden: 'open',
  drive: 'garage',
  paving: 'tarmac',
  bins: false,
  road: 'w3997858',
  // Drives run on over the last strip of grass to the footpath.
  crossing: 4.3,
}

export default {
  tarmac: true,
  homes: [
    // North side of the bend, from the west. The garages stand forward on the left.
    {
      type: 'lowSemi',
      ...sixties,
      homes: [
        [
          'w176193847',
          'L',
          {
            edge: 1,
            main: [-2.9, 10.7],
            eaves: 5.2,
            ridge: 7,
            depth: 9.1,
            front: { eaves: 2.7, garage: true, paint: white },
            patches: [[0.5, 6, 2.75, 5.1, boards]],
          },
        ],
        // A low gable each side of the door. The right one is a wing on two floors.
        [
          'w176193802',
          'L',
          {
            edge: 1,
            main: [-3.7, 8.5],
            eaves: 5.4,
            ridge: 7.1,
            depth: 9.4,
            wall: orange,
            front: { eaves: 2.6, walls: { front: {}, left: {}, right: {} } },
            gables: [{ wide: 4.4, at: -0.75, top: 6.3 }],
            add: [
              { at: [-5.36, 0.17, -5.05, 0], wing: { eaves: 2.8, garage: true, paint: white } },
              { at: [2.38, 8.76, -2.12, 0], wing: [5.2, 6.2, 'gable'] },
            ],
            lower: [],
            upperWindows: [],
          },
        ],
        [
          'w176193800',
          'L',
          {
            edge: 1,
            main: [-3.4, 7.85],
            eaves: 5.1,
            ridge: 6.6,
            depth: 9.1,
            wall: brick,
            front: { eaves: 2.6, garage: true, paint: blue },
            patches: [[0.55, 5, 2.75, 5, hung]],
          },
        ],
      ],
    },
    // West side, from the north.
    {
      type: 'lowSemi',
      ...sixties,
      homes: [
        [
          'w176178454',
          'L',
          {
            edge: 0,
            eaves: 5,
            ridge: 6.4,
            depth: 7.1,
            drive: 'none',
            plot: 5.5,
            patches: [[0.55, 5.2, 2.7, 4.9, boards]],
          },
        ],
        // A broad gable comes forward on the right.
        [
          'w176178437',
          'L',
          {
            edge: 0,
            eaves: 5.2,
            ridge: 6.6,
            depth: 8.6,
            main: [0, 12.6],
            wall: brick,
            front: { eaves: 5.2, ridge: 6.5, roof: 'gable' },
          },
        ],
        [
          'w176178440',
          'R',
          {
            edge: 2,
            main: [-6.2, 5.89],
            eaves: 5,
            ridge: 6.6,
            depth: 8.6,
            front: { eaves: 2.75, garage: true, paint: white },
            patches: [[0.5, 3.6, 2.7, 4.9, hung]],
          },
        ],
        [
          'w176178442',
          'C',
          {
            edge: 0,
            eaves: 5.1,
            ridge: 6.9,
            depth: 12.7,
            ridgeAt: 8.2,
            wall: orange,
            gables: [
              { wide: 4.4, at: 0.17, top: 6.3 },
              { wide: 7, at: 0.7, top: 6.6 },
            ],
          },
        ],
        // The gable of the main part looks at the street over a flat garage, whose roof runs on as a porch.
        [
          'w176178441',
          'L',
          {
            edge: 0,
            eaves: 5.4,
            ridge: 6.6,
            ridges: 'each',
            setBack: 2.7,
            depth: 11.6,
            wall: brick,
            add: [
              { at: [5, 8.98, -2.7, 0], wing: { eaves: 2.75, garage: true, paint: blue } },
              { at: [2.2, 5, -2.7, 0], wing: { eaves: 2.75, open: 2.45, posts: true } },
            ],
          },
        ],
      ],
    },
    {
      type: 'garage',
      wall: buff,
      homes: [['w433457219', 'C', { edge: 3, eaves: 2.6, ridge: 2.6 }]],
    },
  ],
} satisfies StreetStudy
