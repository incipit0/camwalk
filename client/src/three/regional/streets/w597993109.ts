import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'
import { cream, doors, gault, pale, red, stone, victoria, white } from '../victoriaParkParts'

// Garden Walk from Victoria Road to No. 20 or so, and the cottages of Victoria Road at its
// corner.
//
// Seen: Nos. 6 and 8 with the side of No. 4, front and back, in an agent's
// photographs (not dated, online in December 2026,
// https://rah.co.uk/property/garden-walk-cambridge/). One window on each floor,
// a stone beam over the window and the door of No. 8, No. 6 painted white all
// over, a white picket gate and grey boards in front, and red courses and window
// heads on the paler No. 4.
// The conservation area appraisal of June 2012 describes pairs of two storeys in
// gault brick with some red details, sashes of two over two panes and small front
// gardens. About a dozen stood here by 1903.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Measured: eaves, ridges, hips, depths and rear parts, from the Environment
// Agency 1 m height survey flown on 11 December 2019. The roofs of the east side
// begin about 1 m behind the mapped fronts, which leaves room for the gardens in the
// photograph, so the houses stand back by that much.
//
// Estimates: which outlines are Nos. 2 to 8, counted from the corner, the fronts
// of all other houses, bays, doors, colours and the gardens beside them. No
// photograph of the cottages on Victoria Road was found.
/** Garden side of the long wing of the large house. */
const long: WallPlan = {
  lower: [
    [0.25, 1, 1],
    [0.7, 1.5, 2],
  ],
  upper: [
    [0.25, 1, 1],
    [0.7, 1, 1],
  ],
}

