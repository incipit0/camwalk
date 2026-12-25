import type { StreetStudy } from '../streetStudies'

// Panton Street from the Tiled House to Norwich House, both sides.
//
// Measured: eaves and ridges, from the Environment Agency 1 m height survey
// flown on 11 December 2019. It also shows how far each house of a row reaches.
//
// Seen: numbers 34, 38, 40, 42, 46, 48, 50, 53, 55, 57 and 59, in views of 28
// December 2018, among them the hipped ends of 42 to 50, the arch beside 46 and
// the white ground floor of 53.
// https://capturingcambridge.org/projects/newtown/panton-street/
// The New Town and Glisson Road appraisal describes 42 to 48 (1851), the tall
// house in the middle of the southern row and Norwich House with its steps and
// its bays.
//
// Estimates: number 36 below its roof, the modern terrace north of Russell
// Court, all backs and the planting of the gardens.
const gault = 'gault:#ab9a76',
  slate = 'slate:#66686c'

export default {
  homes: [
    // Number 34, a wide timbered gable with red corners.
    {
      type: 'gabledVilla',
      ridges: 'each',
      eaves: 6.4,
      ridge: 10,
      wall: gault,
      cover: slate,
      stackWall: gault,
      quoins: 'brick:#94604c',
      crested: false,
      gables: [],
      band: 'brick:#94604c',
      door: 1.15,
      doorStyle: 'panel',
      paint: '#26282a',
      bay: { wide: 3.1, top: 'flat', at: 0.72, lights: 2, paint: '#ece9e0' },
      upperWindows: [[0.12, 0.8, 1]],
      gableWindows: [[0.5, 1.9, 4, 8.3, 1]],
      garden: 'fence',
      paving: 'flags',
      homes: [['w172029685', 'L', { edge: 1, side: 2.7 }]],
    },
    // Numbers 40, 38 and 36, from the corner of Coronation Street.
    {
      type: 'stoneBayRow',
      wall: gault,
      cover: slate,
      garden: 'hedge',
      divider: 'hedge',
      outrigger: false,
      rear: [5, 6.4, 'gable'],
      homes: [
        [
          'w172029682',
          'CLL',
          {
            edge: 7,
            at: [9.2, 14.2],
            each: {
              0: {
                eaves: 7.6,
                ridge: 10,
                raise: 0.75,
                cellar: [[0.86, 0.9]],
                paint: '#24352c',
                heads: [3.35, 6.35],
                bay: {
                  shape: 'square',
                  storeys: 2,
                  wide: 2.4,
                  out: 0.45,
                  top: 'flat',
                  lights: 2,
                  at: 0.17,
                  twin: true,
                  paint: '#eceae2',
                },
                upperWindows: [],
                stack: 'both',
              },
              1: {
                eaves: 7.2,
                ridge: 9.7,
                raise: 0.35,
                paint: '#24352c',
                heads: [2.9, 5.9],
                bay: { top: 'hip', paint: '#eceae2' },
              },
              2: {
                floors: 3,
                eaves: 10.6,
                ridge: 12.3,
                raise: 0.75,
                paint: '#31455c',
                heads: [3.35, 6.35],
                bay: { storeys: 1 },
              },
            },
          },
        ],
      ],
    },
    // Numbers 50 to 42 under one hipped roof. The old carriage arch beside 46
    // is a little narrower here, so that a walker can pass.
    {
      type: 'roundDoorRow',
      wall: gault,
      cover: slate,
      roof: 'hip',
      eaves: 7.1,
      ridge: 9.6,
      depth: 7.7,
      raise: 0.55,
      heads: [3.05, 6.15],
      tall: [1.75, 1.7],
      cellar: [[0.72, 0.8]],
      garden: 'hedge',
      divider: 'hedge',
      outrigger: false,
      rear: [3.2, 4.4, 'lean'],
      homes: [
        [
          'w172029687',
          'LLLLC',
          {
            edge: 1,
            at: [5, 10, 17.3, 22.3],
            each: {
              0: { paint: '#6f959c', garden: 'rail' },
              1: { paint: '#26282a', garden: 'wall', drive: 'front', paving: 'gravel' },
              2: {
                paint: '#9c2a2a',
                passage: [0.83, 2, 'arch'],
                lower: [[0.45, 0.95, 1]],
                cellar: [],
                upperWindows: [[0.45, 0.95, 1]],
              },
              3: { paint: '#9a4632' },
              4: {
                raise: 0.35,
                paint: '#26282a',
                cellar: [],
                lower: [
                  [0.16, 1, 1],
                  [0.84, 1, 1],
                ],
                upperWindows: [
                  [0.16, 1, 1],
                  [0.5, 1, 1],
                  [0.84, 1, 1],
                ],
                stack: 'both',
              },
            },
          },
        ],
      ],
    },
    // Modern terrace north of Russell Court. The type is an estimate.
    {
      type: 'townHouse',
      eaves: 6.8,
      ridge: 9.1,
      wall: gault,
      cover: slate,
      depth: 9.4,
      garden: 'wall',
      road: 'w148699122',
      homes: [
        [
          'w172029696',
          'RLRLR',
          {
            edge: 7,
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#7b2d28' },
              2: { paint: '#26282a' },
              3: { paint: '#31455c' },
              4: { paint: '#33493d' },
            },
          },
        ],
      ],
    },
    // Numbers 53 to 59, half of the tall house next to them, and its other half
    // with Norwich House at the corner.
    {
      type: 'roundDoorRow',
      wall: gault,
      cover: slate,
      depth: 8,
      garden: 'paved',
      outrigger: false,
      heads: [2.75, 5.3],
      tall: [1.7, 1.6],
      raise: 0.35,
      rear: [4.6, 5.8, 'shed'],
      homes: [
        [
          'w172026890',
          'LLRLL',
          {
            edge: 9,
            at: [5.9, 11.7, 17.5, 23.4],
            eaves: 5.7,
            ridge: 7.7,
            each: {
              0: {
                roof: 'hip',
                doorStyle: 'none',
                panes: [2, 1],
                patches: [[0.5, 5.86, 0, 3.05, 'painted:#ebe8de']],
                lower: [
                  [0.17, 0.8, 1],
                  [0.66, 0.95, 1],
                ],
              },
              1: {
                paint: '#2f8a4c',
                panes: [2, 1],
                upperWindows: [
                  [0.16, 0.9, 1],
                  [0.72, 0.95, 1],
                ],
              },
              2: { paint: '#5a2622' },
              3: { paint: '#3d4a52' },
              4: {
                floors: 3,
                eaves: 12,
                ridge: 14.5,
                raise: 0.95,
                paint: '#26282a',
                heads: [3.5, 7],
                tall: [2, 1.8],
                stack: 'far',
                garden: 'rail',
              },
            },
          },
        ],
        [
          'w172026942',
          'LC',
          {
            edge: 5,
            at: [3.7],
            depth: 9.2,
            each: {
              0: {
                floors: 3,
                eaves: 12,
                ridge: 14.5,
                depth: 8,
                raise: 0.95,
                doorStyle: 'none',
                heads: [3.5, 7],
                tall: [2, 1.8],
                lower: [[0.5, 1.05, 1]],
                upperWindows: [[0.5, 1.05, 1]],
                garden: 'rail',
              },
              1: {
                eaves: 8.8,
                ridge: 10.7,
                raise: 1,
                paint: '#23303c',
                panes: [2, 1],
                heads: [3.75, 7.3],
                tall: [2, 1.85],
                bay: {
                  shape: 'canted',
                  storeys: 1,
                  wide: 2.6,
                  out: 0.75,
                  top: 'parapet',
                  lights: 1,
                  at: 0.17,
                  twin: true,
                  paint: '#e6e2d6',
                },
                lower: [],
                upperWindows: [
                  [0.17, 1.1, 1],
                  [0.5, 1.1, 1],
                  [0.83, 1.1, 1],
                ],
                stack: 'both',
                garden: 'rail',
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
