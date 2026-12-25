import type { BlockOptions, BlockRow } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Hinsley Lane, student houses of St John's College by Allies and Morrison, finished in
// June 2025. Five of its eight terraces stand north of the lodge. The place
// `adamsRoadHinsley` draws the lane and the gardens between them.
//
// Seen: three floors of red brick under clay tiles towards the south, two floors with
// boxed windows in the roof towards the north, tall zinc vents in line on the ridge, a
// brick stack in the gable at the lane and solar panels on the south slope:
//   https://www.alliesandmorrison.com/projects/hinsley-lane (photographs of 2025)
//   The site plan there gives the lengths of the terraces.
//
// Estimates: every height, because the survey of 2019 is older than the houses. Three
// floors of student rooms suggest eaves of 8.6 m. The number of houses in each terrace
// follows the 6.8 m of a house in the straight view. Which terrace is hung with tiles is a
// guess, and so are the doors.
const brick = 'brick:#b5674f',
  tiles = 'plain:#a05d47',
  zinc = 'zinc:#5b6064',
  pale = '#e9e6dc'

const each = <T>(n: number, of: (i: number) => T) => Array.from({ length: n }, (_, i) => of(i))
/** A terrace whose south wall is edge 3. The gable at the lane is on its east or its west end. */
function terrace(id: string, long: number, deep: number, homes: number, lane: 'east' | 'west'): BlockRow {
  const wide = long / homes,
    crest = 4.9
  const options: BlockOptions = {
    front: 3,
    floors: 3,
    eaves: 8.6,
    ridge: 11.6,
    ridgeAt: crest,
    rearEaves: 6.2,
    overhang: 0.12,
    wall: brick,
    cover: tiles,
    crest: '#8b5442',
    trim: '#54585b',
    gutter: '#54585b',
    frame: '#6d7276',
    sill: pale,
    bands: [[2.78, 0.1, 'render:#e9e6dc']],
    gablePosts: false,
    lintel: 'render:#e9e6dc',
    canopy: 'slab',
    slab: pale,
    door: '#3b4147',
    head: 2.45,
    sizes: { n: [1.15, 1.95, 1], F: [1.5, 2.35, 2], w: [1.3, 1.35, 2], s: [0.6, 1.2, 1] },
    walls: {
      3: ['nn..', 'nn..', 'FwFw'].map((row) => row.repeat(homes)),
      1: ['....', 'w.s.', 'wD.w'].map((row) => row.repeat(homes)),
      0: ['.s.', '.s.', '...'],
      2: ['.s.', '.s.', '...'],
    },
    stacks: [[lane === 'east' ? long - 0.34 : 0.34, crest, 2]],
    plant: each(homes, (i) => [(i + 0.5) * wide, crest, 1.5, 1.05, 1.55]),
    solar: homes * 3,
    // The windows in the north slope, boxed in zinc.
    add: each(homes, (i) => ({
      type: 'oriel' as const,
      at: [(i + 0.2) * wide - 0.95, (i + 0.2) * wide + 0.95, deep - 2.1, deep + 0.3],
      above: 5.35,
      eaves: 7.7,
      ridge: 7.7,
      wall: zinc,
      trim: '#54585b',
      frame: pale,
      street: ['.'],
      walls: { 2: ['X'] },
    })),
    paths: false,
  }
  return [id, 'courtFlats', options]
}

export default {
  blocks: [
    terrace('w1262958907', 27.7, 12.3, 4, 'east'),
    terrace('w1262958905', 54, 14.7, 8, 'east'),
    terrace('w1262958906', 35.8, 13.3, 5, 'west'),
    terrace('w1262958904', 45, 11.3, 7, 'west'),
    // The narrow one, two floors hung with tiles.
    [
      'w1541321152',
      'courtFlats',
      {
        front: 3,
        floors: 2,
        eaves: 5.6,
        ridge: 8.5,
        overhang: 0.12,
        wall: 'tile:#a85a43',
        base: brick,
        cover: tiles,
        crest: '#8b5442',
        trim: '#54585b',
        gutter: '#54585b',
        frame: '#2f3235',
        sill: '#2f3235',
        bands: [],
        gablePosts: false,
        canopy: 'slab',
        slab: pale,
        door: '#3b4147',
        sizes: { w: [1.35, 1.6, 2], n: [0.7, 1.6, 1], F: [1.5, 2.2, 2] },
        walls: {
          3: ['w.nw.nw.n', 'F.wF.wF.w'],
          1: ['nw.nw.nw.', '.wD.wD.wD'],
          0: ['n', '.'],
          2: ['n', '.'],
        },
        dormers: [8.2, 1.4, 1.35],
        dormerWall: zinc,
        plant: each(3, (i) => [(i + 0.5) * 8.2, 3.2, 1.2, 1, 1.4]),
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
