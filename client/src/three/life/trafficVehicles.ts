import * as T from 'three'
import { busSuspension, carriageHeight } from './trafficRoutes'

// Local +Z forward, +X kerbside. Approximate the 12 m × 2.55 m electric
// single decker with an original blue/cyan finish. Trim, people, lettering,
// plates and the mix of compact cars are illustrative. No photos are shipped.
// https://www.route-one.net/features/cambridge-universal-service-shows-bus-collaboration-possibilities/ (2023)
// https://regiotrans.kuhn-fachmedien.de/2023/11/22/britischer-12-meter-wagen-fuer-kontinentaleuropa/
// https://www.eddisons.com/news/freehold-offers-fresh-view-of-cambridge-lensfield-road-property (2024)

type Point = [number, number, number]
type Patch = [number, number, number, number]
const white: Patch = [460, 218, 1, 1]
const girton: Patch = [2, 2, 296, 50]
const lettering: Patch = [2, 56, 296, 50]
const livery: Patch = [2, 58, 296, 96]
const passengers: Patch = [2, 164, 144, 88]
const driver: Patch = [150, 164, 148, 88]
const glass: Patch = [302, 164, 68, 88]
const rider: Patch = [155, 165, 64, 87]
const number: Patch = [2, 2, 67, 50]
const front: Patch = [302, 2, 208, 44]
const rear: Patch = [302, 50, 208, 44]
const busBlue = 0x116fad,
  trim = 0x16222c,
  tyre = 0x222426,
  alloy = 0xb7bfc3
const paints = [0xa4242b, 0x465b6e, 0xdededa, 0x243959, 0xa9b2bd, 0x255855, 0x34363a, 0xc4baba]
const sides = [-1, 1]

