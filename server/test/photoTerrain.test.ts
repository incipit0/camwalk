import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildingLevel } from '../../client/src/three/foundations'
import { Panels } from '../../client/src/three/MarketPhoto'
import { northSidneyGeometry, northSidneyPlates } from '../../client/src/three/NorthSidney'

test('A shared photo keeps the crop, gable and glazing heights local to each building', () => {
  const point = (x: number, y: number): [number, number] => [x, y]
  const plain = new Panels(100, 100)
  const raised = new Panels(100, 100, true)
  for (const p of [plain, raised]) {
    if (p === raised) p.level = 3
    p.patch([point(0, 0), point(2, 0)], 0, 1, 0, 4, [0, 0, 100, 0, 100, 100, 0, 100])
    if (p === raised) p.level = 4
    p.gable([point(2, 0), point(4, 0)], 4, 6, [point(0, 100), point(50, 0), point(100, 100)])
  }
  const a = plain.geometry()
  const b = raised.geometry()
  assert.equal(a.hasAttribute('localY'), false)
  assert.deepEqual(b.attributes.uv.array, a.attributes.uv.array)
  assert.deepEqual(b.index?.array, a.index?.array)
  const { position, localY } = b.attributes
  assert.equal(localY.count, position.count)
  for (let i = 0; i < position.count; i++) {
    assert.equal(localY.getX(i), a.attributes.position.getY(i))
    assert.equal(position.getY(i) - localY.getX(i), i < position.count - 3 ? 3 : 4)
  }
})

test('The Blue Boar corner and the adjoining arcade share a texture but follow separate shells', () => {
  const plate = northSidneyPlates.find((p) => p.file === 'grocer-corner')!
  const { position, localY } = northSidneyGeometry(plate).attributes
  const corner = buildingLevel('w166139209')
  const arcade = buildingLevel('w13864475')
  let sawCorner = false,
    sawArcade = false
  for (let i = 0; i < position.count; i++) {
    const level = position.getY(i) - localY.getX(i)
    const onCorner = Math.abs(level - corner) < 1e-5
    const onArcade = Math.abs(level - arcade) < 1e-5
    assert.ok(onCorner || onArcade)
    sawCorner ||= onCorner
    sawArcade ||= onArcade
  }
  assert.ok(sawCorner && sawArcade)
})
