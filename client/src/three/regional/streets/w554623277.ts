import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The two blocks of flats on Lilywhite Drive, 2016: four storeys of brick, a metal storey set back
// above them, and a covered way in at the end of the block beside Westbrook Drive.
// Emmanuel House, the southern one: sales particulars of number 21,
//   https://alto2-live.s3.amazonaws.com/LIBBrc2QFTr1GA5MGOIsOxYcJeg/xfnrP-ePUKEGHkydjjNIuLF7Xu4/Brochure/%5B0%5D/EULFy9SFjkaLi7Tu_MOm7w.pdf
// North-west side and south-west end of both from the air: Rightmove 174002846, 2026.
// Heights: Environment Agency survey, 11 December 2019.
// Estimated: the sides towards Westbrook Drive, the north-east ends and the side of the northern block
// towards the lawn, where the pattern of the southern block is repeated.
const bronze = 'zinc:#7f7466'
const flats: BlockOptions = {
  floors: 4,
  eaves: 12.6,
  ridge: 12.6,
  parapet: 0.2,
  wall: 'gault:#b8a48b',
  base: 'brick:#6b5a50',
  trim: '#7d7365',
  frame: '#2f3a42',
  sill: '#2f3a42',
  lintel: undefined,
  rail: '#6b6155',
  slab: '#8b8172',
  door: '#3f4e58',
  finishes: { a: bronze },
  sizes: { J: [0.85, 2.1, 1], F: [0.85, 2.1, 1] },
  usual: ['.'],
  balcony: [1.5],
  top: {
    back: 1.7,
    high: 2.8,
    wall: bronze,
    usual: ['F.F'],
    overhang: 0.7,
  },
}
const panelled = {
  walls: ['.F.F.', '.F.F.'],
  clad: ['..a..', '.....'],
  widths: [1.5, 0.7, 1.9, 0.7, 1.5],
}

export default {
  blocks: [
    [
      'w554623276',
      'cityFlats',
      {
        ...flats,
        front: 8,
        walls: {
          8: ['RJJRJR', 'RFFRFR'],
          9: ['.J.', '..D'],
          0: ['.'],
          1: ['.J', 'LL'],
          2: ['BJ', 'FF'],
          3: ['.'],
          4: ['g'],
          5: ['.'],
          6: ['BJJB', 'FFFF'],
          7: panelled.walls,
        },
        widths: { 8: [1.5, 0.8, 0.8, 1.2, 0.8, 1.6], 7: panelled.widths },
        clad: { 0: ['a'], 7: panelled.clad },
        top: { ...flats.top!, keep: [0, 3, 4, 5] },
        plant: [
          [13, 9, 2.2, 2, 1],
          [16, 9.5, 2.4, 1.8, 0.8],
        ],
      },
    ],
    [
      'w439763437',
      'cityFlats',
      {
        ...flats,
        front: 2,
        walls: {
          2: ['RJJRJJJRJJR', 'RFFRFDFRFFR'],
          0: ['BJJBJJJBJJB', 'FFFFFFFFFFF'],
          3: [panelled.walls[0], '.UUU.'],
          1: panelled.walls,
        },
        widths: { 1: panelled.widths, 3: panelled.widths },
        clad: { 1: panelled.clad, 3: panelled.clad },
        plant: [[14, 6.8, 2.6, 2, 0.9]],
      },
    ],
  ],
} satisfies StreetStudy
