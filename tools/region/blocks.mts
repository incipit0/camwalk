// npx tsx tools/region/blocks.mts [building IDs]
// How the street files read as blocks of flats: a line for every listed block and what needs a look.
// With IDs it prints every wall, numbered as `walls`, `clad` and `gablets` take it, with its length,
// the way it faces and its bays. This works for a building which is not listed yet as well.
// U runs along the front from its left end as seen from the street, V into the block.
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { roofPieces } from '../../client/src/three/regional/homeBlockPaint'
import { blockPlans, planBlock, type BlockPlan } from '../../client/src/three/regional/homeBlockPlan'
import { toWorld } from '../../client/src/three/regional/homePlan'

const metres = (v: number) => v.toFixed(1)
const compass = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
const gap = (x: number, z: number, [a, b]: [Vec2, Vec2]) => {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
}
/** The nearest named street and its distance. */
function street(x: number, z: number) {
  let best = { name: '', id: '', d: 60 }
  for (const { id, tags, points } of region.roads)
    if (tags.name)
      for (let i = 1; i < points.length; i++) {
        const d = gap(x, z, [points[i - 1], points[i]])
        if (d < best.d) best = { name: tags.name, id, d }
      }
  return best
}
function print(plan: BlockPlan, title: string) {
  const [main] = plan.volumes
  const { u, v } = {
    u: Math.max(...main.ring.map((p) => p[0])) - Math.min(...main.ring.map((p) => p[0])),
    v: Math.max(...main.ring.map((p) => p[1])) - Math.min(...main.ring.map((p) => p[1])),
  }
  console.log(`${plan.id}  ${title}  ${metres(u)} by ${metres(v)} m${plan.far ? '  far' : ''}`)
  for (const note of plan.notes) console.log('  ! ' + note)
  if (main.parts.some((p) => !p.flat))
    for (const { ring } of roofPieces(main).at(-1)!) {
      const size = Math.abs(
        ring.reduce((s, [u, v], i) => {
          const [a, b] = ring[(i + 1) % ring.length]
          return s + (u * b - a * v) / 2
        }, 0)
      )
      if (size > 0.8)
        console.log(
          `  ! no slope reaches ${ring[0].map(metres).join(', ')}: ${metres(size)} square metres stay flat. See \`bars\``
        )
    }
}

const wanted = process.argv.slice(2)
for (const id of wanted.length ? wanted : blockPlans.keys()) {
  let plan = blockPlans.get(id)
  const site = region.buildings.find((b) => b.id === id)
  if (!site) {
    console.log(id, 'is no building of the region')
    continue
  }
  const [x, z] = site.points[0]
  const near = street(x, z)
  if (plan) print(plan, `${metres(plan.volumes[0].options.eaves!)}/${metres(plan.volumes[0].options.ridge!)}`)
  else {
    plan = planBlock(
      [id, 'store'],
      region.roads.filter((f) => f.tags.name && f.tags.name === near.name)
    )
    print(
      { ...plan, notes: [] },
      `is not listed. ${site.tags.building}, nearest street ${near.name} (${near.id})`
    )
  }
  if (!wanted.length) continue
  for (const wall of plan.volumes[0].walls) {
    if (wall.kind === 'step') continue
    const long = Math.hypot(wall.q[0] - wall.p[0], wall.q[1] - wall.p[1])
    const middle: Vec2 = [(wall.p[0] + wall.q[0]) / 2, (wall.p[1] + wall.q[1]) / 2]
    const out: Vec2 = [
      middle[0] + ((wall.q[1] - wall.p[1]) / long) * 2,
      middle[1] - ((wall.q[0] - wall.p[0]) / long) * 2,
    ]
    const [[ax, az], [bx, bz]] = [toWorld(plan.frame, middle), toWorld(plan.frame, out)]
    const turn = Math.round((Math.atan2(bx - ax, az - bz) / Math.PI) * 4 + 8) % 8
    const { name, d } = street(bx, bz)
    const letters = wall.openings.map((o) => (o.floor ? '' : o.letter)).join('')
    console.log(
      `  edge ${wall.source.join('+')}`.padEnd(14),
      `${metres(long)} m`.padStart(7),
      `faces ${compass[turn]}`.padEnd(17),
      `from ${wall.p.map(metres).join(', ')}`.padEnd(18),
      wall.kind === 'party' ? 'against another building' : `${name} ${metres(d + 2)} m`,
      blockPlans.has(id) && letters ? 'ground floor ' + letters : ''
    )
  }
}
