import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import gates from '../../client/src/three/blocks/r8388'
import cycles from '../../client/src/three/blocks/w1104719928'
import medicine from '../../client/src/three/blocks/w25644867'
import maxwell from '../../client/src/three/blocks/w390253291'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { Kit } from '../../client/src/three/kit'
import { length, occupies, yawOf } from '../../client/src/three/streetPlan'

// The route tests follow the collision mesh. These structures have visible
// columns and cycle racks outside their walls, so sample the detail as well.
function inspect(model: BuildingDetail, observe: (k: Kit, point: (x: number, z: number) => Vector3) => void) {
  const site = region.buildings.find((s) => s.id === model.id)!
  const ring = (model.shell?.(site) ?? site).points
  const k = new Kit()
  k.sign = () => {}
  let frame = new Matrix4()
  k.at = (x, y, z, yaw, paint) => {
    const before = frame
    frame = frame.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    frame = before
  }
  observe(k, (x, z) => new Vector3(x, 0, z).applyMatrix4(frame))
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      w = length(a, b),
      yaw = yawOf(a, b)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    k.at(x, 0, z, yaw, () => model.facade!(k, { a, b, w, x, z, yaw, h: model.eaves! }))
  }
}

test('Laboratory columns stay at the mapped wall and clear both Gates doorways', () => {
  for (const model of [gates, medicine, maxwell]) {
    const site = region.buildings.find((b) => b.id === model.id)!
    let supports = 0
    inspect(model, (k, point) => {
      k.cyl = (x, y, z, _top, r, h) => {
        if (y - h / 2 > 0.03 || y + h / 2 < 1.68) return
        const foot = point(x, z)
        assert.ok(
          occupies(foot.x, foot.z, site, 0.29),
          model.name + ' column projects into the walk at ' + foot.toArray()
        )
        if (model === gates) {
          for (const door of [-18.43, 28.63])
            assert.ok(Math.abs(x - door) > r + 0.85, 'Column in front of Gates entrance at ' + door)
        }
        supports++
      }
    })
    assert.ok(supports >= 2, model.name)
  }
})

test('The tensile roof, racks and bicycles stay inside the cycle compound', () => {
  const site = region.buildings.find((b) => b.id === cycles.id)!
  let pieces = 0
  inspect(cycles, (k, point) => {
    const check = (x: number, z: number) => {
      const p = point(x, z)
      assert.ok(occupies(p.x, p.z, site, 0.01), 'Cycle park detail outside the compound at ' + p.toArray())
      pieces++
    }
    k.tri = (a, b, c) => {
      for (const p of [a, b, c]) check(p[0], p[2])
    }
    k.rod = (x, _y, z, u, _v, w) => {
      check(x, z)
      check(u, w)
    }
    k.box = (x, y, z, w, h, d, _t, _rx, _ry, rz) => {
      if (y + h / 2 <= 0.12) return
      const span = rz ? Math.hypot(w, h) : w
      for (const i of [-1, 1]) for (const j of [-1, 1]) check(x + (i * span) / 2, z + (j * d) / 2)
    }
  })
  assert.ok(pieces > 0)
})