// A single small sheet is shared between lit bodywork and self-lit displays.
function fleetMap() {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, 512, 256)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#131919'
  ctx.fillRect(0, 0, 300, 54)
  ctx.fillStyle = '#ffbd53'
  ctx.font = 'bold 44px sans-serif'
  ctx.fillText('U1', 10, 28)
  ctx.font = 'bold 26px sans-serif'
  ctx.fillText('Girton Corner', 80, 19)
  ctx.font = '16px sans-serif'
  ctx.fillText('via West Cambridge', 80, 42)
  ctx.fillStyle = '#116fad'
  ctx.fillRect(0, 54, 300, 108)
  ctx.fillStyle = 'white'
  ctx.font = 'bold 38px sans-serif'
  ctx.fillText('Universal', 11, 83)
  ctx.font = 'bold 17px sans-serif'
  ctx.fillText('ELECTRIC', 200, 83)
  ctx.fillRect(12, 119, 270, 2)
  ctx.font = 'bold 12px sans-serif'
  ctx.fillText('Silver Street   •   West Cambridge   •   Eddington', 10, 137, 274)
  for (const [x, y, w, h] of [front, rear]) {
    ctx.fillStyle = y === front[1] ? '#f6f6ec' : '#ffcb27'
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2)
    ctx.fillStyle = '#16191b'
    for (let i = 0; i < 7; i++)
      ctx.fillRect(x + 12 + i * 26 + (i >= 4 ? 10 : 0), y + 8, i % 3 === 0 ? 9 : 16, 27)
  }
  const sky = ctx.createLinearGradient(0, 164, 0, 252)
  sky.addColorStop(0, '#1d303e')
  sky.addColorStop(0.33, '#75939e')
  sky.addColorStop(0.45, '#496172')
  sky.addColorStop(1, '#243641')
  ctx.fillStyle = sky
  ctx.fillRect(0, 162, 372, 94)
  for (const [x, y, w] of [
    [29, 207, 12],
    [83, 211, 13],
    [114, 196, 14],
    [187, 205, 9],
  ]) {
    ctx.fillStyle = '#26333f'
    ctx.beginPath()
    ctx.ellipse(x, y, w, 10, 0, 0, 2 * Math.PI)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(x, y + 33, w * 1.96, 25, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#586371'
    ctx.beginPath()
    ctx.ellipse(x + 1, y + 1, w * 0.83, 8, 0.24, -0.42, Math.PI)
    ctx.fill()
  }
  ctx.fillStyle = 'rgba(210,232,251,.09)'
  for (const x of [56, 216, 244, 319]) {
    ctx.beginPath()
    ctx.moveTo(x, 163)
    ctx.lineTo(x + 19, 163)
    ctx.lineTo(x - 23, 252)
    ctx.lineTo(x - 42, 252)
    ctx.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// Bake the rigid panels once. Four corners per panel give crisp seams even
// where the shell changes slope. Widths in a section are half widths.
function panels() {
  const positions: number[] = [],
    colours: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const tint = new T.Color()
  function face(a: Point, b: Point, c: Point, d: Point, color: number, patch = white) {
    const i = positions.length / 3
    positions.push(...a, ...b, ...c, ...d)
    tint.setHex(color)
    for (let k = 0; k < 4; k++) tint.toArray(colours, 3 * (i + k))
    const [x, y, w, h] = patch
    for (let k = 0; k < 4; k++)
      uv.push((x + (k === 1 || k === 2 ? w : 0)) / 512, 1 - (y + (k < 2 ? h : 0)) / 256)
    indices.push(i, i + 1, i + 2)
    if (c !== d) indices.push(i, i + 2, i + 3)
  }
  type Section = [number, number, number, number]
  function band(bottom: Section, top: Section, colour: number, bevel = 0.13) {
    const ring = ([y, w, back, nose]: Section): Point[] => [
      [-w + bevel, y, nose],
      [w - bevel, y, nose],
      [w, y, nose - bevel],
      [w, y, back + bevel],
      [w - bevel, y, back],
      [-w + bevel, y, back],
      [-w, y, back + bevel],
      [-w, y, nose - bevel],
    ]
    const a = ring(bottom),
      b = ring(top)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      face(a[i], a[j], b[j], b[i], colour)
    }
    if (bottom[0] < 0.25) face(a[0], a[5], a[4], a[1], trim)
    face(b[0], b[1], b[4], b[5], colour)
    face(b[1], b[2], b[3], b[4], colour)
    face(b[5], b[6], b[7], b[0], colour)
  }
  function side(x: number, z: number, w: number, y: number, h: number, color: number, patch = white, top = x) {
    const a = z + (Math.sign(x) * w) / 2,
      b = 2 * z - a
    face([x, y, a], [x, y, b], [top, y + h, b], [top, y + h, a], color, patch)
  }
  function end(z: number, x: number, w: number, y: number, h: number, color: number, patch = white, top = z) {
    const a = x - (Math.sign(z) * w) / 2,
      b = 2 * x - a
    face([a, y, z], [b, y, z], [b, y + h, top], [a, y + h, top], color, patch)
  }
  function finish() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return geometry
  }
  return { face, side, end, band, finish }
}

