import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Gough Way between Barton Road and Pearce Close, with the houses of Barton Road on both
// sides of its mouth and the family flats of Wolfson College beyond them.
//
// Measured: eaves, ridges and their direction, wings, garages and hedges, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen in photographs:
// - w176178449 and the back of w176178448 from a roof in Pearce Close, 2025: one of orange
//   brick with small white windows and a tiled porch, the other red with a brown roof, a broad
//   stack and wide windows. https://www.rightmove.co.uk/properties/162067718
// - The family flats: smooth buff brick, slates over wide white eaves, white sashes.
//   https://www.wolfson.cam.ac.uk/sites/default/files/2025-08/wolfson_accommodation_guide_2025-2026.pdf
//
// Estimates: everything else on walls, windows, doors and gardens. The houses of the estate
// follow those of the same years further north in w3997891.ts. The estate dates from about 1965:
// https://capturingcambridge.org/newnham/gough-way/larchfield-gough-way-estate-newnham/
const buff = 'gault:#b09c7c'
const orange = 'brick:#a97c5d'
const brick = 'brick:#9c6852'
const hung = 'tile:#5b4138'
const white = '#e6e4dc'
const tiles = 'concrete:#6b5a4c'
const barton = 'w55216748'
const sixties: HomeChange = {
  wall: buff,
  cover: tiles,
  crest: '#63544a',
  trim: '#e8e6de',
  gutter: '#dedcd5',
  thrift: true,
  flatBacks: true,
  doorStyle: 'half',
  porch: 'canopy',
  hood: '#e8e6de',
  garden: 'open',
  drive: 'none',
  paving: 'tarmac',
  bins: false,
}

