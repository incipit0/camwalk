import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { foundationLevel, wallProfile } from '../foundations'
import { walkHeight } from '../walkHeight'
import { coat, colourOf, dim, flat, panel, sheet, type Coat } from './homeFinish'
import {
  casement,
  paintBay,
  paintDoor,
  paintHead,
  paintPorch,
  paintWall,
  paintWindow,
  plinthHigh,
  type Hole,
} from './homeFronts'
import { paintGarden } from './homeGarden'
import {
  carportPosts,
  doorWidth,
  endBays,
  frontBays,
  homePlans,
  longest,
  passages,
  quoin,
  roofHeight,
  toLocal,
  toWorld,
  type Block,
  type Edge,
  type HomePlan,
  type PlacedBay,
} from './homePlan'
import {
  alongEdge,
  bayRoof,
  convexParts,
  joinedEdge,
  paintLoft,
  paintRoof,
  paintStack,
  ridgeLine,
  wallTop,
} from './homeRoof'
import type { Bay, WallPlan, Window } from './homeTypes'

const storey = 2.65
const reveal = 0.09

/** Threshold of the front door over the datum of the home. */
export function threshold(plan: HomePlan, inStreet = true) {
  if (!inStreet) return 0.06
  const [x, z] = toWorld(plan.frame, [plan.door, plan.options.porch === 'glazed' ? -1.45 : -0.3])
  return walkHeight(x, z) - plan.datum + 0.07
}
const lengthOf = ({ p, q }: Edge) => Math.hypot(q[0] - p[0], q[1] - p[1])
const covered = (edge: Edge, o: Pick<Hole, 'x' | 'w' | 'low' | 'top'>) =>
  edge.covers.some(
    (c) =>
      c.top > o.low - 0.05 &&
      (c.low ?? -1) < o.top &&
      Math.min(c.to, o.x + o.w / 2 + 0.08) - Math.max(c.from, o.x - o.w / 2 - 0.08) > 0.03
  )

/** Tops of the windows on each floor. The upper ones keep off the lintels and bricks under the eaves. */
export function windowHead({ options, eaves }: HomePlan, floor: number) {
  const { floors = 2, glazing, heads, lintel, dentil } = options
  if (!floor) return heads?.[0] ?? (glazing === 'sash' ? 2.42 : 2.16)
  const under = 0.2 + (lintel ? 0.21 : 0) + (dentil ? 0.17 : 0)
  const first = heads?.[1] ?? Math.min(eaves - under - Math.max(0, floors - 2) * storey, 5.75)
  return first + (floor - 1) * storey
}
/** A passage under a glazed box reaches up to it. */
function passageTop(plan: HomePlan, arch: boolean) {
  const { porch, bay } = plan.options
  return !arch && porch === 'passage' && bay?.storeys === 'upper' ? bayHeads(plan, bay).foot - 0.01 : 2.36
}
/** How deep an open passage runs, whether it comes out at the back and how high it is there. */
export function passageDepth(plan: HomePlan, u: number, w: number, top: number) {
  for (const edge of plan.main.edges) {
    if (edge.face !== 'rear' || Math.abs(edge.p[1] - edge.q[1]) > 0.6) continue
    const x = edge.p[0] - u
    if (x < w / 2 + 0.2 || lengthOf(edge) - x < w / 2 + 0.2) continue
    // A bridge on the far side leaves the way below it open.
    const over = edge.covers.filter((c) => c.low && c.from < x + w / 2 && c.to > x - w / 2)
    const end = Math.min(top, ...over.map((c) => c.low!))
    if (end < 2 || covered(edge, { x, w, low: 0.2, top: end })) continue
    const deep = edge.p[1] + ((edge.q[1] - edge.p[1]) * x) / lengthOf(edge)
    return { deep, through: true, end }
  }
  return { deep: Math.min(4.5, plan.depth - 1), through: false, end: top }
}

