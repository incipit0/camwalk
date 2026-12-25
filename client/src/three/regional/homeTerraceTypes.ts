import type { Cover, Finish, HomeOptions } from './homeTypes'

// Victorian and Edwardian terraces of Petersfield and Romsey as plain data.
// The options work with every type of the kit once `thrift` is on, and all the
// types below have it on. Painted by homeTerrace.ts and laid out by
// homeTerracePlan.ts.
//
// Seen on photographs of these streets: Sedgwick Street (geograph 4844968,
// 4844974, 4844967, 4849955, 4849956), Argyle, Stockwell and Charles Street
// (4849967, 7836127, 7836135), Swann Terrace (7836117), Mill Road (8157502,
// 4706507) and an early row (1162711). Wall colours are read from them by eye.

type Hex = `#${string}`
/** Rooms behind the main roof on one side of the yard, in metres from its rear wall. */
export type Outrigger = {
  /** Depth of the two-storey part. 0 leaves it out. */
  two?: number
  /** Depth of the single-storey part behind it, or against the house where there is no other. */
  one?: number
  /** Which party wall it stands at. By default that of the front door, so that a pair of doors has a pair of these. */
  side?: 'door' | 'far' | 'left' | 'right' | 'both'
  /** Width in metres. A little over half of the house by default. */
  wide?: number
  eaves?: number
  ridge?: number
  /** `shed` slopes down from the party wall, so that two make one gable. */
  roof?: 'shed' | 'gable' | 'lean' | 'flat'
  /** Eaves of the single-storey part, 2.35 m by default. Its roof leans on the wall or is flat. */
  low?: number
  lowRoof?: 'lean' | 'shed' | 'flat'
  wall?: Finish
  cover?: Cover
}
/** Shopfront across the ground floor. A house door beside it keeps its place. */
export type Shop = {
  /** Woodwork, and the board over the window where it differs. */
  paint?: Hex
  fascia?: Hex
  /** Door in the shopfront. With `splay` and its `door` there is none here. */
  door?: 'left' | 'right' | 'middle' | 'none'
  /** Height of the riser under the glass. 0 for glass down to the pavement. */
  stall?: number
  /** Top of the fascia over the pavement, 2.95 by default. It keeps under the upper windows. */
  high?: number
  /** Metres which the shop window runs on round the free end wall. */
  round?: number
  /** Lettering, only from a dated photograph, and its colour. */
  text?: string
  ink?: Hex
  /** Colour of a rolled-up blind under the fascia. */
  awning?: Hex
}
/** Corner cut off at 45 degrees from the ground to the eaves. */
export type Splay = {
  /** End of the house seen from the street. Without it the open end. */
  end?: 'left' | 'right'
  /** Metres cut from the front. */
  size?: number
  /** The front door stands in the splay instead of the front. */
  door?: boolean
  /** Window over it on the upper floor. */
  window?: boolean
}
/** Yard behind the house with a wall or a fence on both sides and across the back. */
export type Yard = {
  /** Metres from the main rear wall to the back lane. */
  deep: number
  kind?: 'wall' | 'fence'
  high?: number
  /** Where the gate to the lane is. */
  gate?: 'left' | 'right' | 'none'
  /** Low brick or boarded store in the corner away from the gate. */
  shed?: boolean
}
export type TerraceOptions = {
  /** Fewer pieces per window, door and chimney. It also switches on the options below. */
  thrift?: boolean
  /**
   * One coat of paint or render over the whole front with its courses and arches. Stone heads, sills
   * and bays keep their own colour. `painted:#ece8dc` shows the bricks, `render:#e6ddc8` hides them.
   */
  coat?: Finish
  /**
   * Heads of doors and windows in the finish of `lintel`: `segment` is a gentle brick arch, `gauged` a
   * flat one of bricks on end and `flat` a stone or rendered beam.
   */
  arch?: 'flat' | 'segment' | 'gauged'
  /** Small sunk ornament in the middle of each stone lintel. */
  motif?: boolean
  /** Keystones over the front windows. */
  keys?: boolean
  /** Panes across and down one sash. The ID picks one or two across where it is not named. */
  panes?: [across: number, down: number]
  /** Row of bricks set at an angle under the eaves (with `dentil`), in the lowest `band` or in both. */
  cogged?: 'eaves' | 'band' | 'both' | 'none'
  /** Name or date stone: centre from the door end, height of its middle, width and height. Lettering only from a photograph. */
  plaque?: [at: number, y: number, wide?: number, high?: number, text?: string]
  /** Iron boot scraper in a small niche beside the front door. */
  scraper?: boolean
  /** Rows of pots side by side on each stack. Two make a broad stack for both homes. */
  stackRows?: 1 | 2
  /** Name one for each side in a list where they differ: `[{ side: 'left', one: 2 }, { side: 'right', two: 5 }]`. */
  outrigger?: Outrigger | Outrigger[] | false
  yard?: Yard | false
  shop?: Shop | false
  splay?: Splay | false
  /** Height of the front door above the pavement, with stone steps up to it. */
  raise?: number
  /** Iron handrails beside the steps. On by default from two steps. */
  rails?: boolean
  /** Barred cellar windows under a raised ground floor: centre from the door end and width. */
  cellar?: [at: number, wide: number][]
}

