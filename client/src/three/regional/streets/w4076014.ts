import type { StreetStudy } from '../streetStudies'

// East end of Bateson Road, from the little loop to the college. OSM
// 16 Dec 2026 supplies three unpartitioned terraces, paired houses, the
// rear steps and both parallel footways. EA 1 m regional heights, paired
// across shared roofs. The unmeasured spur pair and terrace of six
// follow their neighbours.
// https://www.streetlist.co.uk/cb/cb4/cb4-3/bateson-road (read Dec 2026)
// places much of the road between the wars. A projecting bay, front lawn,
// path and parking are seen in https://www.rightmove.co.uk/properties/171791687
// (2026). Estimated divisions, distribution of bays and hoods, colours,
// boundary materials, footway finishes off the mapped asphalt and lamps.
const cream = 'render:#e0dbca'
const buff = 'gault:#b9a27a'
const red = 'brick:#995f48'
// Both sides of w4076012. Carry the paths and drives 0.35 m past their
// usual ends to meet the separate asphalt walks, keeping the hedges back.
const collegeWalk = 3.83

export default {
  tarmac: true,
  // Inside the bend, away from the mapped footpath at the outside.
  posts: [[4, 1, 15.6, 'lamp']],
  homes: [
    // The paired houses on the east side of the short northern spur.
    {
      type: 'councilRow',
      road: 'w4076016',
      edge: 3,
      eaves: 5.7,
      ridge: 7.5,
      depth: 6.9,
      porch: 'hood',
      gutter: '#414340',
      homes: [
        // Meet the estimated shared apron at the end of w4076016.
        ['w161613811', 'L', { wall: cream, garden: 'hedge', paint: '#485d63', crossing: 4.32 }],
        ['w430114098', 'R', { wall: buff, garden: 'fence', drive: 'front', paving: 'block', paint: '#7c4037' }],
      ],
    },
    // Six plots across 35.4 m, looking across w1448083689. Use the
    // shorter setback at the west end so the corner stays open. Only
    // the last gate needs the full 0.35 m to reach the separate path.
    {
      type: 'councilPlain',
      edge: 3,
      eaves: 5.5,
      ridge: 7.7,
      depth: 8.2,
      wall: buff,
      porch: 'hood',
      glazing: 'top',
      garden: 'hedge',
      divider: 'fence',
      cover: 'plain:#56473e',
      homes: [
        [
          'w161613816',
          'LRLRLR',
          {
            each: {
              0: { wall: cream, garden: 'picket', plot: 7.4, paint: '#35564c', crossing: 4.58 },
              1: { paint: '#6a352d', drive: 'front', paving: 'concrete' },
              2: { garden: 'fence', paint: '#e4dfd0', porch: 'glazed' },
              3: { wall: 'painted:#d5d1b9', paint: '#284765', paving: 'flags' },
              4: { garden: 'open', drive: 'front', paint: '#60523e', paving: 'block', crossing: 4.58 },
              5: { wall: 'render:#d3ccba', paint: '#704648', garden: 'privet', crossing: 4.33 },
            },
          },
        ],
      ],
    },
    {
      type: 'councilRow',
      edge: 2,
      eaves: 5.85,
      ridge: 7.65,
      depth: 7.9,
      wall: buff,
      trim: '#ded9cf',
      porch: 'hood',
      homes: [
        ['w161613783', 'L', { garden: 'open', paint: '#385867', paving: 'flags' }],
        ['w430114134', 'R', { wall: cream, garden: 'hedge', paint: '#724539' }],
      ],
    },
    // Last pair on the bend with Garden Walk. The roof matches w161613803
    // across the batch boundary, with a longer back addition on this half.
    {
      type: 'councilPlain',
      road: 'w4076012',
      crossing: collegeWalk,
      edge: 5,
      eaves: 5.5,
      ridge: 7.4,
      depth: 6.2,
      cover: 'plain:#62493b',
      rear: [2.55, 3.35, 'lean'],
      wall: cream,
      porch: 'hood',
      garden: 'hedge',
      lower: [[0.66, 2.15, 3]],
      upperWindows: [
        [0.24, 1.35, 2],
        [0.68, 1.75, 3],
      ],
      homes: [['w430114058', 'L', { paint: '#37565d', drive: 'front', paving: 'block' }]],
    },
    // South-west side, back gardens towards the music block.
    {
      type: 'paleSemi',
      road: 'w4076012',
      crossing: collegeWalk,
      edge: 1,
      eaves: 6,
      ridge: 7.8,
      depth: 7.9,
      wall: cream,
      bay: { top: 'hip', base: red },
      glazing: 'top',
      homes: [
        ['w430114070', 'L', { paint: '#304959', garden: 'wall', gardenWall: red, paving: 'gravel' }],
        ['w161613790', 'R', { paint: '#724c42', garden: 'hedge', drive: 'none' }],
      ],
    },
    {
      type: 'councilRow',
      road: 'w4076012',
      crossing: collegeWalk,
      edge: 1,
      eaves: 5.4,
      ridge: 7.8,
      depth: 6.65,
      roof: 'gable',
      cover: 'plain:#624d42',
      wall: 'gault:#bda682',
      porch: 'hood',
      homes: [
        [
          'w161613809',
          'LRLR',
          {
            each: {
              0: { wall: cream, garden: 'hedge', paint: '#4a6251', drive: 'side' },
              1: { garden: 'picket', paint: '#2d4966', paving: 'flags' },
              2: {
                wall: 'painted:#c7c2aa',
                garden: 'open',
                drive: 'front',
                paving: 'concrete',
                paint: '#874e40',
              },
              3: { garden: 'privet', paint: '#f5eee2', porch: 'glazed' },
            },
          },
        ],
      ],
    },
    // Opposite, long rear outshots share the centre of the pair.
    {
      type: 'councilRow',
      road: 'w4076012',
      crossing: collegeWalk,
      edge: 5,
      eaves: 5.6,
      ridge: 7.45,
      depth: 8.4,
      wall: 'gault:#c7ad83',
      rear: [2.5, 3.4, 'shed'],
      porch: 'hood',
      gutter: '#3d3b38',
      homes: [
        ['w161613804', 'L', { garden: 'hedge', paint: '#354d45', paving: 'flags' }],
        ['w430114139', 'R', { wall: 'render:#d9d3c3', garden: 'fence', paint: '#643a32', drive: 'front' }],
      ],
    },
    {
      type: 'councilPlain',
      road: 'w4076012',
      crossing: collegeWalk,
      edge: 3,
      eaves: 5.7,
      ridge: 7.9,
      depth: 8.5,
      wall: 'render:#d9d1bb',
      porch: 'hood',
      glazing: 'top',
      garden: 'hedge',
      divider: 'picket',
      homes: [
        [
          'w161613799',
          'LRLR',
          {
            each: {
              0: { wall: buff, paint: '#e6e0d5', garden: 'open', paving: 'gravel' },
              1: { paint: '#385462', paving: 'flags' },
              2: { wall: 'painted:#e4dfcf', paint: '#673934', garden: 'fence' },
              3: { paint: '#354a3b', garden: 'beds', porch: 'glazed', paving: 'concrete' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
