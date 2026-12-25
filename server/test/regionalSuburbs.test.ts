import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import models from '../../client/src/geo/regionalBlockViews.json'
import { foundationLevel } from '../../client/src/three/foundations'
import type { Kit } from '../../client/src/three/kit'
import { paintGarden } from '../../client/src/three/regional/homeGarden'
import {
  area,
  homePlans,
  homeSolids,
  mixed,
  planHomes,
  toLocal,
  toWorld,
  type HomePlan,
} from '../../client/src/three/regional/homePlan'
import { bayRoof } from '../../client/src/three/regional/homeRoof'
import {
  homeTypes,
  resolve,
  type HomeChange,
  type HomeOptions,
  type HomeRow,
  type HomeType,
} from '../../client/src/three/regional/homeTypes'
import { footWidth } from '../../client/src/three/regional/roadSection'
import { studies } from '../../client/src/three/regional/streetStudies'
import { openings, paintHome, suburbanHomes } from '../../client/src/three/regional/suburbanHome'
import { nearest, roadWidth } from '../../client/src/three/streetPlan'
import {
  Faces,
  bare,
  checkChosen,
  closed,
  corners,
  drawsOpenings,
  hips,
  inside,
  isSolid,
  look,
  meets,
  opensWell,
  paint,
  roofThings,
  type Point,
} from './homeChecks'

const sites = new Map(region.buildings.map((b) => [b.id, b]))
const roads = new Map(region.roads.map((f) => [f.id, f]))

// Real outlines for every type: a deep pair, a stepped pair, a pair with rear
// wings in the outline, the end of a terrace beside an unlisted home and a pair
// with a corner cut out.
const langham = roads.get('w4196885')!,
  hobart = roads.get('w4196808')!,
  vinery = roads.get('w775132614')!
const plots: [way: typeof langham, homes: HomeRow['homes']][] = [
  [
    langham,
    [
      ['w172788330', 'L', { edge: 3 }],
      ['w172927395', 'R', { edge: 3 }],
    ],
  ],
  [
    langham,
    [
      ['w172788383', 'L', { edge: 5 }],
      ['w172927402', 'R', { edge: 3 }],
    ],
  ],
  [
    langham,
    [
      ['w172788378', 'R', { edge: 3 }],
      ['w172928902', 'L', { edge: 1 }],
    ],
  ],
  [
    hobart,
    [
      ['w172640756', 'R', { edge: 0 }],
      ['w430376518', 'L', { edge: 0 }],
      ['w430376520', 'R', { edge: 0 }],
    ],
  ],
  // The right one stands back at its outer corner.
  [
    vinery,
    [
      ['w430376565', 'L', { edge: 0 }],
      ['w134016450', 'R', { edge: 2 }],
    ],
  ],
]
const planned = new Map<string, HomePlan[][]>()
function groups(type: HomeType, change: HomeChange = {}) {
  const key = type + JSON.stringify(change)
  if (!planned.has(key))
    planned.set(
      key,
      plots.map(([way, homes]) => planHomes([{ way, row: { type, ...change, homes } }]))
    )
  return planned.get(key)!
}
const variants: [HomeType, HomeChange][] = [
  ...(Object.keys(homeTypes) as HomeType[]).map((type): [HomeType, HomeChange] => [type, {}]),
  ['baySemi', { roof: 'half', loft: ['light', 'dormer'] }],
  ['baySemi', { roof: 'gable', loft: ['box'], porch: 'glazed' }],
  ['paleSemi', { bay: { shape: 'bow', storeys: 2 }, porch: 'lean' }],
  ['postWarSemi', { ridges: 'across', roof: 'hip', upper: 'tile', cover: 'concrete', crest: undefined }],
  ['tiledSemi', { bay: { top: 'parapet' }, porch: 'recess', loft: ['solar'] }],
  [
    'gaultBay',
    { bay: { top: 'battlement', storeys: 2 }, porch: 'round', dentil: 'brick', bandAt: [3], band: 'brick' },
  ],
  [
    'detached',
    { door: 2.8, bay: { wide: 1.2, twin: true, at: 0.85 }, walls: { left: { bay: { wide: 1.8 } } }, crown: 2 },
  ],
  ['councilPlain', { passage: [0.85, 1.1, 'arch'], lower: [[0.5, 1.2, 2]], heads: [2.2, 4.8] }],
  ['gaultBay', { bay: { pier: 0.2 }, divider: 'wall', jambs: 'brick' }],
  [
    'renderedRow',
    { bay: { top: 'roof' }, heads: [2.35, 4.35], tall: [1.5, 1.25], quoins: 'render', quoinsAt: 'left' },
  ],
  [
    'gaultBay',
    {
      bay: { top: 'parapet', roundels: true },
      porch: 'round',
      keystone: true,
      pipes: 'corner',
      garden: 'ranch',
      divider: 'wall',
      gardenWall: 'gault',
    },
  ],
  ['infill', { add: [{ at: [1.9, 3.5, -2, 0.2], wing: { eaves: 2.6, garage: true } }], porch: 'none' }],
  [
    'infill',
    {
      porch: 'cheeks',
      plinth: 'render:#3a3d43',
      loft: ['lights'],
      garden: 'beds',
      add: [
        { at: [0.4, 3.6, -6, -3], wing: { eaves: 2.4, ridge: 3.4, roof: 'cross', open: 2.1, posts: true } },
      ],
    },
  ],
  ['gaultBay', { band: 'brick', bandAt: [0.45, 3, 5.6, 6.6], bandHigh: 0.075, stackIn: 0.2, stackHigh: 1.4 }],
  [
    'lowSemi',
    { rear: { eaves: 5.1, walls: { rear: { lower: [[0.5, 1.9]], upper: [[0.5, 1.2, 2]] } } }, screen: true },
  ],
]

