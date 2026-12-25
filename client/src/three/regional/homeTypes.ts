import { estateTypes } from './homeEstateTypes'
import { villaTypes, type Dormer, type VillaOptions } from './homeVillaTypes'
import { terraceTypes, withCoat, type TerraceOptions } from './homeTerraceTypes'

// Suburban homes as plain data. Navigation reads this file too, so keep it
// free of rendering code. Left and right are seen from the street, facing the
// house. Heights are metres above the ground at the house and colours are the
// colour seen in flat daylight. The painter allows for the material scan.

type Hex = `#${string}`
/**
 * `board` is smooth painted boarding, `plank` rough upright boards with open joints, `zinc` metal with
 * seams and `painted` brickwork under paint.
 */
type Walling = 'brick' | 'gault' | 'render' | 'dash' | 'tile' | 'board' | 'plank' | 'zinc' | 'painted'
type Roofing = 'plain' | 'concrete' | 'pantile' | 'slate' | 'felt' | 'zinc'
/** A wall finish with an optional colour: `dash:#b9a98c`. */
export type Finish = Walling | `${Walling}:${Hex}`
/** A roof covering with an optional colour: `plain:#69554d`. */
export type Cover = Roofing | `${Roofing}:${Hex}`
export type End = 'hip' | 'half' | 'gable'
export type WingRoof =
  /** Slopes down and away from the house. */
  | 'lean'
  /** Ridge running away from the house. */
  | 'gable'
  /** Gables at both ends of a ridge along the street. */
  | 'cross'
  | 'hip'
  /** One slope down from the party side, as on a shared Victorian outrigger. */
  | 'shed'
  | 'flat'
export type Wing =
  /** Height of a flat roof. */
  | number
  | [eaves: number, ridge: number, roof?: WingRoof]
  | {
      eaves: number
      ridge?: number
      roof?: WingRoof
      wall?: Finish
      cover?: Cover
      /** Colour of the framing in the front gable of this part, above its eaves. */
      timber?: Hex
      /** Clear height of a passage underneath. */
      open?: number
      /** Timber posts under the edge of an open part, as in a carport. */
      posts?: boolean
      /** Conservatory. */
      glazed?: boolean
      /** Up-and-over door towards the street. */
      garage?: boolean
      /** Colour of every door in this part. The entrance follows the front door by default. */
      paint?: Hex
      /** Edge of the roof or coping of a free-standing wall. */
      trim?: Hex
      /** Doors and windows of single walls. The other walls get their own. */
      walls?: Partial<Record<Face, WallPlan>>
    }
export type Face = 'front' | 'left' | 'right' | 'rear'
/** Openings of one wall. Places run from 0 at its left end to 1 at its right, seen from outside. */
export type WallPlan = {
  lower?: Window[]
  upper?: Window[]
  /** Windows in the gable, above the eaves. Their heads follow the slope unless they are named. */
  gable?: Window[]
  /** Centre of a door. */
  door?: number
  /** Bay on an end wall of the main block, centred at `at`. It cannot have a gable. */
  bay?: Partial<Bay>
  /** White name board: lettering, centre along the wall, height of its middle, width and ink. */
  board?: [text: string, at: number, y: number, wide: number, ink: Hex]
}
export type Bay = {
  shape: 'canted' | 'square' | 'bow'
  storeys: 1 | 2
  wide: number
  out: number
  /**
   * `flat` lies under the eaves on a tall bay. `hood` is one flat slab over the bay. `roof` carries
   * the main slope down over a tall bay, and over both where two of them meet at a party wall.
   */
  top: 'flat' | 'hip' | 'gable' | 'parapet' | 'battlement' | 'hood' | 'roof' | 'turret'
  /** Height of a turret over the eaves. 1.7 m by default. */
  rise?: number
  /** Cornice over the lower windows and panels in the stone between the floors. */
  moulded?: boolean
  /** Small roof over the lower windows of a tall bay, in the tiles of the house. */
  skirt?: boolean
  /** Bay of solid brick with a window in each side, in place of glazing from corner to corner. */
  walls?: Finish
  /** Panel between the floors. Follows the upper wall by default. */
  apron?: Finish
  /** Below the ground-floor window. Follows the lower wall by default. */
  base?: Finish
  /** Lights across the front. */
  lights?: number
  /** Width of the stone piers at the corners and between two narrow sashes in front. For `sash` glazing. */
  pier?: number
  /** Centre, from 0 at the door end to 1 at the far end. Default: against the far wall. */
  at?: number
  /** Face of a gable over the bay. */
  gable?: Finish
  /** Colour of a parapet and the plain parts of a stone bay. */
  paint?: Hex
  /** Piers and heads in brick instead of stone. For the terraces with `thrift`. */
  brick?: Finish
  /** A second one at the same distance from the other end. */
  twin?: boolean
  /** Sunk discs in a row on the parapet. */
  roundels?: boolean
}
/**
 * Centre from 0 at the door end to 1 at the far end, width in metres, lights.
 * Without lights it is a store door, or a garage door from 1.8 m wide.
 * `head` and `high` set the top and the height of one that is out of line.
 */
