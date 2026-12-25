import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import { terrainHeight } from '@camwalk/shared'
import type { Kit } from '../../client/src/three/kit'
import { paintGarden } from '../../client/src/three/regional/homeGarden'
import { homePlans, planHomes, toWorld, type HomePlan } from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'
import { localFootway, raisedFootway, roadSection } from '../../client/src/three/regional/footways'
import { paintDoor } from '../../client/src/three/regional/homeFronts'
import { coat } from '../../client/src/three/regional/homeFinish'
import { footWidth, profiles } from '../../client/src/three/regional/roadSection'
import { studies } from '../../client/src/three/regional/streetStudies'
import { kerb, kerbPosts, verge, verges, vergeTrunks } from '../../client/src/three/regional/vergePlan'
import { paintBirch, paintVerges } from '../../client/src/three/regional/birchVerges'
import { paintPosts } from '../../client/src/three/regional/kerbPosts'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { nearest, occupies, regionalFurniture, roadWidth, streetClear } from '../../client/src/three/streetPlan'

const [first] = homePlans.values().next().value!
const langham = region.roads.find((f) => f.id === 'w4196885')!
/** Colours of everything drawn in front of a pair on Langham Road, in order. */
function gardens(change: HomeChange) {
  const pair = planHomes([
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
  return pair.map((plan) => {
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
  for (const { way: id, segment, side, from, to, footway, at, birch } of verges) {
    const way = roads.get(id)!
    assert.equal(roadWidth(way) / 2, kerb(way), id)
    const about = [id, segment, side, from].join(' ')
    for (let along = from; along <= to; along += 0.25) {
      assert.ok(pavementLift(...at(along, 0.5)) > 0.03, about + ' lies on a dropped kerb')
      assert.ok(streetClear(...at(along, footway * 0.7), 0.33), about + ' leaves no way past')
      const [x, z] = at(along, 0)
      for (const { frame, garden, site } of homePlans.near({
        west: x - 25,
        east: x + 25,
        north: z - 25,
        south: z + 25,
      }))
        for (const ring of Math.hypot(frame.x - x, frame.z - z) < 25 ? (garden?.paving ?? []) : []) {
          // The drive runs on over the footway to the kerb.
          const out = Math.min(...ring.map(([, v]) => v))
          const [l, r] = [Math.min(...ring.map(([u]) => u)), Math.max(...ring.map(([u]) => u))]
          const drive = [
            [l, out - 3],
            [r, out - 3],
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
  for (const { footway } of verges) assert.ok(verge(footway).far < footway - 0.6)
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

const behindVerges = ['w4076056', 'w4076061']
test('Langham Road has a wider footway, and its gardens start behind it', () => {
  assert.equal(footWidth(langham), 2.5)
  // The surveyed footways of Thornton Road and St Margaret's Road lie behind a verge.
  assert.deepEqual(
    [...profiles.keys()]
      .filter((road) => !studies.get(road.id)?.footway && footWidth(road) > 2)
      .map(({ id }) => id)
      .sort(),
    behindVerges
  )
  for (const road of profiles.keys()) {
    if (studies.get(road.id)?.footway !== undefined || behindVerges.includes(road.id)) continue
    const usual = /^(primary|secondary|tertiary)$/.test(road.tags.highway) ? 1.88 : localFootway
    assert.equal(footWidth(road), usual, road.id)
  }
  let pieces = 0
  const homes = studies
    .get(langham.id)!
    .homes!.flatMap((row) => row.homes.flatMap(([id]) => homePlans.get(id)!))
  for (const { way, frame, garden } of homes) {
    if (way !== langham || !garden) continue
    for (const { a, b, thick } of garden.items)
      for (const [x, z] of [a, b].map((p) => toWorld(frame, p))) {
        pieces++
        for (let i = 1; i < langham.points.length; i++)
          assert.ok(
            nearest(x, z, langham.points[i - 1], langham.points[i]) > (kerb(langham) + 2.5 + thick / 2) ** 2
          )
      }
  }
  assert.ok(pieces > 100)
})

/** Every solid drawn by a painter in the local frame of its post or trunk. */
function solids(paint: (k: Kit) => void) {
  const list: { kind: string; at: number[]; tint: string }[] = []
  const k = {
    at: (_x: number, _y: number, _z: number, _yaw: number, draw: () => void) => draw(),
    ground: terrainHeight,
    cyl: (x: number, y: number, z: number, ...rest: (number | string)[]) =>
      list.push({ kind: 'cyl', at: [x, y, z], tint: rest[3] as string }),
    box: (x: number, y: number, z: number, ...rest: (number | string)[]) =>
      list.push({ kind: 'box', at: [x, y, z], tint: rest[3] as string }),
    rod: (...a: (number | string)[]) =>
      list.push({ kind: 'rod', at: a.slice(0, 6) as number[], tint: a[7] as string }),
    tri: (a: number[], b: number[], c: number[], tint: string) =>
      list.push({ kind: 'tri', at: [...a, ...b, ...c], tint }),
    sign: (x: number, y: number, z: number, _w: number, _h: number, print: string) =>
      list.push({ kind: 'sign', at: [x, y, z], tint: print }),
  }
  paint(k as unknown as Kit)
  return list
}

test('Poles and lamps stand at the kerb, and their wires hang clear of lorries', () => {
  for (const { way, at, segment } of kerbPosts) {
    const road = region.roads.find((f) => f.id === way)!
    const off = Math.sqrt(nearest(...at, road.points[segment], road.points[segment + 1])) - kerb(road)
    assert.ok(off > 0.2 && off < 0.45)
    assert.ok(!streetClear(...at, 0.05))
    // Pearce Close is so short that its kerb is low from end to end.
    if (way !== 'w3997778') assert.ok(pavementLift(...at) > 0.03, 'a post stands on a dropped kerb')
  }
  const drawn = langham.points.slice(1).flatMap((_, i) => solids((k) => paintPosts(k, langham.id, i)))
  for (const { at } of drawn) assert.ok(at.every(Number.isFinite))
  assert.equal(drawn.filter(({ kind, tint }) => kind === 'sign' && tint === '20').length, 4)
  // Wires are drawn in map coordinates and the posts in their own.
  const wires = drawn.filter(({ kind, at }) => kind === 'rod' && at[0] > 2000)
  assert.ok(wires.length > 20)
  for (const { at } of wires) {
    const [x, y, z, u, v, w] = at
    assert.ok(Math.min(y - terrainHeight(x, z), v - terrainHeight(u, w)) > 4.4)
  }
})

test('No two birches share their bark, and the leaves hang above head height', () => {
  const trees = verges.flatMap(({ birch }) => (birch ? [birch] : []))
  const marks = new Set<string>()
  for (const { at, height } of trees) {
    const parts = solids((k) => paintBirch(k, at, height))
    for (const part of parts) assert.ok(part.at.every(Number.isFinite))
    const triangles = parts.filter(({ kind }) => kind === 'tri')
    const leaves = triangles.filter(({ tint }) => tint.startsWith('xuLeaves:'))
    assert.ok(leaves.length > 200 && triangles.length < 4200, String(triangles.length))
    // The picture fills the lower two thirds of its triangle at most.
    for (const { at: p } of leaves) assert.ok(Math.min(p[1], p[4], p[7]) > 1.9)
    const bark = triangles.filter(({ tint }) => !tint.startsWith('xuLeaves:'))
    marks.add(bark.map(({ at: p }) => p[1].toFixed(2)).join())
    // Dark bark is broken up above the foot of the trunk, never a closed ring.
    for (let y = 0.5; y < 1.8; y += 0.05) {
      const dark = new Set<number>()
      for (const { at: p } of bark) {
        if (Math.min(p[1], p[4], p[7]) > y || Math.max(p[1], p[4], p[7]) < y) continue
        const turn = Math.atan2(p[2] + p[5] + p[8], p[0] + p[3] + p[6]) / Math.PI
        dark.add(Math.floor((turn + 1) * 9.999))
      }
      assert.ok(dark.size < 17, `${dark.size} of 20 at ${y}`)
    }
  }
  assert.equal(marks.size, trees.length)
})

test('An arch in a painted front has no ring of bricks, and one in brick keeps it', () => {
  const { quoins: _, ...options } = first.options
  /** Corners of the ring, which stands 20 mm in front of the wall. */
  const ring = (wall: string, quoins?: 'brick:#8d6351') => {
    let proud = 0
    const k = new Proxy({} as Record<string, unknown>, {
      get: (_, name) =>
        (name === 'tri' &&
          ((...faces: number[][]) => {
            for (const [, , z] of faces.slice(0, 3)) if (Math.abs(z - 0.02) < 1e-6) proud++
          })) ||
        (() => {}),
    })
    const hole = { kind: 'arch', x: 2, w: 1.2, low: 0.1, top: 2.5, deep: 0.8, lights: 1 } as const
    const plan = { ...first, options: { ...options, wall, quoins }, far: false }
    paintDoor(k as unknown as Kit, plan as HomePlan, hole, () => coat(wall))
    return proud
  }
  assert.ok(ring('brick') > 20)
  assert.equal(ring('render'), 0)
  assert.equal(ring('render', 'brick:#8d6351'), ring('brick'))
})
