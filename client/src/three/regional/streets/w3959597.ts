import type { StreetStudy } from '../streetStudies'

// Ross Street, the south end of the east side: council houses refurbished in
// white render with brown stacks. The row runs on north with the same settings.
// https://www.geograph.org.uk/photo/8279214 (26 March 2026)
// https://www.geograph.org.uk/photo/8059530
// https://www.geograph.org.uk/photo/8025665 (20 April 2025)
// Eaves, ridges and rear wings are measured on the Environment Agency 1 m height
// survey flown on 11 December 2019. The places and colours of the doors, the
// gardens and the rear windows are estimates where the photographs do not show
// them.
export default {
  homes: [
    {
      type: 'councilPlain',
      edge: 2,
      eaves: 5.6,
      ridge: 7.95,
      depth: 7.45,
      wall: 'render:#d3d4cf',
      band: 'render:#f6f6f3',
      bandAt: [5.12, 5.27],
      heads: [2.16, 4.98],
      cover: 'plain:#5c5047',
      crest: '#857465',
      trim: '#f2f2ee',
      stackWall: 'brick:#7e5847',
      lower: [[0.62, 1.4, 2]],
      upperWindows: [
        [0.16, 0.55, 1],
        [0.62, 1.2, 2],
      ],
      homes: [
        // The other half of the pair. The row bends beside it, and the survey has the
        // next two houses in another place than the map.
        [
          'w430755333',
          'R',
          {
            garden: 'fence',
            add: [
              { at: [2.9, 6, 7.45, 12], wing: [5, 6.3, 'hip'] },
              { at: [1.5, 5.2, 12, 13.8], wing: 3.5 },
            ],
          },
        ],
        ['w430755331', 'L', { garden: 'fence', add: [{ at: [0, 3.2, 7.45, 11.4], wing: 2.6 }] }],
        [
          'w430755329',
          'R',
          {
            garden: 'hedge',
            bay: { shape: 'canted', storeys: 1, wide: 2.1, out: 0.6, top: 'hip', at: 0.56 },
            upperWindows: [
              [0.22, 1.15, 2],
              [0.72, 1.15, 2],
            ],
            add: [{ at: [1.5, 5.2, 7.45, 12], wing: [5, 6.3, 'hip'] }],
          },
        ],
        [
          'w134061685',
          'R',
          { garden: 'picket', walls: { right: {} }, add: [{ at: [0, 2.8, 7.45, 11.6], wing: 2.6 }] },
        ],
      ],
    },
    {
      type: 'councilPlain',
      edge: 2,
      eaves: 5.6,
      ridge: 7.95,
      depth: 7.2,
      wall: 'render:#d3d4cf',
      band: 'render:#f6f6f3',
      bandAt: [5.12, 5.27],
      heads: [2.16, 4.98],
      cover: 'plain:#5c5047',
      crest: '#857465',
      trim: '#f2f2ee',
      stackWall: 'brick:#7e5847',
      lower: [[0.62, 1.4, 2]],
      upperWindows: [
        [0.16, 0.55, 1],
        [0.62, 1.2, 2],
      ],
      homes: [
        [
          'w430376374',
          'L',
          {
            garden: 'fence',
            walls: { left: { upper: [[0.76, 0.5, 1]] } },
            add: [{ at: [2.8, 8.4, 7.2, 12], wing: [5.1, 6.6, 'gable'] }],
          },
        ],
        [
          'w134061693',
          'R',
          {
            garden: 'hedge',
            walls: {
              right: { upper: [[0.24, 0.5, 1]] },
              rear: { lower: [[0.25, 1.6, 2]], upper: [[0.25, 1.2, 2]] },
            },
          },
        ],
        [
          'w430376369',
          'L',
          {
            garden: 'hedge',
            walls: { left: { upper: [[0.76, 0.5, 1]] } },
            add: [{ at: [0, 3, 7.2, 11.8], wing: [4.7, 5.8, 'gable'] }],
          },
        ],
        [
          'w134061684',
          'R',
          {
            garden: 'open',
            drive: 'front',
            walls: { right: { upper: [[0.24, 0.5, 1]] } },
            add: [{ at: [1.4, 4.4, 7.2, 10.8], wing: 2.5 }],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