export default {
  homes: [
    // West side, from the north. A private lane runs past the first two behind a hedge.
    {
      type: 'lowSemi',
      ...sixties,
      homes: [
        [
          'w176178449',
          'L',
          {
            edge: 2,
            main: [-4.7, 7.73],
            eaves: 5.1,
            ridge: 7.6,
            depth: 7.6,
            wall: orange,
            door: 1.35,
            porch: 'lean',
            hood: tiles,
            lower: [[0.81, 2.2, 3]],
            upperWindows: [
              [0.49, 1.05, 2],
              [0.86, 1.2, 2],
            ],
            stack: 'far',
            pots: 2,
            rear: [2.6, 3.5, 'lean'],
            front: { eaves: 2.5, ridge: 4.1, roof: 'hip', garage: true, paint: white },
            add: [{ at: [-4.72, 0.06, -5.6, 0], wing: [5, 6.6, 'gable'] }],
          },
        ],
        // Rooms in a steep roof over one floor. Its rear wing is as high as the front.
        [
          'w176178456',
          'C',
          {
            edge: 2,
            eaves: 2.6,
            ridge: 6.9,
            depth: 8,
            roof: ['gable', 'hip'],
            wall: brick,
            porch: 'none',
            lower: [
              [0.11, 1.8, 3],
              [0.31, 2.4, 4],
              [0.68, 1.8, 3],
              [0.88, 1.8, 3],
            ],
            upperWindows: [],
            loft: ['lights'],
            stack: 'middle',
            pots: 2,
            rear: [2.6, 6.9, 'gable'],
          },
        ],
        // Older and hipped, with its broad bay to the garden on the south.
        [
          'w175888412',
          'R',
          {
            edge: 6,
            eaves: 5.3,
            ridge: 7.9,
            ridges: 'each',
            roof: 'hip',
            depth: 15.9,
            side: false,
            wall: brick,
            glazing: 'top',
            porch: 'hood',
            lower: [
              [0.3, 1.2, 2],
              [0.72, 1.8, 3],
            ],
            upperWindows: [
              [0.24, 1.2, 2],
              [0.74, 1.8, 3],
            ],
            walls: {
              left: {
                bay: { at: 0.54, shape: 'canted', storeys: 2, wide: 5.2, out: 2.2, top: 'hip', lights: 4 },
                lower: [
                  [0.16, 1.8, 3],
                  [0.87, 1.8, 3],
                ],
                upper: [
                  [0.16, 1.8, 3],
                  [0.87, 1.8, 3],
                ],
              },
            },
            stack: 'middle',
            garden: 'beds',
          },
        ],
      ],
    },
    {
      type: 'garage',
      wall: brick,
      cover: tiles,
      trim: '#e8e6de',
      homes: [
        [
          'w175888414',
          'C',
          {
            edge: 0,
            main: [2.7, 9.22],
            eaves: 2.4,
            ridge: 5.2,
            depth: 6.4,
            roof: 'gable',
            side: 2.5,
            doorStyle: 'none',
            lower: [
              [0.466, 2.4, 0],
              [0.824, 2.4, 0],
            ],
          },
        ],
      ],
    },
    // East side. Two houses with their flat garages back to back.
    {
      type: 'lowSemi',
      ...sixties,
      drive: 'garage',
      homes: [
        [
          'w176178448',
          'R',
          {
            edge: 6,
            main: [4.2, 12.85],
            eaves: 5.3,
            ridge: 7.7,
            depth: 8.3,
            wall: brick,
            side: false,
            door: 6,
            lower: [
              [0.45, 1.8, 3],
              [0.645, 2.4, 4],
            ],
            upperWindows: [
              [0.35, 1.2, 2],
              [0.5, 1.8, 3],
              [0.67, 1.8, 3],
            ],
            stack: 'middle',
            stackLong: 1.3,
            pots: 2,
            walls: {
              rear: {
                lower: [
                  [0.28, 2.4, 3],
                  [0.72, 1.8, 2],
                ],
                upper: [
                  [0.27, 2.4, 4],
                  [0.74, 2.4, 4],
                ],
              },
            },
            add: [
              { at: [0, 4.2, 0, 7.38], wing: [2.4, 4.2, 'hip'] },
              { at: [12.85, 17.94, 0, 6.37], wing: { eaves: 2.4, garage: true, paint: white } },
            ],
          },
        ],
        [
          'w176178450',
          'L',
          {
            edge: 4,
            main: [4.1, 15.49],
            eaves: 5.2,
            ridge: 7.3,
            depth: 6.5,
            side: false,
            door: 5.1,
            lower: [
              [0.5, 2.4, 3],
              [0.82, 2.4, 3],
            ],
            upperWindows: [
              [0.34, 1.2, 2],
              [0.55, 2.1, 3],
              [0.83, 2.1, 3],
            ],
            patches: [[0.55, 4.2, 2.7, 5, hung]],
            rear: [
              [4.1, [5, 6.9, 'gable']],
              [3, false],
            ],
            add: [{ at: [0, 4.1, 0, 6.37], wing: { eaves: 2.4, garage: true, paint: white } }],
          },
        ],
      ],
    },
    // Barton Road, from the corner.
    {
      type: 'lowSemi',
      ...sixties,
      road: barton,
      homes: [
        [
          'w192972949',
          'L',
          {
            edge: 3,
            main: [-6.6, 10.6],
            eaves: 5.4,
            ridge: 7.4,
            depth: 6.6,
            roof: 'hip',
            glazing: 'top',
            doorStyle: 'none',
            porch: 'none',
            lower: [
              [0.13, 1.8, 3],
              [0.42, 1.8, 3],
              [0.74, 2.4, 4],
            ],
            upperWindows: [
              [-0.15, 1.2, 2],
              [0.13, 1.8, 3],
              [0.42, 1.2, 2],
              [0.74, 1.8, 3],
            ],
            walls: { left: { lower: [[0.5, 1.8, 3]], upper: [[0.5, 1.2, 2]] } },
            stack: 'middle',
            side: false,
            rear: false,
            front: {
              eaves: 2.4,
              ridge: 2.9,
              roof: 'lean',
              walls: { front: { door: 0.5 }, left: {}, right: {} },
            },
            add: [
              { at: [-2.9, 6, 6.6, 13.7], wing: [5.2, 7.1, 'hip'] },
              { at: [6, 10.2, 6.6, 10.9], wing: [2.6, 3.8, 'lean'] },
              { at: [-1.1, 5.9, 13.7, 17.1], wing: [2.2, 3.2, 'lean'] },
            ],
            fences: [
              ['hedge', [-9.6, 14], [-8.7, 1], 2.1],
              ['hedge', [12.9, 0], [13.6, -9.5], 2.4],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      ...sixties,
      road: barton,
      eaves: 5,
      ridge: 7.7,
      depth: 6.9,
      wall: brick,
      homes: [
        [
          'w175888454',
          'R',
          {
            edge: 5,
            rear: [5, 7.2, 'gable'],
            stack: 'door',
            fences: [['hedge', [7.51, -2.5], [7.51, -13], 1.6]],
          },
        ],
        ['w175888420', 'L', { edge: 3, fences: [['hedge', [8.6, 1], [9.8, -16], 1.9]] }],
      ],
    },
  ],
  blocks: [
    // Five family flats of the college.
    [
      'w117302485',
      'councilFlats',
      {
        front: 1,
        floors: 2,
        eaves: 5.5,
        ridge: 7.1,
        roof: 'hip',
        overhang: 0.5,
        wall: 'gault:#b3905c',
        cover: 'slate:#5a5e63',
        trim: '#e8e6de',
        gutter: '#2b2d2f',
        frame: '#efeee8',
        sill: '#6d6b66',
        glazing: 'top',
        sizes: { w: [1.05, 1.45, 1] },
        street: ['www', 'www'],
        usual: ['w'],
        pitch: 3.4,
        walls: { 9: ['..', 'D.'] },
        bars: [
          { at: [0, 10.9, 0, 15] },
          { at: [-3.6, 10.9, 6, 14.6] },
          { at: [5.8, 15.4, 10.2, 19.2], roof: 'flat', eaves: 5.9 },
        ],
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