function busShell() {
  const { band, side, end, face, finish } = panels()
  band([0.21, 1.2, -5.94, 5.94], [0.37, 1.24, -5.98, 5.98], trim)
  band([0.37, 1.24, -5.98, 5.98], [1.18, 1.24, -5.98, 5.98], busBlue)
  band([1.18, 1.24, -5.98, 5.98], [2.81, 1.24, -5.98, 5.94], trim)
  band([2.81, 1.24, -5.98, 5.94], [2.98, 1.15, -5.91, 5.83], 0x12afd0)
  band([2.98, 1, -5.32, 4.8], [3.29, 0.93, -5.14, 4.57], 0x426078)
  const whiteTint = 0xffffff
  for (const s of sides) {
    side(s * 1.245, -0.1, 11.46, 1.072, 0.09, 0x26c4da)
    for (let i = 0; i < 7; i++) {
      const z = -4.99 + i * 1.39
      side(s * 1.25, z, 1.344, 1.24, 1.45, whiteTint, i % 3 === 0 ? glass : i % 2 === 0 ? rider : passengers)
      side(s * 1.255, z, 1.35, 2.38, 0.033, trim)
    }
    side(s * 1.25, 0.24, 4.12, 0.32, 0.754, whiteTint, livery)
    for (let i = 0; i < 6; i++) side(s * 1.251, -4.93, 1.28, 0.5 + i * 0.068, 0.039, 0x254058)
    for (const z of [-5.64, -1.84, 2.37, 4.05]) side(s * 1.256, z, 0.14, 0.45, 0.047, 0xfebb43)
    // Clip-on mirrors above the kerbside entrance and driver.
    end(5.79, s * 1.23, 0.33, 2.55, 0.06, trim)
    end(5.81, s * 1.326, 0.145, 2.18, 0.41, trim)
    end(5.78, s * 1.326, -0.14, 2.18, 0.41, alloy)
    side(s * 1.4, 5.79, 0.063, 2.18, 0.43, trim)
    end(5.987, s * 0.873, 0.4, 0.51, 0.28, trim)
    end(-5.987, s * 0.98, 0.21, 0.44, 0.72, trim)
    end(5.99, s * 1.035, 0.088, 0.8, 0.042, 0xffba42)
    end(-5.99, s * 0.985, 0.151, 1.03, 0.079, 0xffba42)
  }
  side(1.26, 3.434, 0.98, 2.017, 0.33, whiteTint, girton)
  side(-1.248, 4.73, 1.83, 1.24, 1.45, whiteTint, glass)
  side(1.25, 4.9, 1.62, 0.24, 2.5, trim)
  for (const z of [4.3, 5.5]) side(1.256, z, 0.036, 0.36, 1.98, 0xf0b438)
  for (const y of [0.3, 0.47]) side(1.255, 4.9, 1.43, y, 0.068, alloy)
  end(5.993, 0, 2.18, 0.94, 1.34, whiteTint, driver, 5.965)
  for (const x of [-0.95, 0.03]) {
    face([x, 1.13, 5.998], [x + 0.78, 1.2, 5.998], [x + 0.78, 1.222, 5.998], [x, 1.152, 5.998], trim)
    face(
      [x + 0.09, 0.94, 5.998],
      [x + 0.12, 0.94, 5.998],
      [x + 0.49, 1.17, 5.998],
      [x + 0.46, 1.17, 5.998],
      trim
    )
  }
  end(5.991, 0, 1.41, 0.728, 0.189, whiteTint, lettering)
  end(-5.99, 0, 2.1, 1.5, 1.16, whiteTint, glass)
  end(-5.994, 0, 0.48, 2.204, 0.383, whiteTint, number)
  end(-5.99, 0, 1.43, 1.235, 0.208, whiteTint, lettering)
  for (let i = 0; i < 5; i++) end(-5.99, 0, 1.64, 0.87 + 0.06 * i, 0.034, trim)
  end(5.993, 0, 0.52, 0.49, 0.11, whiteTint, front)
  end(-5.993, 0, 0.52, 0.49, 0.11, whiteTint, rear)
  return finish()
}

