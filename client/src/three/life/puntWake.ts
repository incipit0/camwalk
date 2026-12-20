import * as T from 'three'
import { puntHalfBeam, puntHalfLength } from '@camwalk/shared'
import { camHeadroom } from '../bridgeProfile'
import { nightGlow } from '../materials'
import { StreetFrustum } from '../streetFrustum'
import type { HireHull } from './HirePunt'

// Keep the wake in the water where the trailing corners actually passed.
// The newest cross section follows the hull between samples. The rest can
// only spread and fade, even if the punt turns or starts travelling astern.
const lifetime = 2.4,
  interval = 0.1,
  capacity = Math.ceil(lifetime / interval) + 2,
  surfaceY = -0.004
// Start just inside the timbers so there is no gap at either corner.
const hireOffsets = { beam: puntHalfBeam - 0.03, reach: puntHalfLength - 0.04 }

// Two crossing ripples catch the light differently on either side. Sample
// them at the point of emission, so a glint never flickers in place.
function glint(x: number, z: number) {
  return 0.62 + 0.26 * Math.sin(5.1 * x + 6.4 * z) + 0.12 * Math.sin(4.3 * x - 3.7 * z)
}

function history() {
  const points = Array.from({ length: capacity }, () => ({
    x: 0,
    z: 0,
    c: 0,
    s: 0,
    acrossX: 0,
    acrossZ: 0,
    time: 0,
    end: 0,
    strength: 0,
    port: 0,
    starboard: 0,
    join: false,
  }))
  return { points, head: 0, count: 0, sample: 0, start: 0, x: 0, z: 0, last: 0 }
}

function record(
  h: ReturnType<typeof history>,
  time: number,
  { x, z, yaw, speed = 0 }: HireHull,
  { beam, reach }: typeof hireOffsets
) {
  const previous = h.points[h.head]
  const elapsed = time - h.last
  const travel = (x - h.x) ** 2 + (z - h.z) ** 2
  // Don't stitch a server reset, a return to the berth or a suspended tab
  // across the river. Hold the last wave when a remote pose stops changing.
  if (elapsed < 0 || elapsed >= lifetime || travel > (0.35 + 4 * Math.min(elapsed, 0.35)) ** 2) h.count = 0
  h.last = time
  h.x = x
  h.z = z
  while (h.count && time - h.points[(h.head + capacity + 1 - h.count) % capacity].time >= lifetime) h.count--
  if (Math.abs(speed) < 0.07 || (h.count && travel < 1e-9)) return

  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  const end = Math.sign(speed)
  // A dropped frame during a turn can leave a large time gap even when
  // the hull barely moved. Keep a continuous arc through short hitches.
  const alignment = c * previous.c + s * previous.s
  const join = h.count > 0 && end === previous.end && time - previous.time < 0.65 && alignment > 0.9
  if (!join) h.start = time
  // A late steering correction of 14° shifts the trailing end by 0.9 m.
  // Keep the bend even if the next packet arrives within one interval.
  if (!join || !previous.join || alignment < 0.97 || time - h.sample >= interval - 1e-6) {
    h.head = (h.head + 1) % capacity
    h.count = Math.min(h.count + 1, capacity)
    h.sample = time
  }
  const p = h.points[h.head]
  p.join = join
  p.x = x + end * reach * s
  p.z = z + end * reach * c
  p.c = c
  p.s = s
  // The trailing edge swings sideways through a turn. Spread the ripple
  // across that track to keep the inside lip from collapsing to a line.
  p.acrossX = c
  p.acrossZ = -s
  p.strength = Math.min(1, Math.abs(speed) / 1.85)
  if (join) {
    const from = h.points[(h.head + capacity - 1) % capacity]
    // Even while slowing to change direction, a sweeping bow pushes
    // water sideways. Average over two samples to tame packet jitter.
    const sweep = Math.abs(from.s * c - from.c * s) / Math.max(0.05, time - from.time)
    p.strength = 0.5 * (from.strength + Math.min(1, p.strength + 0.3 * Math.min(1, sweep)))
    const dx = (p.x - from.x) * end,
      dz = (p.z - from.z) * end
    if (-dz * c - dx * s > 1e-5) {
      // Bias towards the previous section and the gunwale to soften
      // changes in turn rate between interpolated multiplayer packets.
      const length = Math.sqrt(dx * dx + dz * dz)
      const ax = -dz + length * (0.36 * c + 0.55 * from.acrossX)
      const az = dx + length * (0.55 * from.acrossZ - 0.36 * s)
      const r = 1 / Math.sqrt(ax * ax + az * az)
      p.acrossX = ax * r
      p.acrossZ = az * r
    }
  }
  p.time = time
  p.end = end
  const light = (camHeadroom(p.x, p.z) < Infinity ? 0.56 : 1) * Math.min(1, (time - h.start) / 0.26)
  p.port = light * glint(p.x - beam * c, p.z + beam * s)
  p.starboard = light * glint(p.x + beam * c, p.z - beam * s)
}

