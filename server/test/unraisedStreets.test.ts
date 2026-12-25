import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { pavementLift } from '../../client/src/three/pavementHeight'
import type { Place } from '../../client/src/three/regional/placePainters'
import { places, unraised } from '../../client/src/three/regional/places'
import { profiles, roadSection } from '../../client/src/three/regional/roadSection'
import { nearest } from '../../client/src/three/streetPlan'

type P3 = [number, number, number]
type Face = { points: P3[]; finish: string }
const ways = new Map(region.roads.map((f) => [f.id, f]))
const kerb = /^(portland|stone|pavement:#c9c3b6)/,
  paving = /^(asphalt|flags|grass|herringbone|pavement|pavers|portland|setts|stone|tactile)/

/** Keeps the faces that a painter lays on the ground, by square of 4 m. */
class Ground extends Kit {
  private frame = new Matrix4()
  private draped = false
  readonly cells = new Map<string, Face[]>()
  override place(level: true | number, paint: () => void) {
    const before = this.draped
    this.draped = level === true
    paint()
    this.draped = before
  }
  override at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.frame
    this.frame = before.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.frame = before
  }
  override tri(...[a, b, c, finish]: Parameters<Kit['tri']>) {
    if (!this.draped || !paving.test(finish)) return
    const points = [a, b, c].map((p) => new Vector3(...(p as P3)).applyMatrix4(this.frame).toArray() as P3)
    const [xs, ys, zs] = [0, 1, 2].map((i) => points.map((p) => p[i]))
    if (Math.max(...ys) > 0.16) return
    for (let i = Math.floor(Math.min(...xs) / 4); i <= Math.max(...xs) / 4; i++)
      for (let j = Math.floor(Math.min(...zs) / 4); j <= Math.max(...zs) / 4; j++) {
        const key = i + ',' + j
        this.cells.set(key, [...(this.cells.get(key) ?? []), { points, finish }])
      }
  }
  top(x: number, z: number) {
    let best: { y: number; finish: string } | undefined
    for (const { points, finish } of this.cells.get(Math.floor(x / 4) + ',' + Math.floor(z / 4)) ?? []) {
      const [a, b, c] = points
      const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])
      if (Math.abs(area) < 1e-9) continue
      const v = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / area,
        w = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / area
      if (Math.min(v, w, 1 - v - w) < 0) continue
      const y = a[1] + v * (b[1] - a[1]) + w * (c[1] - a[1])
      if (y > (best?.y ?? -1)) best = { y, finish }
    }
    return best
  }
}

test('Feet stay on the drawn ground beside the streets without raised pavements', async () => {
  assert.ok(unraised.size > 30)
  const wrong: string[] = []
  let checked = 0
  for (const [name, plan] of places) {
    if (!plan.unraised?.length) continue
    const { default: place }: { default: Place } = await import(
      `../../client/src/three/regional/places/${name}.ts`
    )
    const k = new Ground()
    for (const _ of place.paint?.(k) ?? []);
    for (const id of plan.ways ?? []) {
      const f = ways.get(id)!
      for (let i = 0; i < f.points.length - 1; i++)
        k.place(true, () => place.ribbon?.(k, f, i, roadSection(f, i)))
    }
    for (const id of plan.unraised) {
      const f = ways.get(id)!
      assert.ok(plan.ways?.includes(id), id + ' is drawn by ' + name)
      assert.ok(!profiles.has(f), id)
      // Another street brings its own pavement to the corner.
      const corner = (x: number, z: number) =>
        [...profiles.keys()].some((g) => g.points.some((b, i) => i && nearest(x, z, g.points[i - 1], b) < 100))
      f.points.slice(1).forEach((_, i) => {
        const { point, d, half } = roadSection(f, i)
        for (let s = 0.4; s < d; s += 1.3)
          for (let r = -half - 1.5; r <= half + 1.5; r += 0.37) {
            const [x, , z] = point(s / d, r, 0),
              drawn = k.top(x, z)
            if (!drawn || corner(x, z)) continue
            checked++
            const { y, finish } = drawn
            // Grass falls away to the fields, and a kerbstone is narrower than a shoe.
            const [low, high] = [
              finish.startsWith('grass') ? -0.06 : -0.0215,
              kerb.test(finish) ? 0.036 : 0.0215,
            ]
            if (pavementLift(x, z) || y < low || y > high)
              wrong.push(`${name} ${id} ${x.toFixed(1)}, ${z.toFixed(1)}: ${finish} at ${y.toFixed(3)}`)
          }
      })
    }
  }
  assert.ok(checked > 10000, checked + ' points')
  assert.deepEqual(wrong, [])
})

