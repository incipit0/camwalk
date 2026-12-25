import assert from 'node:assert/strict'
import path from 'node:path'
import { test } from 'node:test'
import * as T from 'three'
import { createServer } from 'vite'
import type { Marker } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { build, Kit } from '../../client/src/three/kit'
import { placeHomes, places, placeTrees, placeWays } from '../../client/src/three/regional/places'

// Load the district code as the game does. Vite supplies the file lists.
async function game(t: { after(done: () => Promise<void>): void }) {
  const server = await createServer({
    configFile: false,
    root: path.join(import.meta.dirname, '../../client'),
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  })
  t.after(() => server.close())
  const load = <M>(file: string) => server.ssrLoadModule('/src/three/' + file) as Promise<M>
  const painting =
    await load<typeof import('../../client/src/three/regional/placePainters')>('regional/placePainters.ts')
  await Promise.all(painting.placePacks.map((pack) => pack.load()))
  return { ...painting, ...(await load<typeof import('../../client/src/three/Region')>('Region.ts')) }
}

test('Tiles draw every ground, street, home and tree of a place', async (t) => {
  const { painters, regionalDistricts, outerWood } = await game(t)
  const drawn = new Set<string>()
  for (const [name, place] of painters)
    painters.set(name, {
      id: name,
      paint: place.paint && (() => void drawn.add(name)),
      ribbon: place.ribbon && ((_, f) => void drawn.add(f.id)),
      homes: Object.fromEntries(Object.keys(place.homes ?? {}).map((id) => [id, () => void drawn.add(id)])),
    })
  const homes = new Map(region.buildings.map((f) => [f.id, f.points[0]]))
  const spots = [...places.values()].flatMap(({ bounds: b, homes: own = [], ways = [] }) => [
    ...(b ? [[(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]] : []),
    ...own.map((id) => homes.get(id)!),
    ...region.roads.filter((f) => ways.includes(f.id)).map((f) => f.points[0]),
  ])
  for (const district of regionalDistricts)
    if (spots.some(([x, z]) => district.near(x, z, 200))) district.paint(new Kit())
  const missing = [
    ...[...places].filter(([, { bounds }]) => bounds).map(([name]) => name),
    // The ground of a place can cover a way in one piece.
    ...[...placeWays].filter(([, name]) => painters.get(name)?.ribbon).map(([id]) => id),
    ...placeHomes.keys(),
  ].filter((id) => !drawn.has(id))
  assert.deepEqual(missing, [])

  const width = 100,
    planted = new Set<string>()
  for (const cell of new Set(placeTrees.map(({ point }) => point.map((v) => Math.floor(v / width)).join()))) {
    const [i, j] = cell.split(',').map(Number),
      trees: Marker[] = []
    outerWood(i, j, width, trees)
    for (const { id } of trees) planted.add(id)
  }
  assert.deepEqual(
    placeTrees.filter(({ id }) => !planted.has(id)),
    []
  )
})

test('The bounds of a place fit its painted ground', async (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  // Signs only need a canvas of some size here.
  const pen = new Proxy({} as Record<string, unknown>, {
    get: (_, key) => (key === 'measureText' ? () => ({ width: 100 }) : () => undefined),
    set: () => true,
  })
  const canvas = { width: 1, height: 1, getContext: () => pen }
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => canvas } })
  t.after(() => Reflect.deleteProperty(globalThis, 'document'))
  const loose: string[] = []
  for (const [name, { bounds }] of places) {
    if (!bounds) continue
    const { default: place } = await import(`../../client/src/three/regional/places/${name}.ts`)
    const { min, max } = new T.Box3().setFromObject(
      build((k) => {
        for (const _ of place.paint(k) ?? []) continue
      })
    )
    // A ground outside them appears late. Loose ones keep it in memory for too long.
    const gaps = [min.x - bounds[0], min.z - bounds[1], bounds[2] - max.x, bounds[3] - max.z]
    if (!gaps.every((gap) => gap >= 0 && gap < 4))
      loose.push(`${name} covers ${[min.x, min.z, max.x, max.z].map((v) => v.toFixed(1)).join(', ')}`)
  }
  assert.deepEqual(loose, [])
})

// Two finishes at one height flicker, e.g. the square w164348387 and the paths
// across it.
test('The outline of a square lies apart from the paths that cross it', async (t) => {
  const { regionalDistricts } = await game(t)
  const levels = new Map<number, Set<string>>()
  class Survey extends Kit {
    override tri(...[a, b, c, finish]: Parameters<Kit['tri']>) {
      const y = a[1]
      if (b[1] !== y || c[1] !== y || y >= 0 || y < -0.03) return
      if ([a, b, c].some(([x, , z]) => Math.hypot(x + 1960, z + 645) < 60))
        levels.set(y, (levels.get(y) ?? new Set()).add(finish))
    }
  }
  for (const district of regionalDistricts) if (district.near(-1960, -645, 60)) district.paint(new Survey())
  assert.deepEqual([...(levels.get(-0.027) ?? [])], ['flags:#e3dacc'])
  assert.ok(levels.get(-0.021)?.size, 'Paths cross the square')
})
