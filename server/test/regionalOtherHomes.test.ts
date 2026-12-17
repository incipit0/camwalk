import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Feature } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { homeStoreys, otherHomePlan, paintOtherHome } from '../../client/src/three/regional/otherHomes'
import { length, yawOf } from '../../client/src/three/streetPlan'

const get = (id: string) => region.buildings.find((b) => b.id === id)!
const letterbox = 'metal:#bf9e67'
function elevation(b: Feature, i: number, facade = true) {
  const a = b.points[i],
    end = b.points[(i + 1) % b.points.length],
    floors = Number(b.tags['building:levels']) || homeStoreys(b) || 2,
    h = floors * 3.05 + 0.64,
    w = length(a, end)
  const plan = otherHomePlan(b, h, floors, facade ? a : undefined)!
  const k = new Kit()
  const boxes: {
    x: number
    y: number
    z: number
    width: number
    height: number
    depth: number
    finish: string
  }[] = []
  k.sign = () => assert.fail('No inferred tenant or house numbers')
  k.box = (x, y, z, width, height, depth, finish, _rx = 0, _ry = 0, rz = 0) => {
    assert.ok([x, y, z, width, height, depth].every(Number.isFinite))
    assert.ok(Math.min(width, height, depth) > 0)
    const span = Math.abs(Math.cos(rz)) * width + Math.abs(Math.sin(rz)) * height
    assert.ok(2 * Math.abs(x) + span <= w + 1e-6, b.id + ' crossed the endpoint')
    if (y - height / 2 < 2.32) assert.ok(z + depth / 2 < 0.32, b.id + ' obstructed the pavement')
    boxes.push({ x, y, z, width, height, depth, finish })
  }
  const face = { a, b: end, w, h, yaw: yawOf(a, end), x: (a[0] + end[0]) / 2, z: (a[1] + end[1]) / 2 }
  paintOtherHome(k, plan, face, facade)
  return { h, plan, boxes, count: (s: string) => boxes.filter((box) => box.finish === s).length }
}

test('Both Park Terrace ranges have six doors, 18 bays, and a veranda clear of the pavement', () => {
  for (const id of ['w161131050', 'w172008805']) {
    const b = get(id)
    const { count, boxes } = elevation(b, 0)
    assert.equal(count(letterbox), 6)
    assert.equal(count('sash:#efe5d0'), 18 * 3 - 6)
    assert.ok(boxes.some((box) => box.depth > 1 && box.width > 40 && box.y > 3))
    assert.equal(elevation(b, 0, false).count(letterbox), 0)
  }
})

test('Spiller’s Mill has a single railway-side tower and the door on the opposite wall', () => {
  const b = get('w52160156')
  const railway = elevation(b, 0, false),
    street = elevation(b, 2)
  assert.equal(railway.plan.floors, 5)
  assert.equal(railway.count('lattice:#5b5b50'), 5)
  assert.equal(street.count('lattice:#5b5b50'), 0)
  assert.equal(railway.count('sash:#ede7d6'), 60)
  assert.equal(street.count('sash:#ede7d6'), 59)
  assert.equal(street.count(letterbox), 1)
  assert.equal(railway.count(letterbox), 0)
})

test('The Marque steps down to five-storey wings and has display windows at the junction', () => {
  const b = get('w326545377')
  const hills = elevation(b, 8),
    cherry = elevation(b, 5, false)
  assert.deepEqual([b, get('w326545378'), get('w326547682')].map(homeStoreys), [5, 3, 4])
  assert.equal(hills.plan.roofRise, 0)
  assert.ok(hills.boxes.every(({ y, height }) => y + height / 2 <= hills.h + 1e-6))
  assert.ok(cherry.boxes.every(({ y, height }) => y + height / 2 <= cherry.h + 1e-6))
  assert.ok(hills.count('shopWindow:#887d72') > cherry.count('shopWindow:#887d72'))
  assert.ok(cherry.count('shopWindow:#887d72') > 0)
  assert.equal(cherry.count('glass:#475960'), 0)
})

