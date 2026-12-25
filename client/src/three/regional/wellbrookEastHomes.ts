import type { Feature } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { garageDoor, type P3 } from './placeParts'
import {
  arch,
  buff,
  casement,
  door,
  dormer,
  downpipe,
  facing,
  gardenDoors,
  leaf,
  roof,
  slopeLength,
  tile,
  tiled,
  tileWarm,
  white,
} from './wellbrookParts'

// Homes round the north-east arm of Wellbrook Way. See places/wellbrookEast.ts
// for the sources. All frames have +Z towards the street and y = 0 at the floor.

type Finish = { brick?: string; tiles?: string }
type Range = Finish & {
  /** Half width along the ridge and half depth across it. */
  w: number
  d: number
  eaves: number
  ridge: number
  /** Tile overhang at the left and right gable. */
  verges?: [number, number]
}
type Entry = { paint?: string; style?: 'flat' | 'leanTo' }
/** A pair of doors or windows is mirrored by the sign of `side`. */
type Side = -1 | 1

/** Floor above the Cam, and the lowest footing below it. */
function levels(k: Kit, site: Feature) {
  const level = foundationLevel(site)
  const base = Math.min(
    ...site.points.map((a, i) => wallProfile(a, site.points[(i + 1) % site.points.length], level, -0.12).base)
  )
  return { floor: k.scope === 'building' ? 0 : level, base }
}
/** Ground outside the current wall at local x, relative to the floor. */
const step = (k: Kit, x: number, floor: number) => (k.scope === 'building' ? 0 : k.ground(x, 0.3) - floor)

/** Four walls and a gabled roof, centred on the origin. */
function range(k: Kit, base: number, plan: Range) {
  const { w, d, eaves, brick = buff, tiles } = plan
  roof(k, { ...plan, finish: tiles })
  for (const [x, z, half, turn] of [
    [0, d, w, 0],
    [w, 0, d, 1],
    [0, -d, w, 2],
    [-w, 0, d, 3],
  ])
    k.at(x, 0, z, (turn * Math.PI) / 2, () => leaf(k, 2 * half, base, eaves, brick))
}

type Wing = { side: Side; w: number; l: number; eaves: number; ridge: number }
/**
 * Lower range at right angles behind one end of a main range, whose roof it
 * enters. The painter gets the frame of the outer long side, then its length.
 */
function wing(
  k: Kit,
  base: number,
  main: Range,
  plan: Wing,
  paint: (turn: Side, w: number, d: number) => void
) {
  const { side, w: width, l, eaves, ridge } = plan,
    half = width / 2,
    x = side * (main.w - half)
  k.at(x, 0, -main.d - l / 2, (side * Math.PI) / 2, () => {
    range(k, base, {
      ...main,
      w: l / 2,
      d: half,
      eaves,
      ridge,
      verges: side > 0 ? [0, 0.07] : [0.07, 0],
    })
    paint(side, l / 2, half)
  })
  // Close the two valleys on the back slope of the main roof.
  const rise = ridge - main.eaves,
    deep = rise / ((main.ridge - main.eaves) / main.d),
    reach = (half * rise) / (ridge - eaves)
  const a: P3 = [x, ridge, -main.d],
    b: P3 = [x, ridge, deep - main.d]
  for (const s of [-1, 1]) {
    const c: P3 = [x + s * reach, main.eaves, -main.d]
    tiled(k, s > 0 ? [a, b, c] : [b, a, c], main.tiles, slopeLength(half, ridge - eaves))
  }
  k.rod(...a, ...b, 0.085, main.tiles ?? tile, 6)
}