const slate: Cover = 'slate:#66686c'
const stone: Finish = 'render:#e4ded0'
const red: Finish = 'brick:#94604c'
/** What nearly all of these rows have in common. */
const row: HomeOptions = {
  thrift: true,
  roof: 'gable',
  ridges: 'along',
  eaves: 5.6,
  ridge: 7.8,
  overhang: 0.16,
  cover: slate,
  crest: '#5e5f62',
  wall: 'gault:#ab9a76',
  trim: '#dcd8cb',
  gutter: '#2f3132',
  glazing: 'sash',
  frame: '#eeece4',
  sill: '#ddd8ca',
  lintel: stone,
  doorLintel: true,
  heads: [2.42, 5],
  tall: [1.65, 1.5],
  porch: 'none',
  doorStyle: 'panel',
  stack: 'far',
  stackWall: 'gault:#9c8b69',
  stackHigh: 1.35,
  stackRows: 2,
  pots: 8,
  pipes: 'stack',
  lower: [[0.68, 1.02, 1]],
  upperWindows: [
    [0.22, 0.78, 1],
    [0.7, 0.98, 1],
  ],
  garden: 'paved',
  drive: 'none',
  outrigger: { two: 2.4, one: 2.4 },
}
/** A little more room in front and in the hall. */
const bayed: HomeOptions = {
  ...row,
  eaves: 5.7,
  bay: { shape: 'canted', storeys: 1, wide: 2.2, out: 0.62, top: 'parapet', lights: 1, paint: '#e6e2d6' },
  lower: [],
  garden: 'wall',
  divider: 'wall',
}

