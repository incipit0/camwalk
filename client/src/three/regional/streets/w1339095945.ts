import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Either side of the Horace Walk junction with Falmouth Avenue. All doors
// in the two long rows face the avenue, including those nearest the path.
// Barratt, 17 March 2021, BDW1 site plan, photographs and street views, pp. 8–10
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// The older north end pairs and the new allotment backs have deeper
// plans than the row south of Cornford Drive. The plan and primary street
// elevations show a room over a recessed garage. Dimensions estimated
// from OSM 2026-12-16 storeys and outline steps. No reliable EA heights.
// The brick sequence and the handedness of the doors are estimates.

const russet = 'brick:#ad6852'
const slate = 'slate:#59575a'
const buff = 'gault:#d4bd96'
const link = {
  eaves: 5.5,
  ridge: 7.37,
  roof: 'gable',
  paint: '#505659',
  walls: { front: { lower: [[0.5, 2.49, 0]], upper: [[0.5, 1.26, 2]] } },
} satisfies Wing
const gable = {
  road: 'w656658117',
  floors: 3,
  ridges: 'each',
  eaves: 8.35,
  ridge: 10.75,
  wall: russet,
  cover: slate,
  side: link,
  flatBacks: true,
  porch: 'hood',
  door: 1.24,
  doorStyle: 'tall',
  sideLight: true,
  hood: '#474e51',
  lower: [[0.73, 1.06, 1]],
  upperWindows: [
    [0.26, 0.85, 1],
    [0.73, 1.26, 2],
  ],
  tall: [1.34, 1.54],
  paving: 'block',
  garden: 'beds',
  drive: 'none',
} satisfies HomeChange

export default {
  homes: [
    // BDW1. Two adjoining gables, set back opposite the footpath.
    {
      type: 'flushRow',
      ...gable,
      edge: 3,
      depth: 12.44,
      eaves: 8.06,
      ridge: 10.54,
      porch: 'recess',
      side: { eaves: 2.56, garage: true, paint: '#4a5051' },
      wall: 'brick:#a16956',
      homes: [
        ['w963499812', 'L', { edge: 1, paint: '#433e3a' }],
        ['w1376303367', 'R', { paint: '#454e4d' }],
      ],
    },
    // Plots backing onto the long outside edge of the allotments.
    {
      type: 'flushRow',
      ...gable,
      edge: 1,
      depth: 12.46,
      homes: [
        ['w1376303363', 'L', { edge: 3, paint: '#354955' }],
        ['w1196778700', 'R', { paint: '#354955' }],
        ['w1376303364', 'L', { edge: 3, paint: '#484a47' }],
        ['w1196778697', 'R', { paint: '#484a47' }],
        ['w1376303365', 'L', { edge: 3, paint: '#4f584e' }],
        ['w1196778694', 'R', { paint: '#4f584e' }],
        ['w1376303366', 'L', { edge: 3, paint: '#395058' }],
        ['w1196778691', 'R', { paint: '#395058' }],
      ],
    },
    // The three shorter houses on the other side of the Cornford junction.
    {
      type: 'flushRow',
      ...gable,
      wall: buff,
      depth: 9.75,
      homes: [
        ['w1314021483', 'L', { edge: 1, paint: '#6c473b' }],
        ['w1376303362', 'R', { edge: 5, paint: '#6c473b' }],
        ['w1376303361', 'R', { edge: 5, garden: 'paved', paint: '#355053' }],
      ],
    },
    // East side immediately south of Horace Walk.
    {
      type: 'flushRow',
      ...gable,
      wall: 'brick:#a96855',
      depth: 12.43,
      cover: 'plain:#975d45',
      homes: [
        ['w1389775449', 'L', { edge: 7, paint: '#354d4d' }],
        ['w1389775450', 'R', { edge: 3, garden: 'paved', paint: '#354d4d' }],
      ],
    },
  ],
} satisfies StreetStudy