test('The nine-edge Marque apex starts above the wings and carries the stone screen around the corner', () => {
  const tower = get('w384977572'),
    wing = elevation(get('w326545377'), 8)
  assert.equal(homeStoreys(tower), 10)
  assert.equal(tower.points.length, 9)
  for (const i of tower.points.keys()) {
    const { plan, h, count, boxes } = elevation(tower, i, i === 8)
    assert.equal(plan.base, wing.h)
    assert.equal(plan.roofRise, 0)
    assert.equal(plan.kind, 'marqueApex')
    assert.ok(boxes.every(({ y, height }) => y - height / 2 >= wing.h - 1e-6 && y + height / 2 <= h + 1e-6))
    const windows = boxes.filter(({ finish }) => finish === 'glass:#7b929e')
    assert.equal(new Set(windows.map(({ y }) => y)).size, 5)
    assert.equal(count('portland:#eee5d3') > 0, i >= 5)
    assert.equal(count('shopWindow:#887d72'), 0)
    assert.equal(count('glass:#475960'), 0)
  }
  const unknown = { ...tower, id: 'w1' }
  assert.equal(otherHomePlan(unknown, 31.14, 10), undefined)
})

test('The five irregular apartment sites distinguish mixed use from dormitories and low wings', () => {
  const shop = get('w135037199')
  const front = elevation(shop, 1),
    back = elevation(shop, 1, false)
  const books = (side: typeof front) => side.boxes.filter((box) => box.width === 0.26 && box.height === 0.327)
  assert.equal(front.count('glass:#474544'), 1)
  assert.equal(books(front).length, 36)
  assert.equal(back.count('glass:#474544'), 0)
  assert.equal(books(back).length, 0)
  assert.equal(elevation(get('w134799585'), 2).count('glass:#788087'), 1)
  const court = elevation(get('w1302851209'), 0, false)
  assert.equal(court.plan.kind, 'court')
  assert.equal(court.count(letterbox), 0)
  for (const [id, edge] of [
    ['w204313206', 3],
    ['w1192465483', 3],
  ] as const) {
    const low = elevation(get(id), edge)
    assert.equal(low.plan.kind, 'low')
    assert.equal(low.count(letterbox), 1)
  }
})

test('Long terrace fronts repeat doors. Narrow returns and courts stay free of entrances', () => {
  const terrace = get('w172026948')
  assert.equal(elevation(terrace, 0).count(letterbox), 38)
  assert.equal(elevation(terrace, 0, false).count(letterbox), 0)
  const court = elevation(get('w501347168'), 2, false)
  assert.ok(court.count('metal:#c2bba9') > 0)
  assert.equal(court.count('glass:#475960'), 0)
  for (const w of [0.01, 0.21, 1.62, 1.64, 2.4, 2.41, 4.6]) {
    const b: Feature = {
      id: 'w42',
      points: [
        [0, 0],
        [w, 0],
        [0, -4],
      ],
      tags: { building: 'house' },
    }
    const { boxes, count } = elevation(b, 0)
    assert.ok(boxes.length > 0)
    assert.equal(count(letterbox), w < 2.41 ? 0 : 1)
    assert.equal(elevation(b, 0, false).count(letterbox), 0)
  }
})

test('Home defaults respect a mapped storey count and leave other uses alone', () => {
  assert.equal(homeStoreys(get('w1234018757')), 1)
  assert.equal(homeStoreys(get('w1543652812')), undefined)
  const b = get('w161131050')
  for (const building of ['yes', 'commercial', 'garage', 'university', 'retail', 'office']) {
    assert.equal(otherHomePlan({ ...b, tags: { building } }, 5.8, 2), undefined)
  }
  assert.equal(otherHomePlan(b, 5.8, 2, [0, 0]), undefined)
  assert.equal(otherHomePlan(b, 5.8, 0), undefined)
})
