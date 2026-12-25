import assert from 'node:assert/strict'
import { test } from 'node:test'
import R from '@dimforge/rapier3d-compat'
import { homeGround } from '../../client/src/three/homeGround'
import { homePieces, homePlans } from '../../client/src/three/regional/homePlan'
import { occupies } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

// The bodies of these homes have six corners, one of them turned inwards. Garden walls
// and most other pieces have four.
test('The body of a home with six corners is solid over its own outline only', async () => {
  await R.init()
  const homes = ['w170216423', 'w170216412', 'w133968095', 'w158220580'].filter((id) => homePlans.has(id))
  assert.ok(homes.length > 0)
  for (const id of homes) {
    const { x, z } = homePlans.get(id)![0].frame
    const world = new R.World({ x: 0, y: -20, z: 0 })
    const near = homeGround(world, R)
    for (let i = 0; i < 90; i++) near(x, z)
    const pieces = homePieces({ west: x - 40, east: x + 40, north: z - 40, south: z + 40 })
    const bodies = pieces.filter((piece) => piece.id.startsWith(id + '-') && piece.points.length > 4)
    assert.ok(bodies.length > 0, id)
    for (const { id: name, points, height } of bodies) {
      const [xs, zs] = [0, 1].map((axis) => points.map((p) => p[axis]))
      const [a, , c] = points
      const top = walkHeight((a[0] + c[0]) / 2, (a[1] + c[1]) / 2) + height
      let [inside, outside] = [0, 0]
      for (let u = Math.min(...xs) - 1; u < Math.max(...xs) + 1; u += 0.37)
        for (let v = Math.min(...zs) - 1; v < Math.max(...zs) + 1; v += 0.37) {
          const here = pieces.filter((piece) => occupies(u, v, piece, 0.02))
          const hit = world.castRay(new R.Ray({ x: u, y: top + 9, z: v }, { x: 0, y: -1, z: 0 }), 9.05, true)
          if (here.length === 1 && here[0].id === name && occupies(u, v, here[0])) {
            inside++
            assert.ok(hit && Math.abs(hit.timeOfImpact - 9) < 0.01, `${name} is open at ${u}, ${v}`)
          } else if (!here.length) {
            outside++
            assert.equal(hit, null, `${name} runs on to ${u}, ${v}`)
          }
        }
      assert.ok(inside > 20 && outside > 20, `${name} ${inside} ${outside}`)
    }
    world.free()
  }
})
