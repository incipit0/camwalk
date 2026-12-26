import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Chesterton Mill. The drive is private. The 2024 estate plan locates
// the workspace groups, Stockroom, cycle courts and retained mill ranges.
// https://www.chestertonmill.com/media/wzokspog/cm-brochure-nov2024.pdf#page=4
// December 2023 entrance view for the warm standing seam, grey stock
// brick, vertical boards and glazed openings of the new buildings:
// https://assets.savills.com/properties/GB0405L68587/6f9e0777ff89a4bc044a315d9c09e6e5-cmbrochure041223na.pdf#page=1
// Steam and roller milling history https://www.chestertonmill.com/about/
// Use the OSM steps in the old brick ranges and the EA 1 m roof ranges
// at 60b48e4c. Exact finishes, entrance divisions, outbuildings, the
// detached house and the two unsampled roof profiles are estimates.
// The smock and its attached roller mill are modelled in blocks/w167079857.

const zinc = 'zinc:#535b5b'
const red = 'zinc:#ad573b'
const slate = 'slate:#565759'
const pale = 'gault:#c1b9a7'
const boards = 'plank:#38393a'
const iron = '#343637'
const joinery: BlockOptions = {
  frame: iron,
  door: iron,
  trim: iron,
  gutter: iron,
  overhang: 0.12,
  canopy: 'none',
  roof: 'gable',
  head: 2.8,
  sizes: { W: [2.3, 1.9, 4], w: [1.4, 1.85, 3], D: [1.56, 2.4, 2] },
}
const hall: BlockOptions = {
  ...joinery,
  front: 0,
  wall: pale,
  cover: red,
  finishes: { c: boards },
  ridges: 'along',
}
const works: BlockOptions = {
  ...joinery,
  wall: 'gault:#af936d',
  cover: slate,
  head: 2.26,
  glazing: 'bars',
  lintel: 'brick:#9c5843',
  sill: '#bcb19b',
  sizes: { w: [1.18, 1.55, 2], n: [0.87, 1.2, 1] },
}
const loft: BlockOptions = {
  ...works,
  front: 5,
  floors: 2,
  eaves: 5.7,
  ridge: 6.7,
  ridges: 'along',
  overhang: 0.06,
}
const east: BlockOptions = {
  ...joinery,
  wall: pale,
  upper: boards,
  cover: zinc,
  floors: 2,
  eaves: 5.25,
  ridge: 6.45,
  head: 2.12,
}
const shelter: BlockOptions = {
  front: 3,
  roof: 'mono',
  eaves: 2.35,
  ridge: 2.67,
  wall: boards,
  cover: zinc,
  parking: 2.26,
  overhang: 0.16,
  trim: iron,
  gutter: iron,
}

