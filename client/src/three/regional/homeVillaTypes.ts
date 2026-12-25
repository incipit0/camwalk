import type { Bay, Finish, HomeOptions } from './homeTypes'

// Edwardian villas and the better houses between the wars. Forms and colours
// follow Kimberley Road, De Freville Avenue, Humberstone Road, St Barnabas Road
// and Glisson Road in dated photographs. Navigation reads this file too, so it
// holds plain data only.

type Hex = `#${string}`
/** Gable over the front wall, with its own roof running back into the main one. */
export type FrontGable = {
  /** Width of its wall at the foot. */
  wide: number
  /** Centre, from 0 at the door end to 1 at the far end. Default: over the bay, or both bays, or the middle. */
  at?: number
  /** Top of the gable above the ground. Default: about 60 degrees, but just below the main ridge. */
  top?: number
  /** Where its slopes begin. Default: the main eaves. Lower or higher gives short or tall side walls. */
  low?: number
  /** How far it stands in front of the wall, as over a tall bay. It rests on brackets where no bay carries it. */
  out?: number
  /** Default: the upper wall. */
  wall?: Finish
  /** Colour of the applied timbers. */
  timber?: Hex
  /** Width, lights and height of the attic window, then its sill above the foot of the gable. */
  window?: [wide: number, lights: number, high?: number, sill?: number]
}
/** Small house front standing on the roof. */
export type Dormer = {
  /** Centre, from 0 at the door end to 1 at the far end. Default: the middle. */
  at?: number
  /** Width of its front. 1.3 m by default. */
  wide?: number
  lights?: number
  /** Height of the window, 1 m by default. */
  high?: number
  roof?: 'gable' | 'hip' | 'flat'
  /** From the eaves up to its foot. 0.6 m by default. */
  up?: number
  /** Front and cheeks. Slates or tiles of the roof by default. */
  wall?: Finish
  /**
   * One dormer over the party wall between two doors. Name it for both homes, best in the row. `at`
   * has no meaning then.
   */
  shared?: boolean
}
export type VillaOptions = {
  gables?: FrontGable[]
  /** Terracotta ridge with pierced crests, in the colour of `crest`. */
  crested?: boolean
  /** Spikes on the front gables, the turret of a bay and the free gable ends. */
  finial?: Hex
  /**
   * White joinery below a `lean` or `balcony` porch: turned posts, a lattice and curved brackets
   * from the bay to the party wall.
   */
  fret?: Hex
  /** Crossed rails in place of the turned balusters of a balcony. */
  crossed?: boolean
  /** Second row of posts on a balcony with a small roof on them below the eaves. */
  loggia?: boolean
  /** Small panes across and down in the upper sash or the top lights. */
  panes?: [across: number, down: number]
  /** Oversailing courses in three steps under the pots. */
  stackHead?: 'corbel'
  /** Windows at the back and sides drawn flat, which saves a third of the triangles of a house. */
  flatBacks?: boolean
  /** Narrow window beside the front door, where the wall has room for it. */
  sideLight?: boolean
  /** Brick piers at the gate, with a stone cap or a ball on it. */
  piers?: 'cap' | 'ball'
}

const weathered = 'gault:#b7a37a'
const red = 'brick:#94604c'
const stone = '#ddd0b0'
const slate = 'slate:#66686c'
const terracotta = '#8f4c3a'

const villa: HomeOptions = {
  flatBacks: true,
  roof: 'gable',
  ridges: 'along',
  eaves: 6.1,
  ridge: 8.7,
  overhang: 0.2,
  cover: slate,
  crest: terracotta,
  trim: '#ebe8df',
  gutter: '#2f3132',
  wall: weathered,
  glazing: 'sash',
  frame: '#eeece3',
  sill: '#ddd6c3',
  lintel: 'render:#ddd0b0',
  tall: [1.75, 1.65],
  porch: 'round',
  doorStyle: 'stained',
  stack: 'far',
  stackWall: weathered,
  stackHead: 'corbel',
  stackHigh: 1.5,
  pots: 5,
  garden: 'wall',
  gardenWall: 'gault:#b7a37a',
  divider: 'hedge',
  drive: 'none',
  paving: 'tiles',
}
const stoneBay: Bay = {
  shape: 'canted',
  storeys: 2,
  wide: 2.7,
  out: 0.8,
  top: 'flat',
  lights: 1,
  pier: 0.22,
  moulded: true,
  paint: stone,
  base: 'render:#ddd0b0',
  apron: 'render:#ddd0b0',
}
// White joinery from corner to corner.
const whiteBay: Bay = {
  shape: 'canted',
  storeys: 2,
  wide: 2.7,
  out: 0.8,
  top: 'flat',
  lights: 3,
  paint: '#f0eee6',
}
const banded: HomeOptions = {
  ...villa,
  band: red,
  bandAt: [3.05, 3.65],
  bandHigh: 0.15,
  dentil: red,
  keystone: true,
}
// Arts and Crafts houses and their children between the wars.
const cosy: HomeOptions = {
  flatBacks: true,
  roof: 'gable',
  ridges: 'along',
  eaves: 5.4,
  ridge: 8.6,
  overhang: 0.3,
  cover: 'plain:#6b473b',
  crest: '#844636',
  trim: '#eceae2',
  gutter: '#e4e2da',
  wall: red,
  upper: 'render:#e1dccd',
  split: 2.75,
  glazing: 'top',
  panes: [2, 2],
  frame: '#f1efe8',
  tall: [1.45, 1.3],
  porch: 'gable',
  doorStyle: 'stained',
  stack: 'far',
  stackWall: red,
  stackHead: 'corbel',
  stackHigh: 1.35,
  pots: 4,
  garden: 'privet',
  gardenWall: red,
  drive: 'none',
  paving: 'tiles',
}