/** Door by one end with a wide window beside it, as in the plain rows of 2010. */
function narrowFront(k: Kit, w: number, eaves: number, floor: number, side: Side, entry: Entry) {
  const x = side * (w - 1.03),
    u = -side * w * 0.44
  door(k, x, step(k, x, floor), { ...entry, w: 1.55 })
  casement(k, u, 0.95, 1.4, 1.25)
  casement(k, u, eaves - 1.66, 1.3, 1.2, 2, '')
  casement(k, x, eaves - 1.56, 0.56, 1.1, 1, '')
}
/** Middle door between wide windows, with two slits above it. */
function doubleFront(k: Kit, w: number, eaves: number, floor: number, entry: Entry) {
  door(k, 0, step(k, 0, floor), entry)
  for (const s of [-1, 1]) {
    casement(k, s * w * 0.62, 0.95, 1.55, 1.25)
    casement(k, s * w * 0.62, eaves - 1.66, 1.5, 1.2, 2, '')
    casement(k, s * 0.95, eaves - 1.56, 0.5, 1.1, 1, '')
    downpipe(k, s * (w - 0.18), -0.3, eaves - 0.12)
  }
  k.box(w - 0.55, 0.75, 0.04, 0.5, 0.7, 0.1, white) // Meter cupboard
}
/** Television aerial on a mast at one end of the ridge. */
function aerial(k: Kit, x: number, ridge: number) {
  const steel = 'metal:#8e9293',
    top = ridge + 1.7
  k.box(x, ridge + 0.75, 0, 0.035, 1.9, 0.035, steel)
  k.box(x + 0.35, top - 0.1, 0, 1.1, 0.025, 0.025, steel)
  for (let i = 0; i < 6; i++) k.box(x - 0.12 + i * 0.19, top - 0.1, 0, 0.015, 0.015, 0.42 - i * 0.03, steel)
}
/** Garden doors, a kitchen window and bedroom windows. */
function rear(k: Kit, w: number, eaves: number, floor: number, side: Side) {
  const x = side * w * 0.42
  gardenDoors(k, x, step(k, x, floor) + 0.12, 1.75)
  casement(k, -side * w * 0.52, 1.05, 1.1, 1.05)
  for (const s of [-1, 1]) casement(k, s * w * 0.5, eaves - 1.6, 1.15, 1.15, 2, '')
}

type End = 'open' | 'blank' | 'joined'
export type Home = Finish &
  Entry & {
    /** Outline edge that faces the street. */
    front: number
    eaves: number
    ridge: number
    /** Which end the door is at. Leave out for a middle door. */
    door?: Side
    /** Homes in the same row, which share one floor and roof line. */
    row?: string[]
    /** Left and right gables: with a landing window, blank, or hidden by an equal neighbour. */
    ends?: [End, End]
    /** Depth of the main range, with a back wing at one end up to the outline. */
    depth?: number
    back?: Side
    /** End of the ridge that carries an aerial. */
    mast?: Side
    /** Attic dormers, metres from the middle of the front. */
    dormers?: number[]
  }

/** A home with a rectangular outline and its ridge along the street. */
export function home(plan: Home) {
  const { front, eaves, ridge, row, ends = ['open', 'open'], depth, back = 1 } = plan,
    { dormers = [], brick = buff, tiles = tile } = plan
  return (k: Kit, site: Feature) => {
    const { floor: own, base: low } = levels(k, site)
    const shared = region.buildings.filter(({ id }) => row?.includes(id)).map(foundationLevel)
    const lift =
      shared.length && k.scope !== 'building' ? shared.reduce((a, b) => a + b, 0) / shared.length - own : 0
    const floor = own + lift,
      base = low - lift
    k.at(0, lift, 0, 0, () =>
      facing(k, site, front, (w, full) => {
        const d = depth ? depth / 2 : full
        const [l, r] = ends.map((end) => (end === 'joined' ? 0 : 0.07))
        const main: Range = { w, d, eaves, ridge, brick, tiles, verges: [l, r] }
        k.at(0, 0, full - d, 0, () => {
          range(k, base, main)
          k.at(0, 0, d, 0, () => {
            if (plan.door) {
              narrowFront(k, w, eaves, floor, plan.door, plan)
              // One pipe on the shared wall serves both halves of a pair.
              if (plan.door > 0 || ends[1] !== 'joined')
                downpipe(k, -plan.door * (w - 0.14), base, eaves - 0.12)
            } else doubleFront(k, w, eaves, floor, plan)
          })
          for (const x of dormers)
            dormer(k, x, { d, eaves, ridge }, { style: 'gable', w: 1.2, h: 1.25, set: 1.05 })
          if (plan.mast) aerial(k, plan.mast * (w - 0.35), ridge)
          ends.forEach((end, i) => {
            const s = i ? 1 : -1
            if (end !== 'open') return
            k.at(s * w, 0, 0, (s * Math.PI) / 2, () => casement(k, s * 0.4, 3.5, 0.56, 1.05, 1))
          })
          k.at(0, 0, -d, Math.PI, () => {
            if (!depth) return rear(k, w, eaves, floor, plan.door ?? 1)
            // The wing covers one end of the back wall.
            const u = back * 1.65
            gardenDoors(k, u, step(k, u, floor) + 0.12, 2)
            for (const x of [u - 1.3, u + 1.3]) casement(k, x, eaves - 1.6, 1.15, 1.15, 2, '')
          })
          if (!depth) return
          wing(
            k,
            base,
            main,
            { side: back, w: 3.4, l: 2 * full - depth, eaves: eaves - 0.05, ridge: eaves + 1.2 },
            (s, l) =>
              k.at(s * l, 0, 0, (s * Math.PI) / 2, () => {
                casement(k, 0, 1, 1.4, 1.1)
                casement(k, 0, 3.45, 1.15, 1.15)
              })
          )
        })
      })
    )
  }
}