/** Openings of one wall, clear of its neighbours, wings and corners. */
export function openings(plan: HomePlan, block: Block, edge: Edge, inStreet = true): Hole[] {
  const { options, seed, wide, side, eaves, far } = plan
  const w = lengthOf(edge)
  if (joinedEdge(edge) || w < 0.8) return []
  const tops = wallTop(block.planes, edge)
  const roofAt = Math.min(...tops.map((t) => t[1]))
  const { floors = 2, tall: [low, high] = [1.35, 1.2], glazing } = options
  const result: Hole[] = []
  const ground = Math.min(windowHead(plan, 0), roofAt - 0.2)
  function add(o: Partial<Hole> & Pick<Hole, 'x' | 'w' | 'low' | 'top'>, least = 0.1) {
    const hole: Hole = { kind: 'window', deep: reveal, lights: 1, ...o }
    if (hole.kind === 'door' && block.wing?.paint) hole.colour = block.wing.paint
    hole.w = Math.min(hole.w, w - 0.3)
    if (hole.w < 0.35) return
    // Nudge an opening off the corner where the survey is a little short.
    if (hole.x - hole.w / 2 < least) hole.x = Math.min(least + hole.w / 2, hole.x + 0.5)
    if (hole.x + hole.w / 2 > w - least) hole.x = Math.max(w - least - hole.w / 2, hole.x - 0.5)
    if (hole.x - hole.w / 2 < least - 0.01 || hole.x + hole.w / 2 > w - least + 0.01) return
    // Under a low roof a window moves down before it gets shorter.
    const drop = Math.max(0, hole.top - (roofAt - 0.1))
    hole.top -= drop
    if (hole.kind === 'window' && hole.low > 2.2) hole.low = Math.max(2.4, hole.low - drop)
    if (hole.top - hole.low < 0.3 || covered(edge, hole)) return
    if (
      result.some(
        (r) => Math.abs(r.x - hole.x) < (r.w + hole.w) / 2 + 0.08 && r.low < hole.top && hole.low < r.top
      )
    )
      return
    result.push(hole)
  }
  const heads = (i: number) => (i ? windowHead(plan, i) : ground)
  const u = (x: number) => x - edge.p[0]
  const store = (x: number, wd: number, step: number, head?: number, high?: number) => {
    const garage = wd >= 1.8
    const low = head && high ? head - high : step
    add({
      kind: 'door',
      style: garage ? 'garage' : 'plank',
      colour: garage ? undefined : '#66706c',
      x,
      w: wd,
      low,
      top: Math.min(roofAt - 0.15, head ?? low + (garage ? 2.1 : 2)),
      deep: garage ? 0.07 : reveal,
    })
  }
  // Openings named in the street file take the place of the usual ones.
  const planned = (about: WallPlan, upper: number) => {
    const step = threshold(plan, inStreet)
    const bay = block === plan.main && endBays(plan).find((e) => e.edge === edge)?.bay
    const behind = (x: number, wd: number, not: Bay['storeys']) =>
      bay && bay.storeys !== not && Math.abs(x - bay.centre) < (wd + bay.wide - 0.1) / 2
    if (about.door !== undefined)
      add({ kind: 'door', x: about.door * w, w: 0.96, low: step, top: step + 2.08, deep: reveal })
    for (const [at, wd, n = 1, head, h] of about.lower ?? []) {
      const top = head ?? ground
      if (behind(at * w, wd, 'upper')) continue
      else if (n) add({ x: at * w, w: wd, low: top - (h ?? low), top, lights: n })
      else store(at * w, wd, step, head, h)
    }
    for (let i = 1; i < floors; i++)
      for (const [at, wd, n = 1, head = upper, h = high] of about.upper ?? []) {
        const top = head + (i - 1) * storey
        if (top < roofAt + 0.3 && !behind(at * w, wd, 1))
          add({ x: at * w, w: wd, low: top - h, top, lights: n })
      }
    return result
  }
  if (block === plan.main && edge.face === 'front') {
    // Positions run from the door end to the far end.
    const place = (at: number) => u(side > 0 ? wide * (1 - at) : wide * at)
    const step = threshold(plan, inStreet)
    const { porch, doorStyle, bay } = options
    // The bricks at an open corner keep clear of every opening.
    const edges = quoinRoom(plan)
    const between = (o: Partial<Hole> & Pick<Hole, 'x' | 'w' | 'low' | 'top'>) => {
      const x = o.x + edge.p[0]
      const inner = Math.min(Math.max(x, edges[0] + o.w / 2), wide - edges[1] - o.w / 2)
      add({ ...o, x: u(Math.abs(inner - x) < 0.5 ? inner : x) })
    }
    if (doorStyle === 'garage')
      add({
        kind: 'door',
        x: u(wide / 2),
        w: Math.min(wide - 0.5, 4.8),
        low: step,
        top: Math.min(roofAt - 0.15, step + 2.1),
        deep: 0.07,
      })
    else if (porch !== 'passage' && doorStyle !== 'none') {
      const kind = porch === 'arch' || porch === 'recess' || porch === 'round' ? porch : 'door'
      const tall = { arch: 2.28, recess: 2.14, round: 2.54, door: 2.08 + (glazing === 'sash' ? 0.38 : 0) }
      const deep = { arch: 0.75, recess: 0.7, round: 0.13, door: reveal }
      add(
        {
          kind,
          x: u(plan.door),
          w: doorWidth(plan),
          low: step,
          top: step + tall[kind],
          deep: deep[kind],
        },
        0.06
      )
    }
    for (const way of passages(plan)) {
      const top = passageTop(plan, way.arch)
      add({
        ...way,
        kind: 'passage',
        x: u(way.u),
        low: step - 0.05,
        top,
        ...passageDepth(plan, way.u, way.w, top),
      })
    }
    const bays = frontBays(plan)
    const behind = (x: number, wd: number, low: boolean) =>
      bays.some((b) => b.storeys !== (low ? 'upper' : 1) && Math.abs(x - u(b.centre)) < (wd + b.wide - 0.1) / 2)
    // The wall behind a bay stays closed.
    for (const [at, wd, n = 1, head, h] of options.lower ?? []) {
      const x = place(at)
      const top = head ?? heads(0)
      if (behind(x, wd, true)) continue
      if (n) between({ x, w: wd, low: top - (h ?? low), top, lights: n })
      else store(x, wd, step, head, h)
    }
    for (let i = 1; i < floors; i++)
      for (const [at, wd, n = 1, head, named] of options.upperWindows ?? []) {
        const x = place(at)
        if (behind(x, wd, false)) continue
        // A small window over the stair is shorter.
        const h = named ?? (wd < 0.7 && n === 1 && glazing !== 'sash' ? Math.min(high, 0.95) : high)
        const top = head === undefined ? heads(i) : head + (i - 1) * storey
        between({ x, w: wd, low: top - h, top, lights: n })
      }
    return result
  }
  const own = longest(block, edge.face) === edge ? edge.face : undefined
  if (block.place && block !== plan.main) {
    const { wing } = block
    if (wing?.garage && (edge.face === 'front' || block.place === 'front')) {
      if (edge.face === 'front')
        add({
          kind: 'door',
          style: 'garage',
          colour: wing.paint,
          x: w / 2,
          w: Math.min(w - 0.4, 2.5),
          low: 0.04,
          top: Math.min(2.14, roofAt - 0.16),
          deep: 0.07,
        })
      return result
    }
    const front = edge.face === 'front'
    const upper = Math.min(wing!.eaves - 0.22, heads(1))
    const two = wing!.eaves > 4.4
    const named = own && wing!.walls?.[own]
    if (named) return planned(named, upper)
    const outward = edge.face === block.place
    if (far && !outward && !front) return result
    // A long wall gets a row of rooms on both floors.
    if (w > 5 && !wing!.open) {
      const rooms = Math.round(w / 3.4)
      for (let i = 0; i < rooms; i++) {
        const [wd, n] = (i + seed) % 2 ? [1.2, 2] : [1.7, 3]
        const x = ((i + 0.5) * w) / rooms
        add({ x, w: wd, low: ground - low, top: ground, lights: n, plain: !front })
        if (two) add({ x, w: wd, low: upper - high, top: upper, lights: n, plain: !front })
      }
      return result
    }
    if (!outward) {
      if (w > 2.6 && two) add({ x: w / 2, w: 0.8, low: upper - 1, top: upper, lights: 1, plain: true })
      return result
    }
    if (!wing!.open) {
      const span = Math.min(w - 0.9, block.place === 'front' ? 1.7 : 1.9)
      if (front) add({ x: w / 2, w: span, low: ground - low, top: ground, lights: 3 })
      // Wide garden doors on a low extension.
      else
        add({
          x: w / 2,
          w: span,
          low: roofAt > 2.35 ? 0.12 : 0.95,
          top: Math.min(2.16, roofAt - 0.18),
          lights: 2,
          plain: true,
        })
    }
    if (two)
      add({
        x: w / 2,
        w: Math.min(w - 0.9, 1.4),
        low: upper - high,
        top: upper,
        lights: 2,
        plain: !front,
      })
    return result
  }
  if (options.doorStyle === 'garage' || (floors === 1 && eaves < 2.2)) return result
  const list = (windows: Window[], i: number, h: number, head: number) => {
    for (const [at, wd, n = 1] of windows)
      add({ x: at * w, w: wd, low: head - h, top: head, lights: n, plain: true }, i ? 0.2 : 0.1)
  }
  // The far end of an open passage.
  if (edge.face === 'rear')
    for (const way of passages(plan)) {
      const { through, end } = passageDepth(plan, way.u, way.w, passageTop(plan, way.arch)),
        x = edge.p[0] - way.u
      if (x > 0 && x < w && through)
        add({ ...way, kind: 'passage', x, low: threshold(plan, inStreet) - 0.05, top: end, deep: 0, through })
    }
  const named = own && own !== 'front' ? options.walls?.[own] : undefined
  if (named) return planned(named, windowHead(plan, 1))
  if (edge.face === 'rear') {
    // The kitchen backs on to the hall and the garden doors on to the bay.
    const flip = side < 0
    // Several flats behind one long wall each get the same set.
    const homes = Math.max(1, Math.round(w / 6.5))
    for (let n = 0; n < homes; n++) {
      const at = (f: number) => (n + (flip !== n % 2 > 0 ? 1 - f : f)) / homes
      if (w > 3) {
        const patio = Math.min(1.6, (w / homes) * 0.3)
        add({ x: at(0.3) * w, w: patio, low: 0.1, top: 2.12, lights: 2, plain: true })
        add({ x: at(0.74) * w, w: 1.15, low: 1.02, top: 2.12, lights: 2, plain: true })
      } else list([[0.5, Math.min(1.2, w - 0.6), 2]], 0, 1.1, 2.1)
      for (let i = 1; i < floors; i++)
        list(
          w > 3
            ? [
                [at(0.3), 1.25, 2],
                [at(0.75), 0.8, 1],
              ]
            : [[0.5, 0.9, 1]],
          i,
          1.1,
          heads(i)
        )
    }
    return result
  }
  if (w < 3.5) return result
  // A stair window and a small one below on an open side.
  const door = (edge.face === 'left') === side < 0
  if (door && floors > 1) list([[edge.face === 'left' ? 0.52 : 0.48, 0.6, 1]], 1, 0.9, heads(1) - 0.35)
  if (seed % 3) list([[edge.face === 'left' ? 0.3 : 0.7, 0.62, 1]], 0, 0.75, 2.1)
  return result
}

