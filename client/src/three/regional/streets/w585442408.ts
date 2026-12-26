import type { StreetStudy } from '../streetStudies'

// Stickfast Place. Two wide, three-storey houses with enclosed yards and
// garages. The footprint between these and Gildenhowe turns across the
// end of Huxley Row. Treat its two wings as one residential group.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2023/06/32501_HILL_Knights_Park_host_brochure_Update_v9_LR.pdf#page=6
// https://www.rightmove.co.uk/properties/94076172 (accessed 26 December 2026)
// The EA survey has no section. Upper setbacks, yard doors and division
// of the unnamed corner group are estimated. Keep the street unlabelled.
export default {
  homes: [
    {
      type: 'cubeTown',
      edge: 0,
      depth: 9.09,
      eaves: 9.47,
      ridge: 9.47,
      parapet: 0.52,
      wall: 'brick:#aa977b',
      upper: 'brick:#c9bba1',
      split: 3.05,
      frame: '#493e38',
      paint: '#655443',
      trim: '#877661',
      door: 5.18,
      doorStyle: 'tall',
      garden: 'paved',
      paving: 'block',
      heads: [2.57, 5.83],
      tall: [2.41, 2.12],
      lower: [
        [0.143, 3.05, 0],
        [0.52, 2.4, 2],
        [0.792, 3.45, 3],
      ],
      upperWindows: [
        [0.145, 2.37, 2],
        [0.36, 1.62, 2],
        [0.607, 2.67, 2],
        [0.843, 2.34, 2],
      ],
      patches: [
        [0.349, 1.98, 0, 3.03, 'zinc:#5a4e41'],
        [0.712, 6.64, 6.25, 9.28, 'zinc:#9d907c'],
      ],
      walls: {
        rear: {
          lower: [
            [0.22, 4.06, 3, 2.58, 2.44],
            [0.728, 4.58, 3, 2.58, 2.44],
          ],
          upper: [
            [0.16, 2.15, 2],
            [0.42, 2.68, 2],
            [0.79, 3.84, 3],
          ],
        },
      },
      juliet: 'bars',
      loft: ['solar'],
      flatBacks: true,
      homes: [
        ['w1251814388', 'L'],
        ['w1251814389', 'R', { wall: 'brick:#b49f85', paint: '#574c43' }],
      ],
    },
  ],
  blocks: [
    // Low end unit facing the service lane. Two levels on the map.
    [
      'w1255756258',
      'cityFlats',
      {
        front: 0,
        floors: 2,
        eaves: 6.06,
        ridge: 6.06,
        parapet: 0.34,
        wall: 'brick:#baab93',
        frame: '#47433f',
        garageDoor: '#655847',
        trim: '#867560',
        walls: { 0: ['PJ', 'LG'], 2: ['Fw', 'Fw'], 3: ['FPw', 'L.F'] },
        usual: ['.'],
        paths: false,
      },
    ],
    [
      'w993665357',
      'cityFlats',
      {
        front: 3,
        floors: 3,
        eaves: 9.5,
        ridge: 9.5,
        parapet: 0.48,
        wall: 'brick:#c9baa1',
        base: 'brick:#a39077',
        frame: '#4a443c',
        trim: '#8b7a6e',
        panel: 'zinc:#81715e',
        door: '#5b4b40',
        garageDoor: '#756550',
        rail: '#54483a',
        head: 2.52,
        piers: 0.09,
        solar: 8,
        walls: {
          0: ['JF', 'FL'],
          1: ['.'],
          2: ['FPFJFF', 'FLFFFF'],
          3: ['FgR', 'FDG'],
          4: ['JRFJFR', 'FFdFFF'],
          5: ['WF', 'Fd'],
          6: ['FJRPF', 'FFdFF'],
        },
        widths: { 3: [1, 1.2, 1.5], 6: [1, 1, 1.42, 1, 1] },
        sizes: { F: [1.65, 2.32, 2], J: [1.93, 2.24, 2], R: [2.9, 2.26, 3] },
      },
    ],
  ],
} satisfies StreetStudy
