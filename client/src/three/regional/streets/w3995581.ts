import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Bancroft Close. Keep the garden paths on the arc of the outer walk
// (w1023388916). Between that and the straight road are two broad greens.
// The last pairs turn inwards around the path through to Derby Road.
// 1950s pairs, pale render in places, shallow hoods, a side gate, strips of
// gravel beside turf. Examples checked 26 December 2026.
// https://www.rightmove.co.uk/properties/87844773
// https://www.onthemarket.com/details/19001172/
// https://www.onthemarket.com/details/18788026/
// The low roofs follow the EA 1 m ranges, sharing a pitch across the party
// wall. The pair by the eastern bend lacks both samples. Its heights, the
// individual finishes, windows, front gardens and lamps are estimates.
// The walk curves away from the straight garden boundaries. The crossings
// extend just the hard strips across the last 28–63 cm of verge, allowing
// a few centimetres of overlap at each outer corner of the drive.
const cream = 'render:#e1d7bf',
  buff = 'brick:#aa7959',
  red = 'brick:#9c604b'
const tile = 'concrete:#615048'
const pair = {
  road: 'w1023388916',
  wall: cream,
  sides: buff,
  cover: tile,
  stackWall: red,
  trim: '#e8e6dc',
  gutter: '#4a4844',
  glazing: 'plain',
  porch: 'hood',
  garden: 'beds',
  divider: 'hedge',
  drive: 'front',
  paving: 'gravel',
  screen: true,
  flatBacks: true,
} satisfies HomeChange
const east = { ...pair, edge: 2 } satisfies HomeChange
const west = { ...pair, edge: 0 } satisfies HomeChange

