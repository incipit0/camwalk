import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { foundationLevel, wallProfile } from '../foundations'
import { walkHeight } from '../walkHeight'
import { coat, panel, sheet, type Coat } from './homeFinish'
import {
  alongEdge,
  casement,
  paintBay,
  paintDoor,
  paintPorch,
  paintWall,
  paintWindow,
  type Hole,
} from './homeFronts'
import { paintGarden } from './homeGarden'
import { homePlans, roofHeight, toLocal, toWorld, type Block, type Edge, type HomePlan } from './homePlan'
import { joinedEdge, paintLoft, paintRoof, paintStack, ridgeLine, wallTop } from './homeRoof'
import type { Window } from './homeTypes'

const storey = 2.65
const reveal = 0.09

/** Threshold of the front door over the datum of the home. */
export function threshold(plan: HomePlan, inStreet = true) {
  if (!inStreet) return 0.06
  const [x, z] = toWorld(plan.frame, [plan.door, plan.options.porch === 'glazed' ? -1.45 : -0.3])
  return walkHeight(x, z) - plan.datum + 0.07
}
const lengthOf = ({ p, q }: Edge) => Math.hypot(q[0] - p[0], q[1] - p[1])
const covered = (edge: Edge, o: Hole) =>
  edge.covers.some(
    (c) =>
      c.top > o.low - 0.05 &&
      Math.min(c.to, o.x + o.w / 2 + 0.08) - Math.max(c.from, o.x - o.w / 2 - 0.08) > 0.03
  )