export type Window = [at: number, wide: number, lights?: number, head?: number, high?: number]
export type Porch =
  | 'none'
  /** Thin slab on two brackets. */
  | 'hood'
  /** Small tiled roof with its own gable. */
  | 'gable'
  /** Tiled lean-to. It runs on over a ground-floor bay. */
  | 'lean'
  /** Flat canopy over the door and the windows beside it. */
  | 'canopy'
  /** Recess behind a round brick arch. */
  | 'arch'
  /** Door in the wall under a round head with a fanlight. The ring follows `lintel`. */
  | 'round'
  | 'recess'
  /** Glazed box in front of the door. */
  | 'glazed'
  /** One flat roof on a brick wall at either side of the door. */
  | 'cheeks'
  /** Balcony with a turned balustrade over the door, level with the front of the bay. */
  | 'balcony'
export type DoorStyle =
  | 'panel'
  | 'half'
  | 'fan'
  | 'tall'
  /** Two long panels under a fanlight. For the terraces with `thrift`. */
  | 'long'
  | 'plank'
  | 'garage'
  /** Coloured leaded glass over two panels. */
  | 'stained'
  /** No door in the front wall. The way in is at the side, off a passage or in a front extension. */
  | 'none'
export type Edging =
  | 'hedge'
  | 'fence'
  | 'picket'
  | 'wall'
  | 'rail'
  /** Clipped privet over a low brick wall. */
  | 'privet'
  /** Dark posts with three open boards. */
  | 'ranch'
  /** Low loose shrubs behind the footway. */
  | 'beds'
  | 'open'
  | 'none'
  /** No garden. The pavement runs up to the wall. */
  | 'paved'

