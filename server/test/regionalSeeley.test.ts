import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import history from '../../client/src/three/blocks/w38006429'
import { Kit } from '../../client/src/three/kit'
import { cascade, reach, ring, slopeAt, tiers } from '../../client/src/three/regional/seeleyGlazing'
import { nearest, streetClear } from '../../client/src/three/streetPlan'

// Edges count as inside only through the distances measured below.
function inside(x: number, z: number, ring: Vec2[]) {
  let odd = false
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    if (b > z !== d > z && x < a + ((z - b) / (d - b)) * (c - a)) odd = !odd
  })
  return odd
}
const margin = (x: number, z: number, ring: Vec2[]) =>
  Math.sqrt(Math.min(...ring.map((a, i) => nearest(x, z, a, ring[(i + 1) % ring.length]))))

type Facet = { points: Vector3[]; finish: string }

// Follow the nested frames of the model and collect its flat surfaces in map
// space. Rails, posts and pipes are left out.
function survey(paint: (k: Kit) => void) {
  const k = new Kit('building')
  const facets: Facet[] = []
  let frame = new Matrix4()
  k.at = (x, y, z, yaw, inner) => {
    const before = frame
    frame = before.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    inner()
    frame = before
  }
  k.cyl = () => {}
  k.rod = () => {}
  k.tri = (a, b, c, finish) => {
    facets.push({ points: [a, b, c].map((p) => new Vector3(...p).applyMatrix4(frame)), finish })
  }
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, finish)
    // The top is enough to find gaps and the lowest corner to find obstacles.
    if (rx || ry || rz) return
    const corner = (s: number, t: number, v: number) =>
      new Vector3(x + (s * w) / 2, y + (v * h) / 2, z + (t * d) / 2).applyMatrix4(frame)
    for (const v of [1, -1]) {
      const p = [corner(-1, 1, v), corner(1, 1, v), corner(1, -1, v), corner(-1, -1, v)]
      facets.push({ points: [p[0], p[1], p[2]], finish }, { points: [p[0], p[2], p[3]], finish })
    }
  }
  paint(k)
  return facets
}

function heightAt(facets: Facet[], x: number, z: number) {
  let top = -Infinity
  for (const { points } of facets) {
    const [a, b, c] = points
    const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z)
    if (Math.abs(area) < 1e-6) continue
    const u = ((x - a.x) * (c.z - a.z) - (c.x - a.x) * (z - a.z)) / area
    const v = ((b.x - a.x) * (z - a.z) - (x - a.x) * (b.z - a.z)) / area
    if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
    top = Math.max(top, a.y + u * (b.y - a.y) + v * (c.y - a.y))
  }
  return top
}

const site = region.buildings.find((f) => f.id === history.id)!
const facets = survey((k) => assert.equal(history.mass!(k, site), true))
// U east and V south of the mapped north-west corner, as in the model.
const map = (u: number, v: number) =>
  [-626.4 + 0.9937 * u + 0.1121 * v, 232.9 - 0.1121 * u + 0.9937 * v] as const

test('The reading room roof falls in closed tiers from the inside corner of the wings', () => {
  for (let i = 1; i < tiers.length; i++) {
    assert.ok(tiers[i].top < tiers[i - 1].foot && tiers[i].foot < tiers[i].top)
    assert.ok(reach(tiers[i]) > reach(tiers[i - 1]))
    // The clerestory foot meets the slope below it all the way round.
    const r = reach(tiers[i])
    assert.ok(Math.abs(slopeAt(r) - tiers[i].top) < 1e-9)
    // The middle face is parallel to the cut corner of the library.
    const [, a, b] = ring(tiers[i], 0)
    assert.ok(Math.abs(b[0] - a[0] + (b[2] - a[2])) < 1e-9)
  }
  const roof = survey(cascade).filter((f) => /^metal:#(8ca6ac|7f9ba3|97aeb0|869fa7|aab0af)/.test(f.finish))
  assert.equal(roof.length, 3 + 4 * 3 * 4)
  for (const { points } of roof) {
    const [a, b, c] = points
    const normal = b.clone().sub(a).cross(c.clone().sub(a))
    assert.ok(normal.y > 0 && normal.x >= -1e-9 && normal.z >= -1e-9)
  }
})

test('The faculty has no gaps in its roofs and follows the surveyed levels', () => {
  const holes: string[] = []
  for (let u = 0.6; u < 38; u += 0.9)
    for (let v = -19; v < 32; v += 0.9) {
      const [x, z] = map(u, v)
      if (!inside(x, z, site.points)) continue
      if (margin(x, z, site.points) > 0.3 && heightAt(facets, x, z) < 0)
        holes.push(u.toFixed(1) + ',' + v.toFixed(1))
    }
  assert.deepEqual(holes, [])
  for (const [u, v, level] of [
    [6.5, 10, 19.4],
    [20, -1, 19.4],
    [3.9, 10, 13.75],
    [20, -4.7, 11.2],
    [7.3, -6, 19.8],
    [20, -10, 5.72],
    [12, -17, 1.55],
    [34, 10, 4.05],
  ])
    assert.ok(Math.abs(heightAt(facets, ...map(u, v)) - level) < 0.12, u + ',' + v)
})

test('The podium front laps over the end of the ramp wall without a slit', () => {
  // Back to the axes of the model, below the deck at the north-west corner.
  const near = facets
    .map(({ points, finish }) => ({
      finish,
      points: points.map((p) => {
        const [x, z] = [p.x + 626.4, p.z - 232.9]
        return { u: 0.9937 * x - 0.1121 * z, v: 0.1121 * x + 0.9937 * z, y: p.y }
      }),
    }))
    .filter(({ finish }) => finish.startsWith('stock:'))
  const front = near
    .filter(({ points }) => points.every((p) => p.v < -19.4 && p.u > 7) && points.some((p) => p.u < 8.5))
    .flatMap((f) => f.points)
  const ramp = near
    .filter(
      ({ points }) => points.every((p) => p.u > 7.4 && p.u < 7.8 && p.v < -11) && points.some((p) => p.y > 2.5)
    )
    .flatMap((f) => f.points)
  assert.ok(front.length && ramp.length)
  assert.ok(Math.min(...front.map((p) => p.u)) < Math.max(...ramp.map((p) => p.u)) - 0.15)
  const depth = Math.min(...ramp.map((p) => p.v)) - Math.min(...front.map((p) => p.v))
  assert.ok(Math.abs(depth) < 0.03, 'gap ' + depth)
})

test('Walls stay inside the mapped outline and the upper floors leave headroom over the north-west corner', () => {
  for (const { points, finish } of facets) {
    if (Math.max(...points.map((p) => p.y)) < 0.13) continue
    for (const p of points) {
      if (p.y > 2.1 || inside(p.x, p.z, site.points)) continue
      const gap = margin(p.x, p.z, site.points)
      assert.ok(gap < 0.36, finish + ' stands ' + gap.toFixed(2) + ' m outside at height ' + p.y.toFixed(2))
    }
  }
  const [x, z] = map(3.6, -2.6)
  assert.ok(!inside(x, z, site.points) && heightAt(facets, x, z) > 11)
  const [eyeX, eyeZ] = history.view
  assert.ok(streetClear(eyeX, eyeZ, 0.45))
})
