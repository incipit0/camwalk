import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Longworth Avenue, from the pair at the entrance to the rec path.
// The 2002–03 estate has three-storey townhouses with integral garages
// and French windows with metal rails on the first floor. The corner
// flats have buff brick, dark courses, white frames and a centre gable.
// https://media.onthemarket.com/properties/4113392/457300183/document-0.pdf
// https://media.onthemarket.com/properties/2849920/doc_0_3.pdf
// https://alto2-live.s3.amazonaws.com/LIBBrc2QFTr1GA5MGOIsOxYcJeg/FAn1mkNhII8ntQx_mkIGzzOI-Ik/Brochure/%5B0%5D/PiB0qbePLEqNH5ZJ48iJOA.pdf
// The May 2022 appraisal §4.4.26 places the rec path in front of
// the park row. Keep the drives behind those homes on the avenue.
// https://www.greatercambridgeplanning.org/media/5zpfllyt/chesterton-ferry-lane-conservation-area-appraisal-final-may-2022.pdf#page=20
// Heights follow the EA 2022 regional composite, taking a common
// profile on each terrace. Two missing returns follow their neighbours.
// Garage and door hands, colours, dormers and garden edges are estimates.
const buff = 'gault:#ceb381',
  cream = 'gault:#d5be91',
  course = 'brick:#785347',
  rail = '#32393c',
  slate = 'slate:#64676c',
  white = '#efeee5'
