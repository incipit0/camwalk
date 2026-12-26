import type { StreetStudy } from '../streetStudies'

// St Bartholomew's Court. The northern arm follows the bend of the outer
// asphalt walk w120447042. Cambridge's 2005 report describes the houses
// behind the riverside flats. Estimate door positions, colours, divisions
// and the dormers. EA 1 m composite 2022 gives a lower, steeper roof and
// confirms a ridge parallel to the road on the last run.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20050512/Agenda/Item%205%20-%20Planning%20Applications.pdf#page=23
export default {
  homes: [
    {
      type: 'flushRow',
      edge: 3,
      road: 'w120447042',
      footway: 1.08,
      floors: 3,
      wall: 'brick:#9b5945',
      upper: 'gault:#c6ad82',
      split: 2.78,
      cover: 'slate:#555961',
      trim: '#ded6c5',
      sill: '#e2d8c7',
      porch: 'hood',
      hood: '#4c5256',
      glazing: 'top',
      tall: [1.48, 1.39],
      heads: [2.26, 4.79],
      band: 'render:#d5cbb5',
      bandAt: [2.78],
      garden: 'beds',
      paving: 'block',
      drive: 'none',
      homes: [
        [
          'w136002371',
          'RLRLR',
          {
            eaves: 8.1,
            ridge: 10.5,
            each: { 0: { paint: '#354639' }, 2: { paint: '#66443b' }, 4: { paint: '#393239' } },
          },
        ],
        [
          'w136002381',
          'LR',
          {
            eaves: 7.6,
            ridge: 10.3,
            heads: [2.17, 4.66],
            paint: '#334949',
            roof: 'hip',
            garden: 'open',
            // The asphalt walk turns between these two paths.
            each: { 0: { crossing: 0.29 }, 1: { crossing: 0.4 } },
          },
        ],
      ],
    },
    {
      type: 'mansardRow',
      edge: 3,
      road: 'w120447042',
      footway: 1.08,
      eaves: 6,
      ridge: 9.1,
      wall: 'brick:#9a5b42',
      upper: 'gault:#d0b687',
      split: 2.92,
      garden: 'beds',
      paving: 'block',
      drive: 'none',
      frame: '#464746',
      trim: '#e7e0ce',
      porch: 'hood',
      hood: '#574f49',
      dentil: 'gault:#cfb78a',
      dormers: [[0.47, 1.26, 2]],
      dormerWall: 'zinc:#50595c',
      homes: [
        [
          'w136002375',
          'LRLRLR',
          {
            each: {
              0: { paint: '#32473e' },
              1: { paint: '#6d4035' },
              3: { paint: '#36435a' },
              5: { garden: 'open' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
