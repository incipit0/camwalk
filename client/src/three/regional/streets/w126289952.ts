import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Houses at the head of Sherlock and Woodlark Roads, approached from the
// south-east. The 1926 OS already shows the start of Sherlock Road, see
// Cambridge City Council, Huntingdon Road assessment (March 2009), pp 12–13
// https://democracy.cambridge.gov.uk/CeConvert2PDF.aspx?A=1&F=Item+18+-+SUBURBS+AND+APPROACHES+STUDIES_1.pdf&MID=1700&R=0
// Brick and tiled 1930s detached type on Woodlark, checked Dec 2026
// https://www.onthemarket.com/details/10164013/. The exact address is uncertain.
// Heights follow EA ranges, borrowing from the
// nearest pair for missing returns. Bays, gardens, doors and colours
// are estimates. The two houses tucked into the elbow have no mapped drive.
const red = 'brick:#9e7057'
const tile = 'plain:#6d5145'
const broad = {
  lower: [
    [0.2, 2.1, 3],
    [0.79, 2.05, 3],
  ],
  upperWindows: [
    [0.2, 1.92, 3],
    [0.5, 0.88, 1],
    [0.79, 1.86, 3],
  ],
  bay: false,
  porch: 'hood',
  garden: 'hedge',
  drive: 'side',
  paving: 'gravel',
} satisfies HomeChange

export default {
  homes: [
    // The other half of this inset-door pair is in the next batch.
    {
      type: 'detached',
      edge: [0, 2],
      eaves: 6.5,
      ridge: 8.45,
      depth: 8.7,
      roof: 'hip',
      wall: red,
      cover: tile,
      front: [6.5, 8.15, 'gable'],
      bay: false,
      porch: 'hood',
      stack: 'none',
      garden: 'open',
      paving: 'concrete',
      plot: 0.87,
      drive: 'none',
      lower: [[0.33, 1.18, 2]],
      upperWindows: [
        [0.13, 1.02, 2],
        [0.35, 1.21, 2],
      ],
      homes: [['w174748900', 'R', { paint: '#374944' }]],
    },
    {
      type: 'detached',
      road: 'w4076076',
      edge: 0,
      wall: red,
      cover: tile,
      homes: [
        [
          'w162037871',
          'R',
          {
            edge: [0, 2],
            eaves: 5.68,
            ridge: 7.92,
            depth: 8.28,
            front: [5.68, 7.7, 'hip'],
            bay: false,
            porch: 'hood',
            lower: [[0.31, 1.78, 3]],
            upperWindows: [
              [0.12, 1.13, 2],
              [0.36, 1.65, 3],
            ],
            garden: 'beds',
            drive: 'front',
            paint: '#483c34',
          },
        ],
        [
          'w162037890',
          'R',
          {
            eaves: 5.56,
            ridge: 7.66,
            upper: 'dash:#d8cbb4',
            paint: '#354754',
            garden: 'wall',
            paving: 'block',
            stack: 'middle',
          },
        ],
        ['w162037882', 'C', { ...broad, eaves: 5.6, ridge: 7.5, paint: '#46504a' }],
      ],
    },
    {
      type: 'baySemi',
      road: 'w4076076',
      edge: 0,
      eaves: 5.7,
      ridge: 7.8,
      depth: 8.4,
      wall: 'brick:#96604c',
      cover: tile,
      upper: 'dash:#dbcdb4',
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      porch: 'arch',
      homes: [
        ['w162037887', 'L', { paint: '#4b594a' }],
        ['w169633201', 'R', { paint: '#384954', paving: 'block' }],
      ],
    },
    {
      type: 'detached',
      road: 'w4076075',
      edge: 1,
      wall: 'brick:#98634c',
      cover: tile,
      ...broad,
      homes: [
        [
          'w162026760',
          'C',
          {
            edge: 3,
            eaves: 5.8,
            ridge: 7.5,
            depth: 9.45,
            rear: [2.65, 3.7, 'lean'],
            garden: 'privet',
            drive: 'front',
            paving: 'block',
            paint: '#3a464e',
          },
        ],
        [
          'w162037877',
          'C',
          {
            eaves: 5.89,
            ridge: 7.91,
            paint: '#345149',
            upper: 'render:#e3decb',
            porch: 'gable',
            stack: 'middle',
          },
        ],
        [
          'w162037878',
          'C',
          {
            eaves: 6.3,
            ridge: 8.1,
            paint: '#694035',
            garden: 'wall',
            stack: 'both',
            paving: 'block',
            lower: [
              [0.19, 2.28, 3],
              [0.78, 2.25, 3],
            ],
          },
        ],
        [
          'w162037881',
          'C',
          {
            edge: 0,
            eaves: 5.8,
            ridge: 8,
            wall: 'render:#e5dfce',
            garden: 'beds',
            plot: 6.5,
            drive: 'front',
            paint: '#37574f',
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: 0,
      road: 'w4076076',
      eaves: 5.6,
      ridge: 7,
      ridges: 'across',
      depth: 10.7,
      rear: [2.68, 3.3, 'lean'],
      wall: 'gault:#bda07d',
      garden: 'hedge',
      drive: 'side',
      plot: 5,
      homes: [['w162037870', 'R', { paint: '#59493b' }]],
    },
  ],
} satisfies StreetStudy