type Extra = VillaOptions & TerraceOptions
export type HomeOptions = Extra & {
  /** Front edge in the original outline, or its first and last edge on a stepped front. */
  edge?: number | [first: number, last: number]
  eaves?: number
  ridge?: number
  /** Absolute eaves and ridge above the Cam. Takes the place of eaves and ridge. */
  levels?: [eaves: number, ridge: number]
  floors?: number
  /** From the front to the back of the main roof. Anything deeper follows `rear`. */
  depth?: number
  /** Extent of the main roof across the front. Anything outside follows `side`, 2.5 m high by default. */
  main?: [from: number, to: number]
  /** Finish of each free end, or left and right. Party walls are never hipped. */
  roof?: End | [left: End, right: End]
  /** Ridge along the street, one across the whole pair, or one across each home. */
  ridges?: 'along' | 'across' | 'each'
  /** Distance of the ridge from the front, where the slopes differ. */
  ridgeAt?: number
  /** Flat top over a deep plan. The slopes run in this far from every side. */
  crown?: number
  rearEaves?: number
  /**
   * Mansard: height of the steep lower slope over the eaves, and how far in from the wall it ends.
   * With `ridgeAt` or `rearEaves` only the front has one, and a plain slope runs down behind.
   */
  knee?: [up: number, within: number]
  /** One slope, highest at this side. A `left` or `right` one has each home under its own roof. */
  mono?: 'front' | 'rear' | 'left' | 'right'
  /** Height of the wall above a flat roof. Its coping takes the colour of `trim`. */
  parapet?: number
  /** Party and end walls raised above the tiles, with a coping in this colour. */
  upstand?: Hex
  cover?: Cover
  /** Hip and ridge tiles. */
  crest?: Hex
  overhang?: number
  trim?: Hex
  gutter?: Hex
  /** Downpipes. They follow the gutter by default. */
  pipe?: Hex
  /**
   * `stack` leaves out the pipe between two homes unless a chimney stands on their party wall.
   * `corner` keeps to the free end of the house instead.
   */
  pipes?: 'stack' | 'corner'
  /**
   * What stands on the outline behind and beside the main roof: one wing, or slices behind each
   * other as [depth, wing]. `false` leaves open ground. Parts under `add` still stand on it.
   */
  rear?: Wing | false | [deep: number, wing: Wing | false][]
  side?: Wing | false
  front?: Wing
  /** Metres which the home really stands behind its outline. It ends at `depth`. */
  setBack?: number
  /** Square off an outline with a set-back which is not there. */
  fill?: boolean
  /** Metres which the house runs on past the left and right end of an old outline. */
  stretch?: [left: number, right: number]
  /**
   * Pieces the outline lacks: left, right, front and back in metres from the front left corner.
   * Where two homes add half of one piece each, `under` is the left and right end of its whole roof.
   */
  add?: {
    at: [left: number, right: number, front: number, back: number]
    wing: Wing
    under?: [left: number, right: number]
  }[]
  wall?: Finish
  /** First floor, above `split`. */
  upper?: Finish
  split?: number
  /** End walls and rear. Follow the front by default. */
  sides?: Finish
  quoins?: Finish
  /** Party wall which has quoins on the front as well. */
  quoinsAt?: 'left' | 'right'
  /** String courses, by default at the first floor and the upper sills. `bandAt` names their heights. */
  band?: Finish
  bandAt?: number[]
  /** Leave the courses off the end walls. */
  bandOn?: 'front'
  /** Height of one course. Two courses of bricks by default. */
  bandHigh?: number
  /** Painted foot of the walls. */
  plinth?: Finish
  /** Course of small brick blocks under the front eaves. */
  dentil?: Finish
  /** Panel under each upper window wider than `panelFrom`, 1.5 m by default. */
  panels?: Finish
  panelFrom?: number
  door?: number
  doorStyle?: DoorStyle
  paint?: Hex
  porch?: Porch
  /** Foot of a glazed porch. */
  porchBase?: Finish
  /** Colour of a slab, or the covering of a tiled roof over a door or a bay. */
  hood?: Hex | Cover
  /** Open passage beside the door: centre as for a window, width and shape. Over 2 m it is a parking bay. */
  passage?: [at: number, wide: number, shape?: 'arch']
  bay?: Bay
  lower?: Window[]
  upperWindows?: Window[]
  /** Windows in a gable over the front, above the eaves. Their heads follow the slope unless they are named. */
  gableWindows?: Window[]
  /** Doors, windows and bays of the other walls of the main block. */
  walls?: Partial<Record<'left' | 'right' | 'rear', WallPlan>>
  /** Heights of the ground and upper windows. */
  tall?: [lower: number, upper: number]
  /** Tops of the ground and first-floor windows. The upper ones follow the eaves up to 5.75 m. */
  heads?: [lower: number, upper: number]
  glazing?: 'mixed' | 'top' | 'plain' | 'bars' | 'sash'
  frame?: Hex
  sill?: Hex
  /** Heads of the window openings. */
  lintel?: Finish
  /** The head of the windows over the front door too. Two doors side by side share a flat one. */
  doorLintel?: boolean
  /** A head of its own over the front door, in one line from the bay to the party wall. */
  doorHead?: Finish
  /** Bricks toothed into the wall down both sides of the front windows. */
  jambs?: Finish
  /** Heads with a gentle arch along their top. */
  camber?: boolean
  /** Block at the top of the ring over a `round` door. */
  keystone?: boolean
  /** `far` is the end away from the door. */
  stack?: 'far' | 'door' | 'both' | 'middle' | 'none'
  pots?: number
  /** From a free end wall to the middle of its stack. */
  stackIn?: number
  /** Length of the stacks, which follows the pots by default. */
  stackLong?: number
  /** From the ridge to the top of the bricks. */
  stackHigh?: number
  stackWall?: Finish
  stackBand?: Finish
  /** `lights` are two roof lights near the ends of the front slope. */
  loft?: ('box' | 'light' | 'lights' | 'solar' | 'dormer')[]
  /**
   * Dormers in the front slope. Boxes of a newer house are given like the windows below: `head` is the
   * top of the glass, in a mansard by default just below the bend. An object is an older one with a
   * pitched roof of its own.
   */
  dormers?: (Window | Dormer)[]
  dormerRoof?: 'flat' | 'gable'
  dormerWall?: Finish
  /** Railing in front of every upper window which reaches its floor, 1.85 m high or more. */
  juliet?: 'glass' | 'bars' | Hex | `glass:${Hex}`
  /** Panels on the front wall: centre as for a window, width, bottom, top and finish. Windows stay open. */
  patches?: [at: number, wide: number, low: number, high: number, finish: Finish][]
  /** Centres of the roof lights from the left of the front, where `loft` has other places or numbers. */
  roofLights?: number[]
  garden?: Edging
  /** Between two front gardens. A board fence beside walls and railings, otherwise as `garden`. */
  divider?: Exclude<Edging, 'open' | 'none' | 'paved'>
  /**
   * Boundary down each open side, also beside an open front. At a corner it runs to the back of
   * the house, or to its front where the end wall stands at the footway.
   */
  flank?: Exclude<Edging, 'open' | 'none' | 'paved'>
  /**
   * Side drive, front parking or a path only. `full` paves the whole front and
   * `garage` leads to a garage in front of the house. The paving is picked by ID unless it is named.
   */
  drive?: 'side' | 'front' | 'full' | 'garage' | 'none'
  paving?: 'block' | 'gravel' | 'concrete' | 'tarmac' | 'flags' | 'tiles'
  /** Brick of a front wall, also below a railing. The ID picks gault or red where it is not named. */
  gardenWall?: Finish
  /** Front boundary and drive picked by ID where the row and the home name neither. */
  mix?: [garden: Edging, drive: 'side' | 'front' | 'none'][]
  /** Tall screen across the side passage. `some` lets the ID decide. */
  screen?: boolean | 'some'
  bins?: boolean
  /**
   * Boundaries anywhere around the home, 1.8 m high unless named. Both ends are in metres from the
   * front left corner. The colour is for boards and for the coping of a wall.
   */
  fences?: [
    kind: 'hedge' | 'fence' | 'picket' | 'wall' | 'rail',
    from: [u: number, v: number],
    to: [u: number, v: number],
    high?: number,
    colour?: Hex,
  ][]
  /** From the road axis to the front boundary, where the way has an unusual footway. */
  footway?: number
  /**
   * From the road axis to the back of the footway, where a verge lies between the two. Paths and
   * drives run on over the verge, and so does a drive to each garage added in front of the house.
   */
  crossing?: number
  /** Depth of the front garden where no street runs along the front, as at a bend. */
  plot?: number
  /** Street in front of the home, where it differs from the study. Any way of that name will do. */
  road?: string
}