// The faint inner ripple, green trough and brighter outer lip feather
// into the reflection on either side. Both ribbons share one indexed mesh.
const lip = new T.Color(0xe1f3e7),
  echo = new T.Color(0xacd3cb)
const profile = [echo, echo, new T.Color(0x173f39), lip, lip]
const stride = 2 * profile.length

// Trailing corner offsets are measured from the hull centre in metres.
export function puntWake(boats: number, offsets = hireOffsets) {
  const beam = offsets.beam,
    padding = beam + 1.51 // Maximum outward drift, glint and lip width.
  const tracks = Array.from({ length: boats }, history)
  const vertices = boats * capacity * stride
  const position = new T.Float32BufferAttribute(vertices * 3, 3).setUsage(T.DynamicDrawUsage)
  const color = new T.Uint8BufferAttribute(vertices * 4, 4, true).setUsage(T.DynamicDrawUsage)
  const index = new T.Uint16BufferAttribute(boats * (capacity - 1) * (stride - 2) * 6, 1).setUsage(
    T.DynamicDrawUsage
  )
  for (let i = 0; i < vertices; i++) {
    const { r, g, b } = profile[i % profile.length]
    color.setXYZW(i, r, g, b, 0)
    position.setY(i, surfaceY)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', position)
  geometry.setAttribute('color', color)
  geometry.setIndex(index)
  geometry.setDrawRange(0, 0)
  const material = new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = mesh.visible = false
  const view = new StreetFrustum()
  const box = new T.Box3(),
    point = new T.Vector3()
  let used = 0,
    indices = 0

  // In tight turns the inside corner can sweep backwards. Face the sky
  // even there, so the reflection camera never draws a second wake.
  const xyz = position.array
  function triangle(a: number, b: number, c: number) {
    const x = xyz[3 * a],
      z = xyz[3 * a + 2]
    const up = (xyz[3 * b + 2] - z) * (xyz[3 * c] - x) > (xyz[3 * b] - x) * (xyz[3 * c + 2] - z)
    index.array[indices++] = a
    index.array[indices++] = up ? b : c
    index.array[indices++] = up ? c : b
  }

  function vertex(x: number, z: number, ax: number, az: number, offset: number, alpha: number) {
    xyz[3 * used] = x + offset * ax
    xyz[3 * used + 2] = z + offset * az
    color.array[4 * used + 3] = alpha * 255
    used++
  }

  const ranges = [
    { start: 0, count: 0 },
    { start: 0, count: 0 },
    { start: 0, count: 0 },
  ]
  function upload(attr: T.BufferAttribute, slot: number, count: number) {
    const range = ranges[slot]
    range.count = count * attr.itemSize
    attr.updateRanges[0] = range
    attr.needsUpdate = true
  }

  function update(camera: T.Camera, time: number, hulls: readonly (HireHull | undefined)[], xr = false) {
    used = indices = 0
    let hasView = false,
      visible = false
    for (let id = 0; id < tracks.length; id++) {
      const h = tracks[id],
        hull = hulls[id]
      if (!h.count && !hull?.speed) continue
      const d2 = hull
        ? (hull.x - camera.position.x) ** 2 + (hull.z - camera.position.z) ** 2 + camera.position.y ** 2
        : Infinity
      if (!hull || d2 >= 60 ** 2) {
        h.count = 0
        continue
      }
      record(h, time, hull, offsets)
      if (h.count < 2) continue
      const first = h.head + capacity + 1 - h.count
      if (!xr) {
        if (!hasView) {
          view.update(camera)
          hasView = true
        }
        box.makeEmpty()
        for (let j = 0; j < h.count; j++) {
          const p = h.points[(first + j) % capacity]
          box.expandByPoint(point.set(p.x, surfaceY, p.z))
        }
        // Only expand across the water. Vertical padding reaches into
        // a forward-facing passenger's view even with the wake behind.
        if (!view.intersectsBox(box.expandByVector(point.set(padding, 0, padding)))) continue
      }

      const distanceFade = 1 - T.MathUtils.smoothstep(d2, 30 ** 2, 60 ** 2)
      for (let j = 0; j < h.count; j++) {
        const p = h.points[(first + j) % capacity]
        const age = time - p.time
        const remaining = 1 - age / lifetime
        const amplitude = p.strength * distanceFade * remaining * (0.4 + 0.6 * remaining)
        const spread = age * (0.21 + 0.32 * p.strength)
        const width = 0.045 + p.strength * 0.032 + 0.033 * age
        // Round the inside of a turn without moving the contact point,
        // crossing a reversal or changing the brightness of older glints.
        let cx = p.x,
          cz = p.z,
          left = p.port,
          right = p.starboard
        const next = h.points[(first + j + 1) % capacity]
        if (j > 0 && j + 1 < h.count && p.join && next.join) {
          const prev = h.points[(first + j - 1) % capacity]
          const t = (p.time - prev.time) / (next.time - prev.time)
          const dx = T.MathUtils.lerp(prev.x, next.x, t) - cx
          const dz = T.MathUtils.lerp(prev.z, next.z, t) - cz
          // Average three evenly timed samples. Limit the correction
          // to 10 cm through a dropped frame or a sharp turn.
          const d2 = dx * dx + dz * dz
          const w = d2 > 0.15 ** 2 ? 0.1 / Math.sqrt(d2) : 2 / 3
          cx += w * dx
          cz += w * dz
          left += w * (T.MathUtils.lerp(prev.port, next.port, t) - left)
          right += w * (T.MathUtils.lerp(prev.starboard, next.starboard, t) - right)
        }
        for (let side = -1; side <= 1; side += 2) {
          const alpha = amplitude * (side < 0 ? p.port : p.starboard)
          // Skip a draw and all uploads when even the brightest lip
          // has faded below a single step in the 8-bit alpha attribute.
          if (0.4 * alpha * 255 >= 1) visible = true
          const crest = spread + 0.055 * ((side < 0 ? left : right) - 0.62)
          const x = cx + side * beam * p.c,
            z = cz - side * beam * p.s
          const ax = side * p.acrossX,
            az = side * p.acrossZ
          vertex(x, z, ax, az, crest - 3.4 * width, 0)
          vertex(x, z, ax, az, crest - 2.2 * width, 0.16 * alpha)
          vertex(x, z, ax, az, crest - width, 0.14 * alpha)
          vertex(x, z, ax, az, crest, 0.4 * alpha)
          vertex(x, z, ax, az, crest + width, 0)
          if (j && p.join)
            for (let k = used - profile.length; k < used - 1; k++) {
              triangle(k - stride, k + 1 - stride, k)
              triangle(k, k + 1 - stride, k + 1)
            }
        }
      }
    }
    mesh.visible = visible && indices > 0
    geometry.setDrawRange(0, mesh.visible ? indices : 0)
    if (!mesh.visible) return
    material.opacity = 1 - 0.74 * nightGlow.value
    upload(position, 0, used)
    upload(color, 1, used)
    upload(index, 2, indices)
  }
  function dispose() {
    geometry.dispose()
    material.dispose()
  }
  return { mesh, update, dispose }
}