/** Every type on the test outlines. */
const all = () => variants.flatMap(([type, change]) => groups(type, change).flat())

// npm test asks the same of every listed home, in the regionalHomes files. Run by hand, this file checks
// the homes of the street files you changed, or those you name by street file or building:
// HOMES=w4196885,w172788330 npx tsx --test server/test/regionalSuburbs.test.ts
checkChosen()

test('Every type keeps a closed roof and closed walls over real outlines', () => {
  for (const [type, change] of variants)
    for (const plans of groups(type, change)) closed(plans, type + ' ' + JSON.stringify(change), 16, 5)
})

test('A home drawn on its own for the export is closed at its party walls too', () => {
  for (const [type, change] of variants)
    for (const p of groups(type, change).slice(0, 2).flat())
      closed([p], 'alone ' + type + ' ' + JSON.stringify(change), 12, 4, [paint([bare(p)], 'building')])
})

test('Homes under one roof meet at the party wall', () => {
  assert.ok(all().filter(meets).length > 60)
})

test('The main roof meets its walls at the eaves and hips every free end which asks for one', () => {
  assert.ok(all().reduce((sum, p) => sum + hips(p), 0) > 50)
  // The ground beside the last test pair stands back and gets a low roof of its own.
  const [, corner] = groups('baySemi').at(-1)!
  assert.ok(corner.wings.some((w) => w.place === 'left' && w.wing!.eaves < 3))
  assert.ok(Math.min(...corner.main.ring.map(([u]) => u)) > -0.3)
})

test('Doors and windows stay inside their walls and each home opens at the ground', () => {
  for (const p of all()) opensWell(p)
})

test('Openings stay clear of the corner bricks and are drawn in place with their bays', () => {
  for (const p of all()) drawsOpenings(p)
})

test('Chimneys, roof lights and panels sit on the roof', () => {
  assert.ok(all().reduce((sum, p) => sum + roofThings(p), 0) > 60)
})

