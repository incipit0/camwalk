import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { withinCity } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { distance, walkingRoute } from '../../client/src/geo/walkingRoute'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit, rigid, terrain } from '../../client/src/three/kit'
import type { Place } from '../../client/src/three/regional/placePainters'
import { placeGuards, places, placeTrees, placeWays } from '../../client/src/three/regional/places'
import { roadSection, streets } from '../../client/src/three/regional/roadSection'
import { nearest, occupies, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const folder = path.join(import.meta.dirname, '../../client/src/three/regional/places')
const ways = new Map(region.roads.map((f) => [f.id, f]))
const homes = new Map(region.buildings.map((f) => [f.id, f]))
const painters = new Map<string, Place>()
for (const file of readdirSync(folder).filter((name) => name.endsWith('.ts')))
  painters.set(file.slice(0, -3), (await import(`../../client/src/three/regional/places/${file}`)).default)

/** Counts the faces of a painter and rejects any that are not finite. */
class Meter extends Kit {
  triangles = 0
  constructor(readonly label: string) {
    super()
  }
  private check(values: number[], detail: string, count: number) {
    assert.ok(values.every(Number.isFinite), this.label + ' ' + detail + ' ' + values.join())
    this.triangles += count
  }
  override tri(...args: Parameters<Kit['tri']>) {
    const [a, b, c, finish, uv] = args
    this.check([a, b, c, uv ?? []].flat(2), finish, 1)
    return super.tri(...args)
  }
  override box(...args: Parameters<Kit['box']>) {
    const [x, y, z, w, h, d, finish] = args
    this.check([x, y, z, w, h, d], finish, 12)
    assert.ok(w > 0 && h > 0 && d > 0, this.label + ' has an empty box ' + [w, h, d, finish].join())
    return super.box(...args)
  }
  override cyl(...args: Parameters<Kit['cyl']>) {
    this.check(args.slice(0, 6) as number[], 'cylinder', 48)
    return super.cyl(...args)
  }
  override rod(...args: Parameters<Kit['rod']>) {
    this.check(args.slice(0, 7) as number[], 'rod', 24)
    return super.rod(...args)
  }
  override ball(...args: Parameters<Kit['ball']>) {
    this.check(args.slice(0, 6) as number[], 'ball', 80)
    return super.ball(...args)
  }
}

test('Every place plan names mapped ways once and has a painter', () => {
  const listed = [...places.values()].flatMap((plan) => plan.ways ?? [])
  assert.equal(new Set(listed).size, listed.length, 'A way belongs to one place')
  for (const [id, name] of placeWays) {
    assert.ok(ways.has(id), name + ' ' + id)
    assert.ok(painters.get(name)?.ribbon ?? painters.get(name)?.paint, name + ' draws no ways')
  }
  // Painters load on demand, so the plan alone says where they are needed.
  for (const [name, { paint, homes: own }] of painters) {
    const plan = places.get(name)
    assert.equal(!!plan?.bounds, !!paint, name + ' needs bounds for its ground alone')
    assert.deepEqual([...(plan?.homes ?? [])].sort(), Object.keys(own ?? {}).sort(), name)
  }
})

test('Homes in a place are mapped once and do not repeat a detailed block', () => {
  const seen = new Set<string>()
  for (const [name, { homes: own }] of painters)
    for (const id of Object.keys(own ?? {})) {
      assert.ok(homes.has(id), name + ' ' + id)
      assert.ok(!seen.has(id), id + ' is drawn twice')
      assert.ok(!existsSync(path.join(folder, '../../blocks', id + '.ts')), id + ' already has a block')
      seen.add(id)
    }
})

test('Places use finite faces and ordinary homes stay light', () => {
  for (const [name, place] of painters) {
    const ground = new Meter(name)
    for (const _ of place.paint?.(ground) ?? []);
    for (const id of place.ribbon ? (places.get(name)?.ways ?? []) : []) {
      const f = ways.get(id)!
      terrain(ground, () => {
        for (let i = 0; i < f.points.length - 1; i++) {
          const section = roadSection(f, i)
          if (section.d > 0.01) place.ribbon!(ground, f, i, section)
        }
      })
    }
    assert.ok(ground.triangles < 90000, name + ' ground has ' + ground.triangles + ' triangles')
    for (const [id, draw] of Object.entries(place.homes ?? {})) {
      const site = homes.get(id)!,
        k = new Meter(name + ' ' + id)
      rigid(k, foundationLevel(site), () => draw(k, site))
      assert.ok(k.triangles > 40, id + ' is empty')
      // A row of houses in one outline gets room for each of them.
      const area =
        Math.abs(
          site.points.reduce(
            (sum, [x, z], i, p) => sum + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0],
            0
          )
        ) / 2
      assert.ok(k.triangles < 7000 * Math.max(1, area / 250), id + ' has ' + k.triangles + ' triangles')
    }
  }
})