/** Changes to one home. `bay` can name just the properties that differ. `false` takes away what the type has. */
export type HomeChange = Omit<HomeOptions, 'bay' | 'quoins'> & {
  bay?: Partial<Bay> | false
  quoins?: Finish | false
  /** Party lines in an outline with several homes, in metres from its left end. */
  at?: number[]
  /** Changes to single homes in an outline with several, counted from 0 at the left. */
  each?: Record<number, HomeChange>
}
/** One building. Doors: `L`, `R` or `C`. `RLRL` puts four homes in one outline. */
export type Home = [id: string, doors?: string, change?: HomeChange]
export type HomeRow = HomeChange & { type: HomeType; homes: Home[] }

const pale = 'gault:#cdb98c'
const weathered = 'gault:#b7a37a'
const red = 'brick:#8d6351'
const brown = 'plain:#57483d'
const slate = 'slate:#66686c'
const cantedTall: Bay = { shape: 'canted', storeys: 2, wide: 2.6, out: 0.6, top: 'flat', lights: 3 }
const cantedLow: Bay = { shape: 'canted', storeys: 1, wide: 2.3, out: 0.6, top: 'flat', lights: 3 }

const base: HomeOptions = {
  roof: 'gable',
  ridges: 'along',
  overhang: 0.24,
  trim: '#e9e8e1',
  gutter: '#dedcd5',
  wall: red,
  cover: brown,
  porch: 'none',
  doorStyle: 'half',
  glazing: 'mixed',
  frame: '#f0efea',
  tall: [1.35, 1.2],
  stack: 'none',
  pots: 4,
  garden: 'hedge',
  drive: 'none',
}
// Hedges and timber line these streets. A brick wall is rare.
const councilGardens: HomeOptions['mix'] = [
  ['hedge', 'none'],
  ['hedge', 'front'],
  ['fence', 'front'],
  ['hedge', 'none'],
  ['picket', 'none'],
  ['fence', 'none'],
  ['hedge', 'front'],
  ['wall', 'front'],
]