/** Width of the bricks at the left and right end of a front, with their teeth. */
function quoinRoom(plan: HomePlan): Vec2 {
  const room = plan.options.quoins ? quoin.wide + quoin.tooth + 0.05 : 0.1
  return [cornered(plan, 0) ? room : 0.1, cornered(plan, 1) ? room : 0.1]
}
/** The front has bricks down its free ends and where the street file asks for them. */
const cornered = ({ options, joined }: HomePlan, end: 0 | 1) =>
  !joined[end] || options.quoinsAt === (end ? 'right' : 'left')
/** Tops of the windows of a bay, and the sill and the underside of one over an open ground floor. */
export function bayHeads(plan: HomePlan, bay: Bay | PlacedBay) {
  const { eaves, options } = plan
  const { top, lights = 3 } = bay
  const [, high] = options.tall ?? [1.35, 1.2]
  const lower = Math.min(windowHead(plan, 0), eaves - 0.35)
  const room = top === 'roof' && 'centre' in bay ? eaves - bayRoof(plan, bay).level + 0.21 : 0.24
  const upper = Math.min(eaves - (top === 'hip' ? 0.42 : room), options.heads?.[1] ?? 5.75)
  // A stairwell is glazed almost from floor to ceiling.
  const sill = upper - high - (lights > 4 ? 1 : 0)
  return { lower, upper, sill, foot: sill - (lights > 4 ? 0.36 : 0.6) }
}

