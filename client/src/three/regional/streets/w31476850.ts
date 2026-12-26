import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Huntingdon Road, the deep plots between Howes Place and the approach
// to the old playing fields. The longitudinal footpaths on the two sides
// are mapped separately. No new kerb or paving over the cycleways here.
//
// Cambridge City Council, Huntingdon Road assessment (March 2009), pp 12–13
// and 23–26, describes the pairs in front of the field, two with applied
// timbering and recessed entrances, the contemporary houses opposite
// and hedge-lined front drives.
// https://democracy.cambridge.gov.uk/CeConvert2PDF.aspx?A=1&F=Item+18+-+SUBURBS+AND+APPROACHES+STUDIES_1.pdf&MID=1700&R=0
// Placement of those styles within the run is inferred from the map and
// plan forms. House numbers, exact half-timber pattern, later extensions
// and garden details are unresolved. EA ranges where available, nearby
// ridge heights otherwise. The map marks the single storey, gambrel
// and gabled houses beside Horse Chestnut Avenue.
const red = 'brick:#935a45'
const clay = 'plain:#70483d'
const stucco = 'render:#e5ded0'
const timber = '#42372e'
const oak = '#583f31'
// The two mapped footways leave 28 cm of grass beyond most gates.
// Carry the gravel a few centimetres onto the edge of the path.
const deep = {
  crossing: 5.78,
  drive: 'side',
  garden: 'hedge',
  paving: 'gravel',
  flatBacks: true,
  paint: oak,
  door: 1.65,
  gutter: '#494542',
  stackHead: 'corbel',
  tall: [1.55, 1.4],
} satisfies HomeChange
const casements = {
  crossing: 5.75,
  bay: false,
  porch: 'hood',
  doorStyle: 'panel',
  stack: 'middle',
  lower: [
    [0.19, 2.1, 3],
    [0.79, 2.12, 3],
  ],
  upperWindows: [
    [0.19, 1.92, 3],
    [0.49, 1.12, 2],
    [0.79, 1.94, 3],
  ],
  drive: 'side',
  paving: 'gravel',
  garden: 'hedge',
} satisfies HomeChange

