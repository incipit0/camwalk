import { gardenEnd } from '../gardenEnd'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// 1 to 45 Perne Road, eleven pairs of the 1930s on the west side.
//
// David Howard's photograph of 12 September 2021 shows 45, 43 and the side of
// 41: red brick on every wall, bays through both floors with a white panel
// between the windows and a small gable above, a round brick arch at the outer
// end and a red stack on the party wall. 45 has black frames, new grey tiles
// and a gabled side extension.
// https://www.geograph.org.uk/photo/8204365
//
// No open photograph shows the fronts of 1 to 39. They follow 41 to 45, the
// pairs straight opposite 1 to 25 with bays under plain eaves (Keith Edkins, 22
// October 2007) and the first house opposite, rendered since (John Sutton, 1
// July 2022).
// https://www.geograph.org.uk/photo/591253
// https://www.geograph.org.uk/photo/7214862
// A planning report calls No. 67 "finished in tile and red brick".
// https://democracy.cambridge.gov.uk/documents/s49173/190866FUL%20-%20Report.pdf
//
// Eaves, ridges, hips, dormers and extensions are measured in the height survey
// flown on 11 December 2019. It has a trace of small gables over the bays of 23
// to 45, except 35 and 37. The council's site plan of 2023 has the outlines of
// the extensions, the garages and the line of the garden walls, 9.7 to 10.1 m
// from the middle of the road. They stand at 9.5 m here.
// https://democracy.cambridge.gov.uk/documents/s63539/Rooftop%20Development%20with%20associated%20retrofit%20to%20high%20efficiency%20standards%20report.pdf#page=13
// The rear gardens end at the edge of the council's land on that plan, some 40 m
// behind the fronts. The survey carries this line on behind the pub. That boards
// stand there is an estimate.
// Hedges stand where the survey found them. The finish of the bays from 33 to 1, render,
// new tiles on the converted roofs, doors, paving and the other garden edges are estimates.
const white = 'render:#dedfdd'
const tiles = 'concrete:#514b48'
// The garden walls stand behind a strip of grass. Paths, drives and open
// forecourts run on over it to the footway.
const crossing = 6.13
const none = {}
const shut = { rear: none, left: none, right: none }
const pair = {
  type: 'tiledSemi',
  edge: 0,
  footway: 9.5,
  crossing,
  wall: 'brick:#8c6453',
  porch: 'arch',
  doorStyle: 'panel',
  cover: 'plain:#64504a',
  crest: '#6d5048',
  stackWall: 'brick:#80584a',
  upperWindows: [[0.18, 0.95, 2]],
  drive: 'front',
  screen: false,
  bins: false,
} satisfies HomeChange & { type: 'tiledSemi' }
const bay = { wide: 2.4, at: 0.725, apron: white, gable: white } satisfies HomeChange['bay']
export default {
  homes: [
    {
      ...pair,
      bay: { ...bay, top: 'gable' },
      homes: [
        // 45 and 43.
        [
          'w172791736',
          'R',
          {
            fences: gardenEnd([0.3, 39], [14.3, 39]),
            depth: 8.1,
            ridge: 8.2,
            roof: 'gable',
            wall: 'brick:#916a59',
            cover: 'concrete:#5d5e62',
            crest: '#55565a',
            trim: '#26282a',
            gutter: '#26282a',
            frame: '#2a2d30',
            paint: '#202224',
            porch: 'none',
            door: 1.5,
            upperWindows: [[0.21, 1, 1]],
            loft: ['box', 'light'],
            garden: 'open',
            footway: crossing,
            paving: 'gravel',
            walls: { right: { door: 0.1 } },
            add: [
              {
                at: [6.05, 9.9, 1.4, 8.1],
                wing: {
                  eaves: 5.2,
                  ridge: 7.7,
                  roof: 'gable',
                  walls: {
                    front: { lower: [[0.45, 1.35, 2]], upper: [[0.45, 1.4, 3]] },
                    right: {
                      upper: [
                        [0.2, 0.95, 1],
                        [0.6, 0.8, 1],
                      ],
                    },
                  },
                },
              },
              { at: [2.5, 9.9, 8.1, 11.4], wing: 5.5 },
              { at: [0, 2.5, 8.1, 11.2], wing: 3.1 },
            ],
          },
        ],
        [
          'w172920327',
          'L',
          {
            fences: [
              ...gardenEnd([-2.1, 39], [5.8, 39]),
              // The same line behind the pub, with a hedge from there to the footpath.
              ...gardenEnd([19.7, 39.2], [40.6, 42.3], [53.6, 43.8]),
              ['hedge', [54, 43.8], [69.1, 45.2], 1.9],
            ],
            depth: 8.1,
            ridge: 8.2,
            trim: '#33302e',
            garden: 'open',
            footway: crossing,
            paving: 'block',
          },
        ],
        // 41 and 39.
        [
          'w172791790',
          'R',
          {
            fences: gardenEnd([0, 39.1], [8.2, 38.9]),
            depth: 7.7,
            ridge: 8,
            garden: 'open',
            footway: crossing,
            paving: 'concrete',
            screen: true,
          },
        ],
        [
          'w172920326',
          'L',
          {
            fences: gardenEnd([-1.6, 39.2], [5.7, 39.1]),
            depth: 7.7,
            ridge: 8,
            garden: 'wall',
            paving: 'gravel',
          },
        ],
        // 37 and 35. The survey has bays here but no gables.
        [
          'w172791712',
          'R',
          {
            fences: gardenEnd([-0.1, 39.7], [8.2, 39.7]),
            depth: 8,
            ridge: 8.3,
            bay: { top: 'flat', apron: 'tile:#8d4f3b' },
            garden: 'open',
            footway: crossing,
            paving: 'tarmac',
            add: [{ at: [4.1, 6.5, 8, 11.8], wing: 2.7 }],
          },
        ],
        [
          'w172920325',
          'L',
          {
            fences: gardenEnd([-2, 39.7], [6.7, 39.7]),
            depth: 8,
            ridge: 8.3,
            bay: { top: 'flat', apron: 'tile:#8d4f3b' },
            garden: 'wall',
            paving: 'block',
            add: [{ at: [0.2, 5.2, 8, 9.5], wing: [2.5, 3.3] }],
          },
        ],
        // 33 and 31.
        [
          'w172791828',
          'R',
          {
            fences: gardenEnd([0, 39.6], [8.9, 39.4]),
            bay: { apron: 'tile:#7d4b3d', gable: 'tile:#7d4b3d' },
            depth: 7.8,
            ridge: 8.1,
            garden: 'wall',
            drive: 'none',
          },
        ],
        [
          'w172920324',
          'L',
          {
            fences: gardenEnd([-1.5, 39.7], [6.6, 39.6]),
            bay: { apron: 'tile:#7d4b3d', gable: 'tile:#7d4b3d' },
            depth: 7.8,
            ridge: 8.1,
            garden: 'fence',
            paving: 'concrete',
            add: [
              { at: [0.3, 6.5, 7.8, 9.6], wing: 2.9 },
              { at: [2.8, 5.9, 9.6, 11.1], wing: 2.8 },
            ],
          },
        ],
        // 29 and 27, half as deep again under a roof with a flat top.
        [
          'w172791716',
          'R',
          {
            fences: gardenEnd([0.4, 40.4], [8, 40.1]),
            upper: 'render:#d8cfb8',
            depth: 12.1,
            ridge: 8.1,
            crown: 3.7,
            garden: 'open',
            footway: crossing,
            paving: 'block',
          },
        ],
        [
          'w172920323',
          'L',
          {
            fences: gardenEnd([-1.9, 40.5], [6.4, 40.4]),
            bay: { apron: 'dash:#b9a988', gable: 'dash:#b9a988' },
            depth: 12.1,
            ridge: 8.1,
            crown: 3.7,
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [0.4, 5.5, 12.1, 16.4], wing: 3.1 }],
          },
        ],
      ],
    },
    {
      ...pair,
      bay,
      homes: [
        // 25 and 23. The north end is a gable now, with a box dormer behind.
        [
          'w172791697',
          'R',
          {
            fences: gardenEnd([-0.3, 40.4], [4.2, 40.4], [8.3, 40.3]),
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
            fences: gardenEnd([-1.9, 40.6], [7.1, 40.4]),
            depth: 8.4,
            eaves: 5.5,
            ridge: 8.8,
            roof: ['hip', 'gable'],
            bay: { top: 'gable' },
            garden: 'hedge',
            drive: 'none',
            add: [
              // Its roof starts at the gutter, below the hip.
              { at: [0, 6.8, 8.4, 11.2], wing: [4.2, 5.5] },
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
            fences: gardenEnd([-0.1, 40.4], [8.2, 40.2]),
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
        [
          'w172920321',
          'L',
          {
            fences: gardenEnd([-1.1, 40.6], [6.7, 40.4]),
            bay: { apron: 'tile:#86503f' },
            depth: 8,
            eaves: 5,
            ridge: 7.4,
            garden: 'hedge',
            drive: 'none',
          },
        ],
        // 17 and 15, with another gable and box dormer.
        [
          'w172791725',
          'R',
          {
            fences: gardenEnd([0.1, 41], [7.1, 41]),
            bay: { apron: 'tile:#744538' },
            frame: '#e9e6dc',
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
            fences: gardenEnd([-2.2, 40.9], [5.3, 41]),
            bay: { apron: 'tile:#744538' },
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
            fences: gardenEnd([0.1, 40.3], [10.3, 39.8]),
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
            fences: gardenEnd([-1.7, 40.6], [6.8, 40.3]),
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
            fences: gardenEnd([0.1, 40.7], [8, 40.4]),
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
            fences: gardenEnd([-1.3, 41], [7, 40.7]),
            upper: 'dash:#a8987a',
            bay: { apron: 'dash:#a8987a' },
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
            fences: gardenEnd([0.1, 41.2], [7.1, 41]),
            bay: { apron: 'brick:#8c6453' },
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
        [
          'w172920317',
          'L',
          {
            fences: gardenEnd([-1.7, 41.4], [0.2, 41.3], [7.2, 41.2]),
            bay: { apron: 'render:#cfc6ae' },
            depth: 8.2,
            eaves: 5,
            ridge: 7.4,
            rear: 3.1,
            garden: 'hedge',
            drive: 'none',
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
