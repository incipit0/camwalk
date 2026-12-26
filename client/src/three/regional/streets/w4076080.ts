import type { StreetStudy } from '../streetStudies'

// Marion Close. The 15 May 2008 Cambridge West/Central committee item on
// No. 7 describes grey render and tiles. The local housing record suggests
// a predominantly late-1950s close of detached houses.
// https://democracy.cambridge.gov.uk/CeConvert2PDF.aspx?A=1&F=Item+8.4+-+7+Marion+Close%2C+Cambridge.pdf&MID=2300&R=0
// https://www.streetlist.co.uk/cb/cb3/cb3-0/marion-close
//
// OSM records the broad southeast plots and several wings reaching
// towards the road. Low pitches from the EA 1 m survey, local flight date
// unknown. The western house has no height return. Garage use of the
// projecting arms, casements, individual finishes and boundaries estimated.
//
// Carry the existing drives to the back of the pavement on w4076080.
// The verge narrows as the road swings away from the flats towards
// the garages. Fit the crossings to that line, leaving each gate in place.

const grey = 'render:#c7c5bf'
const warm = 'brick:#9f7059'
const tiles = 'concrete:#565250'
const garage = { eaves: 2.52, garage: true, wall: warm, paint: '#dee0d9' } as const
export default {
  tarmac: true,
  homes: [
    {
      type: 'postWarSemi',
      edge: 4,
      eaves: 5.35,
      ridge: 7.1,
      depth: 10.6,
      roof: 'hip',
      wall: warm,
      cover: tiles,
      homes: [
        [
          'w158292541',
          'C',
          {
            paint: '#40483b',
            crossing: 3.54,
            garden: 'hedge',
            drive: 'side',
            paving: 'gravel',
            lower: [
              [0.21, 2.85, 4],
              [0.79, 2.45, 3],
            ],
            upperWindows: [
              [0.17, 2.3, 3],
              [0.41, 1.15, 2],
              [0.62, 1.7, 2],
              [0.82, 2.15, 3],
            ],
            rear: 2.65,
          },
        ],
      ],
    },
    // Front doors on the recessed part of each L, beside the end wing.
    {
      type: 'lowSemi',
      edge: [4, 6],
      eaves: 5.1,
      ridge: 6.8,
      depth: 7.75,
      wall: grey,
      cover: tiles,
      drive: 'side',
      homes: [
        [
          'w158292638',
          'R',
          {
            door: 1.7,
            paint: '#364862',
            crossing: 3.66,
            garden: 'beds',
            paving: 'block',
            rear: [4.85, 6.15, 'gable'],
            front: { eaves: 5.07, ridge: 6.72, roof: 'gable', wall: grey },
            lower: [[0.35, 2.45, 4]],
            upperWindows: [
              [0.12, 1.85, 3],
              [0.34, 2.22, 3],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: 2,
      eaves: 4.95,
      ridge: 6.7,
      depth: 11.5,
      wall: 'brick:#9b7157',
      cover: tiles,
      homes: [
        [
          'w158292667',
          'C',
          {
            paint: '#3f5951',
            crossing: 3.96,
            garden: 'hedge',
            drive: 'side',
            paving: 'concrete',
            porch: 'canopy',
            stack: 'far',
            lower: [
              [0.22, 2.7, 4],
              [0.78, 2.5, 4],
            ],
            upperWindows: [
              [0.17, 2.1, 3],
              [0.38, 1.55, 2],
              [0.64, 1.35, 2],
              [0.82, 2.3, 3],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: [2, 4],
      eaves: 5.6,
      ridge: 7.2,
      depth: 7.1,
      wall: warm,
      cover: tiles,
      front: garage,
      drive: 'front',
      paving: 'concrete',
      porch: 'hood',
      stack: 'far',
      stackWall: warm,
      homes: [
        [
          'w158292690',
          'R',
          {
            paint: '#333f41',
            crossing: 4.1,
            door: 5.5,
            garden: 'hedge',
            lower: [
              [0.17, 2.95, 4],
              [0.61, 2.6, 4],
            ],
            upperWindows: [
              [0.12, 1.95, 3],
              [0.32, 2.55, 3],
              [0.56, 2.8, 4],
              [0.69, 1.15, 2],
            ],
          },
        ],
        [
          'w158292724',
          'R',
          {
            paint: '#4a382d',
            crossing: 4.3,
            eaves: 5.1,
            depth: 11.9,
            door: 3.8,
            garden: 'beds',
            wall: 'brick:#ab8369',
            front: { ...garage, paint: '#575f5a' },
            lower: [
              [0.1, 1.85, 3],
              [0.49, 2.8, 4],
            ],
            upperWindows: [
              [0.15, 2.45, 3],
              [0.33, 1.65, 2],
              [0.54, 2.5, 4],
            ],
          },
        ],
        [
          'w158292741',
          'R',
          {
            paint: '#294458',
            crossing: 4.51,
            wall: grey,
            eaves: 5.3,
            ridge: 6.8,
            depth: 7.5,
            garden: 'open',
            door: 2.15,
            front: { ...garage, wall: grey, paint: '#46514e' },
            lower: [[0.49, 2.96, 4]],
            upperWindows: [
              [0.15, 1.85, 3],
              [0.42, 2.4, 3],
              [0.59, 1.15, 2],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: 4,
      eaves: 5.6,
      ridge: 6.9,
      depth: 7.6,
      wall: warm,
      cover: tiles,
      porch: 'canopy',
      homes: [
        [
          'w158292868',
          'C',
          {
            paint: '#704139',
            drive: 'side',
            garden: 'hedge',
            paving: 'gravel',
            rear: 2.65,
            upper: grey,
            lower: [
              [0.21, 2.5, 3],
              [0.79, 2.7, 4],
            ],
            upperWindows: [
              [0.16, 2.1, 3],
              [0.44, 1.5, 2],
              [0.71, 2.5, 4],
            ],
          },
        ],
        [
          'w158293109',
          'C',
          {
            paint: '#415342',
            drive: 'none',
            // The mapped close ends opposite the middle of this plot.
            // Carry the short door strip to its footway, leaving the
            // turning space at the sides open. The alignment is estimated.
            garden: 'open',
            plot: 9.31,
            bins: false,
            screen: false,
            wall: 'brick:#ab8465',
            eaves: 5.7,
            ridge: 7,
            depth: 8.45,
            rear: [5.15, 6.4, 'gable'],
            lower: [
              [0.17, 2.45, 3],
              [0.74, 3.25, 4],
            ],
            upperWindows: [
              [0.18, 2.3, 3],
              [0.42, 1.55, 2],
              [0.63, 1.35, 2],
              [0.82, 2, 3],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
