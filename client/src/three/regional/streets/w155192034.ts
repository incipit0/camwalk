import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Western edge of Lawrence Weaver Road from the lights at Huntingdon
// Road. The 2013 junction view https://www.geograph.org.uk/photo/3536019
// and November 2024 particulars for the block at Yeoman Drive
// https://media.onthemarket.com/properties/15944582/1513370284/document-0.pdf
// inform the brick and cream vertical strips, Juliet rails, glass balconies,
// low hedges and tiled gables. Surveyed EA heights and mapped outlines,
// approximate openings, rear treatment and hedge lengths. Local flight
// dates are not established. Keep the footpath in front of the low block.
const stone = 'render:#e8e1d1'
const brick = 'brick:#c0a17b'
const flats = {
  roof: 'gable',
  cover: 'plain:#765042',
  wall: brick,
  glazing: 'plain',
  frame: '#ebeae1',
  gutter: '#3d4145',
  rail: 'glass',
  balcony: [1.2],
  canopy: 'slab',
  slab: '#666769',
  overhang: 0.22,
  finishes: { c: stone },
  usual: ['wnw'],
  sizes: { w: [1.28, 1.27, 2], J: [1.5, 2.05, 2] },
} satisfies BlockOptions

export default {
  tarmac: true,
  blocks: [
    // The four-storey block turns the corner with a chamfered tower,
    // pitched wings and a raised centre to the Huntingdon Road front.
    [
      'w155192065',
      'gardenCourt',
      {
        ...flats,
        front: 13,
        floors: 4,
        eaves: 9.9,
        ridge: 13.9,
        bars: [
          { at: [-0.1, 12.4, 0, 7.5], ridge: 12.4 },
          { at: [12.1, 19.7, 3.5, 19.1], ridge: 12.55 },
          { at: [7.3, 20.7, -1.9, 11.9], roof: 'hip', crown: 3.6, eaves: 10.6, ridge: 13.9 },
        ],
        walls: {
          13: ['JwB', 'wwF'],
          1: ['JnJ', 'wnw'],
          2: ['B', 'F'],
          3: ['wJw', 'www'],
          5: ['Bgw', 'FDw'],
          6: ['wnw'],
        },
        clad: { 13: ['..c'], 1: ['c.c'], 2: ['c'], 5: ['.c.'] },
        fences: [['hedge', [0.3, -2.4], [8.4, -2.4], 0.78]],
      },
    ],
    [
      'w155192063',
      'gardenCourt',
      {
        ...flats,
        front: 0,
        eaves: 8.8,
        ridge: 11.3,
        walls: { 0: ['BwnnJB', 'Fwnnww'], 1: ['JgwB', 'wDwF'], 2: ['.'], 4: ['wWnw'] },
        // The side path meets w155192026 just beyond the drive end.
        paths: [
          [
            [18.13, 3.94],
            [21.73, 3.96],
          ],
        ],
        clad: { 0: ['c...cc'], 1: ['.c..'] },
      },
    ],
    [
      'w155192067',
      'gardenCourt',
      {
        ...flats,
        front: 9,
        eaves: 8.9,
        ridge: 11,
        walls: { 9: ['BwgJ', 'FwDw'], 0: ['wJ', 'ww'], 4: ['JnB', 'wnF'], 6: ['wnWw'] },
        paths: [
          [
            [6.65, -0.35],
            [6.65, -8.38],
          ],
        ],
        clad: { 9: ['..c.'], 4: ['..c'] },
        fences: [
          ['beds', [0.3, -2.7], [5.3, -2.7], 0.75],
          ['beds', [7.6, -2.7], [10.3, -2.7], 0.75],
        ],
      },
    ],
    // Lower pitched range between the taller blocks. Two exposed brick
    // floors fit below the eaves. The rear drive lies to the north-west.
    [
      'w155192060',
      'gardenCourt',
      {
        ...flats,
        front: 0,
        eaves: 5.1,
        ridge: 8.9,
        floors: 2,
        roofLights: 4.2,
        head: 2.17,
        walls: { 0: ['wJwgwJw', 'wwwDwww'], 1: ['nWn'], 2: ['wwnWnww'], 3: ['nw'] },
        // Reach the hard edge of w1434602138 at both entrances.
        paths: [
          [
            [10.49, -0.35],
            [10.49, -1.84],
          ],
        ],
        clad: { 0: ['.c...c.'] },
      },
    ],
    // The entrance between the opposing tall blocks is Yeoman Drive.
    [
      'w190828042',
      'gardenCourt',
      {
        ...flats,
        front: 0,
        eaves: 12.4,
        ridge: 14.7,
        floors: 4,
        walls: { 0: ['BwJgJwB', 'FwWDWwF'], 1: ['nJn', 'nwn'], 5: ['wJw', 'wnw'] },
        paths: [
          [
            [8.98, -0.35],
            [8.98, -2.61],
          ],
        ],
        clad: { 0: ['.c...c.'] },
        widths: { 0: [1.32, 1, 1, 0.93, 1, 1, 1.32] },
        fences: [
          ['hedge', [0.6, -1.8], [7.65, -1.8], 0.85],
          ['hedge', [10.42, -1.8], [17.5, -1.8], 0.85],
        ],
      },
    ],
    [
      'w1460179543',
      'gardenCourt',
      {
        ...flats,
        front: 0,
        eaves: 11.5,
        ridge: 13.8,
        floors: 4,
        walls: { 0: ['wBJgnBw', 'wFwDnFw'], 1: ['nJn', 'nwn'], 2: ['wnWnWnw'], 3: ['BJw', 'Fww'] },
        clad: { 0: ['.c...c.'], 3: ['c..'] },
        fences: [
          ['hedge', [0.6, -3], [7.6, -3], 0.88],
          ['hedge', [10.4, -3], [17.45, -3], 0.88],
        ],
      },
    ],
  ],
} satisfies StreetStudy
