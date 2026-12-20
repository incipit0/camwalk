import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { publicApproach, walkingRoute } from '../../client/src/geo/walkingRoute'
import { disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { pavementLift } from '../../client/src/three/pavementHeight'
import { johnsBoundary } from '../../client/src/three/regional/johnsIronwork'
import { johnsRails } from '../../client/src/three/regional/johnsRails'
import { length, streetClear, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const [a, b] = city.walls.find((f) => f.id === 'w158932507')!.points
const w = length(a, b),
  yaw = yawOf(a, b)
function across(t: number, offset: number): Vec2 {
  return [a[0] + t * (b[0] - a[0]) + offset * Math.sin(yaw), a[1] + t * (b[1] - a[1]) + offset * Math.cos(yaw)]
}

test('St John’s Street keeps the flags at the coping and the lawn behind it', () => {
  // Keep both approaches above the end of the private drive.
  assert.ok(pavementLift(53.435, -478.165) > 0.03)
  for (let i = 0; i < 36; i++) {
    const t = (i + 0.5) / 36
    assert.ok(pavementLift(...across(t, 0.22)) > 0.03)
    assert.equal(pavementLift(...across(t, -0.22)), 0)
    assert.ok(streetClear(...across(t, 0.71), 0.42))
    assert.equal(streetClear(...across(t, 0)), false)
  }
})

test('The First Court screen stands inside the lawn with a view over the street wall', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const k = new Kit()
  terrain(k, () => johnsBoundary(k, a, b, w, yaw))
  const model = k.finish()
  t.after(() => disposeGroup(model))
  model.updateMatrixWorld()
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  for (const t of [0.01, 0.3, 0.5, 0.8, 0.99]) {
    const [x, z] = across(t, 0)
    const y = terrainHeight(x, z)
    ray.ray.origin.set(x, y + 2, z)
    const h = ray.intersectObject(model)[0].point.y - y
    assert.ok(h > 0.7 && h < 0.8)
  }
  const screen = johnsRails.find((r) => r.id === 'w158914195')!
  const [x, z] = screen.centre
  const y = walkHeight(x, z)
  ray.ray.origin.set(45.01, walkHeight(45.01, -452.55) + 1.62, -452.55)
  let open = 0
  for (let i = 0; i < 32; i++) {
    const u = ((i + 0.5) / 32 - 0.5) * screen.width
    const target = new Vector3(x + u * Math.cos(screen.yaw), y + 0.75, z - u * Math.sin(screen.yaw))
    ray.ray.direction.copy(target).sub(ray.ray.origin).normalize()
    ray.far = target.distanceTo(ray.ray.origin) + 0.25
    if (!ray.intersectObject(model).length) open++
  }
  assert.ok(open >= 20 && open < 32, 'The grille should have both openings and bars')
})

test('The service gate closes the private drive while St John’s Street remains walkable both ways', () => {
  const drive = region.roads.find((r) => r.id === 'w158914070')!
  const gate = drive.points.at(-1)!
  assert.equal(drive.tags.access, 'private')
  assert.equal(streetClear(...gate), false)
  for (const { centre } of johnsRails) assert.equal(streetClear(...centre), false)
  const north: Vec2 = [69.8, -490.9]
  const south: Vec2 = [36.63, -413.74]
  const apron: Vec2 = [51, -481.36]
  for (const [from, to] of [
    [north, south],
    [south, north],
    [north, apron],
    [apron, north],
  ]) {
    const last = walkingRoute(from, to).at(-1)
    assert.ok(last && length(last, to) < 1.2)
  }
  assert.equal(walkingRoute([59.79, -477], [29, -485]).length, 0)
})

test('Pins blocked by the screens and coping stay on the public approach', () => {
  const gate = johnsRails.find((r) => r.part === 'gate')!
  const grille = johnsRails.find((r) => r.part === 'screen')!
  const src: Vec2 = [59.79, -477]
  for (const p of [gate.centre, grille.centre, across(0.2, 0), across(0.67, 0.16)]) {
    const q = publicApproach(p)
    assert.ok(streetClear(...q, 0.42))
    const last = walkingRoute(src, p).at(-1)
    assert.ok(last && length(last, q) < 1.4)
    if (p === gate.centre) assert.ok(q[0] > gate.centre[0])
    else assert.ok((q[0] - a[0]) * Math.sin(yaw) + (q[1] - a[1]) * Math.cos(yaw) > 0.8)
  }
  for (const p of [across(0.3, 0.6), [29, -485] as Vec2]) assert.deepEqual(publicApproach(p), p)
})

test('Pins blocked by the coping land on the flags even at its ends', () => {
  for (const [p, t] of [
    [across(0.5, -0.35), 0.5],
    [across(0.5, 0.49), 0.5],
    [across(-0.4 / w, 0), 0],
    [across(1 + 0.4 / w, 0), 1],
  ] as const) {
    assert.equal(streetClear(...p, 0.36), false)
    const q = publicApproach(p)
    assert.ok(streetClear(...q, 0.42))
    assert.ok(length(q, across(t, 1)) < 1e-6)
    const last = walkingRoute([59.79, -477], p).at(-1)
    assert.ok(last && length(last, q) < 1.4)
  }
  for (const p of [across(0.5, -0.55), across(0.5, 0.55)]) {
    assert.ok(streetClear(...p, 0.36))
    assert.deepEqual(publicApproach(p), p)
  }
})
