import type { Vec2 } from '../../geo'
import type { Rail } from './homeModern'
import type { ItemKind } from './homePlan'
import type { Cover, Finish } from './homeTypes'

// Blocks of flats, town houses under one roof and student housing as plain
// data. Navigation reads this file too, so keep it free of rendering code.
// Heights are metres above the ground at the block. U runs along the front from
// the viewer's left and V into the block, both from its front left corner.

/**
 * One elevation as text: a line for each storey from the top, a letter for each bay from the left as
 * seen from outside. One line stands for every storey, two are the upper storeys and the ground, three
 * are the top, the storeys between and the ground. A line more than there are storeys is the loft.
 *
 *     .  wall            w  window           W  wide window      n  narrow window
 *     s  small window    F  floor to head    J  F with a railing P  window with a panel beside it
 *     B  balcony         R  balcony set into the wall            A  access deck with a door
 *     C  canted bay      g  glazed stair     X  all glass
 *     I  stair set back between the walls, boarded in the finish of `panel`
 *     D  shared door     d  front door       G  garage           L  louvred store doors
 *     U  open parking    T  passage right through
 */
export type Picture = string[]
export const letters = '.wWnsFJPBRACgIXDdGLUT'
export type Size = [wide: number, high: number, lights: number]

export type RoofShape =
  | 'flat'
  | 'gable'
  | 'hip'
  /** Steep lower slope with dormers, see `knee`. */
  | 'mansard'
  /** One slope, highest at the back of its part. `lean` is highest at the front. */
  | 'mono'
  | 'lean'
  /** Two slopes which fall to a valley in the middle. */
  | 'butterfly'
  /** A row of gables along the front, see `gables`. */
  | 'zigzag'

export type RoofOptions = {
  roof?: RoofShape
  /** Height of the walls up to the eaves or to a flat roof. */
  eaves?: number
  ridge?: number
  /** Ridge along the named side of the part, or across it. Without this it follows the longer one. */
  ridges?: 'along' | 'across'
  knee?: [up: number, within: number]
  gables?: number
  /** The end of a hipped roof which is a gable. `front` and `rear` where the ridge runs across. */
  gableEnd?: 'left' | 'right' | 'front' | 'rear'
  /** Distance of the ridge from the front of its part, and the eaves behind it, where the slopes differ. */
  ridgeAt?: number
  rearEaves?: number
  /** Flat top over a deep plan. The slopes run in this far. */
  crown?: number
  /** Wall above a flat roof. */
  parapet?: number
  cover?: Cover
}
/**
 * Part of the block under a roof of its own: a rectangle on a wall of the outline, or anywhere in U and
 * V. Where two parts overlap the higher roof shows, so an L is two parts which run into each other.
 */
export type Bar = RoofOptions &
  (
    | { edge: number; deep: number; /** Longer than the wall at its left and right end. */ more?: Vec2 }
    | { at: [left: number, right: number, front: number, back: number] }
    /** Pointed roof over a round or many-sided corner: middle in U and V, and half its width. */
    | { turret: [u: number, v: number, radius: number]; sides?: number }
  )