const town: HomeChange = {
  wall: buff,
  band: course,
  bandAt: [2.89, 5.98],
  bandHigh: 0.15,
  cover: slate,
  trim: white,
  gutter: rail,
  pipe: rail,
  frame: white,
  sill: '#e8dfcd',
  glazing: 'plain',
  doorStyle: 'half',
  paint: '#425a64',
  hood: '#dcdad1',
  porch: 'hood',
  upperWindows: [
    [0.2, 0.93, 2],
    [0.666, 2.16, 3, 5.48, 2.03],
  ],
  juliet: rail,
  lower: [[0.673, 2.34, 0]],
  heads: [2.25, 5.48],
  tall: [1.49, 1.54],
  garden: 'paved',
  drive: 'none',
  paving: 'block',
  pipes: 'stack',
}
const park: HomeChange = {
  ...town,
  edge: 2,
  road: 'w4008138',
  wall: cream,
  lower: [[0.673, 1.94, 3]],
  garden: 'beds',
  // The garden beds stand 1.43 m from the rec path axis. Run the
  // metre-wide gates just over its edge at 0.82 m.
  footway: 1.43,
  crossing: 1.02,
  paving: 'flags',
  walls: {
    rear: {
      lower: [[0.68, 2.36, 0]],
      door: 0.2,
      upper: [
        [0.28, 1.18, 2],
        [0.709, 1.49, 2],
      ],
    },
  },
}
const apartments: BlockOptions = {
  wall: buff,
  frame: white,
  trim: white,
  cover: slate,
  gutter: rail,
  rail,
  sill: '#e1daca',
  glazing: 'plain',
  canopy: 'slab',
  slab: '#d9d5c7',
  roof: 'gable',
  ridges: 'along',
  overhang: 0.23,
  usual: ['wW', 'ww'],
  sizes: { w: [1.13, 1.41, 2], W: [1.8, 1.48, 3], J: [1.61, 2.08, 2] },
  bands: [
    [2.89, 0.16, course],
    [5.98, 0.16, course],
  ],
}
export default {
  homes: [
    // Two broad, detached houses with rooms in their roofs. The west
    // house has its own return towards the mouth of Whytford Close.
    {
      type: 'townHouse',
      wall: cream,
      band: course,
      bandAt: [3.08],
      bandHigh: 0.148,
      cover: slate,
      stack: 'none',
      loft: [],
      eaves: 6.45,
      ridge: 10.2,
      glazing: 'plain',
      porch: 'hood',
      paint: rail,
      doorStyle: 'tall',
      garden: 'beds',
      paving: 'block',
      drive: 'front',
      lower: [
        [0.19, 2.54, 3],
        [0.81, 2.54, 3],
      ],
      upperWindows: [
        [0.19, 1.93, 3],
        [0.5, 1.41, 2],
        [0.81, 1.93, 3],
      ],
      dormers: [
        { at: 0.24, wide: 1.76, lights: 2, roof: 'gable' },
        { at: 0.76, wide: 1.76, lights: 2, roof: 'gable' },
      ],
      homes: [
        [
          'w131412547',
          'C',
          { edge: 1, roof: 'hip', paint: '#45595c', garden: 'open', plot: 1.98, crossing: 4.57 },
        ],
        [
          'w131414434',
          'C',
          { edge: 3, wall: buff, roof: 'gable', paint: '#4b4e57', footway: 5.02, crossing: 4.37 },
        ],
      ],
    },
    // Two arms of the loop, with a shared green between them.
    {
      type: 'garageTown',
      ...town,
      edge: 1,
      road: 'w1442546021',
      // The pavement bends in front of the first garage, then recedes
      // from the green. Tuck all four aprons under that taper.
      footway: 3.55,
      eaves: 8.86,
      ridge: 11.84,
      depth: 14.28,
      lower: [[0.695, 2.49, 0]],
      upperWindows: [
        [0.215, 1.27, 2],
        [0.69, 2.45, 3, 5.46, 2.09],
      ],
      homes: [
        ['w803111682', 'R', { paint: '#354753' }],
        ['w803111683', 'L'],
        ['w803111684', 'R', { paint: '#5a413b' }],
        ['w131412546', 'L', { paint: '#555955' }],
      ],
    },
    {
      type: 'garageTown',
      ...town,
      edge: 3,
      road: 'w4008110',
      eaves: 8.65,
      ridge: 11.87,
      depth: 14.52,
      garden: 'open',
      drive: 'full',
      wall: cream,
      homes: [
        // Keep the door path away from the footway at the end of the row.
        ['w803111685', 'R', { paint: '#354a47' }],
        ['w803111686', 'R'],
        ['w803111687', 'L', { paint: '#3c4353' }],
        ['w803111688', 'R', { paint: '#354a47' }],
        // longworthApproaches fills the two wedges where the avenue
        // turns away from the straight edges of the drives.
        ['w803111689', 'L', { plot: 3.26 }],
        ['w131414424', 'R', { paint: '#373d43', plot: 7.02 }],
      ],
    },
    // The six eastern garages on the west spur have narrow paved
    // strips between the fronts and the footway as it tapers past.
    {
      type: 'garageTown',
      ...town,
      edge: 2,
      road: 'w1576149901',
      footway: 2.53,
      eaves: 9.91,
      ridge: 11.72,
      depth: 14.38,
      bandAt: [3.02, 6.29, 9.45],
      heads: [2.35, 5.76],
      upperWindows: [
        [0.2, 0.87, 1],
        [0.67, 2.12, 3, 5.76, 2.12],
      ],
      homes: [
        ['w803111675', 'R'],
        ['w803111676', 'L', { paint: '#3f5550' }],
        ['w803111677', 'R', { paint: '#334559' }],
        ['w803111678', 'L'],
        ['w803111679', 'R', { paint: '#384b45' }],
        ['w803111680', 'L', { paint: '#6b4a3b' }],
        // At the western end the flags already meet the garage
        // doors. A separate apron here would reach the asphalt.
        ['w803111681', 'R', { garden: 'none' }],
        ['w131412552', 'L', { paint: '#384b45', garden: 'none' }],
      ],
    },
    {
      type: 'garageTown',
      ...town,
      edge: 2,
      road: 'w1576149902',
      eaves: 9.78,
      ridge: 11.67,
      depth: 13.5,
      bandAt: [3.02, 6.29, 9.36],
      wall: cream,
      homes: [
        ['w803111657', 'L', { paint: '#46504d' }],
        ['w803111658', 'R'],
        ['w803111659', 'L'],
        ['w803111660', 'R', { paint: '#45414a' }],
        ['w803111661', 'L', { paint: '#264634' }],
        ['w131414422', 'R'],
      ],
    },
    // North-west face, grouped by the breaks and steps at the cycle path.
    {
      type: 'garageTown',
      ...park,
      eaves: 9.6,
      ridge: 11.17,
      depth: 11.72,
      homes: [
        ['w131414429', 'R'],
        ['w803111666', 'L', { paint: '#384744' }],
      ],
    },
    {
      type: 'garageTown',
      ...park,
      eaves: 9.61,
      ridge: 11.16,
      depth: 12,
      homes: [
        ['w131414425', 'R', { paint: '#313e55' }],
        ['w803111674', 'L'],
        ['w803111673', 'R', { paint: '#605145' }],
      ],
    },
    {
      type: 'garageTown',
      ...park,
      eaves: 9.56,
      ridge: 11.14,
      depth: 12.05,
      homes: [
        ['w803111671', 'L', { paint: '#4d5856' }],
        ['w803111672', 'R'],
        ['w131414437', 'L', { paint: '#314554' }],
      ],
    },
    {
      type: 'garageTown',
      ...park,
      eaves: 9.48,
      ridge: 11,
      depth: 12.08,
      wall: buff,
      homes: [
        ['w803111669', 'R', { garden: 'open' }],
        ['w803111670', 'L', { paint: '#3c534c' }],
        ['w131414430', 'R'],
      ],
    },
    {
      type: 'garageTown',
      ...park,
      eaves: 9.59,
      ridge: 11.15,
      depth: 13.4,
      wall: buff,
      // A paved apron has its own 35 cm lip. Bring it to the asphalt
      // without carrying raised flags across the recreation path.
      garden: 'paved',
      footway: 1.15,
      homes: [
        ['w803111667', 'L', { paint: '#465054' }],
        ['w803111668', 'R'],
      ],
    },
  ],
  blocks: [
    // Broad centre gables on the corner flats around the green.
    [
      'w131412545',
      'gardenCourt',
      {
        ...apartments,
        front: 1,
        eaves: 9.6,
        ridge: 11.1,
        walls: { 1: ['wJwgwJw', 'wWwDwWw'], 3: ['WwwJwwW', 'WwwwWww'] },
        gablets: [[1, 0.5, 4.7, 1.33]],
      },
    ],
    [
      'w131414416',
      'gardenCourt',
      {
        ...apartments,
        front: 3,
        eaves: 9.2,
        ridge: 11,
        walls: { 3: ['WJwgwJW', 'wWwDwWw'], 1: ['wWwJwWw', 'wWwwwWw'] },
        gablets: [[3, 0.5, 4.92, 1.52]],
      },
    ],
    [
      'w131414435',
      'gardenCourt',
      {
        ...apartments,
        front: 3,
        eaves: 9.4,
        ridge: 11.2,
        ridges: 'across',
        walls: { 3: ['JwgJ', 'wWDw'], 2: ['WwJwJwW', 'WwwwWwW'] },
      },
    ],
    // Higher end blocks on either side of the link to the rec. The
    // survey allows a fourth floor at the west end. The other is mapped
    // as three, so use taller glazing rather than adding a fourth there.
    [
      'w131414418',
      'gardenCourt',
      {
        ...apartments,
        front: 2,
        eaves: 11.5,
        ridge: 13.8,
        floors: 4,
        ridges: 'across',
        bands: [
          [2.89, 0.15, course],
          [5.85, 0.15, course],
          [8.69, 0.15, course],
        ],
        walls: { 2: ['JwJ', 'wDw'], 1: ['wWgwJ', 'wWwwW'], 0: ['WwW', 'wDw'] },
      },
    ],
    [
      'w131414428',
      'gardenCourt',
      {
        ...apartments,
        mitrePaths: true,
        front: 2,
        eaves: 12.5,
        ridge: 13.8,
        ridges: 'across',
        head: 3.28,
        sizes: { J: [1.87, 2.46, 2], w: [1.32, 1.86, 2], W: [2.1, 1.87, 3] },
        bands: [
          [3.73, 0.15, course],
          [7.78, 0.15, course],
          [11.66, 0.15, course],
        ],
        walls: { 2: ['JwJ', 'wDw'], 3: ['JwgWw', 'WwwwW'], 0: ['WwW', 'wDw'] },
      },
    ],
  ],
} satisfies StreetStudy
