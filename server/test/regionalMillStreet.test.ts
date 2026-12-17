import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Matrix4, Vector3 } from 'three'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import views from '../../client/src/geo/regionalBlockViews.json'
import { Kit } from '../../client/src/three/kit'
import { clearance, halfHeight, radius } from '../../client/src/three/motor'
import { cemeteryDrive, petersfieldStreet } from '../../client/src/three/regional/millPetersfield'
import { millFootways, millJunction } from '../../client/src/three/regional/millStreet'
import { length, nearest, roadWidth, yawOf } from '../../client/src/three/streetPlan'

const way = (id: string) => region.roads.find((f) => f.id === id)!
const mill = way('w1530338643'),
  willis = way('w3987087'),
  guest = way('w3987083')

// Check the visible solids, including nested placements of bikes and bins.
// Thin road markings, flagstones, overhead sign faces and lamp arms are clear
// of a standing walker. No renderer or second physics world is needed.
function furniture() {
  const k = new Kit()
  const height = 2 * (radius + halfHeight) + clearance
  let frame = new Matrix4()
  const gaps: ((x: number, z: number) => number)[] = []
  function point(x: number, z: number): Vec2 {
    const p = new Vector3(x, 0, z).applyMatrix4(frame)
    return [p.x, p.z]
  }
  k.at = (x, y, z, yaw, draw) => {
    const before = frame
    frame = frame.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    draw()
    frame = before
  }
  k.sign = k.tri = () => {}
  k.ball = (x, y, z, w, h, d) => {
    if (y - h + frame.elements[13] > height) return
    const [u, v] = point(x, z)
    gaps.push((a, b) => Math.hypot(a - u, b - v) - Math.max(w, d))
  }
  k.cyl = (x, y, z, top, base, h) => {
    if (y - h / 2 + frame.elements[13] > height) return
    const [u, v] = point(x, z)
    gaps.push((a, b) => Math.hypot(a - u, b - v) - Math.max(top, base))
  }
  k.rod = (x, y, z, u, v, w, r) => {
    if (Math.min(y, v) + frame.elements[13] > height) return
    const a = point(x, z),
      b = point(u, w)
    gaps.push((x, z) => Math.sqrt(nearest(x, z, a, b)) - r)
  }
  k.box = (x, y, z, w, h, d, _color, rx = 0, ry = 0) => {
    const centre = y + frame.elements[13]
    if (centre + h / 2 < 0.1 || centre - h / 2 > height) return
    const local = frame
      .clone()
      .multiply(new Matrix4().makeRotationY(ry).setPosition(x, y, z))
      .invert()
    const depth = d * Math.abs(Math.cos(rx)) + h * Math.abs(Math.sin(rx))
    const p = new Vector3()
    gaps.push((x, z) => {
      p.set(x, 0, z).applyMatrix4(local)
      return Math.hypot(Math.max(0, Math.abs(p.x) - w / 2), Math.max(0, Math.abs(p.z) - depth / 2))
    })
  }
  // The point sampler is used only for flat pavement triangles.
  for (const [i, b] of mill.points.entries()) {
    if (!i) continue
    const a = mill.points[i - 1]
    for (const draw of [millFootways, petersfieldStreet]) draw(k, a, b, roadWidth(mill) / 2, () => [0, 0, 0])
  }
  const drive = way('w3987082')
  cemeteryDrive(k, drive.points[1], drive.points[2])
  millJunction(k, willis.points.at(-1)!, willis.points.at(-2)!, roadWidth(willis) / 2, false)
  millJunction(k, guest.points[0], guest.points[1], roadWidth(guest) / 2, true)
  return (x: number, z: number, label: string, margin = 0) => {
    const gap = Math.min(...gaps.map((distance) => distance(x, z)))
    assert.ok(
      Number.isFinite(gap) && gap > radius + clearance + margin,
      label + ' at ' + x.toFixed(2) + ',' + z.toFixed(2) + ' has ' + gap.toFixed(3) + ' m to furniture'
    )
  }
}

const clear = furniture()
test('Every Mill Road arrival from Petersfield to Emery Street has room for a walker beside street furniture', () => {
  const ids = [
    ...[760, 762, 763, 764, 771].map((n) => 'w134912' + n),
    ...[127, 132, 135, 136].map((n) => 'w134951' + n),
    ...[202, 204, 205].map((n) => 'w135033' + n),
    'w135035482',
    'w134557069',
    'w134912769',
    'w134912770',
    ...[190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 203, 205, 208, 211, 214, 216, 218, 221, 223, 226].map(
      (n) => 'w135037' + n
    ),
  ]
  for (const id of ids) {
    const camera = views.find((v) => v.id === id)!
    clear(camera.pos[0], camera.pos[1], id)
  }
})