export type BlockOptions = RoofOptions & {
  /** Storeys below the eaves. */
  floors?: number
  /** Eaves and ridge above the Cam instead of the ground, from the height survey. */
  levels?: [eaves: number, ridge: number]
  /** Floor to floor. By default the walls are shared out evenly. */
  storey?: number
  /** The ground floor alone. */
  ground?: number
  /** Edge of the outline at the front. By default the long wall which looks at the street. */
  front?: number
  /** Part of the outline behind the front which is not there. Rarely needed. */
  overhang?: number
  bars?: Bar[]
  /** Small gables over a wall: edge, middle from 0 to 1, width and rise. */
  gablets?: [edge: number, at?: number, wide?: number, rise?: number][]
  /** Dormers above the long eaves: metres from one to the next, width and height of the glass. */
  dormers?: [step: number, wide?: number, high?: number]
  dormerWall?: Finish
  /** A white post and beam in the top of each small gable. */
  gablePosts?: boolean
  /** Roof lights halfway up the long slopes: metres from one to the next. */
  roofLights?: number
  /** Storey set back behind the edge of a flat roof. `keep` names the walls it stands flush with. */
  top?: {
    back: number
    high?: number
    keep?: number[]
    wall?: Finish
    usual?: Picture
    /** By edge of the outline. */
    walls?: Record<number, Picture>
    roof?: 'flat' | 'mono' | 'lean'
    rise?: number
    overhang?: number
  }
  wall?: Finish
  /** Finish of the ground floor and of the top storey. */
  base?: Finish
  upper?: Finish
  /** Courses round the block: height, how high, finish. */
  bands?: [at: number, high: number, finish: Finish][]
  /** Brick piers between the bays, this far out. */
  piers?: number
  lintel?: Finish
  sill?: string
  frame?: string
  glazing?: 'plain' | 'top' | 'bars'
  trim?: string
  gutter?: string
  crest?: string

  /** Elevations by edge of the outline, the one at the street front, and what the others repeat. */
  walls?: Record<number, Picture>
  street?: Picture
  usual?: Picture
  /** Width of a bay where a picture is repeated along a wall. */
  pitch?: number
  /** Share of the width for each bay of a named wall. */
  widths?: Record<number, number[]>
  /** Sizes of the openings by letter. */
  sizes?: Partial<Record<string, Size>>
  /** Top of the openings above each floor. */
  head?: number
  /** Panels by edge, drawn like `walls` with the letters of `finishes`. A dot is the plain wall. */
  clad?: Record<number, Picture>
  streetClad?: Picture
  usualClad?: Picture
  finishes?: Record<string, Finish>
  /** Flower boxes below the windows by edge, in the same way. */
  boxes?: Record<number, Picture>
  /** Finish beside a `P` window. */
  panel?: Finish
  rail?: Rail
  /** How far balconies stand out, with posts below them or not. */
  balcony?: [out: number, posts?: boolean]
  /** Colour of the balcony slabs, the canopies and the decks. */
  slab?: string
  bay?: [wide: number, out: number]
  /** Over the shared doors: a slab, or a small gable or a lead hood on brackets. */
  canopy?: 'slab' | 'gable' | 'hood' | 'none'
  /** Curved brick heads over passages and parking, in the finish of `lintel`. */
  arch?: boolean
  door?: string
  garageDoor?: string
  /** How far the parking runs in under the block. */
  parking?: number

  /** Number of solar panels. On slopes they are on the one nearest south. */
  solar?: number
  /** Screens and housings on a flat roof: middle, size and height. */
  plant?: [u: number, v: number, wide: number, deep: number, high: number][]
  /** Chimneys through the roof, with this many pots. */
  stacks?: [u: number, v: number, pots?: number][]
  stackWall?: Finish
  /** Small parts outside the outline, from the front left corner. In front of the block V is negative. */
  add?: ({
    type?: BlockType
    at: [left: number, right: number, front: number, back: number]
    /** Height of its floor, for a glazed box which hangs on the wall. */
    above?: number
  } & Omit<BlockOptions, 'add' | 'front' | 'fences' | 'paths'>)[]
  fences?: [kind: ItemKind, a: Vec2, b: Vec2, height?: number, colour?: string][]
  /**
   * Ways from the doors to the street. By default each door gets one straight out, or none where the
   * street is out of reach. `false` leaves them all out.
   */
  paths?: Vec2[][] | false
  /** Cut the flags to meet across each turn of a continuous walk. */
  mitrePaths?: boolean
}

export type BlockType =
  | 'courtFlats'
  | 'gardenCourt'
  | 'mansardFlats'
  | 'councilFlats'
  | 'deckFlats'
  | 'cityFlats'
  | 'boxFlats'
  | 'slopeFlats'
  | 'studentRooms'
  | 'store'
  | 'oriel'
export type BlockRow = [id: string, type: BlockType, changes?: BlockOptions]

const dark = '#3b3f43'
const base: BlockOptions = {
  roof: 'gable',
  overhang: 0.3,
  wall: 'gault:#c9b07f',
  cover: 'slate:#5a5e63',
  trim: '#e9e8e1',
  gutter: '#2b2d2f',
  frame: '#f0efea',
  glazing: 'plain',
  pitch: 3.3,
  street: ['wJw', 'wDw'],
  usual: ['w'],
  rail: 'bars',
  canopy: 'slab',
}

