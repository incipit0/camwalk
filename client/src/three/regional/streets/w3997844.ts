import { black, boundary, north, on, plum as brick, tiles, white } from '../bartonRoadPlan'
import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// St Mark's Court, and the south end of Champneys Walk beside it.
//
// Measured: eaves, roofs and the low garages, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Seen: plum brick, flat roofs with notches of white board over the top windows, the
// large first-floor windows, the blank ends, the white garage doors and the brick wall
// along Barton Road.
// https://www.geograph.org.uk/photo/3837677 (January 2014)
// https://www.geograph.org.uk/photo/7549777 (August 2023)
// Sale particulars call the homes three-storey town houses.
//
// Estimates: how many homes stand in each terrace, their doors, every side which the two
// photographs miss, the pitched terrace w161896988, and the houses of Champneys Walk. A
// sale of 2024 has No. 4 there as brick of 1987 or 1988 under tiles.

const panel = 'board:#eceae2'
/** White board from the head of a top window up to the edge of the roof. */
const notch = (from: number, to: number, v: number): NonNullable<BlockOptions['add']>[number] => ({
  at: [from, to, v, v + 0.05],
  above: 7.12,
  eaves: 7.94,
  ridge: 7.94,
  overhang: 0,
  wall: panel,
  trim: white,
  street: ['.'],
})
/** Terrace of flat-roofed town houses, one wide and one narrow window to each. */
function terrace(front: number, rear: number, homes: number, long: number, deep: number): BlockOptions {
  const share = [0.75, 2.15, 0.75, 0.95, 0.75]
  const unit = share.reduce((s, n) => s + n)
  const wide = long / homes
  const at = (home: number, i: number) => (home + share.slice(0, i).reduce((s, n) => s + n, 0) / unit) * wide
  const rows = (...lines: string[]) => lines.map((line) => line.repeat(homes))
  const widths = Array.from({ length: homes }, () => share).flat()
  return {
    front,
    floors: 3,
    eaves: 7.75,
    ridge: 7.75,
    roof: 'flat',
    parapet: 0.15,
    wall: brick,
    trim: '#6d4a3d',
    frame: white,
    sill: '#dedbd2',
    door: '#3f4a52',
    canopy: 'none',
    usual: ['.'],
    sizes: { W: [2.05, 1.65, 2], w: [2.05, 1.05, 2], n: [0.85, 1.05, 1] },
    walls: {
      [front]: rows('.w.n.', '.W.n.', '.W.d.'),
      [rear]: rows('.n.w.', '.n.W.', '.n.W.'),
    },
    widths: { [front]: widths, [rear]: widths.slice().reverse() },
    add: Array.from({ length: homes }, (_, i) => [
      notch(at(i, 1) + 0.03, at(i, 2) - 0.03, -0.05),
      notch(at(i, 3), at(i, 4), -0.05),
      notch(at(i, 1) + 0.03, at(i, 2) - 0.03, deep),
    ]).flat(),
  }
}
const garages: BlockOptions = {
  eaves: 2.6,
  ridge: 2.6,
  wall: brick,
  trim: '#dcdad2',
  garageDoor: '#e6e4dc',
  street: ['G'],
  sizes: { G: [2.25, 2.05, 0] },
}

const gate = on([-763.2, 776.1], [-771.6, 775.3])
const south = on([-755, 783.8], [-728.1, 786.3])
const modern = 'brick:#9c6852'

/** The brick houses of the late 1980s in Champneys Walk. */
const walk: BlockOptions = {
  floors: 2,
  roof: 'gable',
  eaves: 5.9,
  ridge: 8.4,
  overhang: 0.25,
  wall: modern,
  cover: tiles,
  trim: white,
  gutter: black,
  frame: white,
  sill: '#7a4a3c',
  door: '#4a3428',
  garageDoor: '#e6e4dc',
  usual: ['w'],
  paths: undefined,
  sizes: { w: [1.1, 1.2, 2], W: [1.9, 1.2, 3], G: [2.2, 2.05, 0] },
}