test('Everything a walker can touch outside the outline is solid, and nothing invisible is', () => {
  for (const p of all()) isSolid(p)
})

test('Homes keep to their share of triangles, less in the distance', () => {
  for (const p of all()) {
    const near = paint([p]).count
    assert.ok(near < 2700, [p.id, p.type, near].join(' '))
    const far = paint([{ ...p, far: true, garden: undefined }]).count
    assert.ok(far <= 700, [p.id, p.type, 'far', far].join(' '))
  }
})

test('Every garden of a mix turns up and the homes of a street differ', () => {
  for (const [name, type] of Object.entries(homeTypes) as [HomeType, HomeOptions][]) {
    if (!type.mix) continue
    const seen = new Set(region.buildings.slice(0, 600).map((b) => (mixed(b.id) >>> 2) % type.mix!.length))
    assert.equal(seen.size, type.mix.length, name)
  }
  const row = homes(['w172640756', 'w430376518', 'w430376520', 'w430376526', 'w430376531', 'w430376536'], {
    edge: 0,
  })
  assert.ok(new Set(row.map((p) => p.options.garden)).size > 1)
})

/** Homes of one council row on the test street. */
function homes(ids: string[], change: HomeChange = {}, doors = 'L', way = hobart) {
  return planHomes([{ way, row: { type: 'councilRow', ...change, homes: ids.map((id) => [id, doors]) } }])
}
test('A home faces the road it names', () => {
  const site = sites.get('w172640756')!
  const reach = (p: HomePlan, id: string) => {
    const ahead = [0, -4].map((v) => {
      const at = toWorld(p.frame, [p.wide / 2, v])
      const { points } = roads.get(id)!
      return Math.min(...points.slice(1).map((b, i) => nearest(...at, points[i], b)))
    })
    return ahead[1] < ahead[0]
  }
  // Without an edge the plan takes the wall towards the road, also a named one.
  const [here] = homes([site.id])
  assert.ok(reach(here, hobart.id))
  const other = region.roads.find(
    (f) =>
      f.id !== hobart.id &&
      f.tags.highway === 'residential' &&
      f.points.some(([x, z]) => Math.hypot(x - site.points[0][0], z - site.points[0][1]) < 60)
  )!
  const [there] = homes([site.id], { road: other.id })
  assert.ok(reach(there, other.id), 'faces away from ' + other.id)
})

test('The gable of a front part carries timber above its eaves', () => {
  const tint = '#123456'
  const wing = { eaves: 5.1, ridge: 7, roof: 'gable', walls: { front: {} } } as const
  const [plain, framed] = ([undefined, tint] as const).map((timber) => {
    const [p] = homes(['w172640756'], { bay: false, add: [{ at: [1, 5, -0.5, 0], wing: { ...wing, timber } }] })
    const k = new Faces()
    const studs: Vec2[] = []
    const { tri } = k
    k.tri = (a, b, c, colour, ...rest) => {
      if (colour === tint)
        for (const corner of [a, b, c]) {
          const [x, y, z] = new T.Vector3(...(corner as Point)).applyMatrix4(k.base)
          const [u, v] = toLocal(p.frame, [x, z])
          assert.ok(Math.abs(v + 0.5) < 0.05, 'a timber stands off its wall')
          studs.push([u, y])
        }
      tri.call(k, a, b, c, colour, ...rest)
    }
    paintHome(k as unknown as Kit, p)
    // The home stands on its datum here.
    return { studs: studs.map(([u, y]): Vec2 => [u, y - p.datum + foundationLevel(p.site)]), count: k.count }
  })
  assert.equal(plain.studs.length, 0)
  assert.ok(framed.count > plain.count + 10)
  for (const [u, y] of framed.studs) {
    assert.ok(u > 0.99 && u < 5.01 && y > 4.95, 'timber at ' + u + ', ' + y)
    assert.ok(y < 7 - Math.abs(u - 3) * 0.95 + 0.12, 'timber over the roof at ' + u + ', ' + y)
  }
})

