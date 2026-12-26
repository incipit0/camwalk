import type { StreetStudy } from '../streetStudies'

// Oyster Row by the common. These three matched pairs face the gravel spur
// w3875396, parallel to the long elevations, past the end of the garage row.
// OpenStreetMap at 60b48e4c, EA 1 m 2022 roof ranges. Plot depths and
// door rhythm estimated. Wider context in the council's 2009 survey.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20090115/Agenda/Item%208.4%20-%202%20%E2%80%93%2014%20Oyster%20Row.pdf#page=1
export default {
  homes: [
    {
      type: 'lowSemi',
      road: 'w3875396',
      edge: 0,
      eaves: 6.2,
      ridge: 7.7,
      wall: 'gault:#bca981',
      cover: 'concrete:#605147',
      hood: '#e0ded4',
      porch: 'canopy',
      trim: '#ebe7de',
      glazing: 'top',
      garden: 'hedge',
      divider: 'picket',
      drive: 'front',
      paving: 'gravel',
      homes: [
        [
          'w137334538',
          'RL',
          {
            eaves: 6.3,
            ridge: 7.9,
            plot: 10.4,
            each: { 0: { paint: '#4b342e', drive: 'none' }, 1: { paint: '#465051' } },
          },
        ],
        // Let the last 10 cm of each gravel strip run into the spur.
        [
          'w137334525',
          'RL',
          { crossing: 2, each: { 0: { paint: '#39473c' }, 1: { paint: '#4a312f', garden: 'wall' } } },
        ],
        [
          'w137334527',
          'RL',
          {
            crossing: 2,
            garden: 'open',
            eaves: 6.1,
            ridge: 7.8,
            each: { 0: { paint: '#6a463a' }, 1: { paint: '#363f49', drive: 'none' } },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
