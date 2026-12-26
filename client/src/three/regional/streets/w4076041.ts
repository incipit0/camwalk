import type { StreetStudy } from '../streetStudies'

// East of Girton Road from the Thornton Road bend to below St Margaret's.
// About Girton, 17 March 2025, pp. 4–5, describes the ribbon development
// and the Thornton estate begun by 1937–38.
// https://www.girton-cambs.org.uk/wp-content/uploads/2025/06/About-Girton-Report.pdf#page=5
// The brickwork, dark pitched tiles, bay and side range at No. 42 and the
// chalet form of No. 6a inform the mix. Addresses are not assigned to plots.
// https://alto2-live.s3.amazonaws.com/LIBBrc2QFTr1GA5MGOIsOxYcJeg/xfnrP-ePUKEGHkydjjNIuLF7Xu4/Brochure/%5B0%5D/kVr6peLf40q9rnsHLihN-Q.pdf
// https://media.onthemarket.com/properties/7451798/1123568286/document-0.pdf
// Checked 26 Dec 2026. Thornton bays, hips and small gables are also seen
// further along that road on 10 Aug 2009, https://www.geograph.org.uk/photo/1436633.
// OSM outlines and Environment Agency regional 1 m heights at 60b48e4c.
// Unfitted ranges borrow from adjacent homes. Where two halves meet, fit
// a common roof to the pair. Access in the deep plots, the front at the
// St Margaret's corner, windows, colours, planting and wing uses estimated.
// Both bends have a small residual verge between the drive and the asphalt.
// Carry the gravel and the double garage drive onto the footway.
const buff = 'gault:#c6ac7c'
const red = 'brick:#8d5b47'
const cream = 'render:#e1d9c7'
const slate = 'slate:#55595e'
const clay = 'plain:#6b5043'
const gutter = '#333735'
const green = '#345047'
const north = 'w4076056'
const south = 'w1328845507'
const behindVerge = 6.45