function finishOf(plan: HomePlan, block: Block, edge: Edge): (y: number) => Coat {
  const { options } = plan
  const { wall = 'brick', upper = wall, sides, split = 2.72 } = options
  if (block.wing?.wall) {
    const own = coat(block.wing.wall)
    return () => own
  }
  const street = edge.face === 'front' || block.place === 'front'
  if (!street && sides) {
    const own = coat(sides)
    return () => own
  }
  const [a, b] = [coat(wall), coat(upper)]
  return (y) => (y > split ? b : a)
}

function paintBlock(k: Kit, plan: HomePlan, block: Block) {
  const { options, far, datum } = plan
  const inStreet = k.scope === 'district'
  const { wing } = block
  const { split = 2.72, quoins, band, bandHigh = 0.15, dentil, panels, panelFrom = 1.5, plinth } = options
  for (const edge of block.edges) {
    const w = lengthOf(edge)
    if (w < 0.03) continue
    // A wing needs no wall against a part of the home which is as high.
    if (
      block !== plan.main &&
      edge.covers.some((c) => !c.joined && !c.low && c.to - c.from > w * 0.8 && c.top > wing!.eaves - 0.3)
    )
      continue
    const other = edge.face === 'left' ? plan.joined[0] : edge.face === 'right' ? plan.joined[1] : false
    // Nothing shows between two homes under one roof in the street. A home
    // drawn on its own needs the wall.
    if (
      inStreet &&
      block === plan.main &&
      typeof other !== 'boolean' &&
      joinedEdge(edge) &&
      other.roof === plan.roof &&
      edge.covers.some((c) => c.joined && c.to - c.from > w - 0.12)
    )
      continue
    const [a, b] = [toWorld(plan.frame, edge.p), toWorld(plan.frame, edge.q)]
    const foot = inStreet ? wallProfile(a, b, datum, -0.12).base : 0
    const holes = openings(plan, block, edge, inStreet)
    const paint = finishOf(plan, block, edge)
    // Keep the bond running on from one house to the next.
    const phase = (a[0] * (b[0] - a[0]) + a[1] * (b[1] - a[1])) / w
    const tops = wallTop(block.planes, edge)
    alongEdge(k, edge.p, edge.q, () => {
      if (wing?.glazed) {
        const top = Math.min(...tops.map((t) => t[1]))
        panel(k, 0, w, foot, 0.55, 0, coat(options.sides ?? options.wall ?? 'brick'), phase)
        if (top > 1)
          casement(
            k,
            w / 2,
            0.55,
            w,
            top - 0.6,
            -0.06,
            Math.max(2, Math.round(w / 0.8)),
            'plain',
            options.frame
          )
        return
      }
      // An open passage leaves the wall above it hanging.
      const base = wing?.open ?? foot
      paintWall(k, { w, base, tops, holes: far ? [] : holes, paint, phase })
      for (const o of holes) {
        if (o.kind === 'window') paintWindow(k, plan, o, w)
        else paintDoor(k, plan, far && o.kind !== 'passage' ? { ...o, kind: 'door', deep: 0 } : o, paint)
      }
      const blocked = holes.slice()
      if (block === plan.main && edge.face === 'front' && options.doorHead && !far)
        for (const { x, top } of holes.filter((o) => o.kind === 'door' && o.style !== 'garage')) {
          const [from, to] = doorHead(plan, edge, x)
          panel(k, from, to, top, top + 0.24, 0.014, coat(options.doorHead), phase)
          blocked.push({ ...holes[0], x: (from + to) / 2, w: to - from, low: top, top: top + 0.24 })
        }
      const courses = options.bandOn === 'front' ? edge.face === 'front' : edge.face !== 'rear'
      if (block === plan.main && band && courses && !joinedEdge(edge))
        // The courses stop at the openings.
        for (const y of (options.bandAt ?? [split - 0.1, split + 0.85]).slice(0, far ? 1 : 6)) {
          const up = y + bandHigh
          const [l, r] = under(tops, up)
          for (const [a, b] of gaps(w, y, up, blocked, 0.1))
            if (Math.min(b, r) - Math.max(a, l) > 0.05)
              panel(k, Math.max(a, l), Math.min(b, r), y, up, 0.012, coat(band), phase)
        }
      if (block === plan.main && plinth && !joinedEdge(edge))
        for (const [a, b] of gaps(w, foot, foot + plinthHigh, blocked, 0))
          panel(k, a, b, foot, plinthHigh, 0.014, coat(plinth), phase)
      if (!far) paintJoints(k, plan, block, edge, w, base, tops, holes)
      if (block === plan.main && edge.face === 'front' && !far) {
        paintDoorLintel(k, plan, edge, holes)
        if (dentil) paintDentils(k, w, Math.min(...tops.map((t) => t[1])), coat(dentil), phase)
        if (panels)
          for (const o of holes)
            if (o.low > 2.4 && o.w > panelFrom)
              panel(k, o.x - o.w / 2, o.x + o.w / 2, split, o.low - 0.05, 0.03, coat(panels))
      }
      const board = block === plan.main && edge.face !== 'front' && options.walls?.[edge.face]?.board
      if (board && !far && longest(block, edge.face) === edge) {
        const [text, at, y, wide, ink] = board
        k.box(at * w, y, 0.015, wide, wide * 0.17, 0.03, '#dfe0dc')
        k.sign(at * w, y, 0.033, wide, wide * 0.17, text, '#dfe0dc', ink, 0, {
          font: 'Arial,sans-serif',
          height: 0.62,
          tracking: 0.12,
          border: false,
        })
      }
      if (block === plan.main && options.timber && edge.face === 'front')
        paintTimber(k, w, tops, holes, split, options.timber)
      if (wing?.timber && edge.face === 'front') paintTimber(k, w, tops, holes, wing.eaves, wing.timber)
      if (quoins && (block === plan.main || block.place === 'front') && !joinedEdge(edge))
        paintQuoins(k, plan, block, edge, w, foot, tops[0][1], tops.at(-1)![1], phase, holes)
    })
    if (wing?.open) {
      const y = wing.open
      if (edge === block.edges[0]) {
        if (wing.posts)
          for (const [u, v] of carportPosts(block.ring))
            k.box(u, y / 2 - 0.15, -v, 0.14, y + 0.3, 0.14, dim(colourOf(wing.wall ?? 'plank'), 0.85))
        for (const ring of convexParts(block.ring))
          for (let i = 2; i < ring.length; i++)
            k.tri(
              [ring[0][0], y, -ring[0][1]],
              [ring[i][0], y, -ring[i][1]],
              [ring[i - 1][0], y, -ring[i - 1][1]],
              '#b9b3a6'
            )
      }
    }
  }
}
/** Head over the front door. Two doors beside the same party wall share one, and each home draws its half. */
function paintDoorLintel(k: Kit, plan: HomePlan, { p: [u] }: Edge, holes: Hole[]) {
  const { options, side, wide, door, joined } = plan
  const { doorLintel, lintel, camber } = options
  const hole = holes.find((o) => o.kind === 'door' && Math.abs(o.x + u - door) < 0.01)
  if (!doorLintel || !lintel || !hole) return
  const next = side && joined[side > 0 ? 1 : 0]
  const shared =
    !camber &&
    typeof next === 'object' &&
    next.side === -side &&
    next.options.doorLintel &&
    next.options.lintel === lintel
  const [l, r] = [hole.x - hole.w / 2 - 0.1, hole.x + hole.w / 2 + 0.1]
  const [from, to] = [shared && side < 0 ? -u : l, shared && side > 0 ? wide - u : r]
  paintHead(k, from, to, hole.top, coat(lintel), camber)
}
/** Ends of the lintel over a front door along its wall: the bay and the party wall if they are near. */
export function doorHead(plan: HomePlan, edge: Edge, x: number): Vec2 {
  const long = lengthOf(edge)
  let [from, to] = [Math.max(0, x - 0.6), Math.min(long, x + 0.6)]
  if (plan.joined[0] && from < 0.8) from = 0
  if (plan.joined[1] && to > long - 0.8) to = long
  for (const { centre, wide, storeys } of frontBays(plan)) {
    if (storeys === 'upper') continue
    const [l, r] = [centre - wide / 2 - edge.p[0], centre + wide / 2 - edge.p[0]]
    if (r < x && r > from - 0.8) from = r
    if (l > x && l < to + 0.8) to = l
  }
  return [from, to]
}
/** Ends of the part of a wall which reaches up to a height, in a gable between its two slopes. */
export function under(tops: Vec2[], y: number): Vec2 {
  let [l, r] = [Infinity, -Infinity]
  tops.forEach(([x, h], i) => {
    if (h >= y - 0.01) [l, r] = [Math.min(l, x), Math.max(r, x)]
    const [u, t] = tops[i + 1] ?? [x, h]
    if (h < y !== t < y) {
      const at = x + ((y - h) / (t - h)) * (u - x)
      ;[l, r] = [Math.min(l, at), Math.max(r, at)]
    }
  })
  return [l, r]
}
/** Joints between the upright boards of a shed or a store. */
function paintJoints(
  k: Kit,
  plan: HomePlan,
  block: Block,
  edge: Edge,
  w: number,
  base: number,
  tops: Vec2[],
  holes: Hole[]
) {
  const { wall = 'brick', sides = wall } = plan.options
  const finish = block.wing?.wall ?? (edge.face === 'front' ? wall : sides)
  if (!finish.startsWith('plank')) return
  const count = Math.max(2, Math.round(w / 0.16))
  for (let i = 1; i < count; i++) {
    const x = (i * w) / count
    let low = base
    const shut = holes.filter((o) => Math.abs(o.x - x) < o.w / 2 + 0.02).sort((a, b) => a.low - b.low)
    const topAt = tops.reduce((best, [u, h], j) => {
      const [v, t] = tops[j + 1] ?? [u, h]
      return x >= u && x <= v ? h + ((x - u) / (v - u || 1)) * (t - h) : best
    }, tops[0][1])
    for (const [from, to] of [...shut.map((o): Vec2 => [o.low, o.top]), [topAt, topAt] as Vec2]) {
      if (from - low > 0.05) sheet(k, x - 0.007, x + 0.007, low, from, 0.006, dim(colourOf(finish), 0.55))
      low = to
    }
  }
}
/** Parts of a course from Y0 to Y1 which are free of openings. */
function gaps(w: number, y0: number, y1: number, holes: Hole[], beside: number): Vec2[] {
  let runs: Vec2[] = [[0, w]]
  for (const o of holes) {
    if (o.low > y1 || o.top < y0) continue
    const [l, r] = [o.x - o.w / 2 - beside, o.x + o.w / 2 + beside]
    runs = runs.flatMap(([a, b]): Vec2[] => [
      [a, Math.min(b, l)],
      [Math.max(a, r), b],
    ])
    runs = runs.filter(([a, b]) => b - a > 0.05)
  }
  return runs
}
/** Projecting course on small blocks right under the gutter board. */
function paintDentils(k: Kit, w: number, top: number, brick: Coat, phase: number) {
  const y = top - 0.3
  panel(k, 0, w, y, y + 0.16, 0.05, brick, phase)
  k.box(w / 2, y + 0.005, 0.025, w, 0.01, 0.05, brick.tint)
  const count = Math.max(2, Math.round(w / 0.3))
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * w) / count
    panel(k, x - 0.07, x + 0.07, y - 0.07, y, 0.042, brick, phase)
    k.tri([x - 0.07, y - 0.07, 0], [x + 0.07, y - 0.07, 0], [x + 0.07, y - 0.07, 0.042], brick.tint)
    k.tri([x - 0.07, y - 0.07, 0], [x + 0.07, y - 0.07, 0.042], [x - 0.07, y - 0.07, 0.042], brick.tint)
  }
}
// The survey can leave a hand's breadth between two halves of a pair. Close it
// at the front and the rear. The left home does this for both.
function paintSeam(k: Kit, plan: HomePlan) {
  const next = plan.joined[1]
  if (typeof next === 'boolean' || next.roof !== plan.roof) return
  const mine = plan.main.edges.find((e) => e.face === 'right' && joinedEdge(e)),
    other = next.main.edges.find((e) => e.face === 'left' && joinedEdge(e))
  if (!mine || !other) return
  const here = (p: Vec2) => toLocal(plan.frame, toWorld(next.frame, p))
  const strips: [face: 'front' | 'rear', a: Vec2, b: Vec2][] = [
    ['front', mine.p, here(other.q)],
    ['rear', here(other.p), mine.q],
  ]
  for (const [face, a, b] of strips) {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (w < 0.004 || w > 0.6) continue
    const edge = plan.main.edges.find((e) => e.face === face)
    if (!edge) continue
    const top = Math.max(roofHeight(plan.main.planes, a), roofHeight(plan.main.planes, b))
    const paint = finishOf(plan, plan.main, edge)
    alongEdge(k, a, b, () =>
      paintWall(k, {
        w,
        base: -0.12,
        tops: [
          [0, top],
          [w, top],
        ],
        paint,
      })
    )
  }
}
// Dark timbers over the upper wall, broken at the windows.
function paintTimber(k: Kit, w: number, tops: Vec2[], holes: Hole[], split: number, tint: string) {
  const topAt = (x: number) => {
    for (let i = 1; i < tops.length; i++) {
      const [[a, y], [b, h]] = [tops[i - 1], tops[i]]
      if (x <= b + 1e-6) return y + ((x - a) / (b - a || 1)) * (h - y)
    }
    return tops.at(-1)![1]
  }
  const count = Math.max(4, Math.round(w / 0.62))
  for (let i = 0; i <= count; i++) {
    const x = Math.max(0.08, Math.min(w - 0.08, (i * w) / count))
    let from = split
    const post = (to: number) => {
      if (to - from > 0.12) sheet(k, x - 0.065, x + 0.065, from, to, 0.014, tint)
    }
    for (const h of holes.filter((h) => h.top > split && Math.abs(h.x - x) < h.w / 2 + 0.1)) {
      post(h.low - 0.06)
      from = h.top + 0.05
    }
    post(topAt(x) - 0.12)
  }
  sheet(k, 0, w, split - 0.09, split + 0.09, 0.016, tint)
  const eaves = Math.min(topAt(0), topAt(w))
  if (Math.max(...tops.map((t) => t[1])) > eaves + 0.5) sheet(k, 0, w, eaves - 0.12, eaves + 0.04, 0.016, tint)
}
// Red bricks toothed into the wall at the open corners, on both faces.
function paintQuoins(
  k: Kit,
  plan: HomePlan,
  block: Block,
  edge: Edge,
  w: number,
  foot: number,
  left: number,
  right: number,
  phase: number,
  holes: Hole[]
) {
  const { options, far } = plan
  const paint = coat(options.quoins!)
  // Stones are narrower than the brick strips, show their joints and run through the bands.
  const stone = options.quoins!.startsWith('render')
  const corner = (at: 0 | 1) => {
    // A front wing has its corners at the street.
    if (block !== plan.main)
      return edge.face === 'front' || (edge.face !== 'rear' && at === (edge.face === 'left' ? 1 : 0))
    if (edge.face === 'front') return cornered(plan, at)
    if (edge.face === 'rear') return !plan.joined[1 - at]
    return true
  }
  // The lower wall may already be the same brick.
  const same =
    (options.wall ?? 'brick') === options.quoins && (edge.face === 'front' || block.place === 'front')
  const from = same ? (options.split ?? 2.72) : foot
  for (const at of [0, 1] as const) {
    if (!corner(at)) continue
    const top = at ? right : left
    const width = edge.face === 'front' && !stone ? quoin.wide : 0.23
    // Never paint over a door or a window near the corner.
    const strip = (
      x0: number,
      x1: number,
      y0: number,
      y1: number,
      out = stone ? 0.018 : 0.009,
      face = paint
    ) => {
      const near = holes.filter((o) => o.low < y1 && o.top > y0)
      const free = Math.min(...near.map((o) => (at ? w - o.x - o.w / 2 : o.x - o.w / 2)), Infinity) - 0.03
      const end = Math.min(x1, free)
      if (end - x0 > 0.03)
        if (at) panel(k, w - end, w - x0, y0, y1, out, face, phase)
        else panel(k, x0, end, y0, y1, out, face, phase)
    }
    const levels = [from, top, ...holes.flatMap((o) => [o.low, o.top])].filter((y) => y >= from && y <= top)
    levels.sort((a, b) => a - b)
    for (let i = 1; i < levels.length; i++)
      if (levels[i] - levels[i - 1] > 1e-3) strip(0, width, levels[i - 1], levels[i])
    if (far) continue
    for (let y = from + 0.225; y < top - 0.2; y += 0.45) strip(width, width + quoin.tooth, y, y + 0.225)
    if (stone)
      for (let y = from + 0.225; y < top - 0.1; y += 0.225)
        strip(0, width + quoin.tooth, y - 0.007, y + 0.007, 0.021, flat('#6f604f'))
  }
}

