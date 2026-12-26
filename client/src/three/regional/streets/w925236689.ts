import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Plymouth Close and the first plots across the short cycle link into
// Falmouth Close. The 2021 layout shows plots 113–136 and 152–157.
// Barratt, 17 March 2021, BDW1 site plan, photographs and street views, pp. 8–10
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf
// The view of plot 157 gives the tall first-floor light, recessed door
// and brick gable. Neighbouring pairs have their eaves along the street.
// OSM 2026-12-16 records pitched roofs and two or three floors. Several
// EA returns are flat at 4.6–4.9 m, incompatible with those buildings.
// Heights here, side and rear openings, individual finishes and planting
// are estimated. The survey flight date for this tile is uncertain.

const red = 'brick:#ac7259'
const buff = 'gault:#d1b688'
const slate = 'slate:#555860'
const pair = {
  eaves: 5.5,
  ridge: 7.93,
  depth: 7.94,
  wall: red,
  cover: slate,
  porch: 'recess',
  doorStyle: 'panel',
  door: 1.1,
  paint: '#3c4444',
  lower: [[0.71, 1.19, 2]],
  upperWindows: [
    [0.26, 0.81, 1, 5, 1.14],
    [0.72, 1.17, 2, 5, 2.02],
  ],
  tall: [1.36, 1.46],
  lintel: 'brick:#995b43',
  flatBacks: true,
  paving: 'block',
  garden: 'beds',
  drive: 'side',
} satisfies HomeChange

// Three storeys across the wider plots on the inside of the bend.
// Compact rear rooms look into the gardens behind the Beagle Road row.
const long = {
  edge: 2,
  floors: 3,
  eaves: 8,
  ridge: 10.3,
  depth: 5,
  wall: buff,
  cover: slate,
  doorStyle: 'tall',
  porch: 'recess',
  paint: '#483c36',
  lower: [
    [0.18, 1.36, 2],
    [0.81, 1.36, 2],
  ],
  upperWindows: [
    [0.17, 1.52, 2],
    [0.5, 0.7, 1, 4.96, 1.08],
    [0.82, 1.52, 2],
  ],
  tall: [1.23, 1.71],
  flatBacks: true,
  garden: 'beds',
  drive: 'side',
  paving: 'block',
} satisfies HomeChange

export default {
  tarmac: true,
  footway: 1.52,
  posts: [
    [0, -1, 18.5, 'lamp'],
    [3, 1, 10.3, 'lamp'],
  ],
  homes: [
    // North side of the close, beginning by the short block-paved lane.
    {
      type: 'flushRow',
      ...pair,
      edge: 0,
      homes: [
        ['w860344401', 'L', { road: 'w860344389', paint: '#39444a' }],
        ['w860344400', 'R', { road: 'w860344389', paint: '#473a34' }],
        // Keep the garden limits at this pair. The short walk reaches
        // the paved branch, the longer one the far side of its splay.
        [
          'w860344416',
          'L',
          { road: 'w860344389', paint: '#4d3934', garden: 'open', drive: 'none', plot: 3.15, crossing: 3.27 },
        ],
        [
          'w860344415',
          'R',
          { road: 'w860344389', paint: '#36474b', garden: 'open', drive: 'none', plot: 4.3, crossing: 0.84 },
        ],
        ['w860344414', 'L', { paint: '#424b50', wall: 'brick:#a36a53' }],
        ['w860344413', 'R', { paint: '#50443b', wall: 'brick:#a36a53' }],
        ['w860344412', 'L', { paint: '#3a4949' }],
        ['w860344411', 'R', { paint: '#3a4949' }],
        ['w860344410', 'L', { paint: '#4b3d34' }],
        ['w860344409', 'R', { paint: '#4b3d34' }],
      ],
    },
    // Taller single houses between the pairs and beside the cycle link.
    {
      type: 'flushRow',
      ...pair,
      floors: 3,
      ridges: 'each',
      eaves: 8.04,
      ridge: 10.38,
      edge: 0,
      wall: buff,
      lintel: 'gault:#c0a175',
      homes: [
        ['w860344417', 'L', { depth: 8.66, garden: 'open' }],
        // Cross the remaining 1.68 m between the end bed and the cycle link.
        ['w860344404', 'R', { road: 'w999743745', depth: 7.89, paint: '#585344', plot: 4.38, crossing: 0.01 }],
      ],
    },
    {
      type: 'flushRow',
      ...long,
      homes: [
        ['w860344420', 'C', { paint: '#45535b' }],
        ['w860344419', 'C', { paint: '#574438' }],
        ['w860344418', 'C', { paint: '#3b4744' }],
        // The stepped apron at the cycle link is in beagleApproaches.
        ['w860344421', 'C', { road: 'w860344390', garden: 'none', paint: '#434e50' }],
        [
          'w860344422',
          'C',
          {
            road: 'w860344390',
            footway: 3.28,
            garden: 'paved',
            paint: '#474943',
            upper: 'tile:#746656',
            eaves: 7.96,
            ridge: 10.25,
          },
        ],
      ],
    },
    // At the turn the shallow setback of the two-storey corner house
    // faces the paved branch. Its main window looks along the approach.
    {
      type: 'flushRow',
      ...pair,
      edge: 6,
      ridges: 'each',
      depth: 9.18,
      road: 'w860344389',
      footway: 3.28,
      wall: buff,
      side: [5.35, 6.5, 'cross'],
      lintel: 'gault:#b79d75',
      garden: 'paved',
      homes: [['w860344391', 'L']],
    },
    {
      type: 'flushRow',
      ...pair,
      edge: 1,
      homes: [
        ['w860344397', 'L', { paint: '#473c39' }],
        ['w860344396', 'R', { paint: '#41494e' }],
        ['w860344399', 'L', { paint: '#3c4249' }],
        ['w860344398', 'R', { paint: '#4a4a45' }],
      ],
    },
    // Plot 157 is the single gable beside the junction with Beagle Road.
    {
      type: 'flushRow',
      ...pair,
      ridges: 'each',
      edge: 1,
      eaves: 5.33,
      ridge: 7.76,
      tall: [1.19, 1.42],
      upperWindows: [
        [0.25, 0.72, 1, 4.93, 0.95],
        [0.76, 1.04, 2, 4.93, 1.95],
      ],
      lower: [[0.76, 1.04, 2]],
      // At the splay the pavement meets the door path on the diagonal.
      homes: [['w860344393', 'R', { paint: '#3d3837', drive: 'none', garden: 'open', plot: 2.91 }]],
    },
  ],
} satisfies StreetStudy
