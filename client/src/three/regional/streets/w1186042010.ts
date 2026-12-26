import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Henslow Crescent, the shared court inside the Cornford Drive frontage.
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// Scale and character from pp. 4, 11 and §13.12, plot positions and
// paving stones from OSM 2026-12-16. Reading the two long shallow bars
// with parking bays as flats over garages. Their handing, the individual
// openings, roof heights and brick tones are estimates. No EA profiles.

const small = {
  ridges: 'each',
  eaves: 5.46,
  ridge: 7.18,
  depth: 6.13,
  wall: 'gault:#cfbd9e',
  cover: 'slate:#606164',
  porch: 'hood',
  hood: '#454e51',
  sideLight: true,
  doorStyle: 'tall',
  door: 1.45,
  lower: [[0.71, 1.35, 2]],
  upperWindows: [
    [0.3, 1.18, 2],
    [0.7, 1.18, 2],
  ],
  tall: [1.68, 1.38],
  paving: 'block',
  garden: 'beds',
  drive: 'none',
  flatBacks: true,
} satisfies HomeChange
export default {
  homes: [
    // The corner houses look inwards from the two ends of Cornford
    // Drive. Shift each short return clear of the Cornford pavement.
    {
      type: 'flushRow',
      ...small,
      wall: 'gault:#cdc1a9',
      setBack: 0.25,
      depth: 5.75,
      cover: 'slate:#606164',
      garden: 'paved',
      homes: [
        [
          'w1300725123',
          'R',
          {
            edge: 3,
            paint: '#52605e',
            stretch: [-0.68, 0.68],
            walls: { left: { lower: [[0.49, 1.3, 2]], upper: [[0.49, 1.2, 2]] } },
          },
        ],
        [
          'w1300725122',
          'L',
          {
            edge: 1,
            paint: '#705041',
            stretch: [1.72, -1.72],
            walls: { right: { lower: [[0.49, 1.3, 2]], upper: [[0.49, 1.2, 2]] } },
          },
        ],
      ],
    },
    // The outer pair on each leg looks into the court.
    {
      type: 'flushRow',
      ...small,
      edge: 1,
      homes: [
        ['w1364725723', 'R', { paint: '#5c4841' }],
        ['w1364725722', 'R', { paint: '#46555d' }],
      ],
    },
    {
      type: 'flushRow',
      ...small,
      edge: 3,
      homes: [
        ['w1300725124', 'L', { paint: '#46555d', crossing: 4.56 }],
        ['w1364725721', 'L', { paint: '#5c4841' }],
      ],
    },
    // The two inside houses turn onto the legs of the U.
    {
      type: 'flushRow',
      ...small,
      wall: 'brick:#af7258',
      cover: 'plain:#955e4b',
      homes: [
        ['w1564413300', 'L', { edge: 3, garden: 'paved', paint: '#425347' }],
        ['w1564413301', 'R', { edge: 1, garden: 'paved', paint: '#425347' }],
      ],
    },
    // The entrance bays mark the centre of the double range.
    {
      type: 'flushRow',
      edge: 2,
      setBack: 1.85,
      depth: 6.18,
      eaves: 5.48,
      ridge: 7.76,
      porch: 'hood',
      doorStyle: 'tall',
      door: 1.22,
      hood: '#44494e',
      paint: '#485350',
      wall: 'gault:#c8b18d',
      cover: 'slate:#5c6064',
      garden: 'paved',
      paving: 'block',
      flatBacks: true,
      lower: [
        [0.28, 2.44, 0],
        [0.48, 2.44, 0],
        [0.68, 2.44, 0],
        [0.88, 2.44, 0],
      ],
      upperWindows: [
        [0.1, 0.88, 1],
        [0.3, 1.5, 2],
        [0.52, 1.45, 2],
        [0.72, 0.88, 1],
        [0.89, 1.32, 2],
      ],
      walls: {
        rear: {
          lower: [],
          upper: [
            [0.21, 0.93, 1],
            [0.5, 1.41, 2],
            [0.78, 0.93, 1],
          ],
        },
      },
      homes: [
        ['w1564413303', 'R'],
        ['w1564413302', 'L', { paint: '#4d4d55' }],
      ],
    },
  ],
} satisfies StreetStudy
