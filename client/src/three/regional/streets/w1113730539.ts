import type { StreetStudy } from '../streetStudies'

// The block and its rear cycle store address Fitzwilliam Road by the
// Shaftesbury Road corner. Cambridge planning report 18/0768/FUL, 2018,
// sections 2.1–2.3 and 8.7–8.20, maps the brick-and-slate rear wing,
// the east-side door, and the blind north and west elevations.
// https://democracy.cambridge.gov.uk/documents/s43780/180768FUL%20-%20Report.pdf
// Four floors and metal panels follow that scheme and the two present
// OSM outlines. Completion details, colour and main roof level estimated.
export default {
  tarmac: true,
  blocks: [
    [
      'w171050407',
      'councilFlats',
      {
        front: 2,
        floors: 4,
        eaves: 11.42,
        ridge: 11.42,
        roof: 'flat',
        cover: 'felt:#757575',
        parapet: 0.19,
        wall: 'gault:#b6a17b',
        frame: '#464b4d',
        trim: '#a8a9a8',
        gutter: '#4b504e',
        glazing: 'top',
        walls: {
          0: ['.'],
          1: ['.w.'],
          2: ['WwW', 'WwW', 'WwW', 'WDW'],
          3: ['wWw.gwWw', 'wWw.DwWw'],
          4: ['wW'],
          5: ['.ng..', '.ng..', '.ng..', '.nD..'],
        },
        clad: { 2: ['aaa', 'a.a', 'a.a', '...'] },
        finishes: { a: 'zinc:#858781' },
        sizes: { w: [1.32, 1.45, 2], W: [2.42, 1.52, 3], n: [0.75, 0.91, 1] },
        canopy: 'slab',
        paths: false,
      },
    ],
    [
      'w1557646450',
      'store',
      {
        front: 1,
        roof: 'gable',
        ridges: 'along',
        floors: 2,
        eaves: 5.3,
        ridge: 6.9,
        cover: 'slate:#565c66',
        wall: 'gault:#b9a37a',
        frame: '#e7e4d8',
        garageDoor: '#7c6046',
        door: '#805e42',
        walls: { 1: ['wwww', 'LLsd'] },
        sizes: { w: [1.15, 1.29, 2] },
        usual: ['.'],
      },
    ],
  ],
} satisfies StreetStudy
