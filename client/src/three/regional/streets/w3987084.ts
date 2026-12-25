import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Collier Road, the north side: 1 to 13, 15 to 23 and 25 to 33.
//
// Measured: eaves, ridges, gables and rear wings, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// Seen: the fronts on geograph.org.uk 1229139 (2009) and 1936846 (2010), and the
// Mill Road Area Conservation Area Appraisal (Cambridge City Council, 2011).
//
// Estimates: all backs, most door colours and the walls of the university range
// behind the end of the road.
const gault = 'gault:#b7a37a',
  red = 'brick:#94604c',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0'
/** A pale house among the red ones. */
const pale: HomeChange = { wall: gault, lintel: red, band: red }
/** 1 and 3: stone bays under slate hips. */
const stoneBays: HomeChange = {
  ...pale,
  panes: [1, 1],
  eaves: 6.6,
  ridge: 9,
  gables: [],
  bay: { shape: 'canted', lights: 1, top: 'hip', base: gault, apron: gault, paint: '#e4ded0' },
}
/** 29 to 33: low white bays with a heavy flat top, sashes in threes above. */
const flatBays: HomeChange = {
  eaves: 6.2,
  ridge: 7.6,
  rear: [5.2, 6.4, 'shed'],
  gables: [],
  panes: [1, 1],
  lintel: stone,
  arch: 'flat',
  band: undefined,
  crest: '#8f4c3a',
  bay: { storeys: 1, wide: 2.7, out: 0.75, top: 'parapet', lights: 3, base: 'render:#ebe8de' },
  upperWindows: [
    [0.2, 0.75, 1],
    [0.7, 1.9, 3],
  ],
}

export default {
  homes: [
    {
      type: 'gabledVilla',
      thrift: true,
      wall: red,
      stackWall: gault,
      cover: slate,
      eaves: 6.3,
      ridge: 8.6,
      heads: [2.5, 5.2],
      tall: [1.65, 1.5],
      panes: [4, 3],
      lintel: gault,
      arch: 'gauged',
      doorLintel: true,
      porch: 'recess',
      doorStyle: 'panel',
      band: gault,
      bandAt: [2.95],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: undefined,
      finial: undefined,
      bay: {
        shape: 'square',
        wide: 2.6,
        out: 0.7,
        top: 'flat',
        lights: 2,
        base: red,
        apron: gault,
        paint: '#eceae2',
        moulded: false,
      },
      gables: [{ wide: 3.3, out: 0.75, top: 8.3, wall: stone, timber: '#3a322c' }],
      upperWindows: [[0.2, 0.8, 1]],
      rear: [5.5, 7.3, 'shed'],
      outrigger: false,
      divider: 'wall',
      gardenWall: gault,
      homes: [
        [
          'w134558497',
          'RLRLRLR',
          {
            edge: 17,
            depth: 7.6,
            each: {
              // The road turns away in front of these two.
              0: { ...stoneBays, plot: 5.7, garden: 'open', paint: '#33493d' },
              1: { ...stoneBays, plot: 5.65, paint: '#26282a' },
              2: { paint: '#7b2d28' },
              3: { paint: '#31455c' },
              4: { paint: '#33493d' },
              5: { paint: '#26282a' },
              6: { paint: '#e2ded2' },
            },
          },
        ],
        [
          'w134558496',
          'RLRLR',
          {
            edge: 11,
            depth: 8.4,
            each: {
              0: { paint: '#31455c' },
              1: { paint: '#26282a' },
              2: { paint: '#33493d' },
              3: { paint: '#7b2d28' },
              4: { ...pale, bay: { base: gault }, paint: '#26282a' },
            },
          },
        ],
        [
          'w134558495',
          'RLRLR',
          {
            edge: 13,
            at: [6.7, 13.5, 18.3, 23.1],
            depth: 8.2,
            each: {
              0: { ...pale, bay: { base: gault }, paint: '#33493d' },
              1: { ...pale, bay: { base: gault }, paint: '#31455c' },
              2: { ...flatBays, paint: '#e2ded2' },
              3: { ...flatBays, paint: '#e2ded2' },
              4: { ...flatBays, paint: '#33493d' },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Three-storey range of Anglia Ruskin University, a long way behind the houses.
    [
      'w135077622',
      'courtFlats',
      {
        front: 3,
        floors: 3,
        eaves: 10.2,
        ridge: 13.1,
        wall: gault,
        cover: slate,
        bands: [],
        street: ['w'],
        usual: ['w'],
      },
    ],
  ],
} satisfies StreetStudy
