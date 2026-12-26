import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Cheddars Lane. City SHLAA, June 2010, and East Area Committee, April
// 2014, identify the workshops and vehicle yards. The latter places a
// timber-clad office on the corner opposite the garage, by a car wash.
// https://democracy.cambridge.gov.uk/documents/s6693/Abbey.pdf#page=85
// https://democracy.cambridge.gov.uk/documents/s23910/131864FUL%20-%20Report.pdf#page=1
// https://democracy.cambridge.gov.uk/documents/g2391/Public%20reports%20pack%2010th-Apr-2014%2019.00%20East%20Area%20Committee.pdf?T=10#page=115
// EA composite 2022 except w697653706-708, estimated from adjacent sheds.
// Door positions, division of yards, character of replacement buildings,
// colours and materials are estimates. Leave present uses unlabelled.

const lockUp = {
  front: 0,
  eaves: 3.2,
  ridge: 3.2,
  wall: 'brick:#a87558',
  cover: 'felt:#575a58',
  trim: '#666967',
  door: '#51636d',
  garageDoor: '#66808c',
  sizes: { G: [3.05, 2.74, 0] },
} satisfies BlockOptions
const workshop = {
  wall: 'zinc:#939893',
  cover: 'zinc:#707674',
  roof: 'gable',
  trim: '#35464b',
  gutter: '#3f494c',
  bands: [[0.12, 0.94, 'brick:#995b49']],
  door: '#364858',
  garageDoor: '#526677',
  frame: '#e9e7dd',
  sizes: { G: [3.7, 3.57, 0], W: [2.36, 1.29, 3], s: [1.57, 0.74, 2] },
  piers: 0.08,
} satisfies BlockOptions

export default {
  blocks: [
    // Two pitched ranges at right angles enclosing the service apron off
    // w120447047. The shorter roof covers the return at the western end.
    [
      'w137328975',
      'store',
      {
        ...workshop,
        front: 3,
        eaves: 4.1,
        ridge: 5.5,
        bars: [
          { edge: 3, deep: 21.9 },
          { edge: 7, deep: 10.17, ridge: 5.37 },
          { edge: 9, deep: 11.2, ridge: 5.12 },
        ],
        walls: {
          0: ['L'],
          1: ['WdW'],
          2: ['GGGd'],
          3: ['WWdG'],
          4: ['s.s.s'],
          5: ['.'],
          6: ['.'],
          7: ['.s.s.s.'],
          8: ['.s.'],
          9: ['WG'],
        },
        widths: { 2: [4.45, 4.45, 4.45, 2.66], 3: [3.98, 3.98, 2.19, 4.42], 9: [4.17, 5.15] },
      },
    ],
    // Front counter at the lane end, loading shutter to the forecourt.
    [
      'w508756437',
      'store',
      {
        ...workshop,
        front: 3,
        eaves: 4.9,
        ridge: 5.8,
        wall: 'zinc:#b3b6ad',
        garageDoor: '#396058',
        bands: [
          [0.09, 1.46, 'brick:#a56c4d'],
          [4.16, 0.47, 'zinc:#38584f'],
        ],
        walls: { 0: ['.ssL'], 1: ['.'], 2: ['ss.G'], 3: ['WdG'] },
        widths: { 3: [3.35, 1.94, 4.28] },
      },
    ],
    [
      'w697653713',
      'store',
      {
        front: 1,
        eaves: 5,
        ridge: 5,
        wall: 'plank:#816955',
        cover: 'zinc:#6a7172',
        frame: '#deded4',
        trim: '#485152',
        door: '#37454c',
        canopy: 'slab',
        walls: { 1: ['Wdw'], 2: ['Ws'], 0: ['G.'], 3: ['.'] },
        sizes: { G: [3.5, 3.21, 0] },
        fences: [
          ['rail', [0, -0.11], [0, -1.07], 1.48, '#495757'],
          ['rail', [0, -1.07], [3.28, -1.07], 1.48, '#495757'],
        ],
      },
    ],
    [
      'w697653712',
      'store',
      {
        ...lockUp,
        front: 2,
        eaves: 3.5,
        ridge: 3.5,
        wall: 'painted:#c5bcae',
        garageDoor: '#717e7e',
        walls: { 2: ['GGd'], 3: ['Ww'], 1: ['.'] },
        widths: { 2: [4.34, 4.4, 2.2] },
      },
    ],
    // The dog-leg building with the small store beside it. A short road
    // branches between these low roofs and the garage.
    [
      'w697653706',
      'store',
      {
        ...lockUp,
        front: 2,
        eaves: 3.13,
        ridge: 3.13,
        wall: 'board:#918c7b',
        cover: 'zinc:#6d7370',
        walls: { 2: ['Wdw'], 1: ['s'], 3: ['L.'], 5: ['.s'] },
      },
    ],
    [
      'w697653707',
      'store',
      {
        ...lockUp,
        front: 3,
        wall: 'brick:#a76e57',
        garageDoor: '#575f63',
        walls: { 0: ['ws'], 3: ['Gd'] },
        widths: { 3: [3.65, 1.65] },
      },
    ],
    [
      'w697653705',
      'store',
      {
        ...lockUp,
        front: 3,
        eaves: 3.5,
        ridge: 3.5,
        wall: 'zinc:#a4a69e',
        walls: { 0: ['.L'], 3: ['dG'] },
        widths: { 3: [2, 4.3] },
        garageDoor: '#656d67',
      },
    ],
  ],
} satisfies StreetStudy