/** Openings of one wall, clear of its neighbours, wings and corners. */
export function openings(plan: HomePlan, block: Block, edge: Edge, inStreet = true): Hole[] {
  const { options, seed, wide, side, eaves, far } = plan
  const w = lengthOf(edge)
  if (joinedEdge(edge) || w < 0.8) return []
  const tops = wallTop(block.planes, edge)
  const roofAt = Math.min(...tops.map((t) => t[1]))
  const { floors = 2, tall: [low, high] = [1.35, 1.2], glazing } = options
  const result: Hole[] = []
  const ground = Math.min(glazing === 'sash' ? 2.42 : 2.16, roofAt - 0.2)
  function add(o: Partial<Hole> & Pick<Hole, 'x' | 'w' | 'low' | 'top'>, least = 0.1) {
    const hole: Hole = { kind: 'window', deep: reveal, lights: 1, ...o }
    hole.w = Math.min(hole.w, w - 0.3)
    if (hole.w < 0.35) return
    // Nudge an opening off the corner where the survey is a little short.
    if (hole.x - hole.w / 2 < least) hole.x = Math.min(least + hole.w / 2, hole.x + 0.5)
    if (hole.x + hole.w / 2 > w - least) hole.x = Math.max(w - least - hole.w / 2, hole.x - 0.5)
    if (hole.x - hole.w / 2 < least - 0.01 || hole.x + hole.w / 2 > w - least + 0.01) return
    hole.top = Math.min(hole.top, roofAt - 0.1)
    if (hole.top - hole.low < 0.3 || covered(edge, hole)) return
    if (
      result.some(
        (r) => Math.abs(r.x - hole.x) < (r.w + hole.w) / 2 + 0.08 && r.low < hole.top && hole.low < r.top
      )
    )
      return
    result.push(hole)
  }
  const heads = (i: number) => (i ? eaves - 0.2 - (floors - 1 - i) * storey : ground)
  const u = (x: number) => x - edge.p[0]
  if (block === plan.main && edge.face === 'front') {
    // Positions run from the door end to the far end.
    const place = (at: number) => u(side > 0 ? wide * (1 - at) : wide * at)
    const step = threshold(plan, inStreet)
    const { porch, doorStyle, bay } = options
    const cellar = porch === 'glazed'
    if (doorStyle === 'garage')
      add({
        kind: 'door',
        x: u(wide / 2),
        w: Math.min(wide - 0.5, 4.8),
        low: step,
        top: Math.min(roofAt - 0.15, step + 2.1),
        deep: 0.07,
      })
    else if (porch === 'arch')
      add({ kind: 'arch', x: u(plan.door), w: 1.16, low: step, top: step + 2.28, deep: 0.75 })
    else if (porch === 'recess')
      add({ kind: 'recess', x: u(plan.door), w: 1.16, low: step, top: step + 2.14, deep: 0.7 })
    else if (porch === 'passage')
      add({ kind: 'passage', x: u(plan.door), w: 2.3, low: step - 0.05, top: step + 2.3, deep: 1.6 })
    else {
      const fanlight = glazing === 'sash' ? 0.38 : 0
      const beside = doorStyle === 'panel' && glazing !== 'sash' && wide > 5.6 && !cellar ? 0.42 : 0
      add(
        {
          kind: 'door',
          x: u(plan.door),
          w: 0.96 + beside,
          low: step,
          top: step + 2.08 + fanlight,
          deep: reveal,
        },
        0.06
      )
    }
    if (bay && bay.storeys !== 'upper') {
      // The wall behind the bay stays closed. Reserve its width.
      const b = plan.bay!
      const block = { x: u(b.centre), w: b.wide - 0.1, low: 0, top: heads(0) }
      for (const [at, wd, n = 1] of options.lower ?? [])
        if (Math.abs(place(at) - block.x) > (wd + block.w) / 2)
          add({ x: place(at), w: wd, low: heads(0) - low, top: heads(0), lights: n })
    } else
      for (const [at, wd, n = 1] of options.lower ?? [])
        if (n) add({ x: place(at), w: wd, low: heads(0) - low, top: heads(0), lights: n })
        else
          add({
            kind: 'door',
            style: 'plank',
            colour: '#66706c',
            x: place(at),
            w: wd,
            low: step,
            top: step + 2,
            deep: reveal,
          })
    for (let i = 1; i < floors; i++)
      for (const [at, wd, n = 1] of options.upperWindows ?? []) {
        const x = place(at)
        if (plan.bay && plan.bay.storeys !== 1 && Math.abs(x - u(plan.bay.centre)) < (wd + plan.bay.wide) / 2)
          continue
        // A small window over the stair is shorter.
        const h = wd < 0.7 && n === 1 && glazing !== 'sash' ? Math.min(high, 0.95) : high
        add({ x, w: wd, low: heads(i) - h, top: heads(i), lights: n })
      }
    return result
  }
  const plain = true
  if (block.place && block !== plan.main) {
    const { wing } = block
    if (wing?.garage && (edge.face === 'front' || block.place === 'front')) {
      if (edge.face === 'front')
        add({
          kind: 'door',
          style: 'garage',
          x: w / 2,
          w: Math.min(w - 0.4, 2.5),
          low: 0.04,
          top: Math.min(2.14, roofAt - 0.16),
          deep: 0.07,
        })
      return result
    }
    const outward = edge.face === block.place
    if (!outward) {
      if (w > 2.6 && !far && wing!.eaves > 4.4)
        add({ x: w / 2, w: 0.8, low: wing!.eaves - 1.25, top: wing!.eaves - 0.25, lights: 1, plain })
      return result
    }
    if (wing!.open) return result
    const span = Math.min(w - 0.9, block.place === 'front' ? 1.7 : 1.9)
    const front = edge.face === 'front'
    if (front) add({ x: w / 2, w: span, low: ground - low, top: ground, lights: 3 })
    // Wide garden doors on a low extension.
    else
      add({
        x: w / 2,
        w: span,
        low: roofAt > 2.35 ? 0.12 : 0.95,
        top: Math.min(2.16, roofAt - 0.18),
        lights: 2,
        plain,
      })
    if (wing!.eaves > 4.4)
      add({
        x: w / 2,
        w: Math.min(w - 0.9, 1.4),
        low: wing!.eaves - 0.22 - high,
        top: wing!.eaves - 0.22,
        lights: 2,
        plain: !front,
      })
    return result
  }
  if (options.doorStyle === 'garage' || (floors === 1 && eaves < 2.2)) return result
  const list = (windows: Window[], i: number, h: number, head: number) => {
    for (const [at, wd, n = 1] of windows)
      add({ x: at * w, w: wd, low: head - h, top: head, lights: n, plain }, i ? 0.2 : 0.1)
  }
  if (edge.face === 'rear') {
    // The kitchen backs on to the hall and the garden doors on to the bay.
    const flip = side < 0
    // Several flats behind one long wall each get the same set.
    const homes = Math.max(1, Math.round(w / 6.5))
    for (let n = 0; n < homes; n++) {
      const at = (f: number) => (n + (flip !== n % 2 > 0 ? 1 - f : f)) / homes
      if (w > 3) {
        const patio = Math.min(1.6, (w / homes) * 0.3)
        add({ x: at(0.3) * w, w: patio, low: 0.1, top: 2.12, lights: 2, plain })
        add({ x: at(0.74) * w, w: 1.15, low: 1.02, top: 2.12, lights: 2, plain })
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
  if (door && floors > 1) list([[edge.face === 'left' ? 0.52 : 0.48, 0.6, 1]], 1, 0.9, eaves - 0.55)
  if (seed % 3) list([[edge.face === 'left' ? 0.3 : 0.7, 0.62, 1]], 0, 0.75, 2.1)
  return result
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
  const { split = 2.72, quoins, band } = options
  for (const edge of block.edges) {
    const w = lengthOf(edge)
    if (w < 0.03) continue
    // A wing needs no wall against a part of the home which is as high.
    if (
      block !== plan.main &&
      edge.covers.some((c) => !c.joined && c.to - c.from > w * 0.8 && c.top > wing!.eaves - 0.3)
    )
      continue
    const other = edge.face === 'left' ? plan.joined[0] : edge.face === 'right' ? plan.joined[1] : false
    // Nothing shows between two homes under one roof.
    if (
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
        if (o.kind === 'window') paintWindow(k, plan, o)
        else
          paintDoor(
            k,
            plan,
            far && o.kind !== 'passage' ? { ...o, kind: 'door', deep: 0 } : far ? { ...o, deep: -0.012 } : o
          )
      }
      if (block === plan.main && band && edge.face !== 'rear' && !joinedEdge(edge)) {
        // One course band at the first floor, broken by nothing in the wall.
        for (const y of [split - 0.1, split + 0.85].slice(0, far ? 1 : 2))
          panel(k, 0, w, y, y + 0.15, 0.012, coat(band), phase)
      }
      if (block === plan.main && options.timber && edge.face === 'front')
        paintTimber(k, w, tops, holes, split, options.timber)
      if (quoins && (block === plan.main || block.place === 'front') && !joinedEdge(edge))
        paintQuoins(k, plan, block, edge, w, foot, tops[0][1], tops.at(-1)![1], phase)
    })
    if (wing?.open) {
      const y = wing.open
      if (edge === block.edges[0]) {
        const ring = block.ring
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
  phase: number
) {
  const { options, far } = plan
  const paint = coat(options.quoins!)
  const corner = (at: 0 | 1) => {
    // A front wing has its corners at the street.
    if (block !== plan.main)
      return edge.face === 'front' || (edge.face !== 'rear' && at === (edge.face === 'left' ? 1 : 0))
    if (edge.face === 'front') return !plan.joined[at]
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
    const width = edge.face === 'front' ? 0.34 : 0.23
    const strip = (x: number, y0: number, y1: number) =>
      at ? panel(k, w - x, w, y0, y1, 0.009, paint, phase) : panel(k, 0, x, y0, y1, 0.009, paint, phase)
    strip(width, from, top)
    if (far) continue
    for (let y = from + 0.225; y < top - 0.2; y += 0.45)
      if (at) panel(k, w - width - 0.115, w - width, y, y + 0.225, 0.009, paint, phase)
      else panel(k, width, width + 0.115, y, y + 0.225, 0.009, paint, phase)
  }
}

function paintStacks(k: Kit, plan: HomePlan) {
  const { options, side, wide, joined, ridge } = plan
  const { stack = 'none', pots = 4 } = options
  if (stack === 'none') return
  const ends = new Set<0 | 1>()
  const far = side > 0 ? 0 : 1,
    near = side > 0 ? 1 : 0
  if (stack === 'far' || stack === 'both') ends.add(far)
  if (stack === 'door' || stack === 'both') ends.add(near)
  const v = ridgeLine(plan)
  const top = ridge + (options.floors === 1 ? 0.75 : 1.15)
  if (stack === 'middle') return paintStack(k, plan, wide / 2, v, top, pots)
  for (const end of ends) {
    const next = joined[end]
    // A stack on a party wall belongs to both homes. The left one builds it.
    if (typeof next !== 'boolean' && end === 0) {
      const o = next.options.stack ?? 'none'
      const their = next.side > 0 ? 0 : 1
      if (o === 'both' || (o === 'far' && their === 1) || (o === 'door' && their === 0)) continue
    }
    const inset = next ? 0 : 0.32
    paintStack(k, plan, end ? wide - inset : inset, v, top, pots)
  }
}

function paintPipes(k: Kit, plan: HomePlan) {
  const { options, joined, wide, eaves, side } = plan
  const { overhang = 0.24 } = options
  const gutter = options.pipe ?? options.gutter ?? '#dedcd5'
  if (eaves < 2.2) return
  // One pipe serves each pair, on the party line or at a free corner.
  const u = joined[1] ? wide : joined[0] ? undefined : side > 0 ? 0.1 : wide - 0.1
  const run = (x: number, z: number, turn: number) => {
    // Swan neck back from the gutter, which hangs a little below the eaves.
    const inner = Math.max(0.05, Math.min(wide - 0.05, x))
    const top = roofHeight(plan.main.planes, [inner, -z - turn * overhang]) - 0.09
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
  const { frame, options, far, eaves } = plan
  const inStreet = k.scope === 'district'
  const lift = plan.datum - foundationLevel(plan.site)
  const yaw = Math.atan2(-frame.dz, frame.dx)
  k.at(frame.x, lift, frame.z, yaw, () => {
    for (const block of [plan.main, ...plan.wings]) {
      if (block.ring.length < 3) continue
      paintBlock(k, plan, block)
      paintRoof(k, plan, block)
    }
    paintSeam(k, plan)
    const step = threshold(plan, inStreet)
    if (options.doorStyle !== 'garage') paintPorch(k, plan, step)
    if (plan.bay) {
      const head = options.glazing === 'sash' ? 2.42 : 2.16
      const ground = inStreet ? Math.min(0, step - 0.1) : 0
      paintBay(k, plan, ground, Math.min(head, eaves - 0.35), eaves - (plan.bay.top === 'hip' ? 0.42 : 0.24))
    }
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
