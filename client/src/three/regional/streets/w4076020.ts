import type { StreetStudy } from '../streetStudies'

// Rackham Close. OSM outline steps, EA 2022 regional composite. Richard
// Newcombe Court opened April 2011. The 2013 officer's report §8.34
// identifies three floors and access from the Close. CHS's corner view
// shows cream render, brown brick, tall lights and balconies. The roof
// sections, paths, opening positions and colour values are approximations.
// https://www.chsgroup.org.uk/wp-content/uploads/CHS-Housing-with-care-Brochure.pdf#page=4
// https://democracy.cambridge.gov.uk/documents/s18073/121576FUL%20-%20Report.pdf#page=21
// https://www.geograph.org.uk/photo/4357355
// The low flat roofs east of the road are much older. The arrangement
// of homes on the untagged plans follows the two short mapped terraces.
// https://www.streetlist.co.uk/cb/cb4/cb4-3/rackham-close

export default {
  blocks: [
    [
      'w136308296',
      'gardenCourt',
      {
        front: 5,
        floors: 3,
        eaves: 9.2,
        ridge: 11.7,
        roof: 'hip',
        cover: 'concrete:#49494b',
        bars: [
          { edge: 5, deep: 17.55 },
          { edge: 6, deep: 19.9 },
          { edge: 7, deep: 8.35 },
        ],
        wall: 'render:#e7dece',
        base: 'brick:#996246',
        frame: '#5a5147',
        sill: '#938478',
        gutter: '#4b4843',
        trim: '#e6dcc9',
        slab: '#7f654e',
        canopy: 'slab',
        glazing: 'plain',
        rail: 'glass',
        balcony: [1.02],
        pitch: 3.2,
        usual: ['wJw', 'wFw'],
        sizes: { J: [1.5, 2.12, 2], F: [1.5, 2.12, 2], W: [2.05, 1.55, 3] },
        walls: {
          0: ['wn'],
          1: ['wJBwJw', 'wFFwFw'],
          2: ['wBJwBJw', 'wFFwFFw'],
          3: ['wBFwJwgFwBw', 'wFFwFwDFwFw'],
          4: ['wwFww'],
          5: ['WwJBwJgWwJBwJgW', 'FwFFwFDWwFFwFDW'],
          6: ['WwBwJnwBwJnwBwW', 'FwFwFnwFwFnwFwW'],
          7: ['wBJwJwwJBwJw', 'wFFwFwwFFwFw'],
        },
        finishes: { b: 'brick:#996246', t: 'plank:#8f7256' },
        clad: { 5: ['bb..t.bbb..t.bb'], 6: ['b..t.bb..t.bb.b'], 7: ['b..t.bb..t.b'] },
        // Keep the Histon Road pavement clear. The garden door meets the
        // short spur of Rackham Close at the edge of its turning head.
        mitrePaths: true,
        paths: [
          [
            [22.5, 0],
            [22.5, -6.68],
          ],
          [
            [46.7, 0],
            [46.7, -3.68],
          ],
          [
            [13.16, 17.5],
            [13.16, 28.7],
            [8.36, 30.44],
          ],
        ],
      },
    ],
    // The two stepped flat-roof ranges alongside the southern paths.
    [
      'w169224321',
      'councilFlats',
      {
        front: 4,
        floors: 2,
        roof: 'flat',
        eaves: 5.4,
        ridge: 5.4,
        parapet: 0.2,
        cover: 'felt',
        wall: 'brick:#a77052',
        frame: '#e9e7df',
        trim: '#ede7d9',
        canopy: 'slab',
        walls: {
          0: ['WwW'],
          2: ['WwwWwwWw'],
          3: ['n.'],
          4: ['WwWwWwWw', 'WdWdWdWd'],
          6: ['WwW', 'WdW'],
          7: ['..'],
        },
        bands: [[2.68, 0.17, 'board:#e0dacc']],
        // Shared path to the east side of the turning head.
        mitrePaths: true,
        paths: [
          [
            [5.06, 0],
            [5.06, -3.26],
            [11.82, -3.26],
            [11.82, -4.66],
          ],
          [
            [11.82, 0],
            [11.82, -3.26],
          ],
          [
            [18.56, 0],
            [18.56, -4.86],
          ],
          [
            [25.31, 0],
            [25.31, -5.3],
          ],
          [
            [33, -3.15],
            [33, -5.3],
            [25.31, -5.3],
          ],
        ],
      },
    ],
    [
      'w169224341',
      'councilFlats',
      {
        front: 3,
        // The central two paths turn square to the angled spur w4076021.
        // The end stair connects to the footpath beside the turning head.
        mitrePaths: true,
        paths: [
          [
            [4.3, -0.02],
            [4.3, -11.17],
          ],
          [
            [10.03, -0.02],
            [10.03, -7.8],
            [11.03, -9.65],
          ],
          [
            [15.77, -0.02],
            [15.77, -4.64],
            [16.79, -6.49],
          ],
          [
            [21.48, 2.09],
            [21.57, 0.69],
            [22.25, 0.44],
          ],
        ],
        floors: 2,
        roof: 'flat',
        eaves: 5.3,
        ridge: 5.3,
        parapet: 0.22,
        cover: 'felt',
        wall: 'brick:#a9795e',
        frame: '#ede8e1',
        trim: '#ede7d9',
        walls: { 1: ['WwwWwW'], 2: ['sn'], 3: ['WwWwWw', 'WdWdWd'], 5: ['Ww', 'Wd'], 6: ['.n'], 7: ['wW'] },
        bands: [[2.65, 0.17, 'board:#ded6c5']],
      },
    ],
  ],
  homes: [
    // Both terraces have their long south walls on the common court.
    {
      type: 'steppedRow',
      edge: 3,
      eaves: 5.4,
      ridge: 5.4,
      depth: 9.15,
      cover: 'felt:#5f615e',
      wall: 'brick:#a46a52',
      parapet: 0.19,
      overhang: 0.1,
      porch: 'hood',
      garden: 'beds',
      drive: 'none',
      plot: 2.5,
      paving: 'flags',
      homes: [
        ['w169224322', 'RL', { depth: 9.75, each: { 0: { paint: '#7d3529' }, 1: { paint: '#49545a' } } }],
        [
          'w1466090066',
          'RLLR',
          {
            // The eastern terrace stands 3.34 m back from the western
            // pair. Carry all four gates to the walk in histonApproaches.
            crossing: 0.89,
            each: {
              0: { paint: '#47544d' },
              1: { paint: '#763e32', garden: 'fence' },
              2: { paint: '#e5dfce', garden: 'picket' },
              3: { paint: '#45525b' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
