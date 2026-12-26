import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Darwin Green, the end of Wallace Way either side of the old sports
// ground access. These houses postdate the EA survey. See the July 2022
// design pack, especially the paired elevations and two-storey street scenes
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// and materials, §13.16 of https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf.
// The outlines give both separate garages and short side ranges. The
// distribution of red and buff facings, heights and garden details are
// estimates. Continue the palette of the longer street to the north.
const light = 'gault:#d4bd96'
const red = 'brick:#ad6852'
const grey = 'slate:#59575a'
const warm = 'plain:#975d45'
const porch = '#49494a'
const garage = {
  eaves: 2.55,
  ridge: 3.82,
  roof: 'gable',
  cover: grey,
  garage: true,
  paint: '#4a494a',
} satisfies Wing
// The mapped side ranges sit directly in front of the separate garages.
// Estimate open carports here, with a shallow recess in the adjoining
// brick front. The posts stand just inside the surveyed roof edges.
const carport = {
  eaves: 2.6,
  ridge: 3.76,
  roof: 'gable',
  open: 2.35,
  posts: true,
  cover: grey,
} satisfies Wing
const lowBeds = {
  garden: 'open',
  drive: 'none',
  bins: false,
} satisfies HomeChange
const house = {
  road: 'w1179764728',
  edge: 1,
  wall: light,
  cover: grey,
  eaves: 5.67,
  ridge: 8.38,
  trim: '#515051',
  gutter: '#3d3d3e',
  frame: '#3b3b3d',
  porch: 'hood',
  hood: porch,
  paint: '#484849',
  garden: 'beds',
  paving: 'block',
  upperWindows: [
    [0.21, 0.9, 1],
    [0.64, 0.82, 1],
    [0.82, 0.82, 1],
  ],
  lower: [[0.71, 1.97, 2]],
  tall: [1.68, 1.58],
} satisfies HomeChange
const wide = {
  lower: [
    [0.2, 1.64, 2],
    [0.79, 1.66, 2],
  ],
  upperWindows: [
    [0.2, 1.5, 2],
    [0.5, 0.85, 1],
    [0.79, 1.55, 2],
  ],
} satisfies HomeChange

export default {
  homes: [
    {
      type: 'flushRow',
      ...house,
      ...lowBeds,
      homes: [
        [
          'w1186053685',
          'C',
          {
            ...wide,
            edge: [5, 7],
            wall: red,
            cover: warm,
            depth: 8.65,
            front: [5.65, 7.75, 'gable'],
            rear: 2.7,
            fences: [
              ['hedge', [0.36, -1.96], [3.4, -1.96], 0.48],
              ['hedge', [5.12, -1.96], [8.15, -1.96], 0.48],
            ],
          },
        ],
        [
          'w1255757212',
          'C',
          {
            ...wide,
            wall: red,
            cover: warm,
            paint: '#4e4c43',
            fences: [
              ['hedge', [0.35, -2.45], [3.82, -2.45], 0.44],
              ['hedge', [5.54, -2.45], [8.99, -2.45], 0.44],
            ],
          },
        ],
        [
          'w1255757211',
          'C',
          {
            ...wide,
            paint: '#524e4b',
            loft: ['lights'],
            fences: [
              ['hedge', [0.36, -2.62], [3.46, -2.62], 0.52],
              ['hedge', [5.18, -2.62], [8.24, -2.62], 0.52],
            ],
          },
        ],
      ],
    },
    // Twin entrances on the two pairs. Keep the planting inside each
    // frontage, clear of the five runs of block paving in wallaceDrives.
    {
      type: 'flushRow',
      ...house,
      ...lowBeds,
      eaves: 5.62,
      ridge: 8.58,
      homes: [
        [
          'w1564410216',
          'R',
          {
            edge: 5,
            setBack: 0.18,
            depth: 8.96,
            side: false,
            add: [{ at: [-3.74, 0, 0.34, 5.58], wing: carport }],
            fences: [['hedge', [0.36, -1.75], [4.06, -1.75], 0.46]],
          },
        ],
        ['w1564410219', 'L', { paint: '#504039', fences: [['hedge', [1.8, -0.92], [5.58, -0.92], 0.45]] }],
        [
          'w1564410223',
          'R',
          {
            wall: red,
            cover: warm,
            paint: '#3c4144',
            fences: [['hedge', [0.36, -1.04], [4.15, -1.04], 0.45]],
          },
        ],
        [
          'w1564410220',
          'L',
          {
            edge: 3,
            wall: red,
            cover: warm,
            setBack: 0.18,
            depth: 8.91,
            side: false,
            add: [{ at: [5.96, 9.65, 0.32, 5.5], wing: { ...carport, cover: warm } }],
            fences: [['hedge', [1.8, -1.06], [5.58, -1.06], 0.46]],
          },
        ],
        // The mapped corner touches the pavement. Keep the rear wall
        // and recess the entrance front behind the through walking line.
        ['w1564410215', 'L', { setBack: 0.62, depth: 9.86, garden: 'paved', porch: 'recess', loft: ['solar'] }],
      ],
    },
    // The opposing wide houses look into the short bend with their
    // back fences towards Huntingdon Road.
    {
      type: 'flushRow',
      ...house,
      ...wide,
      road: 'w4076073',
      eaves: 5.8,
      ridge: 8.14,
      lower: [
        [0.14, 1.4, 2],
        [0.32, 1.42, 2],
        [0.71, 2.4, 3],
      ],
      upperWindows: [
        [0.14, 1.38, 2],
        [0.32, 1.38, 2],
        [0.57, 0.96, 1],
        [0.79, 1.82, 2],
      ],
      homes: [
        ['w1564410228', 'C', { wall: red, cover: warm, drive: 'side', plot: 4.7 }],
        ['w1564410229', 'C', { edge: 3, drive: 'front', plot: 6.3 }],
      ],
    },
    // At the crook of Wedgewood Avenue the long sides of the outshots
    // are perpendicular to the front. Edge 6 faces the avenue.
    {
      type: 'flushRow',
      ...house,
      road: 'w1523589389',
      edge: 6,
      eaves: 5.7,
      ridge: 8.75,
      homes: [
        [
          'w1564407099',
          'L',
          { wall: red, cover: warm, side: { ...garage, cover: warm }, drive: 'side', plot: 4.3 },
        ],
        ['w1564407100', 'R', { side: garage, drive: 'side', garden: 'paved' }],
        ['w1564407098', 'L', { edge: 2, garden: 'paved' }],
      ],
    },
    {
      type: 'garage',
      road: 'w1179764728',
      edge: 1,
      eaves: 2.5,
      ridge: 3.76,
      wall: light,
      cover: grey,
      paint: '#555658',
      garden: 'none',
      homes: [
        ['w1186053690', 'CC', { wall: red, cover: warm }],
        ['w1564410224', 'C', { ridges: 'across' }],
        ['w1564410225', 'C', { ridges: 'across' }],
        ['w1564410227', 'CC', { wall: red, cover: warm }],
        ['w1564410226', 'C', { ridges: 'across', wall: red, cover: warm }],
      ],
    },
  ],
} satisfies StreetStudy
