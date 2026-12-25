import type { Feature, Marker, Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

/**
 * The solid and planted parts of one group of streets or grounds. Keep each
 * plan data only, in places/plans/<name>.ts. Navigation reads it without the
 * renderer. The painter with the same name in places/ draws the rest and
 * loads with the first tile that needs it.
 */
export type PlacePlan = {
  /** West, north, east and south limits of the painted ground, in whole metres. It streams by these. */
  bounds?: [left: number, back: number, right: number, forward: number]
  /** Ordinary homes and sheds drawn by the painter. They need no search result of their own. */
  homes?: string[]
  /** Mapped ways drawn by the painter in place of the standard ribbon. */
  ways?: string[]
  /**
   * Streets without the raised pavement that the map would put against each
   * kerb. Feet stay on the ground there, so draw verges and paths within 2 cm of it.
   */
  unraised?: string[]
  /**
   * Side streets whose raised pavements would run out into the surveyed lanes
   * of an unraised street, with the metres to add to its mapped half width.
   */
  mouths?: Record<string, number>
  /** Mapped stairs and decks above the ground. They have no walking floor, so solids close them. */
  closed?: string[]
  /** Map X/Z, height and crown width in metres, then the genus if known. */
  trees?: [x: number, z: number, height: number, crown: number, genus?: string][]
  /** Hedges, walls and fences that stop a walker. Heights are above the ground. */
  walls?: [name: string, line: Vec2[], depth: number, height: number][]
  /** Other solids, each a convex outline of four points. State the level of those on or under a raised floor. */
  solids?: [name: string, outline: [Vec2, Vec2, Vec2, Vec2], height: number, level?: Level][]
}
type Level = 'deck' | 'ground'
type Guard = Feature & { height: number; centre: Vec2; level?: Level }

// The Node tools run synchronously under tsx and do not transform the glob.
function fromDisk() {
  const folder = process.getBuiltinModule('node:path').join(import.meta.dirname, 'places/plans')
  const load = process.getBuiltinModule('node:module').createRequire(import.meta.url)
  const files: Record<string, PlacePlan> = {}
  for (const name of process.getBuiltinModule('node:fs').readdirSync(folder).sort())
    if (name.endsWith('.ts')) files[name] = load('./places/plans/' + name).default
  return files
}
const files =
  import.meta.env?.MODE !== undefined
    ? import.meta.glob<PlacePlan>('./places/plans/*.ts', { eager: true, import: 'default' })
    : fromDisk()

export const places = new Map<string, PlacePlan>()
for (const [path, plan] of Object.entries(files)) places.set(path.split('/').at(-1)!.slice(0, -3), plan)

const each = <T>(pick: (plan: PlacePlan, name: string) => T[]) =>
  [...places].flatMap(([name, plan]) => pick(plan, name))

export const placeWays = new Map(each((plan, name) => (plan.ways ?? []).map((id) => [id, name] as const)))
export const unraised = new Set(each((plan) => plan.unraised ?? []))
export const mouths = new Map(each((plan) => Object.entries(plan.mouths ?? {})))
export const placeHomes = new Map(each((plan, name) => (plan.homes ?? []).map((id) => [id, name] as const)))

// Seed each crown from its position, so a new tree leaves the others alone.
export const placeTrees: Marker[] = each((plan) =>
  (plan.trees ?? []).map(([x, z, height, crown, genus]) => ({
    id: 'q' + (Math.round((x + 5000) * 10) * 100000 + Math.round((z + 5000) * 10)),
    point: [x, z] as Vec2,
    tags: { height: String(height), diameter_crown: String(crown), ...(genus && { genus }) },
  }))
)

// The top of a guard is level. Split long runs so that each piece follows
// the ground.
function run(id: string, line: Vec2[], depth: number, height: number): Guard[] {
  return line.slice(1).flatMap((b, i) => {
    const a = line[i],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4))
    const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    return Array.from({ length: n }, (_, j) => ({
      ...boundarySpan(at(j / n), at((j + 1) / n), depth),
      id: id + '-' + i + '-' + j,
      height,
    }))
  })
}
export const placeGuards: Guard[] = [
  ...each((plan, name) => (plan.walls ?? []).flatMap(([id, ...wall]) => run(name + '-' + id, ...wall))),
  ...each((plan, name) =>
    (plan.solids ?? []).map(([id, points, height, level]) => ({
      id: name + '-' + id,
      points,
      height,
      level,
      tags: {},
      centre: [(points[0][0] + points[2][0]) / 2, (points[0][1] + points[2][1]) / 2] as Vec2,
    }))
  ),
  ...placeTrees.map(({ id, point: [x, z] }) => ({
    ...boundarySpan([x - 0.2, z], [x + 0.2, z], 'square'),
    id: 'trunk-' + id,
    height: 3,
  })),
]