const box = (points: Vec2[], margin: number) => {
  const xs = points.map(([x]) => x),
    zs = points.map(([, z]) => z)
  return [
    Math.min(...xs) - margin,
    Math.min(...zs) - margin,
    Math.max(...xs) + margin,
    Math.max(...zs) + margin,
  ]
}
const meets = (a: number[], b: number[]) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

test('Placed trees stand clear of buildings and carriageways', () => {
  for (const { point } of placeTrees) {
    const [x, z] = point,
      here = [x, z, x, z]
    for (const b of region.buildings)
      if (meets(here, box(b.points, 1))) assert.ok(!occupies(x, z, b), 'Tree in ' + b.id + ' at ' + point)
    for (const f of region.roads) {
      if (!streets.has(f.tags.highway) || !meets(here, box(f.points, 6))) continue
      const gap = Math.min(...f.points.slice(1).map((b, i) => Math.sqrt(nearest(x, z, f.points[i], b))))
      assert.ok(gap > roadWidth(f) / 2 + 0.3, 'Tree on ' + f.id + ' at ' + point)
    }
  }
})

test('Hedges, walls and trees leave every mapped path open', () => {
  const closed = new Set([...places.values()].flatMap((plan) => plan.closed ?? []))
  const blocked: string[] = []
  const guards = placeGuards.map((g) => box(g.points, 2))
  for (const f of region.roads) {
    if (f.tags.tunnel === 'yes' || closed.has(f.id) || !guards.some((g) => meets(g, box(f.points, 2)))) continue
    const half = roadWidth(f) / 2
    for (let i = 0; i < f.points.length - 1; i++) {
      const section = roadSection(f, i)
      for (let s = 0.5; s < section.d; s += 1) {
        const across = [0, 0.3, -0.3, 0.6, -0.6, 1, -1, half, -half].filter((r) => Math.abs(r) <= half)
        const spots = across.map((r) => section.point(s / section.d, r, 0))
        const [[x, , z]] = spots
        if (!guards.some((g) => meets(g, [x, z, x, z]))) continue
        if (spots.some(([u, , v]) => streetClear(u, v, 0.3, false, walkHeight(u, v)))) continue
        // Some mapped lines run through a building, with or without a place.
        if (region.buildings.some((b) => meets([x, z, x, z], box(b.points, 1)) && occupies(x, z, b, 0.3)))
          continue
        blocked.push(f.id + ' at ' + x.toFixed(1) + ', ' + z.toFixed(1))
      }
    }
  }
  assert.deepEqual(blocked, [])
})

// Some mapped lines run through a building, with or without a place.
const indoors = (f: Feature) =>
  f.points.slice(1).reduce((sum, [x, z], i) => {
    const [u, v] = f.points[i],
      n = Math.ceil(distance([u, v], [x, z]))
    const inside = Array.from({ length: n }, (_, j) => (j + 0.5) / n).filter((t) => {
      const [px, pz]: Vec2 = [u + (x - u) * t, v + (z - v) * t]
      return region.buildings.some((b) => meets([px, pz, px, pz], box(b.points, 0)) && occupies(px, pz, b))
    })
    return sum + inside.length
  }, 0)

// A hedge close beside a path can block the 1.2 m routing grid while the path
// itself stays open. The route then goes round, or finds no way at all.
test('Routes follow every open way of a place from end to end', () => {
  const closed = new Set([...places.values()].flatMap((plan) => plan.closed ?? []))
  const guards = placeGuards.map((g) => box(g.points, 8))
  const length = (line: Vec2[]) => line.slice(1).reduce((sum, b, i) => sum + distance(line[i], b), 0)
  const broken: string[] = []
  let checked = 0
  for (const f of region.roads) {
    const { highway, access, foot, tunnel } = f.tags
    if (!highway || tunnel === 'yes' || closed.has(f.id)) continue
    if (foot === 'no' || access === 'private' || access === 'no') continue
    // No route leads past the edge of the walk.
    if (!f.points.every(([x, z]) => withinCity(x, z))) continue
    if (!placeWays.has(f.id) && !f.points.some(([x, z]) => guards.some((g) => meets(g, [x, z, x, z])))) continue
    const along = length(f.points)
    if (along < 4) continue
    checked++
    const route = walkingRoute(f.points[0], f.points.at(-1)!)
    if ((!route.length || length(route) > along * 1.35 + 12) && indoors(f) < 3)
      broken.push(
        `${f.id} is ${along.toFixed()} m, the route ${route.length ? length(route).toFixed() : 'missing'}`
      )
  }
  assert.ok(checked > 200)
  assert.deepEqual(broken, [])
})