test('The ceiling over an open part keeps to a stepped outline', () => {
  // The fronts of these bungalows step forward beside their doors.
  const front = { eaves: 2.6, ridge: 4.05, roof: 'lean', open: 2.1 } as const
  const change: HomeChange = { edge: [29, 13], depth: 5.3, porch: 'none', front }
  const row: HomeRow = { type: 'lowBungalow', ...change, homes: [['w174291176', 'LLLL']] }
  let bent = 0
  for (const p of planHomes([{ way: roads.get('w27733871')!, row }])) {
    const rings = p.wings.filter((w) => w.wing?.open).map((w) => w.ring)
    if (rings.some((r) => r.length > 4)) bent++
    const k = new Faces()
    let covered = 0
    const { tri } = k
    k.tri = (a, b, c, ...rest) => {
      const ceiling = [a, b, c].map(([x, , z]): Vec2 => [x, -z])
      if (k.base.elements[13] === p.datum - foundationLevel(p.site) && [a, b, c].every((q) => q[1] === 2.1)) {
        covered += Math.abs(area(ceiling))
        const middle = [0, 1].map((i) => (ceiling[0][i] + ceiling[1][i] + ceiling[2][i]) / 3) as Vec2
        assert.ok(
          rings.some((r) => inside(middle, r)),
          p.id + ' has a ceiling outside its walls'
        )
      }
      tri.call(k, a, b, c, ...rest)
    }
    paintHome(k as unknown as Kit, p)
    const under = rings.reduce((sum, r) => sum + area(r), 0)
    assert.ok(Math.abs(covered - under) < 0.01, [p.id, covered, 'of', under].join(' '))
  }
  assert.ok(bent > 1)
})

test('Mistakes in a street file name the building', () => {
  const wrong: [HomeChange, string, RegExp][] = [
    [{}, 'left', /doors/],
    [{ edge: 40 }, 'L', /edge 40/],
    [{ at: [2] }, 'L', /party lines/],
    [{ each: { 2: {} } }, 'LR', /home 2/],
    [{ wall: 'brik:#8d6351' as never }, 'L', /wall cannot be brik/],
    [{ cover: 'plain:#57' }, 'L', /cover cannot be/],
    [{ trim: 'white' as never }, 'L', /trim cannot be white/],
    [{ rear: [2.4, 3.3], side: 0 }, 'L', /0 m high/],
    [{ front: { eaves: 5, timber: 'black' as never } }, 'L', /wing timber cannot be black/],
    [{ walls: { left: { board: ['A', 0.5, 3, 1, 'blue' as never] } } }, 'L', /board ink cannot be blue/],
    [{ road: 'w1' }, 'L', /no road w1/],
    [{ bay: { at: 0.3 } }, 'L', /covers the door/],
    [{ walls: { rear: { bay: { at: 0.5 } } } }, 'L', /not to the rear/],
    [{ garden: 'none', fences: [['fence', [0, -2], [3, -2]]] }, 'L', /fences need a garden/],
  ]
  for (const [change, doors, text] of wrong)
    assert.throws(
      () => homes(['w172640756'], change, doors),
      (e: Error) => e.message.startsWith('Home w172640756: ') && text.test(e.message),
      JSON.stringify(change)
    )
  // Neither a typing error nor a building with its own model passes unseen.
  assert.throws(() => homes(['w17264075']), /^Error: Home w17264075: the map has no such building/)
  assert.throws(() => homes(['w620733684']), /^Error: Home w620733684 has a model of its own/)
})