function paintStacks(k: Kit, plan: HomePlan) {
  const { options, side, wide, joined, ridge, frame } = plan
  const { stack = 'none', pots = 4 } = options
  if (stack === 'none') return
  const ends = new Set<0 | 1>()
  const far = side > 0 ? 0 : 1,
    near = side > 0 ? 1 : 0
  if (stack === 'far' || stack === 'both') ends.add(far)
  if (stack === 'door' || stack === 'both') ends.add(near)
  const v = ridgeLine(plan)
  const top = ridge + (options.stackHigh ?? (options.floors === 1 ? 0.75 : 1.15))
  if (stack === 'middle') return paintStack(k, plan, wide / 2, v, top, pots)
  for (const end of ends) {
    const next = joined[end]
    // A stack on a party wall belongs to both homes. The left one builds it,
    // unless its ridge stands lower or further back.
    if (k.scope === 'district' && typeof next !== 'boolean' && end === 0) {
      const o = next.options.stack ?? 'none'
      const their = next.side > 0 ? 0 : 1
      const [, there] = toLocal(frame, toWorld(next.frame, [next.wide, ridgeLine(next)]))
      const near = Math.abs(there - v) < 1 && next.datum + next.ridge > plan.datum + ridge - 0.5
      if (near && (o === 'both' || (o === 'far' && their === 1) || (o === 'door' && their === 0))) continue
    }
    const inset = next ? 0 : (options.stackIn ?? 0.32)
    paintStack(k, plan, end ? wide - inset : inset, v, top, pots)
  }
}

