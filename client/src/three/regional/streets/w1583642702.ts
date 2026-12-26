import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The short mews beyond Fell Road. BDW4, 21 Dec 2022, §§13.7–11, and
// December 2025 site plan. The two broad semis back directly onto the
// Clack Avenue and Sanger Walk blocks. Use the OSM two-storey heights
// and put parking at grade. Door numbers, garage count, brick mixes and
// rooftop layout are estimates of the completed scheme.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const buff = 'gault:#ceb78d',
  deep = 'gault:#ac9269',
  dark = '#46494b'
const mews: BlockOptions = {
  floors: 2,
  eaves: 5.93,
  parapet: 0.34,
  wall: buff,
  base: deep,
  frame: dark,
  head: 2.32,
  garageDoor: '#5b5955',
  door: '#404a49',
  rail: dark,
  canopy: 'none',
  sizes: { G: [2.44, 2.16, 0], d: [1.06, 2.24, 1], J: [1.41, 2.16, 2] },
  bands: [[2.84, 0.13, 'gault:#c2a478']],
}
export default {
  blocks: [
    [
      'w1575804519',
      'cityFlats',
      {
        ...mews,
        front: 2,
        wall: 'brick:#ae6f52',
        base: 'brick:#92583e',
        bands: [[2.86, 0.14, 'brick:#955e45']],
        garageDoor: '#60554c',
        walls: { 0: ['swws', '....'], 1: ['sF', '..'], 2: ['wJnW', 'GGdG'], 3: ['Fw', 'wL'] },
        widths: { 2: [3.7, 3.7, 1.78, 3.7] },
      },
    ],
    [
      'w1575804522',
      'cityFlats',
      {
        ...mews,
        front: 0,
        wall: 'gault:#cfb88f',
        walls: { 0: ['nFwwFn', 'dGGGGd'], 1: ['Fw', 'wL'], 2: ['.'], 3: ['wF', 'Lw'] },
        widths: { 0: [1.66, 3.06, 3.06, 3.06, 3.06, 1.66] },
      },
    ],
    [
      'w1583642696',
      'cityFlats',
      {
        ...mews,
        front: 0,
        wall: 'gault:#d7c7ac',
        garageDoor: '#555454',
        walls: { 0: ['wJnJnw', 'GGddGG'], 1: ['wJ', 'wF'], 2: ['.'], 3: ['Fw', 'wL'] },
        widths: { 0: [3.06, 3.06, 1.66, 1.66, 3.06, 3.06] },
      },
    ],
    // Paired end at the head of the court steps from two to three floors.
    [
      'w1583642701',
      'cityFlats',
      {
        ...mews,
        front: 2,
        walls: { 0: ['wws', 'ww.'], 1: ['.'], 2: ['WnF', 'Gdw'], 3: ['Fw', 'wL'] },
        widths: { 2: [3.45, 1.82, 3.34] },
      },
    ],
    [
      'w1583642700',
      'cityFlats',
      {
        front: 2,
        floors: 3,
        eaves: 9.1,
        parapet: 0.38,
        canopy: 'none',
        wall: 'brick:#ad7253',
        base: 'brick:#925c40',
        frame: dark,
        rail: dark,
        panel: 'zinc:#54585a',
        walls: { 0: ['wFPw', 'wFww'], 1: ['JwF', 'FwF'], 2: ['wFgJ', 'wFDF'], 3: ['sF', '..', '..'] },
        bands: [[2.98, 0.16, 'brick:#946043']],
      },
    ],
  ],
} satisfies StreetStudy
