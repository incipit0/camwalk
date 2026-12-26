import type { StreetStudy } from '../streetStudies'

// Histon Road, Windsor Road to Linden Close, and the first run of Akeman
// Street. OSM outlines and roof tags, EA 2022 regional composite.
// The 2012 planning report §8.5 identifies 194 and 196 on the diagonal
// as a white rendered pair and describes housing along Akeman Street.
// https://democracy.cambridge.gov.uk/documents/s12502/12-0321-FUL%20190%20Histon%20Rd.pdf#page=10
// Gault council housing on Akeman Street, c.1930, Fig 31.
// https://capturingcambridge.org/wp-content/uploads/2021/06/1315CCR100AMC217AnneCooper7.pdf#page=12
// 186–188, 2015 committee, and Long View Terrace, Dec 2024 particulars.
// https://democracy.cambridge.gov.uk/documents/g2776/Public%20reports%20pack%2005th-Aug-2015%2010.00%20Planning.pdf?T=10#page=165
// https://propertylinkassets.estatesgazette.com/images/20241212/1-124138008.pdf
// 129–133 and their neighbours, 2024 site views 1 and 8. Garden edges,
// openings, shop divisions, goods, colours and rear additions are estimates.
// https://democracy.cambridge.gov.uk/documents/s65601/2023-03-21%2BMembers%2BBriefing_compressed.pdf#page=10

