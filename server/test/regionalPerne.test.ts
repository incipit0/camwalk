import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import { paintGarden } from '../../client/src/three/regional/homeGarden'
import { homePlans, planHomes, toWorld } from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'
import { localFootway, raisedFootway, roadSection } from '../../client/src/three/regional/footways'
import { kerb, verge, verges, vergeTrunks } from '../../client/src/three/regional/vergePlan'
import { paintVerges } from '../../client/src/three/regional/verges'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { occupies, regionalFurniture, roadWidth, streetClear } from '../../client/src/three/streetPlan'

const langham = region.roads.find((f) => f.id === 'w4196885')!
/** Colours of everything drawn in front of a pair on Langham Road, in order. */
function gardens(change: HomeChange) {
  const plans = planHomes([
    {
      way: langham,
      row: {
        type: 'baySemi',
        edge: 3,
        ...change,
        homes: [
          ['w172788330', 'L'],
          ['w172927395', 'R'],
        ],
      },
    },
  ])
  return plans.map((plan) => {
    const tints: string[] = []
    const k = {
      at: (_x: number, _y: number, _z: number, _yaw: number, paint: () => void) => paint(),
      box: (...a: (number | string)[]) => tints.push(a[6] as string),
      tri: (...a: unknown[]) => tints.push(a[3] as string),
      convexGround: (_: unknown, _y: number, tint: string) => tints.push(tint),
    }
    paintGarden(k as unknown as Kit, plan)
    return tints
  })
}

test('A front wall takes the brick it is given, and every other home keeps the one picked by ID', () => {
  const plain = gardens({ garden: 'wall' })
  assert.ok(plain.every((tints) => tints.some((t) => /^(stock|brick):/.test(t))))
  const [red, pale] = (['brick:#8d6351', 'gault:#ab9e7a'] as const).map((gardenWall) =>
    gardens({ garden: 'wall', gardenWall })
  )
  for (const tints of red)
    assert.ok(tints.some((t) => t.startsWith('brick:')) && !tints.includes('stock:#fff3dc'))
  for (const tints of pale) assert.ok(tints.some((t) => t.startsWith('stock:')))
  assert.notDeepEqual(red, pale)
  // Named without a wall it changes nothing.
  assert.deepEqual(gardens({ garden: 'hedge', gardenWall: 'brick' }), gardens({ garden: 'hedge' }))
  assert.throws(() => gardens({ gardenWall: 'stone:#ffffff' as never }), /gardenWall cannot be/)
})

test('Verges lie on the footway between the drives, and walkers pass behind every birch', () => {
  assert.ok(verges.length > 25 && vergeTrunks.length > 15)
  const roads = new Map(region.roads.map((f) => [f.id, f]))
  for (const { way: id, segment, side, from, to, at, birch } of verges) {
    const way = roads.get(id)!
    assert.equal(roadWidth(way) / 2, kerb, id)
    const about = [id, segment, side, from].join(' ')
    for (let along = from; along <= to; along += 0.25) {
      assert.ok(pavementLift(...at(along, 0.5)) > 0.03, about + ' lies on a dropped kerb')
      assert.ok(streetClear(...at(along, 1.03), 0.33), about + ' leaves no way past')
      for (const plans of homePlans.values())
        for (const { frame, garden, site } of plans)
          for (const ring of Math.hypot(frame.x - at(along, 0)[0], frame.z - at(along, 0)[1]) < 25
            ? (garden?.paving ?? [])
            : []) {
            // The drive runs on over the footway to the kerb.
            const out = Math.min(...ring.map(([, v]) => v))
            const [l, r] = [Math.min(...ring.map(([u]) => u)), Math.max(...ring.map(([u]) => u))]
            const drive = [
              [l, out - 2],
              [r, out - 2],
              [r, out],
              [l, out],
            ].map(([u, v]) => toWorld(frame, [u, v]))
            const lane = { id: '', tags: {}, points: drive }
            assert.ok(!occupies(...at(along, 0.5), lane, 0), about + ' closes the drive of ' + site.id)
          }
    }
    if (birch) assert.ok(!streetClear(...birch.at, 0.05), about)
  }
  for (const trunk of vergeTrunks) assert.ok((regionalFurniture as unknown[]).includes(trunk), trunk.id)
})

/** Finish and corners of every triangle of a painter for the ground. */
function faces(paint: (k: Kit) => void) {
  const list: { tint: string; points: number[][] }[] = []
  const k = {
    tri: (a: number[], b: number[], c: number[], tint: string) => list.push({ tint, points: [a, b, c] }),
    groundWall() {},
    cyl() {},
    rod() {},
    at() {},
    ground: () => 0,
  }
  paint(k as unknown as Kit)
  return list
}

test('The grass sits just over the footway and faces up', () => {
  for (let i = 0; i < langham.points.length - 1; i++)
    for (const { tint, points } of faces((k) => paintVerges(k, langham.id, i))) {
      const [a, b, c] = points
      assert.match(tint, /^grass:/)
      assert.ok((c[0] - a[0]) * (b[2] - a[2]) - (b[0] - a[0]) * (c[2] - a[2]) > 0, 'grass is upside down')
      const [x, y, z] = [0, 1, 2].map((j) => (a[j] + b[j] + c[j]) / 3)
      const over = y - pavementLift(x, z)
      assert.ok(over > 0.006 && over < 0.025, `${x}, ${z}: ${over}`)
    }
  assert.ok(verge.far < localFootway - 0.6)
})

test('Only streets which ask for tarmac lose their flags', () => {
  const finishes = (id: string) => {
    const f = region.roads.find((road) => road.id === id)!
    return new Set(faces((k) => raisedFootway(f, 0, 1, roadSection(f, 0), k)).map((face) => face.tint))
  }
  const flags = 'pavement:#cbc5b9'
  assert.ok(!finishes(langham.id).has(flags))
  assert.ok([...finishes(langham.id)].some((tint) => tint.startsWith('asphalt:')))
  // Radegund Road and Hobart Road.
  for (const id of ['w3733133', 'w4196808']) assert.ok(finishes(id).has(flags), id)
})
