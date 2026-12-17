import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import { distance, resolveWaypoint } from '../../client/src/geo/walkingRoute'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import west from '../../client/src/three/blocks/w134557069'
import east from '../../client/src/three/blocks/w134912769'
import surgery from '../../client/src/three/blocks/w134912770'
import { Kit } from '../../client/src/three/kit'
import { yawOf } from '../../client/src/three/streetPlan'

// Work in metres along each surveyed wall. Include the angled cheeks of the
// bays in the clearance check, as well as the straight runs of garden wall.
function facade(model: BuildingDetail, side: number) {
  const { points } = region.buildings.find((f) => f.id === model.id)!
  const a = points[side],
    b = points[(side + 1) % points.length],
    w = distance(a, b)
  const k = new Kit()
  const labels = new Map<string, number>()
  const obstacles: { left: number; right: number; depth: number }[] = []
  let frame = new Matrix4().makeTranslation(w / 2, 0, 0)
  k.at = (x, y, z, yaw, draw) => {
    const previous = frame
    frame = frame.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    draw()
    frame = previous
  }
  k.sign = (x, y, z, _w, _h, name) => {
    labels.set(name, new Vector3(x, y, z).applyMatrix4(frame).x)
  }
  k.box = (x, y, z, width, height, depth) => {
    if (y - height / 2 > 2.1 || y + height / 2 < 0.19) return
    const corners = []
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        corners.push(new Vector3(x + (u * width) / 2, y, z + (v * depth) / 2).applyMatrix4(frame))
    const xs = corners.map((p) => p.x)
    obstacles.push({
      left: Math.min(...xs),
      right: Math.max(...xs),
      depth: Math.max(...corners.map((p) => p.z)),
    })
  }
  assert.equal(
    model.facade!(k, {
      a,
      b,
      w,
      h: model.eaves!,
      x: (a[0] + b[0]) / 2,
      z: (a[1] + b[1]) / 2,
      yaw: yawOf(a, b),
    }),
    true
  )
  return { labels, obstacles }
}

test('Twelve Mill Road gates leave a clear approach to the numbered entrance on each plot', () => {
  for (const [model, numbers, limit] of [
    [west, ['3', '5', '7', '9'], 1.4],
    [east, ['11', '13', '15', '17', '19', '19A/B', '21', '23'], 1.01],
  ] as const) {
    const { labels, obstacles } = facade(model, 3)
    const sorted = [...labels.entries()].sort((a, b) => a[1] - b[1])
    assert.deepEqual(
      sorted.map(([number]) => number),
      numbers
    )
    for (const { left, right, depth } of obstacles) {
      assert.ok(depth <= limit, 'Garden encroaches on the public pavement at ' + model.name)
      if (depth <= 0.31) continue
      for (const [number, x] of labels)
        assert.ok(right < x - 0.55 || left > x + 0.55, 'Path blocked at ' + number + ' Mill Road')
    }
  }
})

test('The entrance to Palm Villa faces Guest Road, with the practice board on Mill Road', () => {
  const guest = facade(surgery, 0).labels
  assert.ok(guest.get('GUEST ROAD')! < 2)
  assert.ok(guest.get('SURGERY')! > 9 && guest.get('SURGERY')! < 11)
  assert.equal(facade(surgery, 2).labels.size, 0)
  const front = facade(surgery, 3).labels
  assert.ok(front.has('MEDICAL PRACTICE'))
  assert.ok(!front.has('SURGERY'))
  for (const model of [west, east, surgery])
    for (const query of [model.name, ...model.aliases!])
      assert.deepEqual(resolveWaypoint(query)?.pos, model.view.slice(0, 2), query)
})
