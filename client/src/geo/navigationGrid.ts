import { cityBounds, terrainHeight, withinCity } from '@camwalk/shared'
import type { Vec2 } from './index'
import { besideWall, crossesWall, nearest, streetClear } from '../three/streetPlan'
import { streetObstacles } from '../three/fixtures'
import { placedFloors } from '../three/regional/bridgeDecks'
import { bridgeRoutes, deck, directions, guard, raised, tracks, underneath, slender } from './bridgeRoutes'
import { regionalFloor } from '../three/walkHeight'
import { axisHeight } from '../three/motor'

// Preserve the 1.2 m lattice through the college gates. A dense grid of
// predecessor and distance arrays would cost hundreds of MB at city scale.
// Roads and collision probes share one byte per cell in 64 x 64 tiles.
// Only tiles touched by the current search need scores and predecessors.
const step = 1.2,
  side = 64,
  area = side * side
const offset = 12 * Math.ceil((4 - Math.min(cityBounds.west, cityBounds.north)) / 12)
const cell = (x: number) => Math.round((x + offset) / step)
const world = (x: number) => x * step - offset
// The empty halo outside the polygon prevents a neighbour from wrapping
// around a row when a route runs up against the playable boundary.
const cols = Math.ceil((cell(cityBounds.east) + 4) / side),
  width = cols * side
const rows = Math.ceil((cell(cityBounds.south) + 4) / side),
  count = width * rows * side
const xAt = (i: number) => world(i % width)
const rowAt = (i: number) => Math.floor((i >= count ? i - count : i) / width)
const zAt = (i: number) => world(rowAt(i))
const tile = (id: number) => Math.floor(id / (width * side)) * cols + Math.floor((id % width) / side)
const index = (id: number) => (Math.floor(id / width) % side) * side + (id % side)
// Five low bits hold the road cost. The remaining bits distinguish
// obstacles and cells whose full collision query is already cached.
const blocked = 64,
  checked = 32,
  mask = 31
const edges = directions.map(([dx, dz]) => dx + dz * width)
// Each diagonal needs two of the preceding cardinal steps to be open.
const diagonalMasks = [0b0101, 0b0110, 0b1001, 0b1010]
// Racks stand below the raised squares and seats on top of them, so the two
// levels of these few tiles need separate costs. Below a road bridge they agree.
const stacked = new Set(
  placedFloors.flatMap(({ corners }) => {
    const [xs, zs] = [0, 2].map((axis) => corners.map((p) => Math.floor(cell(p[axis]) / side)))
    const ids: number[] = []
    for (let z = Math.min(...zs); z <= Math.max(...zs); z++)
      for (let x = Math.min(...xs); x <= Math.max(...xs); x++) ids.push(z * cols + x)
    return ids
  })
)
const rails = placedFloors.flatMap(({ corners: [a, b, c, d], rails }) =>
  [
    [a, d],
    [b, c],
    [a, b],
  ].filter((_, i) => rails & (1 << i))
)
/** Whether a rail of a raised square stands between two points at this level. */
function railBetween([x, z]: Vec2, [u, v]: Vec2, level: number) {
  const left = (px: number, pz: number, qx: number, qz: number, rx: number, rz: number) =>
    (qx - px) * (rz - pz) > (qz - pz) * (rx - px)
  return rails.some(
    ([[ax, ay, az], [bx, by, bz]]) =>
      Math.max(ay, by) > level - 1.1 &&
      Math.min(ay, by) < level + 2 * axisHeight &&
      left(x, z, u, v, ax, az) !== left(x, z, u, v, bx, bz) &&
      left(ax, az, bx, bz, x, z) !== left(ax, az, bx, bz, u, v)
  )
}
type Scratch = {
  prev: Int8Array
  score: Int32Array
  costs: Uint8Array
  levels?: Uint16Array
  /** Holds cells moved onto the line of a gate beside a garden wall. */
  gate?: boolean
}
const maxScore = 2147483647
// Cells in a corner cut off by a parked car, and in the largest walled yard.
const corner = 40,
  yard = 400

