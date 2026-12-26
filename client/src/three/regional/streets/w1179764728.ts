import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wallace Way. The high secondary-street roof turns its gable over the
// projecting room. The other group has a straight eaves line, a small
// stair light over the door and a drive beside each detached house.
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// Plan p. 4 and secondary street p. 10, read against OSM 2026-12-16.
// Ridge across the long plan where tagged. The end of the lower
// elevation shows a small room above the recessed garage. EA ranges
// are missing. Roof dimensions, exact garage heights, door handing,
// garden divisions, lighting and the division of brick colours are estimates.

const buff = 'gault:#d4bd96'
const red = 'brick:#ad6852'
const slate = 'slate:#59575a'
const plain = 'plain:#975d45'
const blue = '#3d505b'
const olive = '#485751'
const clay = '#754b3c'
const garage = {
  eaves: 5.32,
  ridge: 6.81,
  roof: 'gable',
  paint: '#555857',
  walls: { front: { lower: [[0.5, 2.55, 0]], upper: [[0.5, 1.21, 2]] } },
} satisfies Wing
const front = {
  eaves: 5.52,
  ridge: 8.26,
  roof: 'gable',
  walls: { front: { lower: [[0.5, 1.92, 3, 2.25, 1.85]], upper: [[0.5, 1.39, 2]] } },
} satisfies Wing
const broad = {
  wall: buff,
  cover: slate,
  eaves: 5.52,
  ridge: 8.3,
  porch: 'hood',
  hood: '#4a5053',
  doorStyle: 'tall',
  sideLight: true,
  lower: [
    [0.21, 1.84, 3],
    [0.8, 1.52, 2],
  ],
  upperWindows: [
    [0.2, 1.35, 2],
    [0.5, 0.78, 1, 4.96, 1.04],
    [0.81, 1.37, 2],
  ],
  paving: 'block',
  garden: 'beds',
  drive: 'side',
  flatBacks: true,
} satisfies HomeChange
// Keep the ridge 4.6 m behind the fronts. The rear pitch runs on
// farther over the long plans, with a separate lower roof on the links.
const linked = {
  ...broad,
  depth: 9.2,
  ridges: 'along',
  ridgeAt: 4.6,
  side: garage,
  door: 1.39,
  lower: [[0.71, 1.7, 2]],
  upperWindows: [
    [0.26, 1.1, 2],
    [0.72, 1.36, 2],
  ],
} satisfies HomeChange
const projecting = {
  ...broad,
  front,
  door: 3.74,
  lower: [[0.18, 1.36, 2]],
  upperWindows: [
    [0.17, 1.22, 2],
    [0.41, 0.75, 1, 5, 1.2],
  ],
} satisfies HomeChange