export type Corner = Finish &
  Entry & {
    /** Outline edge of the main range, with its middle door. */
    front: number
    /** End of the front where the low wing starts, seen from the street. */
    side: Side
    eaves: number
    ridge: number
    wing: { eaves: number; ridge: number }
  }
/**
 * L-shaped corner home, as seen at the crossroads: main range on one street and
 * a low wing with two gabled dormers along the other.
 */
export function corner(plan: Corner) {
  const { front, side, eaves, ridge, brick = buff, tiles = tile } = plan
  return (k: Kit, site: Feature) => {
    const { floor, base } = levels(k, site)
    const at = (i: number) => site.points[(front + i + 6) % 6],
      edge = (i: number) => length(at(i), at(i + 1))
    const [a, b] = [at(0), at(1)],
      w = edge(0) / 2,
      deep = edge(-side),
      long = edge(side),
      yaw = yawOf(a, b)
    const main: Range = { w, d: deep / 2, eaves, ridge, brick, tiles }
    const { d } = main,
      width = edge(2 * side)
    k.at((a[0] + b[0]) / 2 - Math.sin(yaw) * d, 0, (a[1] + b[1]) / 2 - Math.cos(yaw) * d, yaw, () => {
      range(k, base, main)
      k.at(0, 0, d, 0, () => doubleFront(k, w, eaves, floor, plan))
      k.at(side * w, 0, 0, (side * Math.PI) / 2, () => {
        const x = -side * (d - 1.35)
        casement(k, x, 0.95, 0.95, 1.25)
        casement(k, x, 3.4, 0.95, 1.2)
      })
      k.at(-side * w, 0, 0, (-side * Math.PI) / 2, () => casement(k, side * 0.3, 3.5, 0.56, 1.05, 1))
      // Back wall beside the wing.
      k.at((-side * width) / 2, 0, -d, Math.PI, () => {
        casement(k, 0, 1.05, 1.3, 1.1)
        casement(k, 0, eaves - 1.6, 1.15, 1.15, 2, '')
      })
      wing(k, base, main, { side, w: width, l: long - deep, ...plan.wing }, (s, l, half) => {
        k.at(0, 0, half, 0, () => {
          for (const x of [-l * 0.45, l * 0.45]) casement(k, x, 0.95, 0.95, 1.25)
          downpipe(k, s * (l - 0.16), base, plan.wing.eaves - 0.12)
        })
        for (const x of [-l * 0.45, l * 0.45])
          dormer(k, x, { d: half, ...plan.wing }, { style: 'gable', w: 0.92, h: 1.12, set: 0.3 })
        k.at(0, 0, -half, Math.PI, () => {
          const x = s * l * 0.3
          gardenDoors(k, x, step(k, x, floor) + 0.12, 1.75)
          casement(k, -s * l * 0.5, 1.05, 0.95, 1.05)
        })
        k.at(s * l, 0, 0, (s * Math.PI) / 2, () => casement(k, 0, 3.05, 0.8, 1, 2, arch))
      })
    })
  }
}

export type Shed = {
  /** Width and depth, then the ridge direction: along the front or from front to back. */
  w: number
  d: number
  gable?: boolean
  doors: number
  /** Ends that stand free. Others meet a taller wall. */
  open?: [boolean, boolean]
  paint?: string
}
/** Pitched garage with its doors at +Z, on level ground at y = 0. */
export function garage(k: Kit, { w, d, gable, doors, open = [true, true], paint = '#e9e7df' }: Shed) {
  const eaves = 2.55,
    base = -0.45,
    finish = { brick: buff, tiles: tileWarm }
  if (gable)
    k.at(0, 0, 0, Math.PI / 2, () =>
      range(k, base, { w: d / 2, d: w / 2, eaves, ridge: eaves + w * 0.52, ...finish })
    )
  else
    range(k, base, {
      w: w / 2,
      d: d / 2,
      eaves,
      ridge: eaves + d * 0.31,
      verges: [open[0] ? 0.07 : 0, open[1] ? 0.07 : 0],
      ...finish,
    })
  k.at(0, 0, d / 2, 0, () => {
    const bay = w / doors,
      size = Math.min(2.35, bay - 0.24)
    for (let i = 0; i < doors; i++) garageDoor(k, (i + 0.5) * bay - w / 2, 0.02, size, paint, white)
  })
}