export function navigationGrid() {
  const tiles: Uint8Array[] = new Array(cols * rows)
  const lowerTiles = new Map<number, Uint8Array>()
  const centres = new Map<number, Vec2>()
  const levels = bridgeRoutes(side, cols, step, cell, world, centres)
  const point = (i: number): Vec2 => centres.get(i) ?? [xAt(i), zAt(i)]
  const scratch: Scratch[] = []
  // Keep strokes in registration order, but rasterise only the 76.8 m tiles
  // a route actually visits. The first pin no longer paints the whole city.
  type Stroke = { a: Vec2; b: Vec2; r: number; obstacle: boolean; passage: boolean | 'centreline' | 'fitted' }
  type Box = { west: number; east: number; north: number; south: number }
  const pending = new Array<(Stroke & { turn: number })[] | undefined>(cols * rows)
  // Lines which are only worked out for the tiles in use, each kind in its turn.
  const late: { turn: number; lines: (box: Box) => Vec2[][]; r: number; passage: Stroke['passage'] }[] = []
  let turn = 0
  // A fitted passage may miss the grid centre altogether. Only substitute
  // a point inside its own cell after checking clearance on the guide.
  // Keep ordinary narrow walks on the original two clearance checks.
  const narrow = new Map<number, Vec2 | null>()
  const gateTiles = new Set<number>()
  function paint(page: Uint8Array, n: number, { a, b, r, obstacle, passage }: Stroke) {
    const x0 = (n % cols) * side,
      z0 = Math.floor(n / cols) * side
    const pad = r + 1.3
    const lo = Math.max(x0, cell(Math.min(a[0], b[0]) - pad)),
      hi = Math.min(x0 + side - 1, cell(Math.max(a[0], b[0]) + pad))
    const top = Math.max(z0, cell(Math.min(a[1], b[1]) - pad)),
      bottom = Math.min(z0 + side - 1, cell(Math.max(a[1], b[1]) + pad))
    // Clip long diagonal roads to a narrow interval on each scanline.
    // Any point within pad is within pad of the line in both axes.
    const slope = a[1] === b[1] ? 0 : (b[0] - a[0]) / (b[1] - a[1])
    const reach = pad * (1 + Math.abs(slope))
    for (let z = top; z <= bottom; z++) {
      const y = world(z)
      const centre = a[0] + (y - a[1]) * slope
      const left = slope ? Math.max(lo, cell(centre - reach)) : lo
      const right = slope ? Math.min(hi, cell(centre + reach)) : hi
      for (let x = left; x <= right; x++) {
        const d = nearest(world(x), y, a, b)
        if (d >= pad * pad) continue
        if (passage && d < 1.32 ** 2) {
          const id = x + z * width
          if (!narrow.has(id)) narrow.set(id, null)
          // On a 1.64 m timber deck the 1.2 m grid can put a walker
          // beyond the parapet. Use the nearest stretch at a bend.
          if (passage !== true) {
            const p = centres.get(id)
            if (!p || d < (world(x) - p[0]) ** 2 + (y - p[1]) ** 2) {
              const dx = b[0] - a[0],
                dz = b[1] - a[1]
              const t = ((world(x) - a[0]) * dx + (y - a[1]) * dz) / (dx * dx + dz * dz || 1)
              const u = Math.max(0, Math.min(1, t))
              const projected: Vec2 = [a[0] + u * dx, a[1] + u * dz]
              if (streetClear(...projected, 0.49)) {
                centres.set(id, projected)
                if (besideWall(projected)) gateTiles.add(n)
                narrow.set(id, passage === 'fitted' && d < (step / 2) ** 2 ? projected : null)
              }
            }
          }
        }
        const j = (z - z0) * side + x - x0
        if (obstacle) {
          if (d < r * r) page[j] = blocked
        } else if (page[j] !== blocked) page[j] = Math.min(page[j], d <= r * r ? 10 : 14)
      }
    }
  }
  function cells(n: number) {
    if (tiles[n]) return tiles[n]
    const page = new Uint8Array(area).fill(19)
    tiles[n] = page
    const strokes = pending[n] ?? []
    const [west, north] = [world((n % cols) * side), world(Math.floor(n / cols) * side)]
    for (const { turn, lines, r, passage } of late) {
      // Half a cell more than a stroke can reach.
      const pad = r + 1.3 + step
      const box = {
        west: west - pad,
        north: north - pad,
        east: west + side * step + pad,
        south: north + side * step + pad,
      }
      for (const points of lines(box))
        for (let i = 1; i < points.length; i++)
          strokes.push({ a: points[i - 1], b: points[i], r, obstacle: false, passage, turn })
    }
    if (late.length) strokes.sort((a, b) => a.turn - b.turn)
    for (const line of strokes) paint(page, n, line)
    pending[n] = undefined
    if (stacked.has(n)) lowerTiles.set(n, page.slice())
    return page
  }
  function costsAt(n: number, lower: boolean) {
    const page = cells(n)
    return (lower && lowerTiles.get(n)) || page
  }
  // Prefer mapped streets over shortcuts across lawns and open yards.
  function stroke(points: Vec2[], r: number, obstacle = false, passage: Stroke['passage'] = false) {
    const pad = r + 1.3
    turn++
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      const line = { a, b, r, obstacle, passage, turn }
      const lo = Math.max(0, Math.floor(cell(Math.min(a[0], b[0]) - pad) / side)),
        hi = Math.min(cols - 1, Math.floor(cell(Math.max(a[0], b[0]) + pad) / side))
      const top = Math.max(0, Math.floor(cell(Math.min(a[1], b[1]) - pad) / side)),
        bottom = Math.min(rows - 1, Math.floor(cell(Math.max(a[1], b[1]) + pad) / side))
      for (let z = top; z <= bottom; z++)
        for (let x = lo; x <= hi; x++) {
          const n = z * cols + x
          if (tiles[n]) {
            paint(tiles[n], n, line)
            const lower = lowerTiles.get(n)
            if (lower) paint(lower, n, line)
          } else (pending[n] ??= []).push(line)
        }
    }
  }
  // Check the floor that this node stands on. A walker in a narrow lane keeps
  // to its middle, which can be clear although the grid point is not. Steps
  // between benches or racks are open too, once openStep has traced them.
  const tight = new Set<number>()
  const clearAt = (x: number, z: number, r: number, lower: boolean) =>
    streetClear(x, z, r, false, (lower ? undefined : regionalFloor(x, z)) ?? terrainHeight(x, z))
  function stackedClear(id: number) {
    const lower = id >= count,
      base = lower ? id - count : id
    const flags = levels(tile(base))?.[index(base)] ?? 0
    const lane = !lower && flags & slender ? centres.get(base) : undefined
    const [x, z] = lane ?? [xAt(base), zAt(base)]
    if (!clearAt(x, z, 0.49, lower)) return false
    if (!lane && !clearAt(x, z, 0.75, lower)) tight.add(id)
    return true
  }
  const cellCost = (id: number, page: Uint8Array, j: number) => {
    if (page[j] < checked) {
      const fit = narrow.get(id)
      // Discs of 0.62 m still overlap from cell to cell, so a route cannot step
      // over a thin wall. Garden gates and paths need the few centimetres saved.
      const room = fit === null ? 0.49 : besideWall(point(id)) ? 0.62 : 0.75
      const clear =
        !!fit || (stacked.has(tile(id % count)) ? stackedClear(id) : streetClear(xAt(id), zAt(id), room))
      page[j] = clear ? page[j] | checked : blocked
    }
    // A blocked cell has no cost bits. All other cells cost 10, 14 or 19.
    return page[j] & mask
  }
  function clearLanding(id: number) {
    const fit = narrow.get(id)
    if (fit === undefined) return true
    if (!fit && stacked.has(tile(id % count))) return clearAt(xAt(id), zAt(id), 0.55, id >= count)
    return fit ? streetClear(...fit, 0.55) : streetClear(xAt(id), zAt(id), 0.55)
  }
  function snap([x, z]: Vec2, landing = false, feet?: number, skip?: Set<number>, limit = corner) {
    if (!withinCity(x, z)) return -1
    // Resolve the floor at the actual pin before rounding it to the grid.
    // Beside a rail the closest cell can be on the other side of a deck,
    // even when the point is a valid landing on the upper pavement.
    const pinnedDeck = regionalFloor(x, z, feet)
    const level = pinnedDeck ?? terrainHeight(x, z)
    const col = cell(x),
      row = cell(z)
    let best = -1,
      min = Infinity
    // A thin garden wall can stand between a pin and the closest cell. Look a
    // little further on the near side before settling for the far one.
    let beyond = -1,
      across = Infinity
    for (let r = 0; r < 96 && r * step < Math.min(min, across + 3) + step; r++)
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j += Math.abs(i) === r ? 1 : 2 * r) {
          if (col + i < 0 || col + i >= width) continue
          let id = (row + j) * width + (col + i)
          if (id < 0 || id >= count) continue
          const d = Math.hypot(xAt(id) - x, zAt(id) - z)
          if (d >= min || skip?.has(id)) continue
          const n = tile(id),
            k = index(id)
          const flags = levels(n)?.[k] ?? 0
          if (flags & deck) {
            const upper = regionalFloor(xAt(id), zAt(id), level)
            if (upper === undefined) {
              if (!(flags & underneath)) continue
              id += count
            } else if (flags & guard) {
              // A walker on a narrow deck can use its projected centreline.
              // From the pavement that cell can lie across a handrail.
              if (pinnedDeck === undefined || !(flags & slender)) continue
            }
            if (Math.abs((upper ?? terrainHeight(xAt(id), zAt(id))) - level) >= 2 * axisHeight) continue
          } else {
            if (flags & (tracks | guard)) continue
            if (pinnedDeck !== undefined && Math.abs(terrainHeight(xAt(id), zAt(id)) - level) >= 2 * axisHeight)
              continue
          }
          if (stacked.has(n) && railBetween([x, z], point(id), level)) continue
          if (cellCost(id, costsAt(n, id >= count), k) && (!landing || clearLanding(id))) {
            const shut = skip && pocket(id, limit)
            if (shut) {
              shut.forEach((other) => skip.add(other))
              continue
            }
            if (crossesWall([x, z], point(id))) {
              if (d < across) {
                across = d
                beyond = id
              }
            } else if (d < across + 3) {
              min = d
              best = id
            }
          }
        }
    return best < 0 ? beyond : best
  }
  function openDiagonal(a: number, b: number) {
    return narrow.has(a) && narrow.has(b) && openStep(a, b, (x, z) => streetClear(x, z, 0.47))
  }
  const clearStep = (a: number, b: number) =>
    openStep(a, b, (x, z) => clearAt(x, z, 0.47, a >= count && b >= count))
  // Between the corners of two benches, neither cardinal neighbour is free.
  const openCorner = (a: number, b: number) => stacked.has(tile(a % count)) && clearStep(a, b)
  function openStep(a: number, b: number, clear: (x: number, z: number) => boolean) {
    const [x, z] = point(a),
      [u, v] = point(b)
    for (let i = 1; i < 9; i++) {
      const X = x + ((u - x) * i) / 9,
        Z = z + ((v - z) * i) / 9
      if (
        !clear(X, Z) ||
        streetObstacles.some(
          (f) => Math.abs(X - f.pos[0]) < f.r + 0.46 && Math.hypot(X - f.pos[0], Z - f.pos[1]) < f.r + 0.46
        )
      )
        return false
    }
    return true
  }

  // The few cells between a garden wall and a parked car, or in a small front
  // garden, can be cut off although a walker still fits through. A yard behind
  // shut gates is cut off altogether. List the cells if there are no more than
  // the limit and one of the newer walls stands beside them.
  const open = new Set<number>()
  function pocket(from: number, limit: number) {
    if (from >= count) return
    const seen = new Set([from])
    for (const id of seen) {
      if (open.has(id)) return
      if (seen.size > limit) {
        if (limit === yard) seen.forEach((other) => open.add(other))
        return
      }
      edges.forEach((edge, dir) => {
        const to = id + edge
        if (seen.has(to) || (dir > 3 && !openDiagonal(id, to))) return
        if (!cellCost(to, cells(tile(to)), index(to))) return
        if ((centres.has(id) || centres.has(to)) && crossesWall(point(id), point(to))) return
        seen.add(to)
      })
    }
    return [...seen].some((id) => besideWall(point(id))) ? seen : undefined
  }

  // The map replans every few metres. Reuse the remaining turns only when
  // the walker is on a cell of the very same route, never across a wall.
  let lastDestination = -1
  const remaining = new Map<number, number>()
  const turns: Vec2[] = []
  function tail(start: Vec2, src: number) {
    return [start, point(src), ...turns.slice(0, remaining.get(src)).reverse()]
  }

  function route(start: Vec2, end: Vec2, fromY?: number, toY?: number): Vec2[] {
    const src = snap(start, false, fromY),
      dest = snap(end, false, toY)
    if (src < 0 || dest < 0) return []
    const path = search(start, end, src, dest)
    if (path.length) return path
    // Leave out a pocket at either end and try the next cell once. A pin on a
    // building or a wall may also skip a whole yard, as its landing does.
    const solid = toY === undefined && !streetClear(...end)
    const ends = [
      { pin: start, id: src, y: fromY, limit: corner },
      { pin: end, id: dest, y: toY, limit: solid ? yard : corner },
    ]
    const [a, b] = ends.map(({ pin, id, y, limit }) => {
      const shut = pocket(id, limit)
      const next = shut ? snap(pin, false, y, shut, limit) : id
      const far = limit === corner && Math.hypot(point(next)[0] - pin[0], point(next)[1] - pin[1]) > 5
      return next < 0 || far ? id : next
    })
    return a === src && b === dest ? path : search(start, end, a, b)
  }
  function search(start: Vec2, end: Vec2, src: number, dest: number): Vec2[] {
    if (dest === lastDestination && remaining.has(src)) return tail(start, src)
    const pages: Scratch[] = new Array(cols * rows)
    let used = 0
    function page(id: number) {
      const n = tile(id)
      if (pages[n]) return pages[n]
      // A pooled score page can belong to a different tile on the next walk.
      // Lower nodes have independent scores and predecessors but share
      // the map and obstacle masks of the same 76.8 m square.
      const physical = id >= count ? n - cols * rows : n
      const costs = costsAt(physical, id >= count)
      const buffer = scratch[used] ?? { prev: new Int8Array(area), score: new Int32Array(area), costs }
      buffer.costs = costs
      buffer.levels = levels(physical)
      buffer.gate = gateTiles.has(physical)
      // Keep a bounded pool between requests. Large one-off detours can release their memory.
      if (used < 256) scratch[used] = buffer
      used++
      buffer.score.fill(maxScore)
      return (pages[n] = buffer)
    }
    if (src === dest) return [start, point(dest)]
    // Search from both ends. If a courtyard is closed, the search from
    // that side runs out of space almost immediately. A one-sided search
    // could otherwise flood the entire city before reporting no route.
    // The two frontiers share the same tiles. Predecessors 0…7 lead
    // towards the start, 8…15 towards the destination. Bit 4 marks the
    // edge where a player enters or leaves a dry path below a bridge.
    function join(a: number, b: number) {
      const path: number[] = []
      function trace(id: number, root: number) {
        while (true) {
          path.push(id)
          if (id === root) return
          const back = page(id).prev[index(id)]
          id -= edges[back % 8]
          if (back & 16) id += id < count ? count : -count
        }
      }
      trace(a, src)
      path.reverse()
      trace(b, dest)
      remaining.clear()
      turns.length = 0
      lastDestination = dest
      for (let i = path.length - 1; i >= 0; i--) {
        remaining.set(path[i], turns.length)
        // Keep the first dry waypoint beside a narrow bridge. A deck cell
        // moves onto the centreline, so a straight run of grid indices
        // can still change direction at the foot of the ramp.
        if (
          i &&
          (i === path.length - 1 ||
            path[i + 1] - path[i] !== path[i] - path[i - 1] ||
            (!centres.has(path[i]) && (centres.has(path[i - 1]) || centres.has(path[i + 1]))) ||
            // The narrow approach and timber path can turn even when grid steps line up.
            // Two cells can share a point there, so measure up to the last turn kept.
            (narrow.has(path[i]) &&
              centres.has(path[i]) &&
              nearest(...point(path[i]), point(path[i - 1]), turns.at(-1)!) > 0.04 ** 2))
        )
          turns.push(point(path[i]))
      }
      return tail(start, src)
    }
    // Integer A* buckets, biased toward the goal on long trips so a single
    // walk does not exhaustively search kilometres of side streets.
    const metres = Math.hypot(start[0] - end[0], start[1] - end[1])
    const weight = metres > 550 ? 21 : 10
    function frontier(origin: number, goal: number, reverse: boolean) {
      const x = goal % width,
        z = rowAt(goal)
      const queue = new Map<number, number[]>()
      let next = maxScore
      function offer(id: number, g: number, dir: number, { prev, score }: Scratch, j: number) {
        if (g >= score[j]) return
        score[j] = g
        prev[j] = reverse ? dir + 8 : dir
        const dx = Math.abs((id % width) - x),
          dz = Math.abs(rowAt(id) - z)
        const f = g + weight * Math.max(dx, dz) + Math.round(weight * 0.4) * Math.min(dx, dz)
        const bucket = queue.get(f)
        if (bucket) bucket.push(id)
        else queue.set(f, [id])
        next = Math.min(next, f)
      }
      offer(origin, 0, 0, page(origin), index(origin))
      return (): Vec2[] | undefined => {
        while (queue.size) {
          let at = queue.get(next)
          while (!at) at = queue.get(++next)
          const id = at.pop()!
          if (!at.length) queue.delete(next)
          const { score, prev, levels: from, gate } = page(id),
            j = index(id)
          const g = score[j]
          if (g < 0) continue
          score[j] = -1
          const here = from?.[j] ?? 0
          const lower = id >= count
          const base = lower ? id - count : id
          let open = 0
          for (let dir = 0; dir < edges.length; dir++) {
            let to = base + edges[dir]
            let neighbour = page(to)
            const k = index(to)
            const there = neighbour.levels?.[k] ?? 0
            if (here || there) {
              // Enter the lower lane from its side, never by stepping
              // down through a raised parapet. Adjacent deck cells stay
              // connected across their measured ramp or stair grades.
              if (there & deck && (lower || (!(here & deck) && there & raised))) {
                if (!(there & underneath)) continue
                to += count
                neighbour = page(to)
              } else {
                if (!(there & deck) && there & (tracks | guard)) continue
                if (!lower && here & (1 << dir)) continue
                if (!lower && (here | there) & deck) {
                  if (here & raised && !(there & deck)) continue
                  if (there & guard && !(there & slender)) continue
                }
              }
            }
            const cost = cellCost(to, neighbour.costs, k)
            if (!cost) continue
            // A cell moved onto the line of a gate can face its neighbour
            // across the post or the wall beside it.
            if (
              (gate || neighbour.gate) &&
              (centres.has(base) || centres.has(to)) &&
              crossesWall(point(base), point(to))
            )
              continue
            if (tight.size && (tight.has(id) || tight.has(to)) && !clearStep(id, to)) continue
            // A settled cardinal still counts as open for the diagonals.
            if (dir < 4) open |= 1 << dir
            const other = neighbour.score[k] !== maxScore && Boolean(neighbour.prev[k] & 8) !== reverse
            if (!other && neighbour.score[k] < 0) continue
            const diagonal = dir >= 4
            if (diagonal) {
              const needed = diagonalMasks[dir - 4]
              const passage =
                !lower && to < count && Boolean(here & there & deck) && Boolean((here | there) & slender)
              if ((open & needed) !== needed && !passage && !openDiagonal(id, to) && !openCorner(id, to))
                continue
            }
            if (other) return reverse ? join(to, id) : join(id, to)
            const bend = id !== origin && prev[j] % 8 !== dir ? 2 : 0
            const change = lower !== to >= count
            offer(to, g + Math.round(cost * (diagonal ? 1.4 : 1)) + bend, change ? dir + 16 : dir, neighbour, k)
          }
          return
        }
        return []
      }
    }
    const forward = frontier(src, dest, false),
      backward = frontier(dest, src, true)
    for (;;) {
      const result = forward() ?? backward()
      if (result) return result
    }
  }

  return {
    stroke,
    /** Lines like those of `stroke` for each square of the map as a route first comes there. */
    strokes(lines: (box: Box) => Vec2[][], r: number, passage: Stroke['passage'] = false) {
      late.push({ turn: ++turn, lines, r, passage })
    },
    route,
    /** Leaves out ground that the newer garden walls cut off from the streets. */
    nearestGround(pos: Vec2) {
      const id = snap(pos, true, undefined, new Set(), yard)
      return id < 0 ? undefined : point(id)
    },
    /** Whether garden walls shut this spot off from the streets. */
    enclosed(pos: Vec2) {
      const id = snap(pos)
      return id >= 0 && (crossesWall(pos, point(id)) || pocket(id, yard) !== undefined)
    },
  }
}