test('Side streets keep their raised pavements out of surveyed lanes', () => {
  for (const [x, z] of [
    // Cycle lane of Huntingdon Road across the mouth of Thornton Road
    [-1847.3, -2250.1],
    [-1841.4, -2243.8],
    // J J Thomson Avenue at Charles Babbage Road
    [-1842.2, -625.3],
    [-1853.9, -627.9],
  ])
    assert.equal(pavementLift(x, z), 0, `${x}, ${z}`)
})

test('Surveyed cycle tracks cross dropped pavements, and leave those beside them raised', () => {
  // Points on the track, over the pavement of the street that it crosses.
  const over = (street: string, track: string) => {
    const f = ways.get(street)!,
      line = ways.get(track)!.points
    const on = (x: number, z: number) => line.some((b, i) => i && nearest(x, z, line[i - 1], b) < 0.3 ** 2)
    const spots: Vec2[] = []
    f.points.slice(1).forEach((_, i) => {
      const { point, d, half } = roadSection(f, i)
      for (let s = 0; s < d; s += 0.2)
        for (const r of [-half - 0.7, half + 0.7]) {
          const [x, , z] = point(s / d, r, 0)
          if (on(x, z)) spots.push([x, z])
        }
    })
    return spots
  }
  for (const [street, track] of [
    ['w1388501062', 'w1388500401'],
    ['w454542120', 'w430429945'],
  ]) {
    const spots = over(street, track)
    assert.ok(spots.length > 1, street)
    for (const [x, z] of spots) assert.equal(pavementLift(x, z), 0, `${street} at ${x}, ${z}`)
  }
  // w1113776304 runs along the north side of Madingley Road for 90 m here.
  const beside = ways.get('w44143174')!,
    { stations } = profiles.get(beside)!
  for (let s = 40; s < 120; s += 5) {
    const i = stations.findIndex((end) => end > s) - 1,
      { point, d, half } = roadSection(beside, i),
      [x, , z] = point((s - stations[i]) / d, half + 0.7, 0)
    assert.ok(pavementLift(x, z) > 0.03, s + ' m')
  }
})

test('Painted pavements stop at crossing streets and fill dropped corners', async () => {
  const load = async (name: string): Promise<Place> =>
    (await import(`../../client/src/three/regional/places/${name}.ts`)).default
  const thornton = new Ground(),
    f = ways.get('w4076057')!,
    south = await load('thorntonSouth')
  thornton.place(true, () => south.ribbon?.(thornton, f, 0, roadSection(f, 0)))
  assert.ok(thornton.top(-1673.3, -2550), 'The pavement leads up to the corner')
  assert.equal(thornton.top(-1671.1, -2553.1), undefined, 'The road from the bend lies here')
  // Mouth of J J Thomson Avenue, where Charles Babbage Road has no raised pavement
  const babbage = new Ground()
  for (const _ of (await load('babbage')).paint?.(babbage) ?? []);
  for (const [x, z, finish] of [
    [-1839.5, -625.5, 'pavers'],
    [-1842.2, -626.5, 'pavers'],
    [-1855, -627.6, 'flags'],
  ] as const) {
    const drawn = babbage.top(x, z)
    assert.ok(drawn?.finish.startsWith(finish) && Math.abs(drawn.y) < 0.006, `${x}, ${z}: ${drawn?.finish}`)
  }
})