function paintPipes(k: Kit, plan: HomePlan) {
  const { options, joined, wide, eaves, side } = plan
  const { overhang = 0.24 } = options
  const gutter = options.pipe ?? options.gutter ?? '#dedcd5'
  if (eaves < 2.2) return
  // A chimney stands on the party wall at the bays. The doors have no pipe between them.
  const next = joined[1]
  const stackAt = ({ options: { stack }, side }: HomePlan, end: 0 | 1) =>
    stack === 'both' ||
    (stack === 'far' && (side > 0 ? 0 : 1) === end) ||
    (stack === 'door' && (side > 0 ? 1 : 0) === end)
  if (
    options.pipes === 'stack' &&
    !(stackAt(plan, 1) && next) &&
    !(typeof next === 'object' && stackAt(next, 0))
  )
    return
  // One pipe serves each pair, on the party line or at a free corner.
  const free = side > 0 ? 0.1 : wide - 0.1
  const party = joined[1] ? wide : joined[0] ? undefined : free
  const corner = joined[0] ? (joined[1] ? undefined : wide - 0.1) : joined[1] ? 0.1 : free
  const u = options.pipes === 'corner' ? corner : party
  const run = (x: number, z: number, turn: number) => {
    // Swan neck back from the gutter, which hangs a little below the eaves.
    const inner = Math.max(0.05, Math.min(wide - 0.05, x))
    const top = roofHeight(plan.main.planes, [inner, -z - turn * overhang]) - 0.09
    // It comes down in front of the wall between two bays.
    if (turn > 0 && x === wide && plan.bay?.top === 'roof') {
      const { shared, level } = bayRoof(plan, plan.bay)
      const foot = plan.bay.out + 0.055
      if (shared[1]) return k.cyl(x, (level - 0.14) / 2, foot, 0.034, 0.034, level - 0.14, gutter, 6)
    }
    // Between two small gables there is no gutter above the pipe.
    if (turn > 0 && plan.bay?.top === 'gable' && plan.bay.storeys === 2) {
      k.cyl(x, (top - 0.1) / 2, z + 0.055, 0.034, 0.034, top - 0.1, gutter, 6)
      return
    }
    k.cyl(x, (top - 0.25) / 2, z + turn * 0.055, 0.034, 0.034, top - 0.25, gutter, 6)
    k.rod(x, top - 0.26, z + turn * 0.055, x, top, z + turn * (overhang + 0.02), 0.034, gutter, 6)
  }
  if (u === undefined) return
  run(u, 0, 1)
  if (!plan.wings.some((w) => w.place === 'rear' && w.wing!.eaves > eaves - 1)) {
    const back = Math.max(...plan.main.ring.map((p) => p[1]))
    if (Math.abs(back - plan.depth) < 0.7) run(u, -back, -1)
  }
}