/** Named after what they look like. `homeTypes` takes them in. */
export const villaTypes = {
  /** Gault pair with stone bays through both floors under the eaves and two round-headed doors. */
  stoneBayVilla: {
    ...banded,
    bay: stoneBay,
    upperWindows: [[0.2, 0.75, 1]],
  },
  /** Low stone bay with battlements below a pair of sashes. The common house of Kimberley Road. */
  battlementVilla: {
    ...banded,
    bay: { ...stoneBay, storeys: 1, top: 'battlement', lights: 2, pier: 0.18 },
    upperWindows: [
      [0.2, 0.72, 1],
      [0.71, 1.75, 2],
    ],
  },
  /** Tall bay which ends in a slated turret with a spike. */
  turretVilla: {
    ...banded,
    bay: { ...stoneBay, top: 'turret' },
    finial: terracotta,
    crested: true,
    upperWindows: [[0.2, 0.75, 1]],
  },
  /** Gault terrace with red window heads and brick bays, some of them under turrets. */
  redDressedTerrace: {
    ...banded,
    eaves: 5.8,
    ridge: 8.3,
    lintel: red,
    camber: true,
    porch: 'none',
    doorStyle: 'stained',
    doorLintel: true,
    bay: { ...stoneBay, wide: 2.5, out: 0.7, top: 'turret', walls: 'gault:#c9b483' },
    finial: terracotta,
    upperWindows: [[0.2, 0.75, 1]],
  },
  /** Tall bay below an attic gable with timbers or roughcast. */
  gabledVilla: {
    ...villa,
    ridge: 9.6,
    band: red,
    bandAt: [3.05],
    crested: true,
    finial: terracotta,
    bay: { ...stoneBay, top: 'hip' },
    gables: [{ wide: 3.9, wall: 'render:#e8e3d4', timber: '#3a322c', window: [1.1, 2] }],
    upperWindows: [[0.2, 0.75, 1]],
  },
  /** The same with a white balcony on turned posts between the bays. */
  balconyVilla: {
    ...villa,
    ridge: 9.8,
    glazing: 'top',
    crested: true,
    finial: terracotta,
    porch: 'balcony',
    fret: '#f0eee6',
    pipes: 'corner',
    bay: {
      ...whiteBay,
      shape: 'square',
      base: weathered,
      apron: weathered,
      skirt: true,
    },
    gables: [{ wide: 3.7, out: 0.9, wall: 'render:#e8e3d4', timber: '#3a322c', window: [1.2, 2] }],
    upperWindows: [[0.22, 0.85, 1, undefined, 2.05]],
  },
  /** One slate roof over two low bays and the porch between them, on turned posts. */
  verandaVilla: {
    ...villa,
    porch: 'lean',
    fret: '#f0eee6',
    pipes: 'corner',
    quoins: red,
    band: red,
    bandAt: [3.6, 5.2],
    dentil: undefined,
    lintel: red,
    bay: {
      ...stoneBay,
      shape: 'square',
      storeys: 1,
      wide: 2.6,
      out: 0.9,
      lights: 2,
      pier: 0.2,
      paint: '#eceae2',
      base: red,
    },
    upperWindows: [
      [0.2, 0.8, 1],
      [0.72, 1, 1],
    ],
  },
  /** Red brick below, roughcast above, with a gable and small panes over each tiled bay. */
  roughcastVilla: {
    ...cosy,
    bay: { ...whiteBay, base: red, apron: 'render:#e1dccd', skirt: true, top: 'hip' },
    gables: [{ wide: 3.8, wall: 'render:#e1dccd', timber: '#4a3c33', window: [1.3, 3, 0.95] }],
    upperWindows: [[0.2, 0.8, 1]],
  },

  // Between the wars.
  /** Pair of the 1930s with a timbered gable carried forward over each tall bay. */
  timberedSemi: {
    ...cosy,
    eaves: 5.2,
    ridge: 8.1,
    roof: 'hip',
    panes: undefined,
    porch: 'arch',
    doorStyle: 'half',
    quoins: undefined,
    stackHead: undefined,
    stackHigh: 1.1,
    bay: { ...whiteBay, wide: 2.6, out: 0.65, base: red, apron: 'dash:#b9ae98' },
    upper: 'dash:#b9ae98',
    gables: [{ wide: 3, out: 0.8, top: 7.2, wall: 'render:#ece8dc', timber: '#3a322c' }],
    upperWindows: [[0.18, 0.95, 1]],
    drive: 'side',
    paving: 'concrete',
    screen: 'some',
  },
  /** Detached house of the 1930s with one broad gable and a bow window. */
  gabledDetached: {
    ...cosy,
    eaves: 5.2,
    ridge: 8.6,
    roof: 'hip',
    panes: undefined,
    porch: 'arch',
    doorStyle: 'half',
    stackHead: undefined,
    stackHigh: 1.1,
    bay: { ...whiteBay, shape: 'bow', out: 0.6, base: red, apron: 'tile:#8d4f3b' },
    gables: [{ wide: 4.2, out: 0.25, top: 8.4, wall: 'tile:#8d4f3b' }],
    upperWindows: [[0.2, 0.95, 2]],
    drive: 'side',
    paving: 'block',
  },
} satisfies Record<string, HomeOptions>
