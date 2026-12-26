import type { StreetStudy } from '../streetStudies'

// Wilderspin Close, Girton. Six houses around the dogleg. The particulars
// for No. 3 date it to 1972, with brick and slate. Those for No. 6 show
// small-paned windows, a lawn, shingle and a former garage made into a room.
// https://rah.co.uk/property/wilderspin-close-girton-cambridge/
// https://assets.savills.com/properties/GBCARSCAS200127/CAS200127_CAS20002142.PDF
// Checked 26 Dec 2026. OSM plans and the regional EA 1 m ranges at 60b48e4c
// give the setbacks and five main roofs. Matching the side ranges to a
// particular alteration is uncertain. Their use, doors, brick shades, paths
// and the roof of w172912796 are estimates. The Close already has tarmac
// pavements in places/margaretRoad.
const slate = 'slate:#555b61'
const brick = 'brick:#9c654f'
export default {
  homes: [
    // East side. Each main range faces the same straight. Low wings stand
    // 3.7 to 5.6 m back from the house fronts.
    {
      type: 'lowSemi',
      edge: 7,
      eaves: 5.9,
      ridge: 7.7,
      wall: brick,
      cover: slate,
      roof: 'gable',
      gutter: '#353735',
      doorStyle: 'panel',
      porch: 'hood',
      glazing: 'bars',
      lower: [
        [0.21, 2.4, 3],
        [0.78, 1.95, 3],
      ],
      upperWindows: [
        [0.2, 1.8, 3],
        [0.49, 1.3, 2],
        [0.78, 1.8, 3],
      ],
      side: { eaves: 2.45, ridge: 3.85, roof: 'gable', garage: true, paint: '#d8d5c9' },
      rear: [2.55, 3.5, 'hip'],
      garden: 'open',
      drive: 'side',
      paving: 'gravel',
      homes: [
        ['w172912799', 'C', { depth: 8.45, eaves: 6, paint: '#2d434a', garden: 'beds' }],
        [
          'w172912820',
          'C',
          {
            depth: 8.9,
            paint: '#8b4137',
            cover: 'concrete:#64584f',
            paving: 'block',
            side: { eaves: 2.7, ridge: 4.2, roof: 'gable', garage: true, paint: '#545655' },
          },
        ],
        [
          'w172912839',
          'C',
          {
            depth: 7.65,
            wall: 'brick:#99644e',
            paint: '#384535',
            plot: 7,
            drive: 'front',
            side: { eaves: 2.75, ridge: 4.25, roof: 'gable', walls: { front: { lower: [[0.5, 2.75, 4]] } } },
          },
        ],
      ],
    },
    // West side and end. Preserve the short forecourts at the kink.
    {
      type: 'lowSemi',
      eaves: 5.9,
      ridge: 7.6,
      wall: 'brick:#9a6753',
      cover: 'concrete:#594f46',
      glazing: 'top',
      porch: 'hood',
      gutter: '#373735',
      doorStyle: 'panel',
      lower: [
        [0.19, 1.9, 3],
        [0.77, 2.75, 4],
      ],
      upperWindows: [
        [0.19, 1.75, 3],
        [0.46, 1.1, 2],
        [0.76, 2.35, 3],
      ],
      homes: [
        [
          'w172912796',
          'C',
          {
            edge: 7,
            depth: 9.1,
            paint: '#4c4b45',
            garden: 'paved',
            drive: 'none',
            paving: 'concrete',
            side: { eaves: 2.6, ridge: 3.9, roof: 'gable', garage: true },
            rear: [2.65, 3.3, 'lean'],
          },
        ],
        [
          'w172912804',
          'C',
          {
            edge: 1,
            cover: slate,
            porch: 'recess',
            paint: '#474b45',
            garden: 'open',
            drive: 'full',
            paving: 'block',
          },
        ],
        [
          'w238449227',
          'C',
          {
            edge: 2,
            eaves: 6,
            depth: 8.7,
            garden: 'beds',
            drive: 'side',
            paving: 'gravel',
            glazing: 'bars',
            paint: '#2e4943',
            side: { eaves: 2.75, ridge: 4.25, roof: 'gable', walls: { front: { lower: [[0.5, 2.65, 4]] } } },
            rear: [2.65, 3.55, 'lean'],
          },
        ],
      ],
    },
  ],
  // Low detached range behind the western houses, no fitted roof.
  blocks: [
    [
      'w238449225',
      'store',
      {
        front: 1,
        eaves: 2.55,
        ridge: 3.6,
        roof: 'gable',
        cover: slate,
        wall: brick,
        walls: { 1: ['GsL'], 3: ['.s.'] },
        garageDoor: '#4c5151',
      },
    ],
  ],
} satisfies StreetStudy