const semi: HomeOptions = {
  ...base,
  roof: 'hip',
  glazing: 'top',
  stack: 'far',
  stackWall: pale,
  stackBand: red,
  pots: 5,
  garden: 'wall',
  drive: 'side',
  mix: [
    ['wall', 'side'],
    ['hedge', 'side'],
    ['open', 'front'],
    ['wall', 'front'],
    ['fence', 'side'],
  ],
  screen: 'some',
}
const radegund: HomeOptions = {
  ...semi,
  eaves: 5.1,
  ridge: 7.9,
  depth: 7,
  cover: 'plain:#5a4a40',
  crest: '#69493c',
  wall: red,
  upper: 'dash:#a69477',
  split: 2.72,
  sides: pale,
  quoins: red,
  bay: { ...cantedTall, base: red },
  porch: 'arch',
  doorStyle: 'half',
  upperWindows: [[0.17, 0.95, 1]],
}
const gault: HomeOptions = {
  ...base,
  eaves: 5.9,
  ridge: 7.7,
  overhang: 0.16,
  cover: slate,
  crest: '#5e5f62',
  wall: weathered,
  trim: '#e3dfd2',
  gutter: '#2f3132',
  glazing: 'sash',
  frame: '#eceae0',
  sill: '#dcd6c4',
  lintel: 'render:#dcd6c6',
  tall: [1.65, 1.6],
  doorStyle: 'panel',
  stack: 'far',
  stackWall: weathered,
  pots: 6,
  garden: 'wall',
  bay: { ...cantedLow, top: 'hip', base: 'render:#e6e3d8', apron: 'render:#e6e3d8' },
  upperWindows: [
    [0.2, 0.72, 1],
    [0.7, 1.3, 2],
  ],
}
const postWar: HomeOptions = {
  ...base,
  eaves: 5.4,
  ridge: 7.3,
  cover: 'concrete:#5d4a40',
  crest: '#574840',
  wall: 'brick:#94614d',
  porch: 'hood',
  lower: [[0.64, 2.2, 3]],
  upperWindows: [
    [0.22, 0.9, 1],
    [0.66, 2.1, 3],
  ],
  tall: [1.35, 1.2],
  garden: 'fence',
  drive: 'front',
}
const infill: HomeOptions = {
  ...postWar,
  eaves: 5.6,
  ridge: 8.3,
  cover: 'concrete:#584d4b',
  wall: 'gault:#b99f77',
  porch: 'none',
  garden: 'open',
  paving: 'block',
  gutter: '#4b4c4c',
}