export default {
  posts: [
    [0, 1, 60, 'lamp'],
    [0, -1, 89, 'lamp'],
    [0, 1, 119, 'lamp'],
  ],
  homes: [
    // East, looking across the green. At the northern edge only the southern
    // half of the first pair belongs to this batch.
    {
      ...pair,
      type: 'postWarSemi',
      edge: 3,
      eaves: 5.8,
      ridge: 7.4,
      depth: 8.55,
      crossing: 0.42,
      wall: buff,
      homes: [['w430040723', 'R', { paint: '#415269', garden: 'open' }]],
    },
    {
      ...east,
      type: 'postWarSemi',
      eaves: 5.7,
      ridge: 7.9,
      depth: 8.4,
      wall: buff,
      cover: 'concrete:#584843',
      homes: [
        ['w170446910', 'L', { paint: '#3b4944', garden: 'hedge', paving: 'concrete', crossing: 0.54 }],
        ['w430040853', 'R', { paint: '#663336', porch: 'glazed', paving: 'block', crossing: 0.77 }],
      ],
    },
    {
      ...east,
      type: 'postWarSemi',
      eaves: 5.39,
      ridge: 7.26,
      depth: 8.34,
      wall: 'render:#d5c8a9',
      homes: [
        ['w170446894', 'L', { paint: '#3a4755', garden: 'open', porch: 'canopy', crossing: 0.77 }],
        [
          'w430040944',
          'R',
          { paint: '#413934', garden: 'hedge', drive: 'none', paving: 'flags', crossing: 0.67 },
        ],
      ],
    },
    {
      ...east,
      type: 'postWarSemi',
      eaves: 5.7,
      ridge: 7.8,
      depth: 8.27,
      crossing: 0.52,
      wall: red,
      cover: 'plain:#6d5145',
      homes: [
        ['w170446892', 'L', { paint: '#63463a', garden: 'open', paving: 'concrete' }],
        ['w430040998', 'R', { paint: '#36564f', wall: cream, porch: 'glazed' }],
      ],
    },
    {
      ...east,
      type: 'postWarSemi',
      eaves: 5.8,
      ridge: 7.5,
      depth: 8.61,
      crossing: 0.67,
      homes: [
        ['w170446908', 'L', { paint: '#374c60', porch: 'canopy', garden: 'hedge', paving: 'block' }],
        ['w430040611', 'R', { paint: '#763531', paving: 'concrete', garden: 'open' }],
      ],
    },
    {
      ...east,
      type: 'postWarSemi',
      eaves: 5.6,
      ridge: 7.5,
      depth: 8.73,
      wall: buff,
      homes: [
        [
          'w170446904',
          'L',
          { paint: '#38524d', garden: 'privet', drive: 'none', paving: 'flags', crossing: 0.57 },
        ],
        ['w430040630', 'R', { paint: '#524134', porch: 'glazed', paving: 'block', crossing: 0.77 }],
      ],
    },
    // Broader fronts and a short plot leave room for the cycleway at the turn.
    {
      ...east,
      type: 'postWarSemi',
      eaves: 5.8,
      ridge: 7.5,
      depth: 8.71,
      lower: [
        [0.335, 1.05, 2],
        [0.68, 2.65, 4],
      ],
      door: 1.05,
      upperWindows: [
        [0.21, 1.37, 2],
        [0.69, 2.42, 3],
      ],
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      homes: [
        ['w170446893', 'L', { paint: '#2f434c', garden: 'beds', plot: 4.65, crossing: 0.49 }],
        // The next door is beside w4196829. A full garden path would
        // extend across the cycleway. The last flag follows its diagonal
        // edge in places/rustatApproaches.
        ['w430040650', 'R', { paint: '#723937', porch: 'hood', plot: 0.62 }],
      ],
    },

    // West, looking across the road. Within a pair the southern house
    // comes first in this view.
    {
      ...west,
      type: 'postWarSemi',
      eaves: 5.7,
      ridge: 7.6,
      depth: 8.54,
      wall: red,
      homes: [
        ['w170446898', 'L', { paint: '#713532', garden: 'open', paving: 'concrete', crossing: 0.49 }],
        ['w430040791', 'R', { paint: '#294451', garden: 'hedge', porch: 'canopy', crossing: 0.77 }],
      ],
    },
    {
      ...west,
      type: 'postWarSemi',
      eaves: 5.47,
      ridge: 7.09,
      depth: 8.93,
      crossing: 0.69,
      cover: 'plain:#694a3f',
      homes: [
        ['w170446899', 'L', { paint: '#445561', garden: 'hedge', porch: 'glazed', paving: 'block' }],
        ['w430040778', 'R', { paint: '#295247', garden: 'open', paving: 'gravel' }],
      ],
    },
    {
      ...west,
      type: 'postWarSemi',
      eaves: 5.8,
      ridge: 7.6,
      depth: 8.65,
      wall: buff,
      homes: [
        [
          'w170446900',
          'L',
          { paint: '#3b3532', garden: 'hedge', drive: 'none', paving: 'flags', crossing: 0.7 },
        ],
        ['w430040763', 'R', { paint: '#3d5266', garden: 'open', paving: 'concrete', crossing: 0.55 }],
      ],
    },
    {
      ...west,
      type: 'postWarSemi',
      eaves: 5.8,
      ridge: 7.6,
      depth: 8.44,
      homes: [
        ['w170446891', 'L', { paint: '#3c4841', paving: 'block', porch: 'canopy', crossing: 0.54 }],
        ['w430040750', 'R', { paint: '#634542', wall: 'render:#d8ceba', garden: 'hedge', crossing: 0.67 }],
      ],
    },
    {
      ...west,
      type: 'postWarSemi',
      eaves: 5.52,
      ridge: 7.2,
      depth: 8.8,
      wall: buff,
      homes: [
        ['w170446903', 'L', { paint: '#7c3736', garden: 'open', paving: 'block', crossing: 0.69 }],
        ['w430040727', 'R', { paint: '#3f4e62', porch: 'glazed', crossing: 0.6 }],
      ],
    },
    {
      ...pair,
      type: 'postWarSemi',
      edge: 1,
      eaves: 5.8,
      ridge: 7.6,
      depth: 8.73,
      plot: 5.5,
      homes: [
        ['w170446897', 'L', { paint: '#30433b', garden: 'open', paving: 'concrete' }],
        [
          'w430040706',
          'R',
          { paint: '#694236', garden: 'privet', drive: 'none', paving: 'flags', crossing: 0.49 },
        ],
      ],
    },
    // Turning north at the head of the green.
    {
      ...pair,
      type: 'postWarSemi',
      edge: 1,
      eaves: 5.6,
      ridge: 7.5,
      depth: 8.07,
      plot: 7.23,
      wall: 'render:#dbcfb5',
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      homes: [
        ['w170446896', 'L', { paint: '#2c435c', porch: 'canopy' }],
        ['w430040670', 'R', { paint: '#5a4a42' }],
      ],
    },
  ],
} satisfies StreetStudy
