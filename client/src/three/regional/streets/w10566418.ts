import type { StreetStudy } from '../streetStudies'

// North of Huntingdon Road at Girton and the Bandon path. The Girton
// Neighbourhood Plan's About Girton report (17 March 2025, p. 5) dates
// the interwar expansion and records the detached houses near the college.
// https://www.girton-cambs.org.uk/wp-content/uploads/2025/06/About-Girton-Report.pdf#page=5
// A late 1920s example on Huntingdon Road has dark brick, metal casements
// and tiles. There are chalet bungalows on the Girton Road side too.
// https://assets.savills.com/properties/GBCARSCAS190005/CAS190005_CAS19001389.PDF
// https://media.onthemarket.com/properties/7451798/1123568286/document-0.pdf
// Both checked 26 Dec 2026 as local types. No exact address match assumed.
// OSM outlines and regional EA 1 m roof ranges at 60b48e4c. Roofs missing
// on w204826638, wing heights, openings, boundaries and
// surface finishes estimated.
// Short returns meet the side drives at the mapped edge of their asphalt.
const red = 'brick:#824e3f'
const brown = 'plain:#654738'
const light = 'render:#e1dac8'
const iron = '#383c3c'

export default {
  homes: [
    // The west end is served by a short drive between the houses and
    // the cycle track. Keep the long southern front parallel to the drive.
    {
      type: 'detached',
      road: 'w238559419',
      edge: 3,
      eaves: 5.5,
      ridge: 8.2,
      wall: red,
      cover: brown,
      gutter: iron,
      glazing: 'bars',
      porch: 'round',
      stack: 'both',
      bay: { twin: true, at: 0.82, wide: 3.15, top: 'hip', base: red },
      lower: [
        [0.36, 1.9, 3],
        [0.64, 1.9, 3],
      ],
      upperWindows: [
        [0.18, 2.55, 4],
        [0.35, 1.45, 2],
        [0.5, 1.15, 2],
        [0.65, 1.45, 2],
        [0.82, 2.55, 4],
      ],
      homes: [
        [
          'w204826638',
          'C',
          { crossing: 1.55, plot: 6.8, garden: 'beds', drive: 'front', paving: 'gravel', paint: '#34473b' },
        ],
      ],
    },
    {
      type: 'lowSemi',
      edge: 3,
      eaves: 5.3,
      ridge: 6.3,
      wall: 'brick:#a57959',
      cover: 'concrete:#564d44',
      porch: 'canopy',
      panels: 'board:#e4decd',
      glazing: 'plain',
      lower: [
        [0.2, 2.9, 4],
        [0.77, 2.65, 4],
      ],
      upperWindows: [
        [0.2, 2.6, 4],
        [0.48, 1.3, 2],
        [0.77, 2.6, 4],
      ],
      homes: [
        [
          'w204826647',
          'C',
          { garden: 'open', plot: 10.5, drive: 'front', paving: 'concrete', paint: '#55382d' },
        ],
      ],
    },
    // The two almost identical L plans face the separate lane off Girton
    // Road. They have matching surveyed eaves at 4.3 m. The loft lights and
    // the one-storey links to the rear ranges are inferred.
    {
      type: 'bungalow',
      road: 'w238312626',
      edge: 4,
      eaves: 4.3,
      ridge: 6.5,
      depth: 9.65,
      roof: 'gable',
      ridges: 'across',
      cover: 'concrete:#645247',
      wall: 'brick:#a97853',
      porch: 'hood',
      stack: 'none',
      gutter: iron,
      gableWindows: [[0.5, 1.6, 2, 5.25]],
      rear: [3.2, 5.65, 'cross'],
      side: [2.8, 3.6, 'lean'],
      lower: [
        [0.2, 2.1, 3],
        [0.79, 2.05, 3],
      ],
      drive: 'front',
      paving: 'gravel',
      homes: [
        ['w204826650', 'C', { crossing: 2, depth: 8.95, garden: 'open', paint: '#38453f' }],
        [
          'w204826648',
          'C',
          { depth: 9.75, plot: 5.5, garden: 'open', paint: '#4a3531', wall: 'brick:#aa815f' },
        ],
      ],
    },

    // The existing north hedge and cycleway run across this frontage.
    // Keep the gravel within the hedge, with space to turn at the end.
    {
      type: 'detached',
      road: 'w1032682137',
      edge: 9,
      eaves: 6.7,
      ridge: 8.3,
      depth: 7.85,
      wall: 'brick:#80503e',
      cover: 'plain:#674c3f',
      stack: 'both',
      stackWall: red,
      gutter: iron,
      frame: '#e4e3da',
      glazing: 'bars',
      bay: { shape: 'square', wide: 3.5, at: 0.8, out: 0.85, top: 'hip', base: red },
      porch: 'round',
      doorStyle: 'panel',
      lower: [[0.2, 2.65, 4]],
      upperWindows: [
        [0.2, 2.55, 4],
        [0.51, 1.2, 2],
        [0.8, 2.55, 4],
      ],
      rear: [
        [6, [5.8, 7.4, 'hip']],
        [3.1, [2.75, 3.65, 'lean']],
      ],
      homes: [
        ['w171753910', 'C', { plot: 12.6, garden: 'open', drive: 'front', paving: 'gravel', paint: '#393d39' }],
      ],
    },
  ],
} satisfies StreetStudy