test('Only the listed buildings change', () => {
  const owners = new Set(models.map((m) => m.id))
  for (const [id, { terraces, parade, joinery, homes }] of studies) {
    const other = [
      ...(terraces?.rows.flatMap((r) => r.ids) ?? []),
      ...(parade?.map(([shop]) => shop) ?? []),
      ...(joinery ?? []),
    ]
    for (const site of [
      ...other,
      ...(homes?.flatMap((row: HomeRow) => row.homes.map(([home]) => home)) ?? []),
    ]) {
      assert.ok(!owners.has(site), id + ' lists ' + site + ' twice')
      owners.add(site)
    }
    for (const row of homes ?? [])
      for (const [home, doors = 'L', change] of row.homes) {
        assert.ok(sites.has(home) && homePlans.has(home), id + ' lacks ' + home)
        assert.match(doors, /^[LRC]+$/, home)
        const road = (change as HomeOptions | undefined)?.road ?? row.road
        assert.ok(!road || roads.has(road), home)
      }
  }
  const silent = new Proxy({}, { get: (_, key) => assert.fail('Unlisted building uses ' + String(key)) })
  for (const b of region.buildings)
    if (!homePlans.has(b.id)) assert.equal(suburbanHomes(silent as Kit, b), false, b.id)
})

/** A pair with its doors together and what it draws, in the frame of each home. */
function pair(change: HomeChange, doors = ['R', 'L']) {
  const row: HomeRow = {
    type: 'councilRow',
    edge: 0,
    lintel: 'render',
    ...change,
    homes: ['w430376507', 'w430376504'].map((id, i): HomeRow['homes'][number] => [id, doors[i]]),
  }
  return planHomes([{ way: hobart, row }]).map((plan) => {
    const k = paint([bare(plan)])
    const points = corners(k).map(([x, y, z]): Point => {
      const [u, v] = toLocal(plan.frame, [x, z])
      return [u, y - plan.datum, v]
    })
    return { plan, points, count: k.count }
  })
}
/** Corners in the first list which the second one lacks. */
const extra = (a: Point[], b: Point[]) => {
  const key = (p: Point) => p.map((n) => n.toFixed(3)).join()
  const seen = new Set(b.map(key))
  return a.filter((p) => !seen.has(key(p)))
}

test('A paved front runs from the wall to the footway without a garden', () => {
  for (const { plan } of pair({ garden: 'paved', bins: true, screen: true })) {
    assert.deepEqual(plan.garden!.items, [])
    const [strip] = plan.garden!.paving
    assert.ok(Math.max(...strip.map((q) => q[1])) > -0.05)
    for (const at of strip.slice(0, 2)) {
      const { points } = hobart
      const off = Math.min(
        ...points.slice(1).map((b, i) => nearest(...toWorld(plan.frame, at), points[i], b) ** 0.5)
      )
      assert.ok(off < roadWidth(hobart) / 2 + footWidth(hobart), 'a gap of grass is left at ' + at)
    }
    const tints: string[] = []
    const k = { convexGround: (_: Vec2[], y: number, tint: string) => tints.push(y + ' ' + tint) }
    paintGarden(k as unknown as Kit, plan)
    assert.deepEqual(tints, ['0.03 pavement:#cbc5b9'])
  }
})

test('A home can do without a front door', () => {
  const kinds = ({ plan }: { plan: HomePlan }) =>
    openings(plan, plan.main, plan.main.edges.find((e) => e.face === 'front')!).map((o) => o.kind)
  assert.ok(pair({}).every((home) => kinds(home).includes('door')))
  assert.ok(pair({ doorStyle: 'none' }).every((home) => kinds(home).every((kind) => kind === 'window')))
})