export default {
  homes: [
    // A separate house north of the entrance court. Its narrow path
    // meets the edge of the yard at (-166.5, -1635.5), ahead of the
    // service lane. Keep this approach free of a garden boundary.
    {
      type: 'buffHouse',
      edge: 7,
      depth: 8.2,
      eaves: 6.1,
      ridge: 7.55,
      wall: 'gault:#b49d76',
      cover: 'plain:#635142',
      stack: 'far',
      stackWall: 'gault:#967e5e',
      porch: 'hood',
      rear: [5.4, 6.75, 'gable'],
      garden: 'open',
      plot: 7.75,
      bins: false,
      paving: 'flags',
      drive: 'none',
      door: 4.65,
      lower: [
        [0.19, 1.63, 3],
        [0.77, 1.8, 3],
      ],
      upperWindows: [
        [0.19, 1.62, 3],
        [0.44, 1, 2],
        [0.77, 1.65, 3],
      ],
      homes: [['w167079858', 'L', { paint: '#486154' }]],
    },
  ],
  blocks: [
    // The Longhouse, lower link and Studio, south to north. The centre
    // link has a much narrower span. Its outer face stands back.
    [
      'w1573844800',
      'store',
      {
        ...hall,
        eaves: 4.1,
        ridge: 6.6,
        roofLights: 7.8,
        walls: { 0: ['XDXXDXXDX'], 2: ['s..s..s..s'], 3: ['.WWW.'] },
        widths: { 0: [3, 2, 3, 3, 2, 3, 3, 2, 3] },
        clad: { 0: ['.c..c..c.'], 3: ['c...c'] },
      },
    ],
    [
      'w167079841',
      'store',
      {
        ...hall,
        eaves: 4,
        ridge: 5.4,
        cover: zinc,
        walls: { 0: ['WXXD'], 2: ['.ss.'] },
        clad: { 0: ['c..c'] },
      },
    ],
    [
      'w1573844801',
      'store',
      {
        ...hall,
        eaves: 4.5,
        ridge: 6.2,
        roofLights: 5.3,
        walls: { 0: ['WXDXW'], 1: ['wwWww'], 2: ['s..s'], 3: ['...WX'] },
        clad: { 0: ['..c..'], 1: ['c...c'] },
      },
    ],
    // Across the service lane, the Stables and New Mill House.
    [
      'w1573844799',
      'store',
      {
        ...hall,
        front: 2,
        eaves: 3,
        ridge: 5.2,
        cover: zinc,
        roofLights: 5.25,
        walls: { 0: ['w.ww.w'], 1: ['.w.'], 2: ['XDWWDX'], 3: ['WWwW'] },
        clad: { 2: ['.c..c.'] },
      },
    ],
    [
      'w167079848',
      'store',
      {
        ...works,
        front: 3,
        floors: 2,
        eaves: 5.86,
        ridge: 8.15,
        roof: 'hip',
        cover: 'plain:#645043',
        trim: '#e1dfd4',
        frame: '#eae6d7',
        canopy: 'hood',
        walls: {
          0: ['ww'],
          2: ['ww'],
          3: ['wnw', 'wDw'],
          4: ['w.wW'],
          9: ['nw'],
          11: ['www'],
          12: ['wn'],
          13: ['wW'],
        },
        stacks: [
          [2.4, 5.2, 3],
          [6.1, 13.7, 2],
        ],
      },
    ],
    // Workshop against the north wall of the roller mill. To the south
    // the link, stepped Engine House and two interlocking loft outlines
    // close off the court. Leave the joins to the smock blank.
    [
      'w1573844806',
      'store',
      {
        ...works,
        front: 2,
        eaves: 3.32,
        ridge: 4.38,
        ridges: 'across',
        walls: { 0: ['ww'], 1: ['w.ww.w'], 2: ['wD'] },
      },
    ],
    [
      'w1573844804',
      'store',
      {
        ...works,
        front: 4,
        eaves: 3.1,
        ridge: 3.1,
        roof: 'flat',
        cover: 'felt:#474745',
        walls: { 4: ['wD'], 5: ['ww'] },
      },
    ],
    [
      'w1573844805',
      'store',
      {
        ...works,
        front: 1,
        eaves: 4.2,
        ridge: 5.9,
        head: 3.15,
        roofLights: 3.5,
        walls: { 0: ['wn'], 1: ['WD'], 4: ['ww'] },
      },
    ],
    ['w1573844802', 'store', { ...loft, walls: { 5: ['wwn', 'wDn'] } }],
    // The private drive w1549980787 passes under the east end of
    // French's Loft. The rear wall is skew. Keep the full three metres
    // open at the back and clear of the adjoining office.
    ['w1573844803', 'store', { ...loft, widths: { 5: [1.86, 4.08] }, walls: { 0: ['nw'], 5: ['wW', 'DT'] } }],
    // Metal and dark timber beyond the old range, a separate narrow
    // door at the eastern end. Small screened store and cycle roofs.
    [
      'w167079860',
      'store',
      { ...east, front: 5, ridges: 'along', walls: { 3: ['wwW'], 4: ['ww'], 5: ['WwwW', 'XDXW'] } },
    ],
    [
      'w1573844820',
      'store',
      { ...east, front: 1, ridges: 'along', walls: { 1: ['wn', 'XD'], 2: ['Ww'], 3: ['ww'] } },
    ],
    [
      'w1573844817',
      'store',
      { front: 0, wall: boards, cover: 'felt:#474844', eaves: 2.35, ridge: 2.35, walls: { 0: ['.L.'] } },
    ],
    ['w1573844818', 'store', { ...shelter, walls: { 3: ['UU'] } }],
    ['w1573844819', 'store', { ...shelter, walls: { 3: ['UUU'] } }],
  ],
} satisfies StreetStudy
