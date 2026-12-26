import type { StreetStudy } from '../streetStudies'

// The paved arm of Stevenson Court. Cambridge Housing Society estate,
// 1994 planning agreement. The 2018-based garden plan and EPC records
// (read 26 December 2026) indicate both houses and flats here.
// https://planindex.co.uk/planning-applications/cambridge/26-01806-s106a
// https://www.chsgroup.org.uk/wp-content/uploads/84.-River-Lane.pdf
// https://www.streetlist.co.uk/cv/cb5/cb5-8/stevenson-court
// EA 1 m regional survey (2022 composite) for the slightly lower and
// deeper block. Entrance grouping, fenestration and finishes estimated.
export default {
  homes: [
    {
      type: 'leanPorch',
      edge: 0,
      eaves: 5.23,
      ridge: 6.83,
      depth: 9.06,
      wall: 'gault:#c1a67f',
      cover: 'concrete:#745144',
      hood: 'concrete:#745144',
      lintel: 'brick:#96543e',
      band: 'brick:#96543e',
      bandAt: [2.65],
      bandHigh: 0.15,
      frame: '#ebe9df',
      trim: '#59483d',
      sill: '#98543e',
      heads: [2.22, 4.61],
      tall: [1.25, 1.16],
      garden: 'paved',
      drive: 'none',
      paving: 'block',
      homes: [
        [
          'w48205341',
          'RLRL',
          {
            each: [
              { paint: '#354854', walls: { left: { upper: [[0.35, 0.88, 1]], lower: [[0.74, 0.83, 1]] } } },
              { paint: '#6a4033' },
              { paint: '#35524c' },
              { paint: '#373f47', walls: { right: { upper: [[0.67, 0.83, 1]] } } },
            ],
          },
        ],
      ],
    },
    // Three stair entrances under one ridge. The mapped end of the
    // 32 m row leaves 44 cm beyond the kerb on the bend of w3875504.
    // Stop the gable at the back of the pavement. Set the entrance face
    // one brick back so the solid end also follows the smaller footprint.
    {
      type: 'buffHouse',
      edge: 2,
      stretch: [-1.1, 0],
      setBack: 0.22,
      depth: 11.12,
      eaves: 4.64,
      ridge: 7.04,
      roof: 'gable',
      wall: 'gault:#bfa57e',
      cover: 'concrete:#725144',
      frame: '#e5e2d8',
      trim: '#56453a',
      band: 'brick:#975c43',
      bandAt: [2.31],
      bandHigh: 0.14,
      glazing: 'plain',
      porch: 'hood',
      heads: [2.06, 4.32],
      tall: [1.19, 1.13],
      lower: [
        [0.12, 1.55, 3],
        [0.32, 1.08, 2],
        [0.68, 1.08, 2],
        [0.88, 1.55, 3],
      ],
      upperWindows: [
        [0.12, 1.55, 3],
        [0.32, 1.08, 2],
        [0.5, 0.78, 1],
        [0.68, 1.08, 2],
        [0.88, 1.55, 3],
      ],
      walls: {
        left: { upper: [[0.49, 0.79, 1]], lower: [[0.71, 1.1, 2]] },
        right: { upper: [[0.2, 1.12, 2]], lower: [[0.82, 0.78, 1]] },
      },
      garden: 'open',
      paving: 'block',
      drive: 'none',
      bins: false,
      homes: [['w48205330', 'CCC']],
    },
  ],
} satisfies StreetStudy