export default {
  homes: [
    // The angled white pair has one gate on the Histon footway and one
    // on Akeman Street. The latter ends on a splay in histonApproaches.
    {
      type: 'tallBaySemi',
      edge: 3,
      eaves: 5.9,
      ridge: 8.2,
      depth: 8.4,
      wall: 'render:#efefe7',
      quoins: false,
      cover: 'plain:#69513e',
      bay: { wide: 2.85, base: 'render:#eaeae1', apron: 'render:#efece2' },
      upperWindows: [[0.21, 1.35, 2]],
      garden: 'hedge',
      drive: 'none',
      plot: 5.4,
      homes: [
        ['w430114046', 'L', { crossing: 2.65, paint: '#37444a' }],
        // The tall hedge turns around this gate in places/akemanWest.
        [
          'w136305137',
          'R',
          { road: 'w4076006', loft: ['light'], paint: '#64483d', plot: 4.15, garden: 'open' },
        ],
      ],
    },
    // North side of Akeman Street. A shallow, gable-fronted single storey
    // separates the first pair from the angle at Darwin Drive.
    {
      type: 'councilRow',
      crossing: 4.36,
      road: 'w4076006',
      edge: 3,
      eaves: 6.1,
      ridge: 7.9,
      depth: 8.3,
      wall: 'gault:#bca780',
      cover: 'plain:#594739',
      porch: 'hood',
      homes: [
        ['w136861155', 'R', { garden: 'hedge', drive: 'none', paint: '#772f28' }],
        ['w430114080', 'L', { garden: 'wall', drive: 'front', paving: 'flags', paint: '#364349' }],
      ],
    },
    {
      type: 'lowBungalow',
      crossing: 4.35,
      road: 'w4076006',
      edge: 3,
      eaves: 2.85,
      ridge: 4.65,
      depth: 11.7,
      ridges: 'across',
      wall: 'gault:#c1a580',
      cover: 'concrete:#5a524e',
      porch: 'hood',
      lower: [[0.68, 1.85, 3]],
      garden: 'beds',
      drive: 'none',
      homes: [['w136861150', 'L', { paint: '#405753' }]],
    },
    // South side. Keep the rear projections under separate, lower roofs.
    {
      type: 'paleSemi',
      crossing: 4.33,
      road: 'w4076006',
      edge: 3,
      eaves: 5.4,
      ridge: 7.9,
      depth: 8.3,
      wall: 'render:#e4dfcf',
      rear: [2.6, 3.4, 'lean'],
      bay: { shape: 'square', wide: 2.1 },
      homes: [
        ['w136860284', 'R', { garden: 'privet', drive: 'none', paint: '#313c46' }],
        ['w430114101', 'L', { edge: 1, garden: 'wall', drive: 'front', paving: 'block', paint: '#4a4038' }],
      ],
    },
    {
      type: 'councilPlain',
      crossing: 4.33,
      road: 'w4076006',
      edge: 3,
      eaves: 5.15,
      ridge: 7.4,
      depth: 7.95,
      rear: [2.5, 3.4, 'lean'],
      wall: 'gault:#b8a484',
      cover: 'plain:#544638',
      porch: 'hood',
      homes: [
        ['w136860294', 'L', { garden: 'hedge', paint: '#46544b' }],
        ['w430114145', 'R', { garden: 'picket', wall: 'painted:#e8e3d6', paint: '#793e37' }],
      ],
    },
    {
      type: 'councilPlain',
      crossing: 4.33,
      road: 'w4076006',
      edge: 3,
      eaves: 5.5,
      ridge: 7.5,
      depth: 7.65,
      wall: 'gault:#bdac89',
      cover: 'plain:#58493f',
      rear: [2.55, 3.35, 'lean'],
      homes: [
        ['w1458479812', 'R', { garden: 'hedge', porch: 'hood', paint: '#7a372a' }],
        [
          'w136860271',
          'L',
          { garden: 'picket', drive: 'front', paving: 'concrete', rear: [2.4, 3.1, 'cross'] },
        ],
        ['w1458479813', 'R', { garden: 'privet', paint: '#344850' }],
        ['w1458479814', 'L', { edge: 1, garden: 'open', drive: 'front', paving: 'flags', porch: 'hood' }],
        ['w1458479815', 'R', { edge: 5, garden: 'hedge', wall: 'render:#ded3b8', paint: '#4c5445' }],
        ['w1458479811', 'L', { garden: 'wall', porch: 'hood', paint: '#4a4545' }],
        ['w136860263', 'R', { edge: 5, garden: 'hedge', paint: '#394842' }],
      ],
    },
    // The older terrace is almost on the western footway. Three equal
    // fronts are inferred from the 16 m plan and the end terrace listing.
    {
      type: 'lintelRow',
      edge: 0,
      eaves: 6.85,
      ridge: 8.6,
      depth: 7.35,
      outrigger: false,
      wall: 'gault:#a69a7b',
      sides: 'gault:#a69878',
      garden: 'paved',
      cover: 'slate:#5b6066',
      upperWindows: [
        [0.24, 1.07, 1],
        [0.73, 1.12, 1],
      ],
      lower: [[0.68, 1.34, 1]],
      panes: [2, 2],
      homes: [
        [
          'w136305141',
          'LRL',
          {
            each: {
              0: { coat: 'render:#e8e2d7', paint: '#244549' },
              1: { paint: '#473931' },
              2: { coat: 'painted:#e4decd', paint: '#263f5c' },
            },
          },
        ],
      ],
    },
    {
      type: 'gaultBay',
      crossing: 5.28,
      edge: 0,
      eaves: 6.1,
      ridge: 8.6,
      depth: 9.5,
      cover: 'slate:#666970',
      rear: [2.65, 3.55, 'lean'],
      garden: 'wall',
      drive: 'none',
      bay: { wide: 2.45, top: 'hip' },
      homes: [
        ['w136200498', 'L', { paint: '#423a32', wall: 'gault:#b49f77', garden: 'privet' }],
        ['w136200502', 'R', { edge: 2, paint: '#793e32', wall: 'painted:#e7dccc' }],
      ],
    },
    {
      type: 'flatFront',
      crossing: 5.28,
      edge: 1,
      eaves: 6.1,
      ridge: 8.5,
      depth: 9.9,
      rear: [2.4, 3.2, 'lean'],
      wall: 'brick:#99604a',
      cover: 'slate:#59565a',
      garden: 'wall',
      homes: [
        // The street kinks by roughly six degrees between the two roofs.
        ['w136200496', 'L', { eaves: 5.65, ridge: 8.4, paint: '#3b494b', wall: 'painted:#d9d4c8' }],
        ['w136200492', 'R', { edge: 0, eaves: 6.35, ridge: 8.6, paint: '#6b382c', garden: 'beds' }],
      ],
    },
    // East side below Rackham. One isolated 9.5 m flat sample on
    // w1211137564 is an outlier. Follow the adjoining continuous fronts.
    // The first and last doors already reach w665264595. Extend just the
    // intermediate paths across the narrow strip outside the gardens.
    {
      type: 'hoodedRow',
      crossing: 5.28,
      edge: 2,
      eaves: 5.9,
      ridge: 8,
      depth: 8.35,
      cover: 'plain:#5a483c',
      wall: 'brick:#a3644c',
      upper: 'render:#dfd3bf',
      garden: 'wall',
      drive: 'none',
      homes: [
        ['w1211137563', 'L', { crossing: 5.63, garden: 'hedge', paint: '#702f27' }],
        ['w1211137564', 'R', { garden: 'picket', paint: '#42454a', upper: 'dash:#c9b394' }],
        ['w1211137565', 'L', { garden: 'wall', paint: '#31564b' }],
        ['w136308295', 'R', { garden: 'beds', paint: '#dad7cc', porch: 'hood' }],
      ],
    },
    {
      type: 'councilRow',
      crossing: 5.28,
      edge: 2,
      eaves: 6.15,
      ridge: 8,
      depth: 8.3,
      wall: 'gault:#c0ad89',
      porch: 'hood',
      cover: 'plain:#5f4939',
      drive: 'none',
      garden: 'wall',
      homes: [
        ['w1211137558', 'L', { paint: '#903d2d', garden: 'privet' }],
        ['w1211137559', 'R', { wall: 'painted:#e5e2d7', paint: '#353941' }],
        ['w1211137560', 'L', { garden: 'hedge', paint: '#486358' }],
        ['w1211137561', 'R', { garden: 'open', drive: 'front', paving: 'concrete' }],
        ['w1211137562', 'L', { garden: 'picket', paint: '#6c3432' }],
        ['w136312585', 'R', { crossing: 5.63, garden: 'beds', paint: '#4b4846' }],
      ],
    },
    // West side. Across the entry are two continuous rows with short
    // boundaries fronting the mapped path, west of the new crossing.
    {
      type: 'gaultBay',
      crossing: 6.21,
      edge: 0,
      eaves: 6,
      ridge: 7.95,
      depth: 8.4,
      wall: 'gault:#b19d73',
      cover: 'slate:#635e58',
      bay: { top: 'flat' },
      garden: 'wall',
      drive: 'none',
      footway: 7.45,
      homes: [
        ['w1211137542', 'L', { paint: '#922e25', wall: 'brick:#9c5b45' }],
        ['w1211137543', 'R', { wall: 'render:#e5decb', paint: '#393c40' }],
        ['w136199273', 'L', { crossing: 6.27, wall: 'render:#e7dfcb', garden: 'hedge', paint: '#475a4e' }],
      ],
    },
    {
      type: 'councilPlain',
      crossing: 6.21,
      edge: 0,
      eaves: 5.85,
      ridge: 7.8,
      depth: 8.65,
      wall: 'gault:#b79f7a',
      garden: 'wall',
      drive: 'none',
      footway: 7.45,
      cover: 'plain:#5f4b40',
      porch: 'hood',
      lower: [[0.67, 2.15, 3]],
      upperWindows: [
        [0.21, 0.95, 2],
        [0.69, 1.93, 3],
      ],
      homes: [
        ['w1211137544', 'L', { garden: 'privet', paint: '#334443' }],
        ['w1211137545', 'R', { wall: 'painted:#dfd9c7', paint: '#84382e' }],
        ['w1211137546', 'L', { garden: 'picket', paint: '#495667', porch: 'glazed' }],
        ['w1211137547', 'R', { garden: 'hedge', paint: '#503e38' }],
        ['w1211137548', 'L', { garden: 'open', drive: 'front', paving: 'block', wall: 'render:#e5decc' }],
        ['w136199269', 'R', { garden: 'privet', paint: '#484f46' }],
      ],
    },
    {
      type: 'flatFront',
      edge: 0,
      eaves: 5.4,
      ridge: 6.8,
      depth: 7.3,
      // The paved front ends directly at the back of the western walk.
      footway: 6.25,
      garden: 'paved',
      wall: 'painted:#dfd8c9',
      paint: '#47555b',
      homes: [['w136198503', 'L']],
    },
  ],
  blocks: [
    // Four levels at 186–188. Keep the lower terrace along the two
    // shorter walls facing Histon Road and the three projecting returns.
    [
      'w136308293',
      'boxFlats',
      {
        mitrePaths: true,
        front: 6,
        floors: 3,
        eaves: 9.1,
        ridge: 9.1,
        base: 'brick:#a26850',
        wall: 'gault:#c3a57d',
        top: { back: 1.8, high: 2.6, wall: 'zinc:#676d70', usual: ['Fw'], overhang: 0.22 },
        parapet: 0.45,
        frame: '#3e4448',
        rail: 'glass',
        balcony: [1.1],
        walls: {
          0: ['wJ', 'ww'],
          1: ['wsw'],
          2: ['nww'],
          3: ['wwJww', 'wwFww'],
          4: ['JwJ', 'FwF'],
          5: ['g', 'D'],
          6: ['JwF', 'FwF'],
          7: ['FwBwFwBwFw', 'FwFwFwFwFw'],
        },
        bands: [
          [3, 0.13, 'render:#ddd4c8'],
          [6, 0.13, 'render:#ddd4c8'],
        ],
      },
    ],
  ],
  parade: [
    // Office windows south of the splayed corner, then the petrol kiosk.
    // The long south side of the kiosk faces the pumps.
    [
      'w136275688',
      { edge: 0, wall: 'brick:#c69880', heights: [6.2, 6.2], casements: true, shops: ['gallery', 'pearl'] },
    ],
    ['w122106970', { edge: 3, wall: 'brick:#b88a75', floors: 1, shops: ['pine'] }],
    // The two narrow shop houses opposite one another below Linden Close.
    [
      'w136312591',
      { edge: 2, wall: 'plaster:#e9e3d5', heights: [5.5, 6.6], casements: true, shops: ['slate'] },
    ],
    ['w136198501', { edge: 0, wall: 'stock:#d9c9ae', heights: [5.3, 7.1], shops: ['blue'] }],
  ],
} satisfies StreetStudy