export default {
  tarmac: true,
  homes: [
    // North side from the approach to the pavilion towards Howes Place.
    // Keep each pair under a single roof and the two rear wings separate.
    {
      type: 'timberedSemi',
      ...deep,
      edge: 7,
      wall: red,
      upper: stucco,
      cover: clay,
      porch: 'recess',
      doorStyle: 'panel',
      panes: [3, 1],
      bay: { wide: 3.24, out: 0.68, apron: stucco, base: red },
      gables: [{ wide: 3.86, top: 8.45, out: 0.74, wall: stucco, timber }],
      lower: [[0.38, 1.16, 2]],
      upperWindows: [
        [0.18, 1.15, 2],
        [0.41, 1.23, 2],
      ],
      homes: [
        [
          'w161652669',
          'RL',
          { eaves: 6.3, ridge: 8.8, depth: 11.08, rear: [4.9, 6.65, 'hip'], each: { 1: { paint: '#364940' } } },
        ],
        [
          'w161652712',
          'RL',
          {
            eaves: 6.1,
            ridge: 8.6,
            depth: 10.8,
            rear: [4.85, 6.6, 'hip'],
            upper: 'dash:#dad2bc',
            each: { 0: { paint: '#3c444c', paving: 'block' } },
          },
        ],
      ],
    },
    {
      type: 'gabledDetached',
      ...deep,
      cover: 'plain:#694c41',
      wall: red,
      upper: 'dash:#d3c7b4',
      edge: 9,
      porch: 'arch',
      doorStyle: 'stained',
      stack: 'far',
      bay: { wide: 3.05, out: 0.71, storeys: 2, shape: 'canted', apron: 'tile:#925443' },
      gables: [{ wide: 3.5, top: 8.32, out: 0.77, wall: 'tile:#925443' }],
      lower: [[0.4, 1.2, 2]],
      upperWindows: [
        [0.18, 1.09, 2],
        [0.4, 1.34, 2],
      ],
      homes: [
        [
          'w161652853',
          'RL',
          {
            eaves: 6.5,
            ridge: 8.6,
            depth: 11.5,
            rear: [
              [3.75, [4.9, 6.3, 'hip']],
              [7, 2.82],
            ],
            each: { 1: { paint: '#304854' } },
          },
        ],
        [
          'w161652921',
          'RL',
          {
            eaves: 6.3,
            ridge: 9,
            depth: 9.5,
            rear: [5.3, 7.32, 'hip'],
            side: [5.2, 6.04, 'lean'],
            each: { 0: { paving: 'block', paint: '#304137' } },
          },
        ],
        [
          'w161653011',
          'RL',
          {
            edge: 7,
            eaves: 6.4,
            ridge: 8.9,
            depth: 10,
            rear: [5.05, 6.91, 'hip'],
            garden: 'privet',
            gardenWall: red,
            piers: 'cap',
            plot: 22.1,
            // On the deep, skew plots the pedestrian gates and side
            // drives meet the footway at different distances. The short
            // angled infills are in howesApproaches.
            each: { 0: { crossing: 4.99 }, 1: { crossing: 6.04 } },
          },
        ],
      ],
    },
    // The wider outline between the pairs is extended at its eastern
    // end. Keep its return back from the principal two-storey face.
    {
      type: 'detached',
      ...deep,
      edge: 5,
      eaves: 7,
      ridge: 9.1,
      depth: 10.6,
      side: [5.45, 7.2, 'hip'],
      wall: 'brick:#9b6953',
      upper: stucco,
      bay: { wide: 3.2, storeys: 2, shape: 'square', out: 0.62, base: red },
      lower: [
        [0.28, 1.1, 2],
        [0.48, 1.45, 2],
      ],
      upperWindows: [
        [0.14, 1.09, 2],
        [0.32, 1.1, 2],
        [0.5, 1.45, 2],
      ],
      homes: [['w161652802', 'RL', { each: { 1: { paint: '#46534c' } } }]],
    },
    {
      type: 'detached',
      ...casements,
      wall: red,
      upper: 'dash:#d6c9b2',
      homes: [
        [
          'w161651537',
          'C',
          {
            edge: 5,
            eaves: 5.66,
            ridge: 8.12,
            depth: 10.7,
            rear: [2.8, 3.6, 'lean'],
            porch: 'gable',
            paint: '#34483e',
          },
        ],
        [
          'w161653206',
          'RL',
          {
            edge: 9,
            eaves: 6,
            ridge: 8.4,
            depth: 10.35,
            side: [2.6, 3.9, 'hip'],
            rear: [4.72, 6.3, 'hip'],
            plot: 25.45,
            lower: [
              [0.39, 1.22, 2],
              [0.75, 2.17, 3],
            ],
            porch: 'gable',
            stack: 'far',
            each: { 0: { paint: '#3b4a54', crossing: 5 }, 1: { paint: '#563e35', crossing: 5.85 } },
          },
        ],
        [
          'w161653277',
          'C',
          {
            edge: 5,
            eaves: 5.72,
            ridge: 8.1,
            depth: 11.4,
            rear: [3.12, 4.2, 'hip'],
            porch: 'arch',
            plot: 27.25,
            crossing: 4.82,
            wall: 'gault:#bfa681',
            paint: '#4c5645',
          },
        ],
      ],
    },
    // Narrower fronts. The central doors sit in the projecting wings.
    {
      type: 'detached',
      ...casements,
      edge: [7, 3],
      wall: 'brick:#94604c',
      upper: stucco,
      front: [2.9, 3.87, 'hip'],
      doorStyle: 'none',
      porch: 'none',
      lower: [
        [0.14, 1.27, 2],
        [0.86, 1.3, 2],
      ],
      upperWindows: [
        [0.16, 1.4, 2],
        [0.5, 2.2, 3],
        [0.84, 1.4, 2],
      ],
      homes: [
        [
          'w161653421',
          'C',
          {
            eaves: 5.5,
            ridge: 7.9,
            plot: 24.3,
            crossing: 4.42,
            front: {
              eaves: 2.9,
              ridge: 3.87,
              roof: 'hip',
              walls: {
                front: {
                  door: 0.5,
                  lower: [
                    [0.2, 0.88, 1],
                    [0.8, 0.88, 1],
                  ],
                },
              },
            },
          },
        ],
        [
          'w161653341',
          'C',
          {
            eaves: 5.7,
            ridge: 7.9,
            plot: 26.7,
            crossing: 4.38,
            upper: 'dash:#cfc3ae',
            front: {
              eaves: 2.9,
              ridge: 3.87,
              roof: 'hip',
              walls: {
                front: {
                  door: 0.5,
                  lower: [
                    [0.2, 0.78, 1],
                    [0.8, 0.78, 1],
                  ],
                },
              },
            },
          },
        ],
      ],
    },
    {
      type: 'gabledDetached',
      edge: [5, 1],
      eaves: 6,
      ridge: 8.3,
      depth: 10.6,
      front: [5.98, 7.9, 'hip'],
      rear: [3.24, 4.72, 'hip'],
      bay: false,
      gables: [],
      porch: 'gable',
      garden: 'hedge',
      paving: 'gravel',
      plot: 23.7,
      crossing: 3.6,
      lower: [[0.35, 1.86, 3]],
      upperWindows: [
        [0.11, 1.08, 2],
        [0.36, 1.95, 3],
      ],
      homes: [['w161653104', 'L', { paint: '#494036' }]],
    },
    {
      type: 'lowSemi',
      crossing: 5.78,
      edge: 5,
      eaves: 5.8,
      ridge: 7.4,
      ridges: 'across',
      depth: 9.3,
      rear: [4.87, 6.12, 'hip'],
      garden: 'hedge',
      drive: 'side',
      homes: [['w161652581', 'L', { paint: '#475348', wall: 'gault:#c2a879' }]],
    },

    // Opposite side, either side of Horse Chestnut Avenue.
    {
      type: 'detached',
      ...casements,
      wall: 'brick:#9c6752',
      cover: 'plain:#785345',
      homes: [
        [
          'w161654011',
          'C',
          {
            edge: 1,
            eaves: 5.7,
            ridge: 8.1,
            porch: 'gable',
            paint: '#4f3f30',
            lower: [
              [0.13, 2.1, 3],
              [0.34, 1.66, 2],
              [0.66, 1.66, 2],
              [0.87, 2.1, 3],
            ],
            upperWindows: [
              [0.13, 1.84, 3],
              [0.34, 1.68, 2],
              [0.66, 1.68, 2],
              [0.87, 1.84, 3],
            ],
          },
        ],
        [
          'w161654099',
          'R',
          {
            edge: [1, 3],
            eaves: 5.3,
            ridge: 7.2,
            depth: 11.4,
            front: [5.16, 6.86, 'hip'],
            rear: [2.8, 4.2, 'hip'],
            drive: 'front',
            lower: [[0.36, 2.1, 3]],
            upperWindows: [
              [0.1, 1.18, 2],
              [0.37, 2.23, 3],
            ],
            paint: '#475249',
          },
        ],
        [
          'w161654151',
          'R',
          {
            edge: [1, 3],
            eaves: 5.65,
            ridge: 8.03,
            front: [5.65, 7.97, 'gable'],
            upper: stucco,
            porch: 'gable',
            garden: 'privet',
            lower: [[0.35, 2.1, 3]],
            upperWindows: [
              [0.1, 1.18, 2],
              [0.35, 2.23, 3],
            ],
            paint: oak,
          },
        ],
        [
          'w161654288',
          'C',
          {
            edge: 1,
            eaves: 6.2,
            ridge: 8.7,
            roof: 'gable',
            knee: [1.56, 0.83],
            cover: 'pantile:#9b5840',
            porch: 'recess',
            paint: '#425756',
            stack: 'far',
          },
        ],
        [
          'w161654384',
          'R',
          {
            edge: [1, 3],
            eaves: 7.2,
            ridge: 8.8,
            front: [6.22, 8.11, 'hip'],
            drive: 'front',
            paint: '#58463f',
            lower: [[0.34, 1.7, 3]],
            upperWindows: [
              [0.12, 1.05, 2],
              [0.37, 1.77, 3],
            ],
          },
        ],
      ],
    },
    {
      type: 'bungalow',
      crossing: 5.78,
      edge: 3,
      eaves: 3,
      ridge: 4.5,
      roof: 'gable',
      depth: 14.1,
      rear: [2.7, 4.07, 'gable'],
      wall: 'brick:#986c5a',
      porch: 'hood',
      lower: [
        [0.15, 2.48, 3],
        [0.34, 1.24, 2],
        [0.67, 1.62, 2],
        [0.87, 2.13, 3],
      ],
      garden: 'hedge',
      drive: 'front',
      paving: 'block',
      homes: [['w161654256', 'C', { paint: '#35474d' }]],
    },
    {
      type: 'detached',
      ...casements,
      edge: 3,
      eaves: 5.5,
      ridge: 8.8,
      roof: 'gable',
      wall: stucco,
      cover: 'plain:#7c5145',
      stack: 'both',
      depth: 8.2,
      rear: [5.2, 6.7, 'hip'],
      porch: 'gable',
      drive: 'front',
      lower: [
        [0.11, 2.2, 3],
        [0.28, 1.96, 3],
        [0.4, 1.22, 2],
        [0.6, 1.32, 2],
        [0.74, 2.18, 3],
        [0.9, 2.18, 3],
      ],
      upperWindows: [
        [0.11, 2.06, 3],
        [0.28, 1.75, 3],
        [0.45, 1.22, 2],
        [0.58, 1.12, 2],
        [0.74, 1.75, 3],
        [0.9, 2.06, 3],
      ],
      homes: [['w161654326', 'C', { paint: oak }]],
    },
  ],
  // Three particularly deep plans. The pitched ranges step forward
  // independently, so the lights and eaves return round the corners.
  blocks: [
    [
      'w161654378',
      'gardenCourt',
      {
        front: 7,
        wall: 'brick:#97614c',
        cover: clay,
        eaves: 5.8,
        ridge: 8.35,
        floors: 2,
        upper: stucco,
        canopy: 'gable',
        bars: [
          { edge: 7, deep: 10.35 },
          { edge: 5, deep: 8.75 },
          { edge: 9, deep: 13.1 },
          { edge: 1, deep: 7.6 },
        ],
        walls: { 5: ['WwwW', 'WwwW'], 7: ['wWnWw', 'wWdWw'], 9: ['ww', 'WW'], 11: ['wWnw'] },
        usual: ['wnw'],
        stacks: [
          [1, 4.8, 3],
          [-7, 6, 2],
          [15, 4.2, 4],
        ],
      },
    ],
    [
      'w161653968',
      'gardenCourt',
      {
        front: 3,
        eaves: 5.88,
        ridge: 8.62,
        floors: 2,
        wall: red,
        cover: clay,
        bars: [
          { edge: 1, deep: 13.7 },
          { edge: 3, deep: 8.52 },
        ],
        walls: { 1: ['WwnwW', 'WwnwW'], 3: ['wwWnwW', 'wwdnwW'], 5: ['wwWwwWwwW'] },
        upper: 'dash:#d7c7ad',
        // The shared drive w762176779 curves round to the next house.
        mitrePaths: true,
        paths: [
          [
            [6.59, -0.35],
            [6.59, -1.3],
            [24.08, -13.06],
          ],
        ],
        stacks: [
          [-8, 1.2, 4],
          [8, 4, 3],
        ],
        usual: ['wnw'],
      },
    ],
    [
      'w161653896',
      'gardenCourt',
      {
        front: 3,
        eaves: 7.7,
        ridge: 10.5,
        floors: 3,
        wall: 'brick:#9b6c55',
        cover: 'plain:#735247',
        glazing: 'top',
        walls: { 3: ['WwnwnW', 'WwnwnW'], 5: ['wnwnw', 'wwDww'], 7: ['w'], 11: ['wwWwwWww'] },
        usual: ['wnW'],
        canopy: 'gable',
        gablets: [[5, 0.5, 4.8, 2.26]],
        mitrePaths: true,
        paths: [
          [
            [22.97, -3.02],
            [22.97, -3.97],
            [17.64, -11.96],
            [15.96, -11.96],
          ],
        ],
        stacks: [
          [6.5, 5, 3],
          [23, 5, 4],
        ],
      },
    ],
    [
      'w224021305',
      'store',
      {
        front: 3,
        eaves: 3.5,
        ridge: 3.5,
        wall: 'brick:#995e48',
        cover: 'felt:#666663',
        walls: { 3: ['Lw'], 0: ['ss'] },
      },
    ],
  ],
} satisfies StreetStudy