export const terraceTypes = {
  /** Flat gault front on the pavement with painted stone lintels and two doors side by side. */
  lintelRow: row,
  /** The same with red courses, one of them cogged, and red cogged eaves. */
  bandedRow: {
    ...row,
    band: red,
    bandAt: [2.95],
    bandHigh: 0.24,
    dentil: red,
    cogged: 'both',
    heads: [2.5, 4.95],
  },
  /** Gault front with red segmental arches over the door and every window. */
  redArchRow: {
    ...row,
    arch: 'segment',
    lintel: red,
    band: red,
    bandAt: [2.86],
    bandHigh: 0.15,
    bandOn: 'front',
    heads: [2.42, 4.95],
  },
  /** Plain narrow house, one window on each floor under flat arches of the same brick. */
  plainRow: {
    ...row,
    eaves: 5.2,
    ridge: 7.4,
    arch: 'gauged',
    lintel: 'gault:#bba67d',
    pots: 6,
    heads: [2.35, 4.72],
    tall: [1.55, 1.4],
    upperWindows: [[0.62, 0.95, 1]],
  },
  /** Early brown row: round-headed doors in a ring of bricks and sashes of small panes. */
  roundDoorRow: {
    ...row,
    eaves: 5.3,
    ridge: 7.3,
    wall: 'gault:#94846a',
    arch: 'gauged',
    lintel: 'gault:#c0ac88',
    porch: 'round',
    panes: [3, 2],
    heads: [2.3, 4.75],
    tall: [1.5, 1.4],
    lower: [[0.72, 0.95, 1]],
    upperWindows: [[0.72, 0.95, 1]],
    garden: 'wall',
    pots: 6,
  },
  /** Canted stone bay with a moulded parapet and a round door with a keystone. */
  stoneBayRow: { ...bayed, porch: 'round', keystone: true },
  /** Canted bay in red brick under a slate roof of its own, red arches and red courses. */
  redBayRow: {
    ...bayed,
    lintel: red,
    arch: 'segment',
    band: red,
    bandAt: [2.95],
    bandOn: 'front',
    dentil: red,
    cogged: 'eaves',
    bay: {
      shape: 'canted',
      storeys: 1,
      wide: 2.2,
      out: 0.62,
      top: 'hip',
      lights: 1,
      brick: red,
      base: red,
      paint: '#e6e2d6',
    },
  },
  /** Red bays and front doors under one long slate roof along the row. */
  roofedBayRow: {
    ...bayed,
    porch: 'lean',
    eaves: 5.8,
    bay: {
      shape: 'canted',
      storeys: 1,
      wide: 2.2,
      out: 0.62,
      top: 'flat',
      lights: 1,
      brick: red,
      base: red,
      paint: '#e6e2d6',
    },
  },
  /** Stone bay through both floors, flat under the eaves. */
  tallBayRow: {
    ...bayed,
    bay: { shape: 'canted', storeys: 2, wide: 2.2, out: 0.62, top: 'flat', lights: 1, paint: '#e6e2d6' },
    upperWindows: [[0.2, 0.78, 1]],
  },
  /** Three storeys over a cellar, with steps and iron rails up to the front door. */
  tallTownRow: {
    ...row,
    floors: 3,
    eaves: 9.1,
    ridge: 11.3,
    raise: 0.55,
    cellar: [[0.68, 0.9]],
    heads: [3.1, 5.95],
    tall: [1.8, 1.55],
    panes: [2, 1],
    stackHigh: 1.5,
    outrigger: { two: 3.2, one: 2, eaves: 6 },
    garden: 'rail',
  },
  /** Shop in a row, with the door to the rooms above beside it. */
  shopRow: {
    ...row,
    lower: [],
    shop: { paint: '#33453f', door: 'middle' },
  },
  /** Corner shop: a splayed corner with the shop door in it and glass on both sides. */
  cornerShop: {
    ...row,
    lower: [],
    doorStyle: 'none',
    shop: { paint: '#33453f', door: 'none', round: 2.4 },
    splay: { size: 1.25, door: true },
  },
  /** Painted public house on a corner, also where it has become a home. */
  cornerPub: {
    ...row,
    coat: 'painted:#e9e4d6',
    sides: 'painted:#e9e4d6',
    plinth: 'render:#3a3b3d',
    splay: { size: 1.3, door: true, window: true },
    lower: [
      [0.38, 1.25, 2],
      [0.78, 1.25, 2],
    ],
    upperWindows: [
      [0.38, 0.95, 1],
      [0.78, 0.95, 1],
    ],
    stack: 'far',
  },
} satisfies Record<string, HomeOptions>

/** Paint over the whole front. Applied last, so that one word turns a gault house white. */
export function withCoat(o: HomeOptions): HomeOptions {
  const { coat } = o
  if (!coat) return o
  const brick = (finish?: Finish) => (finish && /^(brick|gault|painted)/.test(finish) ? coat : finish)
  return {
    ...o,
    wall: coat,
    upper: o.upper && coat,
    sides: o.sides ?? (o.wall?.startsWith('render') ? undefined : o.wall),
    band: brick(o.band),
    bandOn: 'front',
    dentil: brick(o.dentil),
    quoins: brick(o.quoins),
    jambs: brick(o.jambs),
    lintel: brick(o.lintel),
  }
}