test('Door heads follow the window heads, meet between two doors and can be cambered', () => {
  const plain = pair({})
  const span = (i: number, change: HomeChange, doors?: string[]) => {
    const { plan, points } = pair({ doorLintel: true, ...change }, doors)[i]
    const head = extra(points, doors ? pair(change, doors)[i].points : pair(change)[i].points)
    const us = head.map((q) => q[0])
    const ys = head.map((q) => q[1])
    return { plan, from: Math.min(...us), to: Math.max(...us), tall: Math.max(...ys) - Math.min(...ys) }
  }
  assert.deepEqual(extra(plain[0].points, pair({ doorLintel: false })[0].points), [])
  const [left, right] = [span(0, {}), span(1, {})]
  assert.ok(Math.abs(left.to - left.plan.wide) < 0.01 && Math.abs(right.from) < 0.01, 'the heads do not meet')
  assert.ok(left.from < left.plan.door - 0.5 && left.from > left.plan.door - 0.8)
  assert.ok(Math.abs(left.tall - 0.21) < 0.01)
  // Each door has its own head where they stand apart or have an arch.
  const apart = span(0, {}, ['L', 'R'])
  assert.ok(Math.abs((apart.from + apart.to) / 2 - apart.plan.door) < 0.01 && apart.to < 2)
  const arched = span(0, { camber: true })
  assert.ok(Math.abs((arched.from + arched.to) / 2 - arched.plan.door) < 0.01)
  assert.ok(arched.tall > 0.22 && arched.tall < 0.25)
})

test('Courses can stop at the corner', () => {
  const courses = (change: HomeChange) => {
    const [{ points }] = pair({ band: 'brick', bandAt: [2.7], ...change })
    return extra(points, pair({})[0].points)
  }
  const side = ([u, , v]: Point) => u < 0.01 && v > 0.5
  assert.ok(courses({}).some(side))
  const front = courses({ bandOn: 'front' })
  assert.ok(front.length && !front.some(side))
})

test('Pipes can keep to the party walls with a chimney', () => {
  const pipe = (change: HomeChange) => pair({ pipes: 'stack', ...change })[0].count - pair(change)[0].count
  assert.equal(pipe({ stack: 'door' }), 0)
  assert.equal(pipe({ stack: 'both' }), 0)
  assert.ok(pipe({ stack: 'far' }) < 0)
  assert.ok(pipe({ stack: 'none' }) < 0)
})

test('A garden can have its own depth away from the street', () => {
  const change: HomeChange = { edge: 0, garden: 'hedge', drive: 'none', bins: false, plot: 4.8 }
  for (const plan of homes(['w172640756', 'w430376518'], change)) {
    const front = plan.garden!.items.filter(({ a, b }) => Math.abs(a[1] - b[1]) < 0.01)
    assert.ok(front.length && front.every(({ a }) => Math.abs(a[1] + 4.8) < 0.01))
  }
})

test('A garden wall has a thin coping without eaves', () => {
  const add: HomeChange['add'] = [{ at: [0.2, 0.43, 9, 14], wing: { eaves: 1.9, cover: 'plain:#8f4a38' } }]
  const points = extra(pair({ add })[0].points, pair({})[0].points)
  const [us, ys] = [points.map((q) => q[0]), points.map((q) => q[1])]
  assert.ok(Math.max(...ys) > 1.9 && Math.max(...ys) < 1.96)
  assert.ok(Math.min(...us) > 0.15 && Math.max(...us) < 0.48, 'the coping hangs over')
})

test('Corner bricks can stand at a party wall too and one home can do without', () => {
  const [plain, bricks, both] = [{}, { quoins: 'brick' }, { quoins: 'brick', quoinsAt: 'right' }] as const
  const { plan, points } = pair(both)[0]
  const more = extra(points, pair(bricks)[0].points)
  assert.ok(more.length && more.every(([u, , v]) => u > plan.wide - 0.5 && v < 0.01))
  assert.ok(extra(pair(bricks)[0].points, pair(plain)[0].points).some(([u]) => u < 0.5))
  assert.equal(resolve('councilRow', { quoins: 'brick' }, { quoins: false }).quoins, undefined)
  assert.equal(resolve('councilRow', { quoins: 'brick' }, {}).quoins, 'brick')
})

