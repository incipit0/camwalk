import type { StreetStudy } from '../streetStudies'

// Gilbert Road, south side at the Stretten crossing, OSM 16 Dec 2026.
// A 1936 house and garage at the corner are described in Chesterton Memories
// https://beta.capturingcambridge.org/wp-content/uploads/2018/10/chesterton.pdf#page=15
// The exact plot is uncertain. The EA regional survey gives 5.4–5.7 / 8 m
// for the three broad pairs east of the junction. West of it the heights,
// bow windows, upper render, rear roofs and drives are estimates. The long
// setbacks end on the mapped Gilbert Road paths, well behind the kerb.
// Cross the last 36 cm to w126946639 and w126946623. The latter
// bends just south of the easternmost privet, requiring 39 cm there.
const crossing = 4.72
const chalk = 'render:#e7e3d7'
const brown = 'plain:#694e3d'
const clay = 'brick:#995d4b'
export default {
  homes: [
    // Detached houses west of the junction. The plans step back on
    // the left into narrow service wings, then again at the rear.
    {
      type: 'gabledDetached',
      crossing,
      road: 'w37632869',
      edge: 5,
      eaves: 5.45,
      ridge: 8.6,
      depth: 9.9,
      wall: clay,
      upper: chalk,
      cover: brown,
      garden: 'privet',
      drive: 'front',
      side: { eaves: 2.6, ridge: 3.05, roof: 'lean' },
      rear: [2.55, 3.35, 'lean'],
      homes: [
        ['w165396576', 'L', { paint: '#2b454c', paving: 'gravel' }],
        [
          'w165396587',
          'L',
          { depth: 9.6, garden: 'hedge', wall: 'brick:#92624c', paving: 'block', paint: '#745249' },
        ],
        [
          'w165396568',
          'L',
          { depth: 10.2, garden: 'wall', bay: { apron: chalk }, loft: ['box'], paving: 'concrete' },
        ],
      ],
    },
    {
      type: 'detached',
      crossing,
      road: 'w37632869',
      eaves: 5.5,
      ridge: 8.4,
      depth: 9.9,
      wall: clay,
      upper: chalk,
      cover: brown,
      porch: 'arch',
      doorStyle: 'stained',
      bay: { shape: 'bow', wide: 2.55 },
      side: 2.75,
      rear: [2.6, 3.3, 'lean'],
      homes: [
        ['w165396577', 'L', { edge: 3, garden: 'hedge', drive: 'front', paint: '#394d39', paving: 'gravel' }],
        ['w165396569', 'L', { edge: 5, garden: 'wall', drive: 'front', bay: { top: 'hip' }, paving: 'block' }],
        // The flank towards Stretten broadens in two steps. The first
        // return is a deeper wing, with a low return beside the back rooms.
        [
          'w165396583',
          'L',
          {
            edge: 5,
            depth: 10.75,
            flatBacks: true,
            side: [5.1, 6.4, 'hip'],
            rear: 2.8,
            wall: chalk,
            garden: 'privet',
            drive: 'front',
            flank: 'hedge',
            paint: '#5d3230',
          },
        ],
      ],
    },
    // East of Stretten the ridges follow Gilbert even on the corner.
    {
      type: 'baySemi',
      crossing,
      road: 'w3994632',
      edge: 3,
      roof: 'hip',
      eaves: 5.4,
      ridge: 8,
      depth: 9.1,
      cover: 'plain:#5c493f',
      wall: 'brick:#935e48',
      upper: chalk,
      quoins: false,
      doorStyle: 'stained',
      bay: { wide: 2.85, out: 0.74 },
      garden: 'wall',
      drive: 'front',
      homes: [
        [
          'w165739824',
          'LR',
          {
            edge: 2,
            depth: 9.4,
            each: {
              0: { garden: 'privet', paint: '#3a5451' },
              1: {
                flank: 'hedge',
                paint: '#77382a',
                paving: 'gravel',
                walls: {
                  right: {
                    lower: [[0.38, 1.4, 2]],
                    upper: [
                      [0.36, 1.2, 2],
                      [0.76, 0.75, 1],
                    ],
                  },
                },
              },
            },
          },
        ],
        [
          'w165739842',
          'LR',
          {
            depth: 9,
            eaves: 5.7,
            rear: [2.6, 3.3, 'lean'],
            each: {
              0: { loft: ['box'], garden: 'hedge' },
              1: { bay: { apron: 'tile:#874d3c' }, paving: 'block' },
            },
          },
        ],
        [
          'w165739815',
          'LR',
          {
            rear: 2.7,
            each: {
              0: { garden: 'open', paving: 'block' },
              1: { crossing: 4.69, garden: 'privet', paint: '#323938', loft: ['lights'] },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