test('Both footways, the dropped crossings and the approaches past the planters stay open', () => {
  function line(a: Vec2, b: Vec2, offset: number, label: string) {
    const yaw = yawOf(a, b)
    // Include half the sample interval so that gaps between samples are also safe.
    const spacing = 0.1
    const steps = Math.ceil(length(a, b) / spacing)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      clear(
        a[0] + (b[0] - a[0]) * t + offset * Math.sin(yaw),
        a[1] + (b[1] - a[1]) * t + offset * Math.cos(yaw),
        label,
        spacing / 2
      )
    }
  }
  // Follow the kerb side of the bike hoops and the house side of the north lamps.
  const route = mill.points.slice(4, 8)
  for (let i = 1; i < route.length; i++)
    for (const offset of [3.77, -4.06]) line(route[i - 1], route[i], offset, 'Mill Road')
  // Walk behind the shelters, easing back towards the kerb at the
  // narrow terrace. Join the two pavements at the push-button crossing.
  const bend = length(mill.points[7], mill.points[8])
  const emery = bend + length(mill.points[8], mill.points[9])
  function follow(points: Vec2[], label: string) {
    const path = points.map(([s, d]): Vec2 => {
      const i = s < bend ? 7 : s < emery ? 8 : 9
      const a = mill.points[i],
        yaw = yawOf(a, mill.points[i + 1])
      const u = s - (i === 7 ? 0 : i === 8 ? bend : emery)
      return [a[0] + Math.cos(yaw) * u + Math.sin(yaw) * d, a[1] - Math.sin(yaw) * u + Math.cos(yaw) * d]
    })
    for (let i = 1; i < path.length; i++) line(path[i - 1], path[i], 0, label)
  }
  follow(
    [
      [0, -4.06],
      [10, -3.79],
      [33, -3.79],
      [38, -3.25],
      [54, -2.47],
      [59, -2.81],
      [69, -4.34],
      [112, -4.34],
      [132, -4.06],
    ],
    'North footway'
  )
  follow(
    [
      [0, 3.77],
      [13, 4.15],
      [23, 5.94],
      [54, 5.94],
      [69, 4.72],
      [99, 4.72],
      [111, 3.45],
      [119, 3.23],
      [124, 3.31],
      [132, 3.64],
    ],
    'South footway'
  )
  follow(
    [
      [75.7, -4.34],
      [75.7, 4.72],
    ],
    'Signal crossing'
  )
  const drive = way('w3987082').points
  for (let i = 1; i <= 2; i++)
    for (const offset of [-1.36, 0, 1.36]) line(drive[i - 1], drive[i], offset, 'Cemetery drive')
  for (const [road, a, b] of [
    [willis, willis.points.at(-1)!, willis.points.at(-2)!],
    [guest, guest.points[0], guest.points[1]],
  ] as const) {
    const yaw = yawOf(a, b)
    const p = (along: number, side: number): Vec2 => [
      a[0] + along * Math.cos(yaw) + side * Math.sin(yaw),
      a[1] - along * Math.sin(yaw) + side * Math.cos(yaw),
    ]
    line(p(4.81, -4.27), p(4.81, 4.27), 0, road.tags.name)
    for (const side of [-4.27, 4.27]) line(p(4.81, side), p(16, side), 0, road.tags.name)
  }
})

test('Guest to Emery keeps the carriageway continuous and leaves space at both narrow frontages', () => {
  const kit = new Kit()
  kit.at = () => {} // Exclude side-street returns and street furniture.
  const half = roadWidth(mill) / 2
  let start = 0
  const crossSections: { s: number; centre: number }[] = []
  kit.tri = (a, b, c, tint, uv) => {
    // Use longitudinal distance and transverse offset as the two axes.
    // Include the short kerbstones and markings in the winding check.
    const normal = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    assert.ok(normal > 0 && uv?.flat().every(Number.isFinite), tint)
    if (!tint.startsWith('asphalt:')) return
    const [left, right] = a[0] === b[0] ? [a, b] : [c, b]
    assert.ok(Math.abs(right[2] - left[2] - 2 * half) < 1e-6)
    const section = { s: left[0], centre: (left[2] + right[2]) / 2 }
    if (crossSections.length % 2 === 0 && crossSections.length) {
      const prev = crossSections.at(-1)!
      assert.ok(Math.abs(section.s - prev.s) < 1e-6 && Math.abs(section.centre - prev.centre) < 1e-6)
    }
    crossSections.push(section)
  }
  for (const i of [7, 8, 9]) {
    const a = mill.points[i],
      b = mill.points[i + 1],
      size = length(a, b)
    petersfieldStreet(kit, a, b, half, (t, r, h) => [start + t * size, h, r])
    start += size
  }
  for (const section of [crossSections[0], crossSections.at(-1)!]) assert.ok(Math.abs(section.centre) < 1e-6)
  // The end house by Mackenzie Road and the corner of No. 52 previously
  // had too little space between the straight kerb and the mapped wall.
  for (const [id, vertex, i, side] of [
    ['w134912760', 0, 7, -1],
    ['w135033204', 3, 8, 1],
  ] as const) {
    const [x, z] = region.buildings.find((b) => b.id === id)!.points[vertex]
    const a = mill.points[i],
      b = mill.points[i + 1],
      yaw = yawOf(a, b)
    const d = (x - a[0]) * Math.sin(yaw) + (z - a[1]) * Math.cos(yaw)
    const s = length(mill.points[7], a) + (x - a[0]) * Math.cos(yaw) - (z - a[1]) * Math.sin(yaw)
    const end = crossSections.findIndex((p) => p.s >= s)
    const l = crossSections[end - 1],
      r = crossSections[end]
    const centre = l.centre + ((r.centre - l.centre) * (s - l.s)) / (r.s - l.s)
    assert.ok(side * (d - centre) - half > 1.8, id)
  }
})
