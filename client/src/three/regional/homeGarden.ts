import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, dim, sheet } from './homeFinish'
import type { HomePlan, Item } from './homePlan'
import { paintPiers, paintTiledPath } from './homeVilla'

const paving = {
  block: 'herringbone:#b9a493',
  gravel: 'aggregate:#cdb892',
  concrete: 'asphalt:#e6dfd0',
  tarmac: 'asphalt:#8f8c88',
  flags: 'flags:#cfc8ba',
  tiles: '#6d4034',
}
const surfaces = ['concrete', 'gravel', 'block', 'tarmac', 'concrete'] as const
const leaves = ['grass:#5c7a3f', 'grass:#4c6a38', 'grass:#6a7f45', 'grass:#52703f']
const timber = ['#8b775f', '#80725f', '#968269', '#7a746a']
const shrubs = ['#a9b36a', '#c79b5f', '#8fa45c', '#b8824f', '#b3ae66']
type Corner = [number, number, number]
const leafScan: [number, number][][] = [
  [
    [0, 0],
    [1, 0],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 1],
    [0, 1],
  ],
]
const boards = new Map<string, string[]>()
function shades(tone: string) {
  let result = boards.get(tone)
  if (!result) boards.set(tone, (result = [tone, dim(tone, 0.94), dim(tone, 1.04), dim(tone, 0.82)]))
  return result
}

// Front gardens follow the ground. Each piece stands on the solids which
// navigation takes from the same plan.
export function paintGarden(k: Kit, plan: HomePlan) {
  const { garden, options, seed } = plan
  if (!garden) return
  // The flags of the public footway run on to the wall, just below their back edge.
  const forecourt = options.garden === 'paved'
  const finish = forecourt
    ? 'pavement:#cbc5b9'
    : paving[options.paving ?? surfaces[(seed >>> 3) % surfaces.length]]
  for (const ring of garden.paving)
    k.convexGround(
      ring.map(([u, v]): Vec2 => [u, -v]),
      forecourt ? 0.03 : -0.014,
      finish
    )
  if (options.paving === 'tiles' && !forecourt) for (const ring of garden.paving) paintTiledPath(k, ring)
  for (const item of garden.items) paintItem(k, plan, item, seed)
  paintPiers(k, plan)
}