export default {
  tarmac: true,
  footway: 1.78,
  posts: [
    [3, -1, 20.6, 'lamp'],
    [3, 1, 48.1, 'lamp'],
    [3, -1, 91.8, 'lamp'],
    [6, 1, 28.7, 'lamp'],
    [6, -1, 65.1, 'lamp'],
    [6, 1, 95.8, 'lamp'],
  ],
  homes: [
    // From the lane by Howes Place eastwards. Entrances remain on the
    // 6 m fronts, even where an adjoining garage is nearer the road.
    {
      type: 'flushRow',
      ...linked,
      edge: 0,
      homes: [
        // Carry the two narrow paths out to the block paving where
        // the side lane cuts diagonally across the Wallace Way bend.
        ['w1186053672', 'R', { paint: blue, road: 'w860344388', plot: 2.35, crossing: 1.18, drive: 'none' }],
        ['w1394934156', 'L', { edge: 2, paint: blue, plot: 5.1, crossing: 2.1, garden: 'open', drive: 'none' }],
        ['w1389871932', 'R', { paint: olive, wall: red, cover: plain, crossing: 4.79 }],
        ['w1389871931', 'R', { paint: olive, wall: red, cover: plain }],
        ['w1389871930', 'R', { paint: clay, wall: red, cover: plain }],
        ['w1389871929', 'R', { paint: blue, wall: red, cover: plain }],
        ['w1360468056', 'L', { paint: blue, depth: 11.4 }],
      ],
    },
    {
      type: 'flushRow',
      ...projecting,
      edge: [0, 2],
      depth: 8.87,
      homes: [
        ['w1186053671', 'R', { paint: blue }],
        ['w1186053670', 'L', { paint: olive }],
      ],
    },
    {
      type: 'flushRow',
      ...linked,
      edge: 0,
      depth: 10.12,
      wall: 'gault:#c7ad86',
      homes: [
        ['w1186053639', 'R', { paint: clay }],
        ['w1186053638', 'R', { paint: blue, drive: 'none' }],
        ['w1186053637', 'L', { paint: blue, drive: 'none' }],
        ['w1186053636', 'L', { paint: clay }],
      ],
    },
    // Across the road the single-storey links alternate with long closed ends.
    {
      type: 'flushRow',
      ...linked,
      edge: 2,
      depth: 11.5,
      side: { eaves: 2.58, ridge: 3.68, roof: 'cross', garage: true, paint: '#555857' },
      homes: [
        ['w1186053679', 'R', { paint: olive }],
        ['w1389871926', 'L', { edge: 6, paint: olive, depth: 9.2 }],
        ['w1186053678', 'R', { paint: clay }],
        ['w1389871927', 'L', { edge: 6, paint: clay, depth: 9.2 }],
        ['w1186053677', 'R', { paint: blue }],
        ['w1389871928', 'L', { edge: 6, paint: blue, depth: 9.36 }],
      ],
    },
    // West side beyond the bend, with mirrored projecting wings.
    {
      type: 'flushRow',
      ...broad,
      edge: 1,
      depth: 7.9,
      wall: red,
      cover: plain,
      homes: [
        ['w1186053686', 'C', { paint: olive }],
        ['w1186053687', 'C', { paint: blue, garden: 'open', plot: 2.25, crossing: 3.9, drive: 'none' }],
      ],
    },
    {
      type: 'flushRow',
      ...projecting,
      edge: [5, 7],
      depth: 8.53,
      door: 3.35,
      drive: 'none',
      // Keep the 3 m drives to the rear garages free of projecting beds
      // and bins. Their shared aprons are in beagleApproaches.
      garden: 'open',
      bins: false,
      homes: [
        ['w1186053684', 'L', { paint: blue }],
        ['w1186053683', 'R', { paint: olive, wall: red, cover: plain }],
        ['w1186053682', 'L', { paint: olive, wall: red, cover: plain }],
        ['w1186053681', 'R', { paint: blue }],
        ['w1186053680', 'L', { paint: clay, garden: 'beds' }],
      ],
    },
    // Three detached garages behind the outer row. Doors face the side
    // drives, not through the back wall of the nearest house.
    {
      type: 'garage',
      wall: buff,
      cover: slate,
      eaves: 2.52,
      ridge: 3.92,
      edge: 1,
      ridges: 'each',
      paint: '#575859',
      homes: [
        ['w1186053691', 'C'],
        ['w1186053688', 'C'],
        ['w1186053689', 'C', { wall: red, cover: plain }],
      ],
    },
    // East side. The garage links have a lower roof and one small window.
    {
      type: 'flushRow',
      ...linked,
      edge: 3,
      depth: 10.3,
      wall: 'gault:#cec2a9',
      homes: [
        ['w1186053641', 'R', { paint: blue, drive: 'none' }],
        ['w1186053642', 'R', { paint: olive }],
        ['w1186053646', 'L', { edge: 1, depth: 9.15, paint: olive }],
        ['w1186053643', 'R', { paint: clay }],
        ['w1186053647', 'L', { edge: 1, depth: 9.15, paint: clay }],
        ['w1186053644', 'R', { paint: blue }],
        ['w1186053648', 'L', { edge: 1, depth: 9.15, paint: blue }],
        ['w1186053645', 'R', { paint: olive }],
        ['w1186053649', 'L', { edge: 1, depth: 9.15, paint: olive }],
      ],
    },
  ],
} satisfies StreetStudy
