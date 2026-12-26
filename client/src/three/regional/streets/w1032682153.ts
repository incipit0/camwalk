import type { StreetStudy } from '../streetStudies'

// Huntingdon Road by the opening of Sherlock Road and opposite All
// Souls Lane. OSM street addresses and plans take priority over the
// nearest road. In particular, the long face on the north corner looks
// south-west here. The separate paths mark different building setbacks.
// Cambridge Suburbs & Approaches, March 2009, pp. 12, 23–24, on the
// garden plots, casements, gables, substantial chimneys and oak doors.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2018%20-%20SUBURBS%20AND%20APPROACHES%20STUDIES_1.pdf
// EA 2022 regional composite for the two corner villas. Other heights,
// finishes, openings, planting and garden entrances are estimates.
// See w1032682154 for the continuation towards Girton.
const brick = 'brick:#945742'
const lime = 'render:#e8e2d1'
const timber = '#45372d'
const villa = {
  type: 'detached',
  wall: brick,
  cover: 'plain:#664c3d',
  crest: '#824735',
  gutter: '#383634',
  stackWall: brick,
  stackHigh: 1.35,
  pots: 4,
  glazing: 'top',
  frame: '#eeede4',
  porch: 'arch',
  doorStyle: 'plank',
  paint: '#604134',
  garden: 'hedge',
  gardenWall: brick,
  divider: 'hedge',
  drive: 'front',
  paving: 'gravel',
  flatBacks: true,
} as const
export default {
  tarmac: true,
  homes: [
    {
      ...villa,
      // Keep the hedges on the plot line. The mapped walk w1292714671
      // bends away from the drive crossings towards Sherlock Road.
      footway: 9.95,
      crossing: 9.52,
      homes: [
        // The first gable projects five metres out of the main range.
        [
          'w161650879',
          'R',
          {
            edge: [5, 1],
            eaves: 5.8,
            ridge: 8.3,
            roof: 'gable',
            upper: lime,
            porch: 'recess',
            door: 3.15,
            front: {
              eaves: 5.8,
              ridge: 8.2,
              roof: 'gable',
              timber,
              walls: {
                front: {
                  lower: [[0.5, 2.95, 4]],
                  upper: [[0.5, 2.2, 3]],
                  gable: [[0.5, 1.1, 2]],
                },
              },
            },
            bay: false,
            lower: [[0.135, 1.6, 2]],
            upperWindows: [
              [0.13, 1.55, 2],
              [0.325, 0.89, 1],
            ],
          },
        ],
        [
          'w161650805',
          'C',
          {
            edge: 5,
            eaves: 5.9,
            ridge: 7.5,
            depth: 7.6,
            rear: [5.4, 7.05, 'hip'],
            upper: 'dash:#d4c7ad',
            stack: 'both',
            garden: 'privet',
            paving: 'block',
            porch: 'gable',
            paint: '#425044',
            bay: { at: 0.796, wide: 3.1, shape: 'square', top: 'hip', lights: 4 },
            gables: [{ at: 0.796, wide: 4.4, top: 7.35, wall: lime, timber }],
            lower: [
              [0.19, 2.6, 4],
              [0.355, 1.1, 2],
            ],
            upperWindows: [
              [0.19, 2.65, 4],
              [0.5, 1.65, 2],
              [0.796, 2.8, 4],
            ],
          },
        ],
        [
          'w161650714',
          'C',
          {
            crossing: 9.3,
            edge: 3,
            eaves: 6.1,
            ridge: 8.7,
            flank: 'hedge',
            stack: 'both',
            cover: 'plain:#694637',
            bay: { wide: 2.95, at: 0.805, twin: true, top: 'hip', lights: 4 },
            upperWindows: [
              [0.195, 2.45, 3],
              [0.5, 1.55, 2],
              [0.805, 2.45, 3],
            ],
            gables: [{ wide: 4.3, at: 0.5, top: 8.36, out: 0.22, wall: lime, timber, window: [1.1, 2, 0.9] }],
            walls: {
              right: {
                lower: [
                  [0.25, 1.55, 2],
                  [0.73, 1.3, 2],
                ],
                upper: [
                  [0.25, 1.55, 2],
                  [0.73, 1.3, 2],
                ],
              },
            },
          },
        ],
      ],
    },
    // The wide plot to the south has a short return at the back.
    {
      ...villa,
      footway: 8.75,
      crossing: 8,
      edge: 3,
      eaves: 6.2,
      ridge: 8.85,
      depth: 8.2,
      rear: [5.65, 7.65, 'gable'],
      homes: [
        [
          'w161655119',
          'C',
          {
            stack: 'both',
            upper: lime,
            porch: 'gable',
            garden: 'hedge',
            piers: 'cap',
            bay: { at: 0.86, wide: 3.45, lights: 4, twin: true, shape: 'square', top: 'hip' },
            gables: [
              { at: 0.14, wide: 4.85, top: 8.55, wall: lime, timber },
              { at: 0.86, wide: 4.85, top: 8.55, wall: lime, timber },
            ],
            lower: [
              [0.327, 2.15, 3],
              [0.673, 2.15, 3],
            ],
            upperWindows: [
              [0.14, 2.7, 4],
              [0.327, 1.95, 3],
              [0.5, 1.4, 2],
              [0.673, 1.95, 3],
              [0.86, 2.7, 4],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