export function paintHome(k: Kit, plan: HomePlan) {
  const { frame, options, far } = plan
  const inStreet = k.scope === 'district'
  const lift = plan.datum - foundationLevel(plan.site)
  const yaw = Math.atan2(-frame.dz, frame.dx)
  k.at(frame.x, lift, frame.z, yaw, () => {
    for (const block of [plan.main, ...plan.wings]) {
      if (block.ring.length < 3) continue
      paintBlock(k, plan, block)
      paintRoof(k, plan, block)
    }
    if (inStreet) paintSeam(k, plan)
    const step = threshold(plan, inStreet)
    if (options.doorStyle !== 'garage') paintPorch(k, plan, step)
    const ground = inStreet ? Math.min(0, step - 0.1) : 0
    for (const bay of frontBays(plan)) paintBay(k, plan, bay, ground, bayHeads(plan, bay))
    for (const { edge, bay } of endBays(plan))
      alongEdge(k, edge.p, edge.q, () => paintBay(k, plan, bay, ground, bayHeads(plan, bay)))
    paintStacks(k, plan)
    if (!far) paintPipes(k, plan)
    paintLoft(k, plan)
  })
  if (inStreet && plan.garden && !far)
    terrain(k, () => k.at(frame.x, 0, frame.z, yaw, () => paintGarden(k, plan)))
}

/** Every home on this outline. Buildings outside the street files keep their own painter. */
export function suburbanHomes(k: Kit, site: Feature) {
  const plans = homePlans.get(site.id)
  if (!plans) return false
  for (const plan of plans) paintHome(k, plan)
  return true
}
