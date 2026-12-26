import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// St Stephen's Place. The OSM outlines show four interlocking cross plans,
// not four straight terraces. Keep the shared faces (1/7 and 11/5) blind.
// EA 1 m roof ranges give 8.6–8.9 to the eaves and 10.8–10.9 to the ridges.
// Context, June 2012 Castle and Victoria Road appraisal, p. 28.
// https://www.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CASTLE%20CAA.pdf
// Undated sales view consulted 26 December 2026 for the three brick floors,
// bays and dark roof. Estimate the hip ends, window order, canopies and beds.
// https://www.onthemarket.com/details/18214016/
const court: BlockOptions = {
  floors: 3,
  eaves: 8.85,
  ridge: 10.9,
  roof: 'hip',
  cover: 'concrete:#635145',
  wall: 'gault:#af8d65',
  trim: '#dbd6c8',
  frame: '#483e35',
  gutter: '#403936',
  sizes: { W: [1.95, 1.34, 3], w: [1.16, 1.26, 2], s: [0.79, 0.79, 1] },
  bands: [[0.42, 0.16, 'brick:#85644b']],
  sill: '#d7cbb4',
  usual: ['wsw'],
  door: '#454c45',
  canopy: 'hood',
  bay: [2.3, 0.52],
}
export default {
  // The road becomes grass pavers on w953822581. Keep the adjoining footways continuous.
  blocks: [
    // South-east of the drive. Flats above the inner ends face across the
    // narrow drive, so reserve the projecting bays for the courtyard.
    // Fit all four entrance walks to the shifted footways, ending at
    // the middle of the flags on either side of the drive.
    [
      'w190736501',
      'councilFlats',
      {
        ...court,
        paths: [
          [
            [3.98, 0],
            [3.98, -0.85],
          ],
        ],
        front: 10,
        walls: { 10: ['WwW', 'WDW'], 1: ['.'], 4: ['wCw'], 7: ['WwW'], 8: ['sW'], 0: ['ws'] },
        bars: [{ at: [-0.35, 8.2, -0.1, 24.7] }, { at: [-7.55, 14.5, 8.35, 18.6] }],
      },
    ],
    [
      'w190736503',
      'councilFlats',
      {
        ...court,
        paths: [
          [
            [3.91, 0],
            [3.91, -0.94],
          ],
        ],
        front: 10,
        walls: { 10: ['WwW', 'WDW'], 7: ['.'], 4: ['WCw'], 1: ['WwW'], 11: ['ws'], 8: ['Ws'] },
        bars: [{ at: [-0.75, 7.8, -0.1, 24.6] }, { at: [-7.85, 11.1, 7.95, 18.1] }],
      },
    ],

    // North-west pair set back behind the grass-paved continuation. The
    // external beds stop on either side of each paved entrance.
    [
      'w190736502',
      'councilFlats',
      {
        ...court,
        paths: [
          [
            [4.18, 0],
            [4.18, -3.25],
          ],
        ],
        front: 2,
        eaves: 8.7,
        ridge: 10.8,
        walls: { 2: ['wWw', 'wDw'], 11: ['.'], 5: ['WCw'], 8: ['WwW'], 0: ['swW'], 1: ['ws'] },
        bars: [{ at: [-0.5, 8.55, -0.1, 23.2] }, { at: [-9.6, 14.55, 6.5, 15.35] }],
        fences: [
          ['beds', [0.3, -1.32], [2.6, -1.32], 0.68],
          ['beds', [5.8, -1.32], [8, -1.32], 0.68],
        ],
      },
    ],
    [
      'w190736504',
      'councilFlats',
      {
        ...court,
        paths: [
          [
            [4.3, 0],
            [4.3, -3.85],
          ],
        ],
        front: 2,
        eaves: 8.65,
        walls: { 2: ['wWw', 'wDw'], 5: ['.'], 8: ['WwW'], 11: ['wCw'], 0: ['wsW'], 3: ['ws'] },
        bars: [{ at: [-0.1, 9.4, -0.1, 22.8] }, { at: [-9.1, 18.95, 6.1, 15.25] }],
        fences: [
          ['beds', [0.25, -1.25], [2.65, -1.25], 0.72],
          ['beds', [5.98, -1.25], [8.45, -1.25], 0.72],
        ],
      },
    ],
  ],
} satisfies StreetStudy
