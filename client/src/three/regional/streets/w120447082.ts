import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Three trade units opposite the approach to Swann's Road, accessed by
// the loop in front. No 2 is the middle unit with a 1972 trade counter,
// 4,065 sq ft at ground level and a small mezzanine. Cheffins, 13 Mar 2019.
// https://www.cheffins.co.uk/property-auctions/lot-view%2C2-mercers-row_4541.htm
// Align eaves and ridges within the EA 2022 range. Approximate the sheet
// cladding, plinths, roof lights, office windows and shutter positions.
// Keep the dated names and fascia lettering out.
const unit = {
  front: 2,
  levels: [9.77, 11.93],
  roof: 'gable',
  ridges: 'across',
  overhang: 0.12,
  wall: 'zinc:#b2b8b6',
  cover: 'zinc:#767e80',
  gutter: '#42484b',
  trim: '#43535a',
  frame: '#dddfdf',
  door: '#384c59',
  canopy: 'slab',
  garageDoor: '#818d94',
  glazing: 'top',
  sizes: { G: [4.15, 4.08, 0], W: [2.51, 1.64, 3], s: [2.18, 0.72, 3] },
  bands: [
    [0.09, 1.34, 'brick:#a36f55'],
    [4.29, 0.86, 'zinc:#446276'],
  ],
  roofLights: 6.7,
} satisfies BlockOptions

export default {
  blocks: [
    [
      'w144429491',
      'store',
      {
        ...unit,
        garageDoor: '#607789',
        walls: { 2: ['GWDw'], 3: ['.s..s..'], 0: ['L.w'] },
        widths: { 2: [4.93, 3.27, 2.36, 2.58] },
      },
    ],
    [
      'w144429492',
      'store',
      {
        ...unit,
        wall: 'zinc:#c0c2bc',
        garageDoor: '#a3aaa8',
        walls: { 2: ['wDWG'], 0: ['.sL'] },
        widths: { 2: [2.71, 2.44, 3.08, 4.81] },
        bands: [
          [0.09, 1.27, 'brick:#9d634e'],
          [4.29, 0.86, 'zinc:#7f4640'],
        ],
      },
    ],
    // The last unit is nearly twice as wide and has an exposed flank.
    [
      'w144429489',
      'store',
      {
        ...unit,
        wall: 'zinc:#b8bebf',
        garageDoor: '#627084',
        walls: { 2: ['GGWDWw'], 0: ['.s.Gd'], 1: ['.s.s.s.d'] },
        widths: { 2: [5.26, 5.12, 3.48, 2.35, 3.16, 2.96] },
        bands: [
          [0.09, 1.31, 'brick:#ab7358'],
          [4.29, 0.86, 'zinc:#3a5469'],
        ],
      },
    ],
  ],
} satisfies StreetStudy
