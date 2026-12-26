import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// CB1 block D1. The rear service lane w884938058 continues beneath the
// block as w884938059, a mapped passage with a 2 m height limit. Its centre
// lies 7.6 m along edge 11 and 11.7 m along edge 14. Keep the piers on both
// walls outside that opening. Its width and soffit clearance are estimates.
// The long front, edge 14, is on the north side of Great Northern Road (w373696931).
// Cambridge Planning Committee, 8 January 2014, 13/1034/REM, §§2.3,
// 8.27–32 and 8.39–40. Three entrances, western car access, cycle store,
// inset winter gardens, projecting stairs and a low northern wing.
// https://democracy.cambridge.gov.uk/documents/s22346/131034REM%20-%20Report.pdf
// https://proctorandmatthews.com/project/cb1-residential (architects, checked 26 December 2026)
// The regional EA range gives 12.4 m. Use the plan for the low wing, where
// a single height misses the change. Opening spacing, finishes, the extent of
// projecting glass and the depth of recesses are estimates.
const frame = '#50555a'
const glass = {
  type: 'oriel',
  above: 3.34,
  eaves: 5.94,
  overhang: 0.08,
  frame,
  wall: 'zinc:#6e7478',
  cover: 'zinc:#61666a',
  walls: { 0: ['X'], 1: ['.'], 3: ['.'] },
} satisfies Omit<NonNullable<BlockOptions['add']>[number], 'at'>

export default {
  blocks: [
    [
      'w884938071',
      'cityFlats',
      {
        front: 14,
        floors: 4,
        ground: 3.27,
        eaves: 12.1,
        ridge: 12.1,
        parapet: 0.3,
        cover: 'felt:#77786e',
        wall: 'gault:#bba887',
        base: 'brick:#897464',
        upper: 'gault:#c5b79c',
        panel: 'zinc:#676d70',
        piers: 0.11,
        bands: [
          [3.23, 0.12, 'render:#b8af9e'],
          [6.1, 0.12, 'render:#d6ccba'],
        ],
        bars: [
          { at: [-1, 82, -0.25, 16] },
          { at: [65, 82, 15.75, 27.6], eaves: 3.25, ridge: 3.25, parapet: 0.16 },
        ],
        canopy: 'slab',
        rail: 'glass',
        frame,
        door: '#3d484c',
        slab: '#636765',
        sizes: { T: [3.8, 2.24, 0], L: [2.1, 2.45, 0], R: [2.66, 2.28, 3], F: [1.65, 2.14, 2] },
        walls: {
          // East elevation on the green. Keep the rear spur at one floor.
          0: ['FPRFP.....', 'FPRFPFFFFL'],
          1: ['....', '.s..'],
          2: ['.....', 'LLFww'],
          // A glazed stair on each of the three projections into the yard.
          3: ['FPwF'],
          5: ['wgP', 'wgL'],
          7: ['FwFP'],
          9: ['Pgw', 'Lgw'],
          11: ['FPwF', 'FP.F'],
          12: ['wPFF', 'sLL.'],
          13: ['.'],
          // Group the bays in the order of the three entrances. The western
          // corner is cut off diagonally where the service lane starts.
          14: [
            'PFRFPFRPF' + 'FPFRPFRP' + 'FRPFFRFPFF',
            'PFRFPFRPF' + 'FPFRPFRP' + 'FRPFFRFPFF',
            'PF.FPFRPF' + 'FPFR.FRP' + 'FRPFFR.PFF',
            'LLLTFLFFD' + 'FFJLFFDF' + 'JFFFLJFDFF',
          ],
        },
        widths: {
          11: [2.7, 2.7, 4.4, 3.06],
          14: [
            3.1, 3.55, 2.95, 4.32, 2.39, 2.59, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
          ],
        },
        add: [
          { ...glass, at: [7.14, 9.74, -0.77, 0.02] },
          { ...glass, at: [39.97, 42.72, -0.77, 0.02] },
          { ...glass, at: [69.87, 72.55, -0.77, 0.02] },
        ],
      },
    ],
  ],
} satisfies StreetStudy