function carShell() {
  const p = panels(),
    t = panels()
  const paint = 0xffffff
  p.band([0.16, 0.78, -2.055, 2.02], [0.24, 0.863, -2.15, 2.136], 0x727272)
  p.band([0.24, 0.863, -2.15, 2.136], [0.41, 0.884, -2.186, 2.186], 0xe4e4e4)
  p.band([0.41, 0.884, -2.186, 2.186], [0.7, 0.892, -2.18, 2.178], paint)
  p.band([0.7, 0.892, -2.18, 2.178], [0.784, 0.873, -2.156, 2.034], paint)
  p.band([0.784, 0.873, -2.156, 2.034], [0.89, 0.845, -2.09, 1.21], paint)
  p.band([0.89, 0.845, -2.09, 1.21], [1.393, 0.695, -1.6, 0.45], paint)
  p.band([1.393, 0.695, -1.6, 0.45], [1.465, 0.608, -1.49, 0.35], paint)
  // The roof is narrower than the scuttle. Keep inset glass on the raked shell.
  t.face(
    [-0.7, 0.903, 1.207],
    [0.7, 0.903, 1.207],
    [0.564, 1.357, 0.522],
    [-0.564, 1.357, 0.522],
    paint,
    driver
  )
  t.face(
    [0.683, 0.909, -2.081],
    [-0.683, 0.909, -2.081],
    [-0.557, 1.354, -1.65],
    [0.557, 1.354, -1.65],
    paint,
    glass
  )
  t.face([-0.52, 0.28, 2.165], [0.52, 0.28, 2.165], [0.401, 0.412, 2.192], [-0.401, 0.412, 2.192], trim)
  t.end(2.192, 0, 0.912, 0.565, 0.101, trim)
  for (const y of [0.595, 0.635]) t.end(2.195, 0, 0.875, y, 0.011, 0x8593a1)
  t.end(2.198, 0, 0.52, 0.42, 0.11, paint, front)
  t.end(-2.195, 0, 0.52, 0.42, 0.11, paint, rear)
  t.end(-1.634, 0, 0.5, 1.351, 0.029, 0xab2525)
  t.end(-2.195, 0, 1.408, 0.397, 0.018, alloy)
  for (const s of sides) {
    const pane = (a: number, b: number, c: number, d: number, patch: Patch) => {
      const x = s * 0.849,
        u = s * 0.72
      const lower: Point[] = [
        [x, 0.907, a],
        [x, 0.907, b],
      ]
      const upper: Point[] = [
        [u, 1.338, c],
        [u, 1.338, d],
      ]
      if (s < 0) {
        lower.reverse()
        upper.reverse()
      }
      t.face(lower[0], lower[1], upper[1], upper[0], paint, patch)
    }
    pane(0.984, -0.39, 0.285, -0.423, s > 0 ? glass : driver)
    pane(-0.465, -1.881, -0.5, -1.525, glass)
    t.side(s * 0.898, 0, 4.06, 0.681, 0.013, trim)
    for (const z of [-0.42, 0.897]) {
      t.side(s * 0.892, z, 0.008, 0.312, 0.388, trim, white, s * 0.899)
      t.side(s * 0.899, z, 0.008, 0.7, 0.18, trim, white, s * 0.854)
    }
    for (const z of [-1.22, -0.24]) t.side(s * 0.88, z, 0.181, 0.784, 0.034, alloy)
    t.end(0.86, s * 0.914, 0.214, 0.953, 0.114, trim)
    t.end(0.79, s * 0.914, -0.209, 0.96, 0.1, alloy)
    t.side(s * 1.021, 0.825, 0.075, 0.953, 0.114, trim)
    t.end(2.191, s * 0.599, 0.329, 0.521, 0.171, trim)
    t.end(2.175, s * 0.617, 0.14, 0.29, 0.047, alloy)
    t.end(-2.191, s * 0.6, 0.322, 0.497, 0.178, trim)
    t.side(s * 0.898, -1.96, 0.175, 0.548, 0.105, 0x8a2021)
  }
  return [p.finish(), t.finish()]
}

// Unit wheel rotating about X. The alloys and radial slots rotate with the
// tyres so all four wheels of a vehicle travel the same distance each frame.
function wheel() {
  const { face, finish } = panels()
  const point = (i: number, x: number, r: number): Point => [
    x,
    r * Math.cos((i * Math.PI) / 8),
    r * Math.sin((i * Math.PI) / 8),
  ]
  const inner: Point = [-0.29, 0, 0],
    cap: Point = [0.29, 0, 0]
  for (let i = 0; i < 16; i++) {
    const next = i + 1
    const rim = (at: number, r: number) => point(at, 0.29, r)
    face(point(i, -0.29, 1), point(next, -0.29, 1), rim(next, 1), rim(i, 1), tyre)
    face(point(next, -0.29, 1), point(i, -0.29, 1), inner, inner, tyre)
    face(rim(i, 1), rim(next, 1), rim(next, 0.651), rim(i, 0.651), tyre)
    face(rim(i, 0.651), rim(next, 0.651), rim(next, 0.54), rim(i, 0.54), alloy)
    face(rim(i, 0.54), rim(next, 0.54), rim(next, 0.19), rim(i, 0.19), i % 2 ? 0x394149 : alloy)
    face(rim(i, 0.19), rim(next, 0.19), cap, cap, 0x889799)
  }
  return finish()
}

