import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Wellbrook Court. The source ways use the spelling Welbrook Court.
// Bidwells, December 2024, records two terraces of offices, c.1990, with
// two floors, brick walls, aluminium frames and hipped concrete tile roofs.
// https://bidwells.prod.novaspark.co.uk/services/capital-markets/completed-transactions/wellbrook-court-cambridge/
// The rear facing Girton Road has single-storey projections. South Cambs,
// 7 December 2005, S/1993/05/F, p.39
// https://scambs.moderngov.co.uk/documents/g2806/Public%20reports%20pack%20Wednesday%2007-Dec-2005%2010.10%20Development%20and%20Conservation%20Control%20Committee%20s.pdf?T=10#page=43
// Only the southern parts are in these batches. Use the EA regional 1 m
// heights, with the entrances towards the middle of the court. The glazing
// bays, colours, entrance positions and projecting roof hips are estimated.
// No tenant assignments. Outlines from OpenStreetMap, read 26 December 2026.
const office = {
  floors: 2,
  eaves: 6.05,
  ridge: 7.3,
  roof: 'hip',
  overhang: 0.38,
  cover: 'concrete:#554d48',
  wall: 'brick:#a16850',
  frame: '#424950',
  door: '#3f494b',
  gutter: '#37393c',
  trim: '#514d4c',
  sill: '#817773',
  canopy: 'slab',
  slab: '#6a706e',
  glazing: 'plain',
  bands: [
    [0.38, 0.14, 'brick:#724e43'],
    [3.02, 0.09, 'brick:#784c3b'],
  ],
  pitch: 2.78,
  usual: ['W'],
  sizes: { W: [2.14, 1.52, 3], w: [1.38, 1.52, 2] },
  head: 2.36,
} satisfies BlockOptions
export default {
  blocks: [
    // East-facing entrance, corner turn onto Wellbrook Way and two cross hips.
    [
      'w166255483',
      'gardenCourt',
      {
        ...office,
        front: 13,
        bars: [
          { at: [-0.35, 14.2, 0, 34.9] },
          { at: [-4.04, 14.2, 2.28, 12.96] },
          { at: [-4.34, 14.2, 20.8, 29.6] },
          { at: [-1.25, 14.2, 29.53, 34.35] },
          { at: [6.45, 13.3, 30.9, 37.72], eaves: 3.05, ridge: 3.92 },
          { at: [9, 18.15, 6.2, 14.45] },
          { at: [8, 18.45, 19.97, 34.88] },
        ],
        walls: {
          4: ['WWW'],
          8: ['ww'],
          10: ['WWWW'],
          13: ['WWgWW', 'WWDWW'],
          16: ['wWw'],
          20: ['.'],
          23: ['WWW', 'www'],
        },
        widths: { 13: [1, 1, 1.18, 1, 1] },
      },
    ],
    // The middle office of the western terrace has neighbours both ways.
    [
      'w925210919',
      'gardenCourt',
      {
        ...office,
        front: 3,
        bars: [{ at: [0, 17.95, 0, 14.8] }, { at: [3.35, 12.82, 11.2, 17.92], eaves: 3.05, ridge: 3.95 }],
        walls: { 2: ['.'], 3: ['WWwgWW', 'WWwDWW'], 4: ['.'], 7: ['WWW'] },
        widths: { 3: [1, 1, 0.8, 1, 1, 1] },
        // Carry the flags at the glazed entrance just under the edge of
        // the service road. Its centre line is 6.77 m from this elevation.
        paths: [
          [
            [10.186, -0.35],
            [10.186, -5.06],
          ],
        ],
      },
    ],
    [
      'w166255484',
      'gardenCourt',
      {
        ...office,
        front: 7,
        bars: [{ at: [0, 17.95, 0, 15.63] }, { at: [4.9, 13.72, 11.2, 18.57] }],
        walls: { 0: ['WWwWW'], 3: ['WWW'], 6: ['.'], 7: ['WWgWWW', 'WWDWWW'] },
        widths: { 7: [1, 1, 1.24, 1, 1, 1] },
      },
    ],
    [
      'w867815215',
      'store',
      {
        front: 7,
        eaves: 3,
        ridge: 3,
        wall: 'brick:#9f6a53',
        trim: '#54483f',
        cover: 'felt:#4f5052',
        door: '#596568',
        walls: { 2: ['L'], 5: ['.'], 7: ['L'] },
      },
    ],
  ],
} satisfies StreetStudy
