import type { StreetStudy } from '../streetStudies'

// East side of Hills Road from the Homerton crossing to Marshall Road.
// The city appraisal describes 185 and 187 as a pair in red brick, tile
// hanging, hipped ground-floor bays, short flat dormers, terracotta panels
// and small panes in the casement heads. Decorative swags, dormer rails
// and coloured glass are simplified. Former vicarage at the next corner
// in places/hillsRoadCorners. The crossing and cycleways keep their paths.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf (2012)
// December 2026 OSM plans and EA regional heights. The other house types,
// gardens, materials, stacks and divisions by rear wings are estimates.
// Follow the modelled outer edge of the cycle strip or footway. The verge
// narrows briefly at the Hartington Grove crossing.
// April 2026 street view along Marshall Road towards Hills Road. The
// north return is red with two short white lights at different heights.
// The south one is pale with a pair of red courses over a buff wall.
// Keep the gault fronts on Hills Road. See p. 22 of the appraisal for
// the local mix of materials. Positions, shades and the rear ranges
// are estimates.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=u6iAi8pmvKayBu3NwQ68ng&heading=250.68
const road = 'w566807933'
const red = 'brick:#9d5644'
const tile = 'plain:#854939'
export default {
  homes: [
    {
      type: 'stoneBayVilla',
      road,
      footway: 8.4,
      crossing: 6.13,
      edge: 7,
      eaves: 7.7,
      ridge: 9.8,
      depth: 11.53,
      rear: [5.91, 7.7, 'hip'],
      roof: 'hip',
      heads: [3.23, 6.72],
      tall: [2.09, 1.89],
      band: red,
      bandAt: [3.64, 4.31],
      bay: { at: 0.765, wide: 3.97, out: 1.02, top: 'hip', lights: 3, pier: 0.13 },
      door: 1.78,
      doorStyle: 'fan',
      sideLight: true,
      porch: 'round',
      lower: [[0.399, 1.24, 1]],
      upperWindows: [
        [0.15, 1.11, 1],
        [0.399, 1.24, 1],
      ],
      garden: 'rail',
      drive: 'front',
      paving: 'gravel',
      stack: 'far',
      piers: 'ball',
      homes: [
        ['w172152142', 'RL', { each: { 0: { paint: '#395347' }, 1: { paint: '#673e35', garden: 'privet' } } }],
      ],
    },
    {
      type: 'battlementVilla',
      road,
      footway: 8.35,
      crossing: 6.1,
      edge: 7,
      eaves: 7.7,
      ridge: 9.9,
      depth: 12.59,
      rear: [6.44, 8.41, 'gable'],
      roof: 'hip',
      wall: red,
      upper: 'tile:#94523d',
      split: 3.69,
      sides: red,
      stackWall: red,
      stack: 'door',
      cover: tile,
      crest: '#a7513b',
      heads: [3.04, 6.61],
      tall: [2.07, 1.87],
      upperWindows: [
        [0.19, 1.44, 2],
        [0.676, 2.72, 4],
      ],
      glazing: 'top',
      panes: [2, 2],
      bandAt: [3.37],
      lintel: 'brick:#8f412f',
      panels: 'brick:#b36347',
      bay: { at: 0.676, wide: 3.63, out: 1.04, top: 'hip', lights: 3, pier: 0.14, base: red },
      dormers: [{ at: 0.58, wide: 2.66, lights: 3, roof: 'flat', high: 1.14, up: 0.54, wall: 'tile:#94523d' }],
      door: 1.45,
      porch: 'arch',
      doorStyle: 'stained',
      paint: '#454137',
      garden: 'privet',
      gardenWall: red,
      divider: 'hedge',
      drive: 'front',
      paving: 'gravel',
      piers: 'cap',
      homes: [['w172152123', 'RL', { each: { 1: { paint: '#2f4247', garden: 'wall' } } }]],
    },
    // Between Hartington Grove and Marshall Road. Four paired extensions
    // and the single return by Marshall define the nine plots.
    {
      type: 'stoneBayRow',
      road,
      footway: 8.31,
      crossing: 6.13,
      edge: 21,
      eaves: 6.4,
      ridge: 9,
      depth: 9.28,
      outrigger: false,
      rear: [
        [5.69, [5.38, 6.72, 'shed']],
        [3.51, 2.72],
      ],
      wall: 'gault:#baa782',
      band: red,
      bandAt: [3.08],
      lintel: red,
      heads: [2.75, 5.59],
      tall: [1.86, 1.63],
      bay: { wide: 2.75, out: 0.79, top: 'hip', lights: 2 },
      garden: 'wall',
      gardenWall: 'gault:#b29c72',
      divider: 'hedge',
      drive: 'front',
      paving: 'gravel',
      piers: 'cap',
      homes: [
        [
          'w172152135',
          'RLRLRLRLL',
          {
            at: [6.11, 11.98, 17.88, 23.48, 29.32, 34.82, 40.18, 46.34],
            each: {
              0: { garden: 'privet', paint: '#394549', crossing: 6.23 },
              1: { drive: 'none', paving: 'tiles', paint: '#84392e', crossing: 6.2 },
              2: { garden: 'hedge', loft: ['light'], paint: '#3c4b39' },
              3: { paint: '#394d63', bay: { top: 'parapet' } },
              4: { garden: 'rail', paint: '#444946', drive: 'none', paving: 'tiles' },
              5: { paint: '#6a3831' },
              6: { garden: 'privet', paint: '#2e4943' },
              7: { loft: ['lights'], paint: '#433b32' },
              8: {
                garden: 'open',
                drive: 'none',
                paint: '#3c4456',
                bay: false,
                sides: 'brick:#a0604c',
                bandOn: 'front',
                walls: {
                  right: {
                    lower: [[0.34, 0.73, 1, 2.53, 0.46]],
                    upper: [[0.72, 1.01, 1, 5.42, 0.61]],
                  },
                },
                rear: [
                  [5.69, { eaves: 5.38, ridge: 6.72, roof: 'shed', walls: { right: {} } }],
                  [3.51, { eaves: 2.72, roof: 'flat', wall: 'brick:#995c49', walls: { right: {} } }],
                ],
                lower: [[0.58, 1.65, 2]],
                upperWindows: [
                  [0.177, 0.95, 1],
                  [0.58, 1.65, 2],
                ],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayVilla',
      road,
      footway: 8.31,
      crossing: 6.13,
      edge: 7,
      eaves: 7.1,
      ridge: 9.2,
      depth: 9.14,
      rear: [
        [5.12, [5.48, 6.73, 'shed']],
        [2.74, 2.75],
      ],
      heads: [2.98, 6.13],
      tall: [1.84, 1.75],
      bay: { wide: 3.11, out: 0.86, at: 0.68, lights: 2 },
      door: 1.36,
      upperWindows: [[0.192, 1.11, 1]],
      porch: 'round',
      doorStyle: 'fan',
      garden: 'privet',
      divider: 'hedge',
      drive: 'front',
      paving: 'block',
      stack: 'far',
      piers: 'cap',
      homes: [
        [
          'w172152127',
          'RL',
          {
            each: {
              0: { paint: '#764133', sides: 'gault:#cdbb95', divider: 'wall', gardenWall: 'gault:#bda77e' },
              1: { garden: 'rail', paint: '#3c574d' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
