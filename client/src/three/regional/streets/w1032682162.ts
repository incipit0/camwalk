import type { StreetStudy } from '../streetStudies'

// North side of Huntingdon Road. The council's March 2009 study, pp. 15,
// 22–23, identifies the three storeys and ground-floor bays at 118–124
// (Devana Terrace), the roughcast and casement windows at 130 and the
// 1970s flats across Oxford Road. The Castle and Victoria Road appraisal
// of June 2012, p. 28, also describes the tiled Arts and Crafts corner.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2018%20-%20SUBURBS%20AND%20APPROACHES%20STUDIES_1.pdf
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf#page=29
// Two brick storeys and the lawns at Australia Court, undated letting photo
// viewed 26 December 2026: https://www.zoopla.co.uk/to-rent/details/66696506/
//
// OSM outlines, EA 1 m regional survey (local flight date unknown). No
// height return for Devana Terrace or the garages. Those heights, other
// opening patterns, finishes, yard and garden edges are estimates. The
// paths cross a narrowing verge from the garden walls to the separate
// footway w1292714668. Stop on the garden side of the cycleway.

export default {
  homes: [
    // The long edge along Huntingdon Road, not the short return on Richmond.
    {
      type: 'tallTownRow',
      edge: 3,
      eaves: 9.25,
      ridge: 11.65,
      depth: 11,
      roof: 'hip',
      wall: 'gault:#b6a584',
      footway: 11.65,
      garden: 'rail',
      divider: 'wall',
      gardenWall: 'gault:#a49577',
      paving: 'flags',
      bay: {
        shape: 'canted',
        storeys: 1,
        wide: 3.15,
        at: 0.7,
        out: 0.9,
        top: 'parapet',
        lights: 2,
        paint: '#e5ddcc',
      },
      lower: [],
      upperWindows: [
        [0.19, 1.1, 1],
        [0.69, 1.35, 1],
      ],
      cellar: [],
      raise: 0.32,
      outrigger: false,
      door: 1.25,
      homes: [
        [
          'w158281124',
          'RLRL',
          {
            each: {
              0: { paint: '#28364b', crossing: 8.84 },
              1: { paint: '#495240', coat: 'painted:#eae4d7', crossing: 8.84 },
              2: { paint: '#702e29', loft: ['light'], crossing: 9.02 },
              3: {
                paint: '#2c302e',
                garden: 'privet',
                crossing: 9.02,
                walls: {
                  right: {
                    upper: [
                      [0.28, 0.98, 1],
                      [0.67, 0.9, 1],
                    ],
                    lower: [[0.37, 1.1, 1]],
                  },
                },
              },
            },
          },
        ],
      ],
    },
    // Two projecting ends flank a recessed entrance.
    {
      type: 'townHouse',
      edge: [7, 3],
      eaves: 6.4,
      ridge: 8.7,
      depth: 11.65,
      roof: 'hip',
      wall: 'gault:#bdac8d',
      front: { eaves: 6.1, ridge: 8.3, roof: 'hip', wall: 'gault:#bfa886' },
      footway: 11.6,
      crossing: 8.61,
      garden: 'hedge',
      drive: 'none',
      paving: 'gravel',
      stack: 'both',
      doorStyle: 'panel',
      homes: [
        [
          'w158281607',
          'C',
          { paint: '#263832', porch: 'hood', lower: [], upperWindows: [[0.54, 1.3, 2]], loft: [] },
        ],
      ],
    },
    // No. 130. One projecting bay already belongs to the outline. Give the
    // opposite light a shallow projection and keep the porch between them.
    {
      type: 'roughcastVilla',
      edge: [7, 1],
      eaves: 6.1,
      ridge: 9,
      depth: 10,
      roof: 'hip',
      wall: 'dash:#d7cbb1',
      upper: 'dash:#e1dbc9',
      band: 'brick:#97573f',
      cover: 'plain:#7b4938',
      front: { eaves: 5.95, ridge: 8.25, roof: 'hip', wall: 'dash:#e1dbc9' },
      rear: [5.3, 7.1, 'hip'],
      footway: 11.1,
      crossing: 8.38,
      garden: 'privet',
      paving: 'tiles',
      piers: 'cap',
      homes: [
        [
          'w158282052',
          'R',
          {
            paint: '#3c463d',
            door: 4.3,
            doorStyle: 'plank',
            bay: { at: 0.18, out: 0.5, wide: 3, shape: 'square', apron: 'dash:#ddcfb6' },
            gables: [],
            upperWindows: [[0.39, 1.1, 2]],
            walls: {
              left: {
                lower: [[0.6, 1.72, 3]],
                upper: [
                  [0.26, 1.45, 3],
                  [0.68, 1.45, 3],
                ],
              },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // A low L on the corner, with stair bays between the flats on both arms.
    [
      'w158283576',
      'councilFlats',
      {
        front: 5,
        floors: 2,
        eaves: 5.8,
        ridge: 7.1,
        roof: 'hip',
        wall: 'brick:#a47b5d',
        frame: '#edeae1',
        slab: '#b4aea2',
        door: '#475d5c',
        rail: '#363e41',
        walls: {
          0: ['WwWgnWgWwW', 'WwWDnWDWwW'],
          1: ['.s.'],
          2: ['WwBWwBW', 'WwWwWwW'],
          3: ['WwWwWwW'],
          4: ['wnw'],
          5: ['WwBwgWwBwgW', 'WwWwDWwWwDW'],
        },
        // Stop at the back of the two different footways. Taking the same
        // setback on both arms would put the east paths in Oxford Road.
        paths: [
          [
            [32.29, 10.62],
            [40.08, 10.78],
          ],
          [
            [32.11, 19.72],
            [39.69, 19.88],
          ],
          [
            [13.3, 0],
            [13.3, -15.48],
          ],
          [
            [28.07, 0],
            [28.07, -14.76],
          ],
        ],
        balcony: [0.85],
        cover: 'concrete:#68574b',
      },
    ],
    // The row opens into the 6 m forecourt, away from the sheds behind it.
    [
      'w166944067',
      'store',
      {
        front: 0,
        eaves: 2.5,
        ridge: 2.5,
        wall: 'brick:#926b51',
        garageDoor: '#e1dfd4',
        walls: { 0: ['GGGGG'] },
      },
    ],
  ],
} satisfies StreetStudy
