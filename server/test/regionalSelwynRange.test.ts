import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import range from '../../client/src/three/blocks/w112682547'
import library, { passage } from '../../client/src/three/blocks/w112682559'
import store from '../../client/src/three/blocks/w119695175'
import cottage from '../../client/src/three/blocks/w119695178'
import shed from '../../client/src/three/blocks/w138996834'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { screenLine } from '../../client/src/three/regional/selwynScreen'
import { nearest, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

const models = [range, library, shed, cottage, store]
const site = (id: string) => region.buildings.find((f) => f.id === id)!
function inside(x: number, z: number, ring: Vec2[]) {
  let odd = false
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) odd = !odd
  })
  return odd
}
const cube = new T.BoxGeometry().toNonIndexed().attributes.position as T.BufferAttribute

type Made = { mesh: T.Mesh; finishes: string[]; low: number }

/** All flat pieces on the map, with heights above the foundation. Rods and
 * turned parts are too slender to matter to a roof or a passage. */
function build(model: BuildingDetail, scope: 'district' | 'building' = 'district'): Made {
  const k = new Kit(scope)
  const points: number[] = [],
    finishes: string[] = []
  let frame = new T.Matrix4()
  k.at = (x, y, z, yaw, paint) => {
    const parent = frame
    frame = parent.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    frame = parent
  }
  const v = new T.Vector3()
  const push = (matrix: T.Matrix4, x: number, y: number, z: number) => {
    v.set(x, y, z).applyMatrix4(matrix)
    assert.ok(Number.isFinite(v.x + v.y + v.z))
    points.push(v.x, v.y, v.z)
  }
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    assert.ok(Math.min(w, h, d) > 0, `${model.id} ${finish} ${w} ${h} ${d}`)
    const m = new T.Matrix4()
      .compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
        new T.Vector3(w, h, d)
      )
      .premultiply(frame)
    for (let i = 0; i < cube.count; i++) push(m, cube.getX(i), cube.getY(i), cube.getZ(i))
    for (let i = 0; i < 12; i++) finishes.push(finish)
  }
  k.tri = (a, b, c, finish) => {
    for (const p of [a, b, c]) push(frame, p[0], p[1], p[2])
    finishes.push(finish)
  }
  k.cyl = k.rod = k.ball = k.sign = () => {}
  assert.equal(model.mass!(k, site(model.id)), true)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.computeBoundingSphere()
  geometry.computeBoundingBox()
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }))
  return { mesh, finishes, low: geometry.boundingBox!.min.y }
}
const made = new Map(models.map((m) => [m.id, build(m)]))

/** Map position in the turned frame of the Old Library. */
const turn = (4.9 * Math.PI) / 180
const inLibrary = (u: number, y: number, v: number) =>
  new T.Vector3(
    -796 + u * Math.cos(turn) - v * Math.sin(turn),
    y,
    280.3 + u * Math.sin(turn) + v * Math.cos(turn)
  )

const ray = new T.Raycaster()
function hits(id: string, from: T.Vector3, to: T.Vector3) {
  const way = to.clone().sub(from)
  ray.set(from, way.clone().normalize())
  ray.far = way.length()
  return ray.intersectObject(made.get(id)!.mesh)
}

test('The arch under the Old Library bridge is open from side to side', () => {
  const { v, r, spring } = passage
  for (const x of [-1, -0.5, 0, 0.5, 1])
    for (const y of [0.2, 1, 1.7, 2.3, 2.9]) {
      const reach = y < spring ? 0 : Math.hypot(x, y - spring)
      const found = hits(library.id, inLibrary(-6, y, v + x), inLibrary(11, y, v + x))
      if (reach < r - 0.05) assert.equal(found.length, 0, `${x} ${y}`)
      else if (reach > r + 0.05) assert.ok(found.length > 0, `${x} ${y}`)
    }
  // Both mapped paths meet the bridge at the opening.
  for (const id of ['w138996701', 'w138996736']) {
    const way = region.roads.find((f) => f.id === id)!
    const w = inLibrary(-0.62, 0, v),
      e = inLibrary(5.43, 0, v)
    const gap = Math.min(...way.points.flatMap(([x, z]) => [w, e].map((p) => Math.hypot(p.x - x, p.z - z))))
    assert.ok(gap < 2, `${id} ${gap}`)
  }
})

test('The whole east gable of the Old Library shows beside the link', () => {
  const [x, z] = library.view
  const eye = new T.Vector3(x, 1.68, z)
  for (const v of [-4.2, -3, -1.9, -0.77, 0.4, 1.4, 2.6])
    for (const y of [1.4, 2.6, 3.7, 4.4]) {
      const target = inLibrary(12.33, y, v)
      const [first] = hits(library.id, eye, eye.clone().lerp(target, 1.02))
      assert.ok(first && first.distance > eye.distanceTo(target) - 0.5, `${v} ${y} ${first?.distance}`)
    }
})