// One draw for all the small surfaces whose appearance changes during a run.
// Brake lamps, blinds and the two folding leaves need neither individual
// objects nor light sources. Reuse the buffers even when the fleet disappears.
function signals(map: T.Texture | null, frame: T.Matrix4) {
  const max = carCount * 4 + busCount * 7
  const positions = new T.BufferAttribute(new Float32Array(12 * max), 3)
  const uv = new T.BufferAttribute(new Float32Array(8 * max), 2)
  const colors = new T.BufferAttribute(new Float32Array(12 * max), 3)
  const indices: number[] = []
  for (let i = 0; i < 4 * max; i += 4) indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  const geometry = new T.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  geometry.setAttribute('uv', uv)
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ map, vertexColors: true, toneMapped: false }))
  mesh.frustumCulled = false
  const tint = new T.Color(),
    point = new T.Vector3()
  let count = 0
  function panel(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: number,
    patch = white,
    door = false
  ) {
    const [u, v, width, height] = patch
    tint.setHex(color)
    for (let i = 0; i < 4; i++) {
      const right = i === 1 || i === 2
      const d = right ? w / 2 : -w / 2
      point.set(door ? x : x + Math.sign(z) * d, i < 2 ? y : y + h, door ? z - d : z).applyMatrix4(frame)
      positions.setXYZ(count, point.x, point.y, point.z)
      colors.setXYZ(count, tint.r, tint.g, tint.b)
      uv.setXY(count, (u + (right ? width : 0)) / 512, 1 - (v + (i < 2 ? height : 0)) / 256)
      count++
    }
  }
  const buffers = [positions, colors, uv]
  function end() {
    mesh.visible = count > 0
    geometry.setDrawRange(0, count * 1.5)
    if (!count) return
    for (const attr of buffers) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, count * attr.itemSize)
      attr.needsUpdate = true
    }
    count = 0
  }
  return { panel, mesh, end }
}

const carCount = 16,
  busCount = 4

