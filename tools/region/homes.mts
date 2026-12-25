// npx tsx tools/region/homes.mts [building IDs]
// How the street files read as houses: a line for every listed home, with the places where the plan
// had to decide or leave something out. With IDs it prints each wall and its openings as well, or the
// numbered outline of a building which is not listed yet. U runs along the front from its left end as
// seen from the street, V into the house.
import { region } from '../../client/src/geo/region'
import { homePlans, type HomePlan } from '../../client/src/three/regional/homePlan'
import { joinedEdge, wallTop } from '../../client/src/three/regional/homeRoof'
import { outriggerDepth } from '../../client/src/three/regional/homeTerracePlan'
import { openings } from '../../client/src/three/regional/suburbanHome'

const metres = (v: number) => v.toFixed(2)
function* notes({ options, joined, roof, depth, eaves, ridge, wings, main, garden, ...plan }: HomePlan) {
  const next = joined[1]
  if (typeof next === 'object' && next.roof !== roof && options.ridges !== 'each')
    yield `the roof steps at ${next.id}: depth ${metres(depth)} and ${metres(next.depth)}, eaves ${metres(eaves)} and ${metres(next.eaves)}, ridge ${metres(ridge)} and ${metres(next.ridge)}`
  if (!options.side && !options.main && !options.add && wings.some((w) => /left|right/.test(w.place ?? '')))
    yield 'the outline stands back beside the front, which is drawn as a low wing. Name `side` or `fill`'
  // Those the data adds come last.
  const mapped = wings.slice(0, wings.length - (options.add?.length ?? 0))
  if (options.depth === undefined && mapped.some((w) => w.place === 'rear'))
    yield `no \`depth\`, so the main roof ends where the outline narrows, at ${metres(depth)}`
  if (plan.replaced) yield 'the rooms named in `add` behind the house take the place of its `outrigger`'
  else if (options.outrigger && !mapped.some((w) => w.place === 'rear')) {
    const wish = outriggerDepth(options)
    const rooms = wings.filter((w) => w.place === 'rear' && w.wing && w.wing.eaves > 2)
    const deep = rooms.length
      ? Math.max(...rooms.flatMap((w) => w.ring.map((q) => q[1]))) -
        Math.min(...rooms.flatMap((w) => w.ring.map((q) => q[1])))
      : 0
    if (deep < wish - 0.1)
      yield `the rooms behind are ${metres(deep)} deep instead of ${metres(wish)}. Something stands or passes there`
  }
  const self = { options, joined, roof, depth, eaves, ridge, wings, main, garden, ...plan }
  const seen = main.edges
    .filter((e) => e.face === 'front')
    .flatMap((e) => openings(self, main, e))
    .filter((o) => o.kind === 'window').length
  const wanted =
    (options.lower ?? []).filter((w) => w[2] !== 0).length +
    (options.upperWindows ?? []).length * ((options.floors ?? 2) - 1)
  if (seen < wanted)
    yield `${wanted - seen} of ${wanted} front windows are behind a bay, a wing or another opening`
  if (garden && options.garden !== 'paved' && !garden.gates.length)
    yield 'no front garden: the road is not in front of the house or its footway reaches the wall. See `road` and `footway`'
}

const wanted = process.argv.slice(2)
for (const id of wanted) {
  if (homePlans.has(id)) continue
  const outline = region.buildings.find((b) => b.id === id)?.points
  const points = outline?.map((p, i) => i + ': ' + p.join(', ')).join('  ')
  console.log(id, points ? 'is not listed. Outline ' + points : 'is no building of the region')
}
for (const plan of [...homePlans.values()].flat()) {
  if (wanted.length && !wanted.includes(plan.site.id)) continue
  const { id, type, wide, depth, door, eaves, ridge, far, joined, garden, options, main, wings } = plan
  const beside = joined.map((next) => (typeof next === 'object' ? next.id : next ? 'another building' : 'free'))
  console.log(
    [
      id,
      type,
      `${metres(wide)} by ${metres(depth)}`,
      'door ' + metres(door),
      `${metres(eaves)}/${metres(ridge)}`,
    ]
      .concat(
        beside.join(' | '),
        garden ? `${options.garden}, ${options.drive}` : 'no garden',
        far ? 'far' : []
      )
      .join('  ')
  )
  for (const note of notes(plan)) console.log('  ! ' + note)
  if (!wanted.length) continue
  for (const block of [main, ...wings])
    for (const edge of block.edges) {
      const line = [edge.p, edge.q].map((p) => p.map(metres).join(',')).join(' > ')
      const holes = openings(plan, block, edge).map((o) => `${o.kind} ${metres(o.x)} (${metres(o.w)} wide)`)
      const top = wallTop(block.planes, edge).map((t) => metres(t[1]))
      console.log(
        '  ',
        block.place ?? 'main',
        edge.face,
        line,
        'top',
        top.join(' '),
        joinedEdge(edge) ? 'party wall' : holes.join(', ')
      )
    }
}