// Forms and colours follow photographs of these estates.
//   Winstanley Court, 2014 https://www.geograph.org.uk/photo/3991022
//   St Matthew's Gardens, 2026 https://www.geograph.org.uk/photo/8287672
//   Timber Works, 2022 https://www.geograph.org.uk/photo/7109746
//   Pym Court, 2016 https://www.geograph.org.uk/photo/4803289
export const blockTypes: Record<BlockType, BlockOptions> = {
  /** Pale brick flats of about 1995, red bands, white gables over some bays and a small porch. */
  courtFlats: {
    ...base,
    floors: 3,
    eaves: 8.4,
    ridge: 11.4,
    cover: 'concrete:#5d544c',
    lintel: 'brick:#97543f',
    bands: [
      [2.95, 0.15, 'brick:#97543f'],
      [5.6, 0.15, 'brick:#97543f'],
    ],
    canopy: 'gable',
    arch: true,
    gablePosts: true,
    street: ['wWw', 'wDw'],
    sizes: { W: [1.8, 1.3, 3] },
  },
  /** Hipped blocks round a garden, about 2000. Pale brick, bays, tall windows with railings. */
  gardenCourt: {
    ...base,
    floors: 3,
    eaves: 8.7,
    ridge: 11.9,
    roof: 'hip',
    overhang: 0.45,
    glazing: 'top',
    sill: '#e9e6dc',
    street: ['wCJw', 'wCDw'],
    usual: ['Jw', 'ww'],
    rail: '#2b2e31',
    slab: '#6b7074',
    canopy: 'hood',
  },
  /** The same estate with steep slates and white dormers over the brick floors. */
  mansardFlats: {
    ...base,
    floors: 2,
    eaves: 5.9,
    ridge: 9.4,
    roof: 'mansard',
    knee: [2.3, 0.8],
    overhang: 0.18,
    dormers: [3.3, 1, 1.25],
    dormerWall: 'board:#5f6468',
    glazing: 'top',
    sill: '#e9e6dc',
    slab: '#6b7074',
    canopy: 'hood',
    street: ['ww', 'wD'],
  },
  /** Council flats of about 1960 to 1980. Plain brick, wide windows and a low roof. */
  councilFlats: {
    ...base,
    floors: 3,
    eaves: 8,
    ridge: 9.9,
    wall: 'brick:#a9785a',
    cover: 'concrete:#5b4d44',
    street: ['WsW', 'WDW'],
    usual: ['W'],
    sizes: { W: [2.1, 1.25, 3] },
    trim: '#e6e4dc',
    gutter: '#d9d7cf',
  },
  /** The same years with the front doors on decks along the back or the front. */
  deckFlats: {
    ...base,
    floors: 3,
    eaves: 8.1,
    ridge: 8.1,
    roof: 'flat',
    parapet: 0.25,
    wall: 'brick:#a7765a',
    street: ['A'],
    usual: ['W'],
    pitch: 4.2,
    rail: '#5c6165',
    sizes: { W: [2.1, 1.25, 3] },
    slab: '#b9b5ab',
  },
  /** Brick flats of about 2015 to 2022. Flat roof, dark frames, balconies stacked above each other. */
  cityFlats: {
    ...base,
    floors: 4,
    eaves: 12.2,
    ridge: 12.2,
    roof: 'flat',
    parapet: 0.6,
    wall: 'gault:#b9a385',
    trim: '#8f8d88',
    frame: dark,
    sill: '#54585b',
    street: ['FBPF', 'FFDF'],
    usual: ['FP'],
    panel: 'brick:#8d7a66',
    rail: 'bars',
    balcony: [1.5],
    slab: '#4a4d50',
    sizes: { F: [1.15, 2.1, 1] },
  },
  /** Brick below, render or boards above and a glazed top storey set back. About 2000 to 2015. */
  boxFlats: {
    ...base,
    floors: 3,
    eaves: 8.6,
    ridge: 8.6,
    roof: 'flat',
    parapet: 0.35,
    wall: 'render:#e6e3d8',
    base: 'brick:#a5664c',
    trim: '#8c9093',
    frame: '#50565a',
    street: ['BFgw', 'wFDw'],
    usual: ['wF'],
    rail: 'glass',
    balcony: [1.4, true],
    slab: '#d9d8d2',
    top: { back: 1.6, high: 2.7, wall: 'zinc:#6d7478', usual: ['F'], overhang: 0.4 },
  },
  /** One slope or a butterfly over brick and metal, about 2005 to 2015. */
  slopeFlats: {
    ...base,
    floors: 3,
    eaves: 8.2,
    ridge: 10,
    roof: 'mono',
    overhang: 0.35,
    wall: 'gault:#c5a373',
    cover: 'zinc:#7c8286',
    trim: '#6a7074',
    gutter: '#5d6266',
    frame: dark,
    street: ['wJw', 'wDw'],
    usual: ['Jw', 'ww'],
    rail: '#4a4d50',
  },
  /** Student rooms: many equal tall windows, each with a panel. */
  studentRooms: {
    ...base,
    floors: 4,
    eaves: 11.6,
    ridge: 11.6,
    roof: 'flat',
    parapet: 0.5,
    wall: 'brick:#a5694f',
    trim: '#8f9294',
    frame: dark,
    pitch: 2.9,
    street: ['PPPg', 'XXXD'],
    usual: ['P'],
    panel: 'zinc:#7b8285',
    sizes: { P: [0.95, 1.9, 1] },
  },
  /** Bin and cycle stores, garages and plant rooms. */
  store: {
    ...base,
    floors: 1,
    eaves: 2.6,
    ridge: 2.6,
    roof: 'flat',
    parapet: 0,
    overhang: 0.12,
    street: ['L'],
    usual: ['.'],
    door: '#6d7276',
    canopy: 'none',
    paths: false,
  },
  /** Glazed box on the wall over a door or a passage, for `add` with `above`. */
  oriel: {
    ...base,
    floors: 1,
    eaves: 5.2,
    ridge: 5.2,
    roof: 'flat',
    parapet: 0,
    overhang: 0.1,
    wall: 'board:#e9e8e1',
    street: ['X'],
    usual: ['.'],
    canopy: 'none',
    paths: false,
  },
}

export function resolveBlock(type: BlockType, changes: BlockOptions = {}): BlockOptions {
  const from: BlockOptions = blockTypes[type]
  if (!from) throw new Error('There is no type of block ' + type)
  const result = { ...from, ...changes }
  // The roof keeps its height when only the walls change.
  if (changes.eaves !== undefined && changes.ridge === undefined)
    result.ridge = changes.eaves + from.ridge! - from.eaves!
  for (const key of ['sizes', 'finishes'] as const)
    if (from[key] && changes[key]) Object.assign(result, { [key]: { ...from[key], ...changes[key] } })
  return result
}