export default {
  tarmac: true,
  homes: [
    // East side from the corner. The left house of each pair comes first.
    {
      type: 'redArchRow',
      setBack: 0.9,
      screen: true,
      depth: 7,
      eaves: 5.4,
      ridge: 7.3,
      wall: pale,
      sides: gault,
      lintel: red,
      band: red,
      bandAt: [2.1, 3.3],
      panes: [2, 1],
      upperWindows: [[0.68, 1, 1]],
      rear: [2.6, 3.8, 'lean'],
      garden: 'picket',
      homes: [
        ['w191231145', 'R', { edge: 2, paint: doors[3] }],
        ['w166588806', 'L', { edge: 4, fill: true, paint: doors[2] }],
      ],
    },
    {
      type: 'lintelRow',
      setBack: 0.9,
      screen: true,
      depth: 7,
      eaves: 5.4,
      ridge: 7.3,
      wall: gault,
      lintel: stone,
      panes: [2, 1],
      upperWindows: [[0.68, 1, 1]],
      rear: [2.6, 3.8, 'lean'],
      garden: 'picket',
      homes: [
        ['w191231159', 'R', { edge: 4, paint: doors[5] }],
        ['w191231156', 'L', { edge: 4, coat: white, sides: white, paint: '#cfa3b4', garden: 'fence' }],
      ],
    },
    {
      type: 'lintelRow',
      setBack: 0.9,
      screen: true,
      depth: 7,
      eaves: 5,
      ridge: 6.9,
      wall: gault,
      lintel: stone,
      heads: [2.3, 4.6],
      tall: [1.55, 1.4],
      panes: [2, 1],
      upperWindows: [[0.66, 0.95, 1]],
      outrigger: { one: 3 },
      garden: 'wall',
      gardenWall: pale,
      homes: [
        ['w191231151', 'R', { edge: 2, paint: doors[0] }],
        ['w191231161', 'L', { edge: 2, paint: doors[1] }],
      ],
    },
    {
      type: 'redArchRow',
      setBack: 0.9,
      screen: true,
      depth: 8.2,
      eaves: 5.4,
      ridge: 7.5,
      wall: gault,
      lintel: red,
      band: red,
      panes: [2, 1],
      lower: [[0.68, 1.6, 2]],
      rear: [2.5, 3.8, 'lean'],
      garden: 'wall',
      gardenWall: pale,
      homes: [
        ['w191231157', 'R', { edge: 10, paint: doors[4], side: false }],
        ['w191231147', 'L', { edge: 2, paint: doors[2] }],
      ],
    },
    // Hipped on all sides.
    {
      type: 'stoneBayRow',
      setBack: 0.9,
      screen: true,
      depth: 9.4,
      eaves: 5.5,
      ridge: 8.1,
      roof: 'hip',
      wall: gault,
      lintel: red,
      arch: 'segment',
      panes: [2, 1],
      bay: { out: 0.5, paint: '#e6e1d5', base: gault },
      outrigger: { one: 2.6 },
      rear: false,
      gardenWall: pale,
      homes: [
        ['w191231154', 'R', { edge: 2, paint: doors[1] }],
        ['w166588804', 'L', { edge: 2, paint: doors[3] }],
      ],
    },

    // West side, from the footpath beside the flats.
    {
      type: 'stoneBayRow',
      screen: true,
      depth: 7.6,
      eaves: 5.6,
      ridge: 7.8,
      wall: gault,
      lintel: red,
      arch: 'segment',
      band: red,
      bandAt: [3.4],
      bandHigh: 0.14,
      bandOn: 'front',
      dentil: red,
      cogged: 'eaves',
      panes: [2, 1],
      bay: { paint: '#e6e1d5', base: gault },
      rear: false,
      outrigger: { two: 4.4, one: 2.4 },
      gardenWall: pale,
      homes: [
        ['w176504600', 'R', { edge: 2, paint: doors[0] }],
        ['w176504601', 'L', { edge: 0, paint: doors[2], garden: 'privet' }],
        ['w176504595', 'R', { edge: 0, paint: doors[4], garden: 'hedge' }],
        ['w176504594', 'L', { edge: 0, paint: doors[1] }],
      ],
    },
    // Large house with a long wing behind and low rooms at the end.
    {
      type: 'stoneBayRow',
      edge: 8,
      screen: true,
      flatBacks: true,
      depth: 6,
      eaves: 6.3,
      ridge: 8.7,
      wall: gault,
      lintel: red,
      arch: 'segment',
      band: red,
      bandAt: [3.6],
      bandHigh: 0.14,
      bandOn: 'front',
      dentil: red,
      cogged: 'eaves',
      heads: [2.65, 5.55],
      tall: [1.75, 1.65],
      panes: [1, 1],
      bay: { twin: true, at: 0.83, paint: '#e6e1d5', base: gault },
      upperWindows: [
        [0.17, 1.1, 1],
        [0.5, 0.85, 1],
        [0.83, 1.1, 1],
      ],
      rear: [
        [
          11.4,
          {
            eaves: 6.1,
            ridge: 7.7,
            roof: 'gable',
            walls: { left: long, right: { upper: [[0.5, 1, 1]] }, rear: {} },
          },
        ],
        [
          20,
          {
            eaves: 3.3,
            ridge: 4.2,
            roof: 'gable',
            walls: { left: { lower: [[0.7, 1.4, 2]] }, right: {}, rear: {} },
          },
        ],
      ],
      stackRows: 1,
      pots: 4,
      gardenWall: pale,
      homes: [['w166588856', 'C', { paint: doors[0] }]],
    },

    // Victoria Road from the corner to the terrace beside the yard.
    {
      type: 'lintelRow',
      road: victoria,
      depth: 6.4,
      eaves: 5.2,
      ridge: 6.8,
      wall: gault,
      lintel: stone,
      heads: [2.3, 4.7],
      tall: [1.5, 1.35],
      panes: [2, 1],
      lower: [[0.7, 0.95, 1]],
      upperWindows: [[0.62, 0.95, 1]],
      stackRows: 1,
      pots: 4,
      rear: [
        [6.4, [4.7, 5.4, 'shed']],
        [9, 2.5],
      ],
      outrigger: false,
      homes: [
        [
          'w1448155286',
          'R',
          {
            edge: 3,
            coat: white,
            paint: doors[3],
            walls: { left: { upper: [[0.4, 0.9, 1]] } },
            depth: 7,
            rear: false,
            // Low range along Garden Walk, and the wall beyond it as far as No. 2.
            add: [{ at: [1.1, 3.4, 7.1, 16.6], wing: { eaves: 2.6, walls: { left: { door: 0.7 } } } }],
            fences: [['wall', [1.25, 16.7], [1.8, 21.6]]],
            gardenWall: pale,
          },
        ],
        ['w1448155285', 'L', { edge: 5, paint: doors[2] }],
        ['w1448155287', 'R', { edge: 5, coat: cream, paint: doors[0], lower: [[0.72, 0.8, 1]] }],
        ['w1448155288', 'L', { edge: 5, paint: doors[1] }],
        ['w1448155289', 'R', { edge: 5, coat: white, paint: doors[4] }],
        ['w136655352', 'L', { edge: 3, paint: doors[5], lower: [[0.76, 0.7, 1]], stack: 'none' }],
      ],
    },
  ],
} satisfies StreetStudy
