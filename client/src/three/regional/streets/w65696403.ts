import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Fitzgerald Place and the Ransome Close frontage. EA 2022 composite and
// the two four-storey tags guide the levels. No usable height fit on the
// long riverside range or its return, estimated from the adjoining blocks.
// https://media.onthemarket.com/properties/1070917/doc_0_0.pdf
// https://media.onthemarket.com/properties/2603452/doc_0_1.pdf
// The balconies, shared lawns and parking are documented. Individual stairs,
// parking mouths, brick colours and the division of the roof are inferred.
const timber = 'board:#755841'
const flats = {
  wall: 'gault:#c3a97c',
  base: 'gault:#b59c76',
  frame: '#464c4e',
  panel: timber,
  rail: 'glass',
  balcony: [1.209],
  slab: '#747872',
  canopy: 'slab',
  pitch: 3.103,
  finishes: { t: timber, c: 'render:#e7e6dc' },
  sizes: { F: [1.457, 2.079, 2] },
} satisfies BlockOptions
export default {
  blocks: [
    // Alternating sheltered stair bays and undercroft entrances. The long
    // NE elevation faces the green between Fitzgerald Place and Pepys Court.
    [
      'w135685368',
      'boxFlats',
      {
        ...flats,
        front: 3,
        eaves: 9.77,
        floors: 3,
        parapet: 0.487,
        top: {
          back: 2.216,
          high: 3.01,
          wall: timber,
          usual: ['FJF'],
          overhang: 0.379,
          roof: 'mono',
          rise: 0.652,
        },
        walls: {
          0: ['BFPBgFW', 'FFwFDFw'],
          1: ['FBwBFPPwBFwBFPFBwBFPPwBFwBFP', 'FFwFFPPwFFwFFPFFwFFPPwFFwFFP'],
          2: ['PFFwnFP', 'wFFFwFP'],
          3: ['FPJgJPFFPJgJPFFPJgJPFFPJgJPF', 'FFwDwFFwUFDFFwwFFDFUwFFwDwFF'],
        },
        clad: {
          1: ['.tt.cc...tt....tt.cc...tt...', '.tt.cc...tt....tt.cc...tt...', '............................'],
          3: ['..t.t....t.t....t.t....t.t..', '..t.t....t.t....t.t....t.t..', '............................'],
        },
        parking: 5.73,
      },
    ],
    [
      'w135678806',
      'slopeFlats',
      {
        ...flats,
        front: 2,
        floors: 3,
        eaves: 8.93,
        ridge: 10.58,
        walls: { 2: ['BPwgPB', 'FFwDFF'], 1: ['wFn'], 3: ['JFw', 'FFw'], 0: ['.'] },
        clad: { 2: ['.tt.t.', '......'] },
      },
    ],
    [
      'w135685361',
      'slopeFlats',
      {
        ...flats,
        front: 1,
        floors: 4,
        eaves: 12.3,
        ridge: 14.7,
        walls: {
          0: ['nJnw', 'nFnw'],
          1: ['FBPwgFwBPF', 'FFPwDFwFPF'],
          2: ['wwFn'],
          3: ['BFPBFwPBFw', 'FFPFFwPFFw'],
        },
        clad: { 1: ['.ttt...tt.', '.ttt...tt.', '..........'] },
      },
    ],
    [
      'w135685356',
      'boxFlats',
      {
        ...flats,
        front: 3,
        eaves: 10.055,
        floors: 3,
        top: { back: 1.275, high: 2.887, roof: 'mono', rise: 0.568, wall: timber, usual: ['FFw'] },
        walls: {
          0: ['FwJ', 'wFw'],
          1: ['FBPwFwBPFwB', 'FFPwFwFPFwF'],
          2: ['nwF'],
          3: ['BPFwgFwBFPw', 'FPFwDFwFFPw'],
        },
        clad: { 1: ['.tt...tt..c', '...........'], 3: ['tt..c..t...', '...........'] },
      },
    ],
  ],
} satisfies StreetStudy