/** The named types. A row can change any of these for all its homes or just for one. */
export const homeTypes = {
  // Between the wars, council and society houses.
  /** Long pale gault rows, hipped at both ends, with a box bay under a flat hood. */
  councilRow: {
    ...base,
    eaves: 5.25,
    ridge: 8.25,
    roof: 'hip',
    cover: 'plain:#4d3f35',
    crest: '#4a382f',
    wall: pale,
    bay: { shape: 'square', storeys: 1, wide: 2.05, out: 0.6, top: 'hood', lights: 2, at: 0.7 },
    hood: '#4a4642',
    pipe: '#3a3836',
    upperWindows: [
      [0.24, 1.0, 2],
      [0.72, 1.22, 2],
    ],
    doorStyle: 'tall',
    stack: 'far',
    stackWall: 'gault:#ad9a72',
    pots: 5,
    mix: councilGardens,
  },
  /** The same family without a bay. Pairs and short rows, often rendered since. */
  councilPlain: {
    ...base,
    eaves: 5.4,
    ridge: 8,
    roof: 'hip',
    cover: 'plain:#5a4a41',
    wall: 'render:#ddd5a5',
    gutter: '#2f3132',
    lower: [[0.66, 1.75, 3]],
    upperWindows: [
      [0.24, 1.0, 2],
      [0.7, 1.2, 2],
    ],
    stack: 'far',
    stackWall: pale,
    pots: 4,
    garden: 'open',
  },
  /** Rendered row under one hipped roof with tall splayed bays. */
  renderedRow: {
    ...base,
    eaves: 5.1,
    ridge: 8.3,
    roof: 'hip',
    wall: 'render:#e6e5d5',
    sides: 'gault:#d3b988',
    quoins: red,
    glazing: 'top',
    bay: { ...cantedTall, wide: 2.35, out: 0.5 },
    upperWindows: [[0.18, 0.75, 1]],
    stack: 'far',
    stackWall: pale,
    stackBand: red,
    porch: 'recess',
  },
  /** Row of canted bays, each under a small tiled roof. */
  hoodedRow: {
    ...base,
    eaves: 5.2,
    ridge: 8,
    roof: 'hip',
    wall: red,
    upper: 'dash:#b3a083',
    split: 2.75,
    quoins: red,
    glazing: 'top',
    bay: { ...cantedLow, top: 'hip' },
    upperWindows: [
      [0.2, 1.05, 2],
      [0.7, 1.75, 3],
    ],
    stack: 'far',
    stackWall: red,
    pots: 4,
    garden: 'wall',
  },
  /** Terrace of four with projecting bayed ends and several stacks. */
  rowOfFour: {
    ...semi,
    eaves: 5.4,
    ridge: 8,
    cover: 'plain:#7b5140',
    wall: 'brick:#8c5e4e',
    stackWall: red,
    bay: { ...cantedTall, base: 'render:#ebe9e1', apron: 'render:#ebe9e1' },
    lower: [],
    upperWindows: [[0.2, 0.95, 1]],
    porch: 'none',
    screen: false,
  },

  // Between the wars, private semis.
  /** Hipped semi with a tall canted bay and an arched porch. */
  baySemi: radegund,
  /** The same house with a small steep gable over each bay. */
  gabletSemi: {
    ...radegund,
    ridge: 8.1,
    depth: 7.3,
    bay: { ...cantedTall, base: red, top: 'gable', gable: 'render:#e8e4d6' },
  },
  /**
   * Pair with a hipped wing coming forward at each outer end. The door is in the
   * recess, so the letter names the end beside the party wall.
   */
  wingPair: {
    ...radegund,
    stack: 'door',
    ridge: 8.2,
    depth: undefined,
    wall: red,
    upper: pale,
    bay: undefined,
    porch: 'none',
    front: [5, 6.5, 'hip'],
    lower: [],
    upperWindows: [[0.18, 0.7, 1]],
    glazing: 'top',
  },
  /** Hipped semi with tile-hung bays between the windows. */
  tiledSemi: {
    ...semi,
    eaves: 5.3,
    ridge: 8.2,
    cover: 'plain:#76503f',
    wall: 'brick:#90604e',
    bay: { ...cantedTall, apron: 'tile:#8d4f3b' },
    porch: 'gable',
    stackWall: red,
    upperWindows: [[0.18, 0.95, 1]],
  },
  /** Hipped semi in pale brick with red corners and a ground-floor bay. */
  quoinedSemi: {
    ...semi,
    eaves: 5.7,
    ridge: 8.3,
    wall: 'gault:#c8b384',
    quoins: 'brick:#985c4a',
    cover: 'plain:#7a5140',
    crest: '#a4523c',
    bay: { ...cantedLow, shape: 'square', wide: 2.5, lights: 4 },
    porch: 'hood',
    doorStyle: 'panel',
    paint: '#8e2f2b',
    upperWindows: [
      [0.2, 0.8, 1],
      [0.68, 1.9, 3],
    ],
    paving: 'block',
  },
  /** Rendered semi with a ground-floor bay. */
  paleSemi: {
    ...semi,
    eaves: 5.4,
    ridge: 8.2,
    wall: 'render:#e5e1d3',
    stackWall: red,
    pots: 4,
    bay: { ...cantedLow },
    porch: 'hood',
    upperWindows: [
      [0.24, 0.95, 2],
      [0.72, 1.05, 2],
    ],
  },
  /** Rendered or red-brick semi with a bay through both floors. */
  tallBaySemi: {
    ...semi,
    eaves: 5.4,
    ridge: 8.3,
    wall: 'render:#e8e6dc',
    quoins: red,
    stackWall: red,
    pots: 4,
    bay: { ...cantedTall },
    porch: 'arch',
    upperWindows: [[0.18, 0.95, 1]],
  },
  /** Detached version, hipped all round. */
  detached: {
    ...semi,
    eaves: 5.4,
    ridge: 8.2,
    wall: 'render:#e4dfd0',
    stackWall: red,
    bay: { ...cantedLow },
    porch: 'gable',
    upperWindows: [
      [0.2, 0.9, 1],
      [0.7, 1.8, 3],
    ],
  },
  /** Hipped bungalow with a window each side of the porch. */
  bungalow: {
    ...semi,
    floors: 1,
    eaves: 2.9,
    ridge: 5.8,
    wall: 'brick:#875d4d',
    stackWall: red,
    stack: 'none',
    porch: 'arch',
    bay: undefined,
    lower: [
      [0.2, 1.9, 3],
      [0.8, 1.9, 3],
    ],
    screen: false,
    drive: 'front',
    garden: 'open',
    paving: 'gravel',
  },

  // After the war.
  /** Plain brick semi with a flat hood over the door and window. */
  postWarSemi: {
    ...postWar,
    porch: 'canopy',
    stack: 'far',
    stackWall: 'brick:#865a49',
    pots: 2,
    screen: 'some',
  },
  /** 1960s and 1970s house with a low roof and wide windows. */
  lowSemi: {
    ...postWar,
    eaves: 5.5,
    ridge: 7.1,
    wall: 'brick:#a07c6c',
    glazing: 'plain',
    garden: 'open',
    paving: 'block',
    lower: [[0.64, 2.5, 4]],
    upperWindows: [
      [0.24, 1.2, 2],
      [0.7, 2.1, 3],
    ],
  },
  /** Stepped brick terrace, boarded under the wide windows. */
  steppedRow: {
    ...postWar,
    eaves: 5.4,
    ridge: 6.9,
    wall: 'brick:#a06b55',
    panels: 'board:#dcd9cf',
    glazing: 'plain',
    porch: 'lean',
    garden: 'open',
    drive: 'front',
    paving: 'concrete',
    lower: [[0.62, 2.4, 3]],
    upperWindows: [
      [0.24, 1.3, 2],
      [0.72, 1.9, 3],
    ],
  },
  /** Mottled buff estate terrace with a store beside the door. */
  estateRow: {
    ...postWar,
    eaves: 5.4,
    ridge: 6.9,
    cover: 'pantile:#4a413d',
    gutter: '#232424',
    trim: '#2d2c2b',
    wall: 'gault:#aea08b',
    sill: '#7c4236',
    glazing: 'plain',
    porch: 'none',
    door: 2.3,
    lower: [
      [0.12, 0.75, 0],
      [0.74, 1.6, 2],
    ],
    upperWindows: [
      [0.15, 0.6, 1],
      [0.5, 0.65, 1],
      [0.8, 0.65, 1],
    ],
    garden: 'open',
    drive: 'none',
  },
  /** Flat-roofed or plain blocks of flats on three floors. */
  flats: {
    ...postWar,
    floors: 3,
    eaves: 8.4,
    ridge: 8.4,
    cover: 'felt',
    wall: 'gault:#a98c69',
    porch: 'hood',
    glazing: 'mixed',
    lower: [
      [0.12, 1.8, 3],
      [0.34, 1.2, 2],
      [0.66, 1.2, 2],
      [0.88, 1.8, 3],
    ],
    upperWindows: [
      [0.12, 1.8, 3],
      [0.34, 1.2, 2],
      [0.66, 1.2, 2],
      [0.88, 1.8, 3],
    ],
    garden: 'none',
    drive: 'none',
  },
  /** Low bungalow with a shallow roof and an open lawn. */
  lowBungalow: {
    ...postWar,
    floors: 1,
    eaves: 2.8,
    ridge: 4.3,
    wall: 'brick:#987060',
    lower: [
      [0.42, 0.9, 1],
      [0.73, 2, 3],
    ],
    upperWindows: [],
    porch: 'recess',
    garden: 'open',
    drive: 'none',
  },

  // Late twentieth century and later.
  /** Buff brick house with red bands and a tiled porch. */
  buffHouse: {
    ...infill,
    eaves: 5.2,
    ridge: 7.6,
    cover: 'pantile:#7a4a3a',
    wall: 'gault:#c9ae7c',
    band: red,
    lintel: red,
    frame: '#4a3a30',
    trim: '#4d3f35',
    gutter: '#3a302a',
    porch: 'gable',
    paint: '#4a3428',
    doorStyle: 'plank',
    lower: [[0.66, 1.25, 2]],
    upperWindows: [
      [0.22, 0.65, 1],
      [0.68, 1.2, 2],
    ],
  },
  /** Brick infill with plain gables. */
  infill,
  /** Tall pale brick town house with small-paned windows. */
  townHouse: {
    ...infill,
    eaves: 6.7,
    ridge: 9.1,
    cover: 'slate:#5d6066',
    wall: 'gault:#cbb68e',
    glazing: 'bars',
    gutter: '#242526',
    lintel: 'render:#d9d2bf',
    sill: '#d4ccb8',
    heads: [2.2, 4.95],
    tall: [1.4, 1.35],
    lower: [[0.66, 1.15, 2]],
    upperWindows: [
      [0.24, 0.95, 2],
      [0.7, 0.95, 2],
    ],
    loft: ['light'],
    doorStyle: 'panel',
  },
  /** New flats and houses under steep plain gables with dark frames. */
  newGabled: {
    ...infill,
    eaves: 5.6,
    ridge: 9.6,
    cover: 'slate:#6a6d72',
    wall: 'gault:#c3b190',
    frame: '#3b3f43',
    glazing: 'plain',
    trim: '#45484b',
    porch: 'recess',
    loft: ['light'],
  },

  // Before 1914.
  /** Gault terrace straight off the pavement. */
  flatFront: {
    ...gault,
    eaves: 5.6,
    ridge: 8.4,
    bay: undefined,
    garden: 'none',
    lower: [[0.68, 1.35, 2]],
  },
  /** Gault terrace with a ground-floor bay. Set `top` to `parapet` or `flat` for the other local forms. */
  gaultBay: gault,
  /** Gault terrace with a hipped bay through both floors. */
  gaultTallBay: {
    ...gault,
    bay: { ...cantedTall, wide: 2.2, top: 'hip', base: 'render:#e6e3d8', apron: 'gault:#a8946d' },
    upperWindows: [],
    garden: 'hedge',
  },
  /** Gault terrace with one red-tiled roof over the bay and the door. */
  gaultHood: {
    ...gault,
    eaves: 5.1,
    ridge: 7.8,
    hood: 'plain:#8c4a37',
    porch: 'lean',
    bay: { ...cantedLow, wide: 2.1, top: 'flat', base: 'render:#e6e3d8' },
  },
  /** Older cottage pair. */
  cottage: {
    ...gault,
    eaves: 5.6,
    ridge: 7.9,
    wall: 'render:#e6e3da',
    lintel: undefined,
    bay: undefined,
    glazing: 'plain',
    lower: [[0.66, 1.1, 2]],
    upperWindows: [
      [0.26, 0.75, 2],
      [0.74, 0.75, 2],
    ],
    tall: [1.15, 1.05],
    garden: 'fence',
    pots: 2,
  },

  // Since about 1980, with mansards, dormers, metal roofs and parapets.
  ...estateTypes,

  // Edwardian villas, and houses with front gables between the wars.
  ...villaTypes,

  // Terraces of Petersfield and Romsey.
  ...terraceTypes,

  // Small buildings in gardens and yards.
  garage: {
    ...base,
    floors: 1,
    eaves: 2.35,
    ridge: 2.35,
    cover: 'felt',
    wall: 'brick:#8f6555',
    doorStyle: 'garage',
    lower: [],
    upperWindows: [],
    garden: 'none',
  },
  shed: {
    ...base,
    floors: 1,
    eaves: 1.9,
    ridge: 2.4,
    cover: 'felt:#4d4a46',
    wall: 'board:#6d5641',
    trim: '#5b4735',
    gutter: '#5b4735',
    frame: '#5b4735',
    doorStyle: 'plank',
    paint: '#6d5641',
    overhang: 0.1,
    lower: [],
    upperWindows: [],
    garden: 'none',
  },
} satisfies Record<string, HomeOptions>
export type HomeType = keyof typeof homeTypes

/** A bay given only by what differs from another one. */
export const fullBay = (from: Bay | undefined, change: Partial<Bay>): Bay => ({
  ...cantedLow,
  ...from,
  ...change,
})
/** Later changes win. A partial bay keeps the rest of the type's bay. */
export function resolve(type: HomeType, ...changes: (HomeChange | undefined)[]): HomeOptions {
  let result: HomeOptions = homeTypes[type]
  for (const change of changes) {
    if (!change) continue
    const { bay, quoins = result.quoins, at: _at, each: _each, ...rest } = change
    const known = Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== undefined))
    result = {
      ...result,
      ...known,
      quoins: quoins || undefined,
      bay: bay === false ? undefined : bay ? fullBay(result.bay, bay) : result.bay,
    }
  }
  return withCoat(result)
}
