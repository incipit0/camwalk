import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The back lane to Galton Road. This short spur joins the longer service
// way w1446567446 by the end of the eastern pair. Both outlines are tagged
// two storeys under a single pitch falling towards 315 degrees (the rear).
// BDW4 report, 21 Dec 2022, §§13–15,
// and December 2025 site plan. Infer the garage count, heights and colours
// from the plans. The transformer housing is the mapped service building.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const overParking: BlockOptions = {
  front: 0,
  floors: 2,
  roof: 'lean',
  eaves: 5.7,
  ridge: 7.08,
  overhang: 0.22,
  ridges: 'along',
  wall: 'gault:#d4bf98',
  base: 'gault:#c2aa87',
  panel: 'zinc:#635e56',
  garageDoor: '#635c54',
  door: '#454e4e',
  canopy: 'none',
  head: 2.33,
  frame: '#3f4446',
  cover: 'zinc:#66696a',
  sizes: { G: [2.48, 2.2, 0], d: [1, 2.2, 1], J: [1.55, 2.04, 2] },
  bands: [[2.86, 0.13, 'gault:#b29779']],
}
export default {
  blocks: [
    [
      'w1300725130',
      'slopeFlats',
      {
        ...overParking,
        walls: { 0: ['WnJPw', 'GdGGG'], 1: ['sF', '..'], 2: ['wsww', '..s.'], 3: ['ws', '..'] },
        widths: { 0: [3, 1.5, 3, 3, 3] },
      },
    ],
    [
      'w1566454263',
      'slopeFlats',
      {
        ...overParking,
        wall: 'gault:#c9b18a',
        garageDoor: '#555656',
        walls: { 0: ['wPJnW', 'GGGdG'], 1: ['Fs', '..'], 2: ['wwsw', '.s..'], 3: ['sw', '..'] },
        widths: { 0: [3, 3, 3, 1.5, 3] },
      },
    ],
    [
      'w1565126374',
      'store',
      {
        front: 0,
        eaves: 2.95,
        wall: 'brick:#9c684d',
        trim: '#65665d',
        cover: 'felt',
        walls: { 0: ['LL'], 1: ['L'], 2: ['.'], 3: ['.'] },
        door: '#42524c',
      },
    ],
  ],
} satisfies StreetStudy