export function paintItem(k: Kit, plan: HomePlan, { kind, a, b, thick, height, colour }: Item, seed: number) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1])
  const yaw = Math.atan2(b[1] - a[1], b[0] - a[0])
  k.at((a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2, yaw, () => {
    const paint = plan.options
    if (kind === 'hedge') {
      const leaf = leaves[seed % leaves.length]
      // Clipped sides with a slightly softer top.
      k.box(0, (height - 0.1) / 2, 0, long, height - 0.02, thick, leaf)
      k.box(0, height - 0.06, 0, long - 0.1, 0.12, thick - 0.12, leaf)
      return
    }
    if (kind === 'wall') {
      // Old gault walls outnumber the red ones, in front of red houses too.
      const { gardenWall: named } = paint
      const pale = named ? named.startsWith('gault') : (paint.wall ?? '').startsWith('gault') || seed % 3 === 0
      const brick = named ? coat(named).tint : pale ? 'stock:#fff3dc' : coat('brick:#8d6351').tint
      const cap =
        colour ??
        (seed % 2 || named?.startsWith('render') ? '#b8b0a2' : pale ? 'stock:#e2cfa8' : 'brick:#a86f5a')
      k.box(0, (height - 0.12) / 2, 0, long, height + 0.02, thick - 0.03, brick)
      k.box(0, height - 0.03, 0, long, 0.06, thick, cap)
      if (long > 1.2)
        for (const s of [-1, 1]) {
          k.box(s * (long / 2 - 0.12), height / 2, 0, 0.24, height + 0.1, thick + 0.005, brick)
          k.box(s * (long / 2 - 0.12), height + 0.07, 0, 0.245, 0.05, thick + 0.01, cap)
        }
      return
    }
    if (kind === 'privet') {
      // The brick faces the street and the leaves lean over it.
      const low = 0.56
      const brick = coat(paint.gardenWall ?? 'gault').tint
      k.box(0, low / 2 - 0.03, 0.11, long, low + 0.04, 0.22, brick)
      k.box(0, low, 0.105, long, 0.06, 0.25, '#b8b0a2')
      const leaf = leaves[(seed >> 1) % leaves.length]
      k.box(0, (height - 0.08) / 2, -0.05, long - 0.04, height - 0.08, 0.36, leaf)
      k.box(0, height - 0.06, -0.05, long - 0.16, 0.12, 0.25, leaf)
      return
    }
    if (kind === 'beds') {
      // Loose clumps over bare soil. The leaf is the cut-out of the trees.
      k.box(0, 0, 0, long, 0.07, thick, 'aggregate:#9a8a72')
      const count = Math.max(2, Math.round((long * thick) / 0.3))
      for (let i = 0; i < count; i++) {
        const n = seed + i * 13
        const x = ((i + 0.5) / count - 0.5) * (long - 0.4),
          z = (((i * 5 + (seed % 3)) % 7) / 6 - 0.5) * (thick - 0.4)
        const tint = 'xuLeaves:' + shrubs[(n >> 1) % shrubs.length],
          high = height * (0.72 + (n % 5) * 0.09)
        for (let j = 0; j < 4; j++) {
          const turn = (j * Math.PI) / 4 + n,
            c = Math.cos(turn) * 0.36,
            s = Math.sin(turn) * 0.36
          const a: Corner = [x - c, 0.02, z - s],
            b: Corner = [x + c, 0.02, z + s],
            p: Corner = [x + c, high, z + s],
            q: Corner = [x - c, high, z - s]
          k.tri(a, b, p, tint, leafScan[0])
          k.tri(a, p, q, tint, leafScan[1])
        }
      }
      return
    }
    const wood = timber[seed % timber.length]
    if (kind === 'fence' || kind === 'screen') {
      // Upright boards between posts. No two boards weather quite alike.
      const tone = colour ?? (kind === 'screen' ? timber[(seed + 1) % timber.length] : wood)
      const count = Math.max(2, Math.round(long / 0.17))
      const step = long / count
      // A board behind the joints. Without it the lawn shows through them from
      // one side.
      sheet(k, -long / 2, long / 2, 0.05, height - 0.04, 0.004, shades(tone)[3])
      for (let i = 0; i < count; i++) {
        const [l, r] = [i * step - long / 2, Math.min(long, (i + 1) * step + 0.012) - long / 2]
        const z = i % 2 ? 0.012 : -0.004
        const board = shades(tone)[(i * 5 + (i >> 2) + seed) % 3]
        k.tri([l, 0.04, z], [r, 0.04, z], [r, height - 0.03, z], board)
        k.tri([l, 0.04, z], [r, height - 0.03, z], [l, height - 0.03, z], board)
      }
      const posts = Math.max(1, Math.round(long / 1.83))
      for (let i = 0; i <= posts; i++) {
        const x = Math.max(0.045, Math.min(long - 0.045, (i * long) / posts)) - long / 2
        k.box(x, height / 2, 0, 0.09, height + 0.03, 0.09, shades(tone)[3])
      }
      k.box(0, height - 0.02, 0, long, 0.045, 0.06, tone)
      return
    }
    if (kind === 'picket') {
      const tone = seed % 2 ? '#e4e1d7' : '#8a8a86'
      const count = Math.max(2, Math.round(long / 0.17))
      for (const y of [0.24, height - 0.22]) k.box(0, y, -0.01, long, 0.07, 0.035, tone)
      for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) / count - 0.5) * long
        const [l, r, z] = [x - 0.04, x + 0.04, 0.012]
        k.tri([l, 0.05, z], [r, 0.05, z], [r, height - 0.05, z], tone)
        k.tri([l, 0.05, z], [r, height - 0.05, z], [l, height - 0.05, z], tone)
        k.tri([l, height - 0.05, z], [r, height - 0.05, z], [x, height, z], tone)
      }
      return
    }
    if (kind === 'ranch') {
      const tone = '#3d2f29'
      const posts = Math.max(1, Math.round(long / 1.5))
      for (let i = 0; i <= posts; i++)
        k.box((i / posts - 0.5) * (long - 0.1), height / 2, 0, 0.1, height, 0.1, dim(tone, 0.9))
      for (const y of [0.24, 0.5, 0.76]) k.box(0, y, 0.035, long, 0.14, 0.03, tone)
      return
    }
    if (kind === 'rail') {
      const iron = 'metal:#30363a'
      const count = Math.max(2, Math.round(long / 0.14))
      k.box(0, 0.2, 0, long, 0.42, thick, paint.gardenWall ? coat(paint.gardenWall).tint : 'stock:#dcc9a2')
      for (const y of [0.48, height - 0.04]) k.box(0, y, 0, long, 0.035, 0.035, iron)
      // Both faces of each upright. The edges are too thin to see.
      for (let i = 0; i <= count; i++) {
        const x = (i / count - 0.5) * (long - 0.03)
        for (const turn of [0, Math.PI])
          k.at(x, 0, 0, turn, () => sheet(k, -0.009, 0.009, 0.42, height, 0.007, iron))
      }
      return
    }
    // Wheeled bins.
    const lids = ['#2e3b33', '#27405f', '#2f5a35']
    for (const s of [-1, 1]) {
      const x = (s * long) / 4
      k.box(x, 0.5, 0, 0.54, 0.94, 0.62, '#3a3d3f')
      k.box(x, 1, 0.01, 0.58, 0.08, 0.7, lids[(seed + s + 1) % 3])
    }
  })
}