export default {
  homes: [
    // First straight of Thornton Road, south side. The initial pair of
    // fronts continues the 5.2 / 8.2 m range of the third house next door.
    // The entrances sit behind the existing asphalt footway and verge in
    // places/thorntonVerges. Stations are 94 to 142 m from Girton Road.
    {
      type: 'baySemi',
      road: north,
      footway: behindVerge,
      edge: 1,
      depth: 8.6,
      eaves: 5.2,
      ridge: 8.2,
      wall: red,
      upper: cream,
      sides: red,
      quoins: false,
      cover: 'plain:#584a41',
      stackWall: red,
      bay: { base: red, apron: cream, top: 'gable', gable: 'board:#ece9dc' },
      drive: 'front',
      paving: 'gravel',
      homes: [
        [
          'w171767429',
          'L',
          {
            door: 1.8,
            garden: 'wall',
            gardenWall: red,
            paint: green,
            lower: [[0.44, 1.05, 2]],
            upperWindows: [
              [0.22, 1.1, 2],
              [0.46, 0.83, 1],
            ],
          },
        ],
        ['w1368809158', 'R', { garden: 'open', paint: '#66413b', rear: [2.6, 3.5, 'lean'], paving: 'block' }],
      ],
    },
    {
      type: 'gabletSemi',
      road: north,
      footway: behindVerge,
      eaves: 5.35,
      ridge: 7.9,
      depth: 8.9,
      wall: red,
      upper: 'render:#e9e5d6',
      sides: red,
      quoins: false,
      cover: 'plain:#705143',
      stackWall: red,
      bay: { at: 0.73, wide: 2.8, apron: cream, gable: 'board:#e5e1d4' },
      homes: [
        [
          'w430417218',
          'L',
          { edge: 1, door: 1.4, garden: 'beds', drive: 'front', paving: 'gravel', paint: '#485954' },
        ],
        [
          'w171767388',
          'R',
          {
            edge: 3,
            door: 1.45,
            garden: 'wall',
            gardenWall: red,
            drive: 'front',
            paving: 'block',
            paint: '#743e32',
            rear: [
              [3.2, [4.8, 5.95, 'hip']],
              [2.6, [2.6, 3.25, 'lean']],
            ],
          },
        ],
      ],
    },
    {
      type: 'baySemi',
      road: north,
      footway: behindVerge,
      edge: 3,
      eaves: 6,
      ridge: 8.4,
      depth: 8.6,
      cover: 'plain:#5a4b43',
      wall: 'brick:#975e45',
      upper: 'dash:#cabd9f',
      sides: red,
      quoins: false,
      stackWall: red,
      bay: { at: 0.73, top: 'gable', gable: 'render:#e8e6db', apron: 'tile:#915744' },
      homes: [
        [
          'w171767428',
          'L',
          {
            door: 1.8,
            garden: 'open',
            drive: 'front',
            paint: '#4d4036',
            paving: 'concrete',
            rear: [
              [3.55, [5.3, 6.4, 'hip']],
              [3, [2.5, 3.3, 'lean']],
            ],
          },
        ],
        [
          'w430417204',
          'R',
          {
            door: 1.3,
            garden: 'hedge',
            drive: 'side',
            paint: '#334c63',
            paving: 'gravel',
            rear: [2.7, 3.5, 'hip'],
          },
        ],
      ],
    },

    // Girton Road, looking back towards the college. The first frontage
    // stands behind the house on the corner. Its narrower rear range
    // continues another 10 m eastwards.
    {
      type: 'detached',
      edge: [4, 6],
      depth: 12.5,
      eaves: 5.35,
      ridge: 7.7,
      wall: buff,
      cover: slate,
      gutter,
      porch: 'arch',
      bay: false,
      front: [5.1, 6.7, 'hip'],
      rear: [2.7, 4.35, 'gable'],
      lower: [[0.32, 1.5, 2]],
      upperWindows: [
        [0.17, 1.15, 2],
        [0.33, 1.1, 2],
      ],
      homes: [
        [
          'w925170524',
          'L',
          { crossing: 4.82, door: 1.4, garden: 'hedge', drive: 'front', paving: 'gravel', paint: green },
        ],
      ],
    },
    {
      type: 'bungalow',
      edge: 5,
      eaves: 4.4,
      ridge: 5.8,
      depth: 7.5,
      roof: 'gable',
      ridges: 'across',
      wall: 'gault:#bea37a',
      cover: 'concrete:#665449',
      gutter,
      porch: 'hood',
      gableWindows: [[0.5, 1.55, 2, 5.05]],
      side: [2.6, 3.5, 'hip'],
      rear: 2.6,
      homes: [['w238560404', 'C', { garden: 'beds', drive: 'front', paint: '#725041', paving: 'block' }]],
    },
    {
      type: 'lowSemi',
      edge: [7, 1],
      depth: 5.65,
      eaves: 4.9,
      ridge: 7,
      wall: 'brick:#a0795e',
      upper: 'render:#e6dfcc',
      cover: 'plain:#56453e',
      roof: 'hip',
      front: [4.85, 6.15, 'hip'],
      rear: [2.8, 4, 'gable'],
      porch: 'hood',
      lower: [[0.43, 1.65, 2]],
      upperWindows: [
        [0.16, 1.2, 2],
        [0.43, 1.85, 3],
      ],
      homes: [
        ['w238560407', 'R', { door: 1.8, garden: 'hedge', drive: 'front', paving: 'gravel', paint: '#684032' }],
      ],
    },
    {
      type: 'paleSemi',
      edge: 9,
      eaves: 5.4,
      ridge: 7.4,
      depth: 9.8,
      cover: clay,
      wall: 'render:#e5dfd3',
      side: [2.5, 3.3, 'lean'],
      rear: [2.45, 3.3, 'lean'],
      bay: { wide: 2.55, top: 'hip', base: red },
      porch: 'hood',
      homes: [['w238560397', 'L', { garden: 'beds', drive: 'front', paving: 'block', paint: '#3a514e' }]],
    },
    {
      type: 'detached',
      edge: 1,
      side: [2.6, 3.4, 'lean'],
      depth: 9.25,
      eaves: 4.8,
      ridge: 7.2,
      wall: buff,
      cover: slate,
      gutter,
      rear: [2.7, 3.5, 'lean'],
      bay: { at: 0.75, wide: 3.15, storeys: 2, top: 'hip', base: buff },
      lower: [[0.4, 1.5, 2]],
      upperWindows: [
        [0.18, 1.25, 2],
        [0.42, 1.5, 2],
      ],
      homes: [
        [
          'w238560405',
          'R',
          { door: 1.9, garden: 'wall', gardenWall: buff, drive: 'side', paving: 'gravel', paint: green },
        ],
      ],
    },
    // Shallow pair with mirror-image rear projections opposite Orchard Drive.
    {
      type: 'postWarSemi',
      edge: 5,
      eaves: 6.3,
      ridge: 7.7,
      depth: 6.25,
      cover: 'concrete:#584c45',
      wall: 'gault:#ba9c70',
      gutter,
      porch: 'hood',
      stackWall: red,
      glazing: 'top',
      lower: [
        [0.42, 1.25, 2],
        [0.76, 2.7, 4],
      ],
      upperWindows: [
        [0.2, 1.25, 2],
        [0.45, 1.2, 2],
        [0.77, 2.5, 4],
      ],
      rear: [2.75, 3.55, 'lean'],
      drive: 'front',
      homes: [
        ['w925170523', 'L', { door: 1.9, garden: 'hedge', paint: '#463932', paving: 'concrete' }],
        ['w925170525', 'R', { door: 2, garden: 'beds', paint: '#344544', paving: 'block' }],
      ],
    },
    {
      type: 'bungalow',
      edge: 3,
      eaves: 3,
      ridge: 4.8,
      wall: 'brick:#a57654',
      cover: 'concrete:#604f44',
      porch: 'hood',
      stack: 'far',
      lower: [
        [0.13, 2.55, 4],
        [0.33, 1.45, 2],
        [0.71, 1.55, 2],
        [0.87, 1.8, 3],
      ],
      homes: [
        [
          'w238560399',
          'C',
          { crossing: 5, garden: 'open', drive: 'front', paving: 'gravel', paint: '#364d4d' },
        ],
      ],
    },
    // Two houses behind the street line, with elongated wings on the same
    // side of each front. Stop their drives in the court, well short of the
    // bungalow between these houses and the pavement.
    {
      type: 'lowSemi',
      edge: [5, 1],
      wall: 'gault:#c0a274',
      cover: 'concrete:#584b43',
      gutter,
      porch: 'recess',
      lower: [[0.44, 1.4, 2]],
      upperWindows: [
        [0.17, 1.1, 2],
        [0.43, 1.5, 2],
      ],
      garden: 'open',
      drive: 'front',
      paving: 'block',
      plot: 7,
      homes: [
        [
          'w238560403',
          'R',
          { eaves: 5.9, ridge: 7.3, door: 1.65, front: [5.65, 6.8, 'gable'], paint: '#4a4942' },
        ],
        [
          'w238560400',
          'R',
          { eaves: 5.8, ridge: 6.9, door: 1.55, front: [5.5, 6.45, 'gable'], paint: '#5b382f' },
        ],
      ],
    },
    {
      type: 'bungalow',
      edge: [13, 1],
      depth: 11.15,
      eaves: 3.5,
      ridge: 5.9,
      wall: 'brick:#946045',
      cover: clay,
      porch: 'gable',
      stack: 'far',
      front: [3.25, 4.7, 'hip'],
      side: [2.9, 4.3, 'gable'],
      rear: [2.65, 3.65, 'lean'],
      lower: [[0.15, 2.1, 3]],
      homes: [
        ['w238560398', 'R', { door: 4.5, garden: 'hedge', drive: 'front', paving: 'gravel', paint: '#28483d' }],
      ],
    },

    // Infill facing the college before St Margaret's Road.
    {
      type: 'lowSemi',
      edge: [5, 1],
      eaves: 5.8,
      ridge: 7.7,
      front: [5.65, 6.95, 'hip'],
      wall: buff,
      roof: 'hip',
      cover: 'concrete:#68574c',
      lower: [[0.4, 1.55, 2]],
      upperWindows: [
        [0.16, 1.1, 2],
        [0.42, 1.7, 2],
      ],
      homes: [
        ['w238560401', 'R', { door: 1.5, garden: 'beds', drive: 'front', paint: '#46534e', paving: 'block' }],
      ],
    },
    {
      type: 'detached',
      edge: 5,
      depth: 7.6,
      eaves: 5.45,
      ridge: 7.85,
      wall: red,
      upper: cream,
      cover: clay,
      bay: { at: 0.78, wide: 3, top: 'hip' },
      rear: [2.7, 3.8, 'gable'],
      lower: [[0.19, 2.2, 3]],
      upperWindows: [
        [0.19, 1.9, 3],
        [0.5, 1.05, 2],
        [0.78, 2.25, 3],
      ],
      homes: [['w238449226', 'C', { garden: 'hedge', drive: 'front', paving: 'gravel', paint: green }]],
    },
    {
      type: 'lowSemi',
      edge: [11, 1],
      depth: 6.4,
      eaves: 5.4,
      ridge: 7.4,
      cover: 'concrete:#594e48',
      wall: 'brick:#9f7059',
      front: [5.15, 6.25, 'hip'],
      side: 2.6,
      rear: [2.8, 4.05, 'gable'],
      lower: [[0.16, 2.55, 3]],
      upperWindows: [
        [0.16, 2.2, 3],
        [0.37, 1.4, 2],
      ],
      homes: [
        ['w238449223', 'R', { door: 5.55, garden: 'open', drive: 'front', paint: '#503834', paving: 'gravel' }],
      ],
    },
    {
      type: 'lowSemi',
      edge: 8,
      depth: 8.3,
      eaves: 5.9,
      ridge: 6.9,
      wall: 'brick:#a57458',
      upper: 'board:#e1dfd0',
      cover: 'concrete:#57524f',
      side: 2.7,
      rear: 2.7,
      lower: [
        [0.19, 2.6, 4],
        [0.78, 2.4, 3],
      ],
      upperWindows: [
        [0.19, 2.2, 3],
        [0.46, 1.4, 2],
        [0.78, 2, 3],
      ],
      homes: [['w238449228', 'C', { garden: 'open', drive: 'front', paint: '#37413d', paving: 'block' }]],
    },

    // The bungalow on the south corner stands within 6 m of the other
    // centreline. Keep that flank clear of walls and projecting bays.
    {
      type: 'bungalow',
      edge: 2,
      road: south,
      eaves: 3.3,
      ridge: 4.8,
      depth: 10.4,
      wall: 'brick:#98644c',
      cover: 'plain:#695246',
      porch: 'hood',
      rear: [2.5, 3.3, 'lean'],
      homes: [['w172912774', 'C', { garden: 'open', drive: 'front', paving: 'gravel', paint: '#354346' }]],
    },
    {
      type: 'tallBaySemi',
      road: south,
      edge: 4,
      eaves: 5.95,
      ridge: 7.75,
      depth: 8.7,
      wall: cream,
      quoins: false,
      cover: clay,
      stack: 'door',
      bay: { wide: 2.8, at: 0.72, top: 'hip', base: red },
      side: { eaves: 2.5, roof: 'flat', garage: true, paint: '#5a584d' },
      rear: [2.6, 3.45, 'lean'],
      // The garages meet at the centre of the pair. Leave both approaches clear.
      drive: 'side',
      screen: false,
      bins: false,
      paving: 'block',
      homes: [
        ['w925168462', 'R', { crossing: 4.75, door: 1.9, footway: 5.38, garden: 'hedge', paint: green }],
        ['w925168460', 'L', { door: 1.6, garden: 'beds', paint: '#844437', paving: 'gravel' }],
      ],
    },
    {
      type: 'detached',
      road: south,
      edge: 8,
      side: {
        eaves: 2.7,
        roof: 'flat',
        walls: { front: { lower: [[0.5, 1.2, 2]] }, right: { lower: [[0.5, 1.25, 2]] }, rear: {} },
      },
      depth: 6.5,
      eaves: 5.7,
      ridge: 7.85,
      wall: red,
      upper: cream,
      cover: clay,
      porch: 'hood',
      bay: false,
      front: [5.35, 7.1, 'hip'],
      rear: [
        [3.05, [5.1, 6.35, 'hip']],
        [4.5, { eaves: 2.6, roof: 'flat' }],
      ],
      lower: [[0.32, 2.55, 3]],
      upperWindows: [
        [0.32, 2.2, 3],
        [0.73, 1.25, 2],
      ],
      homes: [
        [
          'w925168461',
          'L',
          {
            door: 5.75,
            stack: 'none',
            garden: 'open',
            drive: 'front',
            bins: false,
            screen: false,
            paving: 'gravel',
            paint: '#413932',
          },
        ],
      ],
    },
    {
      type: 'lowBungalow',
      road: 'w1458612069',
      edge: [12, 0],
      side: [2.5, 3.15, 'lean'],
      depth: 6.35,
      eaves: 3.1,
      ridge: 4.4,
      wall: 'brick:#997153',
      cover: 'concrete:#604d41',
      roof: 'hip',
      front: {
        eaves: 2.85,
        ridge: 4.1,
        roof: 'hip',
        walls: {
          front: {
            lower: [
              [0.26, 1.5, 2],
              [0.7, 2.45, 3],
            ],
          },
        },
      },
      rear: [2.55, 3.65, 'gable'],
      lower: [
        [0.095, 1.8, 2],
        [0.247, 1.8, 2],
        [0.365, 0.85, 1],
      ],
      homes: [
        ['w204826641', 'R', { door: 7.3, garden: 'hedge', drive: 'front', paving: 'gravel', paint: '#46534f' }],
      ],
    },
  ],
} satisfies StreetStudy