test('The main roof runs down over a tall bay and over two which meet', () => {
  const change: HomeChange = { bay: { top: 'roof', storeys: 2, wide: 2.4, at: 1 }, heads: [2.35, 4.35] }
  const met = pair(change, ['L', 'R']).map(({ plan }) => plan)
  assert.deepEqual(
    met.map((p) => bayRoof(p, p.bay!).shared),
    [
      [false, true],
      [true, false],
    ]
  )
  // On its own each bay has both splays.
  assert.deepEqual(bayRoof(met[0], met[0].bay!, false).shared, [false, false])
  for (const plans of [met, pair(change, ['R', 'L']).map(({ plan }) => plan)]) {
    const k = paint(plans.map(bare))
    for (const p of plans) {
      const { outline, level } = bayRoof(p, p.bay!)
      const us = outline.map((q) => q[0])
      for (let i = 1; i < 12; i++) {
        const at: Vec2 = [Math.min(...us) + ((Math.max(...us) - Math.min(...us)) * i) / 12, -0.4]
        if (!inside(at, outline)) continue
        const [x, z] = toWorld(p.frame, at)
        const hit = look(k, new T.Vector3(x, 40, z), new T.Vector3(0, -1, 0))
        const top = 40 - hit.distance - p.datum
        assert.ok(hit.front && top > level - 0.02 && top < p.eaves + 0.2, p.id + ' bay roof at ' + at)
      }
    }
  }
})

test('Pipes can keep to the free corners', () => {
  const [left, right] = pair({ pipes: 'corner', stack: 'none' }).map(({ plan, points }, i) => ({
    plan,
    us: extra(points, pair({ pipes: 'stack', stack: 'none' })[i].points).map((q) => q[0]),
  }))
  assert.ok(left.us.length && left.us.every((u) => u < 0.2))
  // The other home stands between two neighbours.
  assert.ok(right.plan.joined[1] && !right.us.length)
})

test('A garden names its bricks and the boundary between two homes', () => {
  const change: HomeChange = { edge: 0, garden: 'rail', drive: 'none', bins: false }
  const kinds = (more: HomeChange) =>
    homes(['w172640756', 'w430376518'], { ...change, ...more }).map((p) => {
      const items = p.garden!.items.map(({ kind, a, b }) => [
        Math.abs(a[1] - b[1]) < 1 ? 'front' : 'side',
        kind,
      ])
      return new Set(items.map(String))
    })
  for (const set of kinds({})) assert.ok(set.has('front,rail') && !set.has('side,wall'))
  assert.ok(kinds({ divider: 'wall' }).some((set) => set.has('side,wall')))
  assert.ok(kinds({ garden: 'ranch' }).every((set) => set.has('front,ranch')))
  const tints = (gardenWall?: 'brick:#a35a46') => {
    const seen = new Set<string>()
    for (const p of homes(['w172640756'], { ...change, gardenWall })) {
      const k = new Faces()
      k.tint = (tint) => seen.add(tint)
      paintGarden(k as unknown as Kit, p)
    }
    return seen
  }
  assert.ok(tints().has('stock:#dcc9a2') && !tints('brick:#a35a46').has('stock:#dcc9a2'))
})

test('A row can run on past an old outline and stays solid there', () => {
  const [short] = homes(['w172640756'], { edge: 0 })
  const [long] = homes(['w172640756'], { edge: 0, stretch: [1, 2] })
  assert.ok(Math.abs(long.wide - short.wide - 3) < 0.01)
  const end = toWorld(short.frame, [short.wide + 1.5, short.depth / 2])
  assert.ok(!homeSolids(short).some((f) => inside(end, f.points)))
  assert.ok(homeSolids(long).some((f) => inside(end, f.points)))
})

test('Parapets can have roundels and round doors a keystone', () => {
  const grows = (plain: HomeChange, more: HomeChange) => pair(more)[0].count > pair(plain)[0].count
  assert.ok(grows({ bay: { top: 'parapet' } }, { bay: { top: 'parapet', roundels: true } }))
  assert.ok(grows({ porch: 'round' }, { porch: 'round', keystone: true }))
})