test('Every roof is closed over its walls', () => {
  const down = (id: string, x: number, z: number, least: number) => {
    const [top] = hits(id, new T.Vector3(x, 40, z), new T.Vector3(x, -1, z))
    assert.ok(top && top.point.y > least, `${id} ${x.toFixed(1)} ${z.toFixed(1)} ${top?.point.y}`)
  }
  // The mapped ring stands up to 0.3 m outside the straightened walls.
  for (const [model, least] of [
    [range, 10],
    [shed, 2],
    [cottage, 4.4],
    [store, 1.4],
  ] as const) {
    const { points } = site(model.id)
    const xs = points.map((p) => p[0]),
      zs = points.map((p) => p[1])
    let n = 0
    for (let x = Math.min(...xs) + 0.31; x < Math.max(...xs); x += 0.83)
      for (let z = Math.min(...zs) + 0.29; z < Math.max(...zs); z += 0.79) {
        if (!inside(x, z, points)) continue
        if (points.some((a, i) => nearest(x, z, a, points[(i + 1) % points.length]) < 0.3 ** 2)) continue
        down(model.id, x, z, least)
        n++
      }
    assert.ok(n > 60)
  }
  // The link stands behind part of the library outline, so test each roof.
  for (const [u0, u1, v0, v1, least] of [
    [-12.5, 12, -4.2, 2.7, 4.4],
    [-0.4, 5.2, 2.8, 7.8, 5.4],
    [12.6, 18.6, -6.5, -4.6, 2.4],
    [19, 30.2, -10.3, -1.7, 2.2],
    [30.6, 33, -10.3, -2.8, 2.2],
  ])
    for (let u = u0; u <= u1; u += 0.71)
      for (let v = v0; v <= v1; v += 0.67) {
        const p = inLibrary(u, 0, v)
        down(library.id, p.x, p.z, least)
      }
})

test('No eaves run across the dormer windows of the North Range', () => {
  const angle = (4.45 * Math.PI) / 180
  const at = (u: number, y: number, v: number) =>
    new T.Vector3(
      -763 + u * Math.cos(angle) - v * Math.sin(angle),
      y,
      294.6 + u * Math.sin(angle) + v * Math.cos(angle)
    )
  // Window centres on each long wall, then on both ends of the west wing.
  for (const [wall, out, dormers] of [
    [3.78, 1, [-29.95, -13.45]],
    [3.94, 1, [13.95, 30.2]],
    [-3.66, -1, [-13.3]],
    [-4.13, -1, [13.9, 29.5]],
  ] as const)
    for (const u of dormers)
      for (const light of [-0.31, 0.31])
        for (const y of [10, 10.25, 10.4]) {
          const [first] = hits(range.id, at(u + light, y, wall + 2 * out), at(u + light, y, wall - out))
          assert.ok(first && first.distance > 2, `${u} ${y} ${first?.distance}`)
        }
})

test('The garden gate stays open on the line of the mapped steps', () => {
  const { north, south, gate, span, clear } = screenLine
  const along = new T.Vector3(south[0] - north[0], 0, south[1] - north[1]).divideScalar(span)
  const across = new T.Vector3(along.z, 0, -along.x)
  const centre = new T.Vector3(north[0], 0, north[1]).addScaledVector(along, gate)
  const grade = walkHeight(centre.x, centre.z) - foundationLevel(site(range.id))
  // The path and its steps meet in the gateway.
  for (const id of ['w138996692', 'w138996706']) {
    const { points } = region.roads.find((f) => f.id === id)!
    const gap = Math.sqrt(Math.min(...points.slice(1).map((b, i) => nearest(centre.x, centre.z, points[i], b))))
    assert.ok(gap < 0.45, `${id} ${gap}`)
  }
  // The open leaf folds back beside the clear way.
  for (const x of [-0.4, -0.15, 0.1, 0.35, clear - 0.08])
    for (const y of [0.3, 1, 1.6, 2.1]) {
      const mid = centre
        .clone()
        .addScaledVector(along, x)
        .setY(grade + y)
      const found = hits(
        range.id,
        mid.clone().addScaledVector(across, 4),
        mid.clone().addScaledVector(across, -4)
      )
      assert.equal(found.length, 0, `${x} ${y}`)
    }
  // Neither end runs into a building.
  for (const end of [north, south]) assert.ok(region.buildings.every((f) => !inside(end[0], end[1], f.points)))
})

test('Only the district draws the screen, planting and passage paving', () => {
  const ground = /^(xuLeaves:|flags:|enamel:#1f2322)/
  for (const model of [range, library]) {
    assert.ok(made.get(model.id)!.finishes.some((f) => ground.test(f)))
    const { finishes, low } = build(model, 'building')
    // Creeper belongs to the wall. The border and screen do not.
    assert.ok(!finishes.some((f) => /^(flags:|enamel:#1f2322)/.test(f)))
    assert.ok(low > -0.2, `${model.id} ${low}`)
  }
})

test('The north side of Selwyn joins one college and keeps public views', () => {
  for (const model of models) {
    assert.equal(model.partOf, 'w112682557')
    assert.equal(model.aliases, undefined)
    const [x, z, u, v] = model.view
    assert.ok(streetClear(x, z, 0.45), model.id)
    const { points } = site(model.id)
    const gap = inside(u, v, points)
      ? 0
      : Math.sqrt(Math.min(...points.map((a, i) => nearest(u, v, a, points[(i + 1) % points.length]))))
    assert.ok(gap < 1.6, `${model.id} ${gap}`)
  }
  assert.equal(new Set(models.map((m) => m.name)).size, models.length)
})
