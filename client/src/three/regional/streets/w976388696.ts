import type { StreetStudy } from '../streetStudies'

// 1 to 25 Perne Road, six pairs of the 1930s on the west side.
//
// No open photograph shows these fronts. They follow three photographs of the
// same houses close by, all in red brick with bays through both floors, a pale
// panel between the bay windows and a red stack on the party wall:
// - 41 to 45, a little north on this side, with a round brick arch at the outer
//   end of each pair (David Howard, 12 September 2021)
//   https://www.geograph.org.uk/photo/8204365
// - the pairs straight opposite, with the bays under plain eaves (Keith Edkins,
//   22 October 2007)
//   https://www.geograph.org.uk/photo/591253
// - the first house opposite, rendered since (John Sutton, 1 July 2022)
//   https://www.geograph.org.uk/photo/7214862
// Only 23 and 25 get the small gables of 43 and 45. The height survey of 2022
// rises half a metre above the slope over both of their bays and nowhere else.
//
// Eaves, ridges, hips, dormers and extensions are measured in that survey. The
// council's site plan of 2023 has the outlines of the extensions, the garages
// and the line of the garden walls, 9.7 to 10.1 m from the middle of the road.
// They stand at 9.5 m here, in line with 27 to 45.
// https://democracy.cambridge.gov.uk/documents/s63539/Rooftop%20Development%20with%20associated%20retrofit%20to%20high%20efficiency%20standards%20report.pdf#page=13
// Hedges stand where the survey found them. Render, new tiles on the converted
// roofs, doors, paving and the other garden edges are estimates.
const white = 'render:#dedfdd'
const tiles = 'concrete:#514b48'
// The garden walls stand behind a strip of grass. An open forecourt runs on over
// it to the footway, as it does at 27 to 45.
const crossing = 6.13
const none = {}
const shut = { rear: none, left: none, right: none }
export default {
  homes: [
    {
      type: 'tiledSemi',
      road: 'w4040907',
      edge: 0,
      footway: 9.5,
      wall: 'brick:#8c6453',
      porch: 'arch',
      doorStyle: 'panel',
      cover: 'plain:#64504a',
      crest: '#6d5048',
      stackWall: 'brick:#80584a',
      bay: { wide: 2.4, at: 0.725, apron: white, gable: white },
      upperWindows: [[0.18, 0.95, 2]],
      drive: 'front',
      screen: false,
      bins: false,
      homes: [
        // 25 and 23. The north end is a gable now, with a box dormer behind.
        [
          'w172791697',
          'R',
          {
            depth: 8.4,
            eaves: 5.5,
            ridge: 8.8,
            roof: ['hip', 'gable'],
            bay: { top: 'gable', at: 0.62 },
            cover: tiles,
            crest: '#4b4644',
            loft: ['box', 'light'],
            garden: 'wall',
            paving: 'block',
            walls: { rear: none },
            add: [
              { at: [3.5, 6.4, 8.4, 11.4], wing: [5.3, 6.4, 'hip'] },
              { at: [0, 3.5, 8.4, 11.2], wing: [3.2, 4.9] },
            ],
          },
        ],
        [
          'w172920322',
          'L',
          {
            depth: 8.4,
            eaves: 5.5,
            ridge: 8.8,
            roof: ['hip', 'gable'],
            bay: { top: 'gable' },
            garden: 'hedge',
            drive: 'none',
            add: [
              { at: [0, 6.8, 8.4, 11.2], wing: [4.2, 5.9] },
              // A pair of garages shared with 21.
              { at: [-1.35, 1.1, 12.1, 18.1], wing: { eaves: 2.4, garage: true, walls: shut } },
              { at: [-3.8, -1.35, 12.1, 18.1], wing: { eaves: 2.4, garage: true, walls: shut } },
            ],
          },
        ],
        // 21 and 19, one of the low pairs.
        [
          'w172791693',
          'R',
          {
            depth: 8,
            eaves: 5,
            ridge: 7.4,
            wall: 'render:#dcd3bd',
            garden: 'open',
            footway: crossing,
            paving: 'gravel',
            add: [{ at: [0.8, 3.3, 8, 13.3], wing: 2.7 }],
          },
        ],
        ['w172920321', 'L', { depth: 8, eaves: 5, ridge: 7.4, garden: 'hedge', drive: 'none' }],
        // 17 and 15, with another gable and box dormer.
        [
          'w172791725',
          'R',
          {
            depth: 8.5,
            ridge: 8.6,
            roof: ['hip', 'gable'],
            loft: ['box', 'light'],
            garden: 'open',
            footway: crossing,
            paving: 'tarmac',
            add: [{ at: [0, 5.8, 8.5, 13.6], wing: 3.5 }],
          },
        ],
        [
          'w172920320',
          'L',
          {
            depth: 8.5,
            ridge: 8.6,
            roof: ['hip', 'gable'],
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [0, 2.1, 8.5, 11.9], wing: 3.4 }],
          },
        ],
        // 11 and 9. The survey finds both bays beside the party wall. The back
        // of the outline is a single storey.
        [
          'w172791711',
          'R',
          {
            depth: 7.5,
            eaves: 5,
            ridge: 7.6,
            main: [0, 7],
            side: [2.4, 3.2],
            door: 2.35,
            upper: 'render:#d9d0bb',
            rear: 2.8,
            garden: 'open',
            footway: crossing,
            paving: 'block',
            add: [{ at: [5.1, 8, 11.4, 16.6], wing: { eaves: 2.4, walls: shut } }],
          },
        ],
        [
          'w172920319',
          'L',
          {
            depth: 7.5,
            eaves: 5,
            ridge: 7.6,
            rear: 2.8,
            bay: { at: 0.77 },
            garden: 'wall',
            paving: 'gravel',
            add: [
              { at: [2.9, 6.3, 11.4, 13.5], wing: { eaves: 2.3, ridge: 2.9, glazed: true } },
              { at: [-1.2, 1.7, 13.2, 18.5], wing: { eaves: 2.1, garage: true, walls: shut } },
            ],
          },
        ],
        // 7 and 5. A dormer has taken the hip of 7.
        [
          'w172791684',
          'R',
          {
            depth: 8.6,
            roof: ['hip', 'gable'],
            wall: 'render:#e3e0d6',
            cover: tiles,
            crest: '#4b4644',
            loft: ['box', 'light'],
            garden: 'open',
            footway: crossing,
            paving: 'block',
            add: [
              { at: [0, 6.3, 8.6, 12.6], wing: 2.9 },
              { at: [6.32, 7.7, 0.4, 12.6], wing: { eaves: 2.6, walls: { front: { door: 0.5 }, left: none } } },
            ],
          },
        ],
        [
          'w172920318',
          'L',
          {
            depth: 8.6,
            roof: ['hip', 'gable'],
            rear: [5, 6, 'hip'],
            garden: 'fence',
            paving: 'concrete',
            add: [{ at: [4.6, 7.1, 8.6, 13.6], wing: 2.8 }],
          },
        ],
        // 3 and 1, the other low pair. The link fills the gap up to 5.
        [
          'w172791719',
          'R',
          {
            depth: 8.2,
            eaves: 5,
            ridge: 7.4,
            garden: 'wall',
            paving: 'concrete',
            add: [
              {
                at: [5.92, 8.5, 0.5, 8.4],
                wing: { eaves: 2.6, ridge: 3.4, roof: 'lean', garage: true, walls: shut },
              },
            ],
          },
        ],
        ['w172920317', 'L', { depth: 8.2, eaves: 5, ridge: 7.4, rear: 3.1, garden: 'hedge', drive: 'none' }],
      ],
    },
  ],
} satisfies StreetStudy