export default {
  tarmac: true,
  blocks: [
    // The terrace beside Barton Road shows its garden side to the road.
    [
      'w161896984',
      'councilFlats',
      {
        ...terrace(3, 1, 5, 27, 8),
        walls: {
          3: ['.w.n.'.repeat(5), '.W.n.'.repeat(5), '.W.n.'.repeat(5)],
          1: ['.n.w.'.repeat(5), '.n.W.'.repeat(5), '.d.W.'.repeat(5)],
        },
        fences: [
          ['hedge', south(-757.4, 790.6), south(-756.4, 778.4), 1],
          ['hedge', south(-728.2, 797.3), south(-728.1, 787), 1.6],
        ],
      },
    ],
    ['w161896981', 'councilFlats', terrace(0, 2, 6, 32.5, 7.6)],
    ['w161896985', 'councilFlats', terrace(2, 0, 7, 40.4, 7.6)],
    // Three storeys under a shallow roof, like the terraces of Champneys Walk.
    [
      'w161896988',
      'councilFlats',
      {
        front: 3,
        floors: 3,
        eaves: 8.7,
        ridge: 10.1,
        roof: 'gable',
        overhang: 0.2,
        wall: modern,
        cover: tiles,
        trim: white,
        gutter: black,
        frame: white,
        sill: '#7a4a3c',
        door: '#3f4a52',
        walls: {
          3: ['WnWnWnWn', 'WnWnWnWn', 'WdWdWdWd'],
          1: ['nWnWnWnW', 'nWnWnWnW', 'nWnWnWnW'],
          0: ['.'],
          2: ['.'],
        },
        widths: { 3: [3.4, 2.5, 3.4, 2.5, 3.4, 2.5, 3.4, 2.5], 1: [2.5, 3.4, 2.5, 3.4, 2.5, 3.4, 2.5, 3.4] },
      },
    ],
    ['w934710056', 'store', { ...garages, front: 3, walls: { 3: ['GGGGGG'] } }],
    [
      'w209556812',
      'store',
      {
        ...garages,
        front: 3,
        walls: { 3: ['GG'] },
      },
    ],
    ['w934710057', 'store', { ...garages, front: 3, garageDoor: '#e6e4dc', walls: { 3: ['G'] } }],
    [
      'w209556818',
      'store',
      {
        ...garages,
        front: 1,
        walls: { 1: ['GGG'] },
        // The brick walls along Barton Road and into the court on both sides of its mouth.
        fences: [
          ...boundary(north, gate, ['wall', 1.9], -780.2, -765.4),
          ...boundary(north, gate, ['wall', 1.9], -757.2, -728.4),
          ['wall', gate(-765.2, 794.3), gate(-764.4, 784.6), 1.9],
          ['wall', gate(...north(-757.2)), gate(-756.6, 787), 1.9],
        ],
      },
    ],
    // Garages at the end of the road, the north half under a tiled roof.
    [
      'w206268533',
      'store',
      {
        ...garages,
        front: 0,
        wall: modern,
        cover: tiles,
        bars: [
          { at: [0, 6.8, 0, 10.4], roof: 'flat', eaves: 2.45 },
          { at: [-4.9, 0.9, -2.3, 10.3], roof: 'gable', eaves: 2.5, ridge: 4.3, ridges: 'across' },
        ],
        walls: { 0: ['GG'], 4: ['G'] },
      },
    ],
    [
      'w161896063',
      'store',
      {
        ...garages,
        front: 8,
        wall: modern,
        cover: tiles,
        roof: 'gable',
        eaves: 2.6,
        ridge: 4.3,
        walls: { 8: ['GG'], 0: ['G'], 1: ['ww'] },
      },
    ],
    // Champneys Walk, two houses under one ridge. The east one has a low garage at its end.
    [
      'w161896076',
      'store',
      {
        ...walk,
        front: 1,
        bars: [
          { at: [2.6, 11, 0, 7.8], ridges: 'along' },
          { edge: 0, deep: 2.7, roof: 'mono', eaves: 2.5, ridge: 4.4 },
        ],
        walls: { 1: ['.wW', 'GdW'], 0: ['..', 'w.'], 2: ['.'], 3: ['Ww.', 'WF.'] },
        widths: { 1: [2.7, 3.2, 4.8], 3: [4.4, 3.4, 2.7] },
      },
    ],
    [
      'w161896083',
      'store',
      {
        ...walk,
        front: 1,
        bars: [
          { at: [-0.2, 11.8, 0, 7.8], ridges: 'along' },
          { at: [5, 11.9, -5.9, 4], eaves: 4.6, ridge: 6.3, ridges: 'across' },
        ],
        walls: {
          1: ['w.', 'Wd'],
          2: ['.w', 'w.'],
          3: ['W', 'W'],
          5: ['W.wW', 'WwFW'],
          4: ['..w', 'w.w'],
          0: ['.'],
        },
        widths: { 1: [3, 2] },
      },
    ],
  ],
} satisfies StreetStudy