function buildFleet(group: T.Group) {
  const frame = new T.Matrix4(),
    chassis = new T.Matrix4(),
    local = new T.Matrix4(),
    rolling = new T.Matrix4(),
    tint = new T.Color()
  const map = fleetMap()
  const material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.47 })
  const lamps = signals(map, frame)
  function batch(geometry: T.BufferGeometry, capacity: number) {
    const mesh = new T.InstancedMesh(geometry, material, capacity)
    // Cars have per-instance paint. White on the other batches lets all
    // four share the same colour and shadow programs at first sight.
    mesh.setColorAt(0, tint)
    mesh.count = 0
    mesh.receiveShadow = mesh.castShadow = true
    // The traffic pass has already culled the moving instances.
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(mesh)
    return mesh
  }
  const [paint, windows] = carShell()
  const bus = batch(busShell(), busCount),
    cars = batch(paint, carCount),
    trimBatch = batch(windows, carCount),
    wheels = batch(wheel(), (carCount + busCount) * 4)
  const batches = [bus, cars, trimBatch, wheels]
  group.add(lamps.mesh)
  const scale = new T.Vector3()
  const rotateLeft = new T.Matrix4().makeRotationY(Math.PI)
  const contacts = new Float64Array(4)
  function add(
    kind: 'bus' | 'car',
    id: number,
    x: number,
    z: number,
    yaw: number,
    distance: number,
    braking: boolean,
    night: boolean,
    rain: boolean,
    doors = 0
  ) {
    const large = kind === 'bus'
    const length = large ? 1 : 1 - (id % 3) * 0.058
    const rear = large ? -2.65 : -1.379 * length,
      front = large ? 3.2 : 1.343 * length,
      track = large ? 1.134 : 0.822
    // Fit the body to the two axle centres and mean crossfall. Sample the
    // actual wheelbase, including the shorter cars and the bus's swept path.
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    for (let i = 0; i < 4; i++) {
      const along = i < 2 ? rear : front,
        across = i % 2 ? -track : track
      contacts[i] = carriageHeight(x + s * along + c * across, z + c * along - s * across)
    }
    const backY = (contacts[0] + contacts[1]) / 2
    const grade = ((contacts[2] + contacts[3]) / 2 - backY) / (front - rear)
    const y = backY - rear * grade
    const pitch = Math.atan(grade)
    const cross = (contacts[0] - contacts[1] + contacts[2] - contacts[3]) / (4 * track)
    const roll = Math.atan(cross * Math.cos(pitch))
    const lift = large ? busSuspension(x, z, y, yaw, pitch) : 0
    chassis.makeRotationY(yaw).multiply(local.makeRotationX(-pitch)).multiply(local.makeRotationZ(roll))
    frame.copy(chassis).setPosition(x, y + lift, z)
    if (large) {
      bus.setMatrixAt(bus.count++, frame)
      lamps.panel(0, 2.365, 5.962, 2.08, 0.369, 0xffffff, girton)
      const width = 0.74 - 0.68 * doors
      for (const s of sides) {
        lamps.panel(
          1.265,
          0.32,
          4.9 + s * (0.773 - width / 2),
          width,
          2.32,
          night ? 0x525667 : 0xbdbebf,
          glass,
          true
        )
      }
    } else {
      frame.scale(scale.set(1, id % 2 ? 1.05 : 0.982, length))
      cars.setColorAt(cars.count, tint.setHex(paints[id % paints.length]))
      cars.setMatrixAt(cars.count++, frame)
      trimBatch.setMatrixAt(trimBatch.count++, frame)
    }
    for (const s of sides) {
      const bright = night || rain
      lamps.panel(
        s * (large ? 0.88 : 0.601),
        large ? 0.56 : 0.547,
        large ? 5.995 : 2.193,
        large ? 0.33 : 0.279,
        large ? 0.164 : 0.112,
        bright ? 0xfff5d9 : 0xb9c9d6
      )
      lamps.panel(
        s * (large ? 0.98 : 0.61),
        large ? 0.57 : 0.531,
        large ? -5.995 : -2.194,
        large ? 0.127 : 0.269,
        large ? 0.411 : 0.136,
        braking ? 0xff3121 : bright ? 0xd61416 : 0x7b2025
      )
    }
    // On a change of grade the four contact points may not be coplanar.
    // Keep the wheels planted independently of body lift and scale.
    chassis.setPosition(x, y, z)
    const r = large ? 0.485 : 0.303
    rolling.makeRotationX(distance / r).scale(scale.setScalar(r))
    for (let i = 0; i < 4; i++) {
      rolling.setPosition(i % 2 ? -track : track, r, i < 2 ? rear : front)
      local.multiplyMatrices(chassis, rolling)
      local.elements[13] = contacts[i] + r * chassis.elements[5]
      if (i % 2) local.multiply(rotateLeft)
      wheels.setMatrixAt(wheels.count++, local)
    }
  }
  function begin() {
    for (const mesh of batches) mesh.count = 0
  }
  function end() {
    group.visible = bus.count + cars.count > 0
    lamps.end()
    for (const mesh of batches) {
      mesh.visible = mesh.count > 0
      if (!mesh.count) continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
      mesh.instanceMatrix.needsUpdate = true
      if (mesh === cars) mesh.instanceColor!.needsUpdate = true
    }
  }
  function dispose() {
    for (const mesh of batches) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    material.dispose()
    lamps.mesh.geometry.dispose()
    lamps.mesh.material.dispose()
    map?.dispose()
  }
  return { begin, add, end, dispose }
}

// Neither generate the sheet nor build the meshes on entry to a quiet street.
export function vehicleFleet() {
  const group = new T.Group()
  group.visible = false
  let fleet: ReturnType<typeof buildFleet> | undefined
  const add: ReturnType<typeof buildFleet>['add'] = (
    kind,
    id,
    x,
    z,
    yaw,
    distance,
    braking,
    night,
    rain,
    doors
  ) => {
    fleet ??= buildFleet(group)
    fleet.add(kind, id, x, z, yaw, distance, braking, night, rain, doors)
  }
  return { group, add, begin: () => fleet?.begin(), end: () => fleet?.end(), dispose: () => fleet?.dispose() }
}
