import * as T from 'three'
import { surface } from './materials'

type Vec = [number, number, number]
type Batch = { geometry: T.BufferGeometry; finish: string; instances: { matrix: T.Matrix4; color: T.Color }[] }
type Faces = { positions: number[]; colors: number[]; uv: number[] }

// Slopes and crowned paving still take their UVs from the ground plane.
// A strict equal-height test collapses the long axis of a drained pavement
// into a few centimetres of texture. Explicit surveyed coordinates win.
export function projectsOnGround(a: Vec, b: Vec, c: Vec) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2]
  const u = c[0] - a[0],
    v = c[1] - a[1],
    w = c[2] - a[2]
  const nx = y * w - z * v,
    ny = z * u - x * w,
    nz = x * v - y * u
  return ny * ny > nx * nx + nz * nz
}

// Flat terrain receives the building shadows. Writing the same near-coplanar
// road, markings and lawn layers to the light's depth buffer creates moiré.
const receiverOnly = new Set([
  'xuMosaic',
  'xuGravel',
  'grass',
  'brindle',
  'york',
  'wornFlags',
  'pavers',
  'flags',
  'grate',
  'setts',
  'greenSetts',
  'graniteFan',
  'herringbone',
  'asphalt',
  'cobble',
  'aggregate',
  'pavement',
  'marking',
  'litter',
  'water',
  'light',
])

function paint(tint: string): [string, T.Color] {
  if (tint.startsWith('!')) return ['light', new T.Color(tint.slice(1))]
  const i = tint.indexOf(':')
  return [i < 0 ? 'matte' : tint.slice(0, i), new T.Color(tint.slice(i + 1))]
}

// Thousands of small masonry and woodwork pieces share a few instanced draws.
export class Kit {
  private root = new T.Group()
  private batches = new Map<string, Batch>()
  private base = new T.Matrix4()
  private faces = new Map<string, Faces>()
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    this.base = before
  }
  private instance(
    key: string,
    make: () => T.BufferGeometry,
    point: Vec,
    size: Vec,
    tint: string,
    rotation: T.Quaternion
  ) {
    const [finish, color] = paint(tint)
    const id = finish + key
    let batch = this.batches.get(id)
    if (!batch) {
      batch = { geometry: make(), finish, instances: [] }
      this.batches.set(id, batch)
    }
    const matrix = new T.Matrix4()
      .compose(new T.Vector3(...point), rotation, new T.Vector3(...size))
      .premultiply(this.base)
    batch.instances.push({ matrix, color })
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, rx = 0, ry = 0, rz = 0) {
    this.instance(
      'box',
      () => new T.BoxGeometry(),
      [x, y, z],
      [w, h, d],
      color,
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    )
  }
  cyl(
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    color: string,
    sides = 12,
    rx = 0,
    ry = 0,
    rz = 0
  ) {
    const r = Math.max(top, bottom, 0.0001),
      a = top / r,
      b = bottom / r
    this.instance(
      'c' + sides + '_' + a.toFixed(3) + '_' + b.toFixed(3),
      () => new T.CylinderGeometry(a, b, 1, sides),
      [x, y, z],
      [r, h, r],
      color,
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    )
  }
  rod(x: number, y: number, z: number, X: number, Y: number, Z: number, r: number, color: string, sides = 8) {
    const v = new T.Vector3(X - x, Y - y, Z - z)
    const length = v.length()
    if (length < 0.00001) return
    this.instance(
      'c' + sides + '_1.000_1.000',
      () => new T.CylinderGeometry(1, 1, 1, sides),
      [(x + X) * 0.5, (y + Y) * 0.5, (z + Z) * 0.5],
      [r, length, r],
      color,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
    )
  }
  ball(x: number, y: number, z: number, a: number, b: number, d: number, color: string) {
    this.instance(
      'ball',
      () => new T.IcosahedronGeometry(1, 1),
      [x, y, z],
      [a, b, d],
      color,
      new T.Quaternion()
    )
  }
  tri(a: Vec, b: Vec, c: Vec, color: string, coords?: [number, number][]) {
    const [finish, rgb] = paint(color)
    let face = this.faces.get(finish)
    if (!face) {
      face = { positions: [], colors: [], uv: [] }
      this.faces.set(finish, face)
    }
    const flat = !coords && projectsOnGround(a, b, c)
    let index = 0
    for (const p of [a, b, c]) {
      const v = new T.Vector3(...p).applyMatrix4(this.base)
      face.positions.push(v.x, v.y, v.z)
      if (coords) face.uv.push(...coords[index++])
      else face.uv.push(flat ? v.x : p[0], flat ? -v.z : p[1])
      face.colors.push(...rgb.toArray())
    }
  }
  sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    text: string,
    background: string,
    foreground: string,
    yaw = 0,
    style?: {
      font?: string
      weight?: number
      height?: number
      border?: boolean
      tracking?: number
      pixelsPerMetre?: number
      raised?: boolean
      smallCaps?: boolean
      vertical?: boolean
    }
  ) {
    const image = document.createElement('canvas')
    image.width = Math.max(
      128,
      Math.min(style?.pixelsPerMetre ? 2048 : 1024, Math.round((style?.pixelsPerMetre ?? 265) * w))
    )
    image.height = Math.max(48, Math.min(1024, Math.round((image.width * h) / w)))
    const ctx = image.getContext('2d')!
    ctx.fillStyle = background
    ctx.fillRect(0, 0, image.width, image.height)
    ctx.fillStyle = ctx.strokeStyle = foreground
    const line = Math.max(1.2, Math.min(image.height, image.width) * 0.027)
    ctx.lineWidth = line
    if (style?.border ?? !style)
      ctx.strokeRect(line * 2, line * 2, image.width - line * 4, image.height - line * 4)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const size = image.height * (style?.height ?? 0.68)
    ctx.font =
      (style?.smallCaps ? 'small-caps ' : '') +
      (style?.weight ?? 700) +
      ' ' +
      size +
      'px ' +
      (style?.font ?? 'Georgia,serif')
    if (style?.tracking) ctx.letterSpacing = style.tracking * size + 'px'
    const metrics = ctx.measureText(text)
    const baseline = (image.height + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
    const maxWidth = image.width * (style?.border === false ? 0.969 : 0.906)
    if (style?.raised) {
      ctx.fillStyle = 'rgba(9,8,7,.5)'
      ctx.fillText(text, image.width * 0.5 + size * 0.016, baseline + size * 0.038, maxWidth)
      ctx.fillStyle = foreground
    }
    ctx.fillText(text, image.width / 2, baseline, maxWidth)
    const map = new T.CanvasTexture(image)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = style?.pixelsPerMetre ? 12 : 4
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({
        map,
        roughness: 0.53,
        emissiveMap: map,
        emissive: 0x534c42,
        alphaTest: background === 'transparent' ? 0.42 : 0,
      })
    )
    mesh.receiveShadow = true
    mesh.rotation.y = yaw
    if (style?.vertical) mesh.rotateZ(-Math.PI / 2)
    mesh.position.set(x, y, z)
    mesh.applyMatrix4(this.base)
    this.root.add(mesh)
  }
  // Only the street builder needs to weather the edges of its kerbs.
  *kerbs() {
    for (const finish of ['grate', 'stone', 'metal']) {
      const p = this.faces.get(finish)?.positions
      if (!p) continue
      for (let j = 0; j < p.length; j += 9) {
        const x = p[j],
          z = p[j + 2]
        if (p[j + 1] > 0.13 || p[j + 1] < -0.1) continue
        const u = p[j + 3],
          v = p[j + 5],
          a = p[j + 6],
          b = p[j + 8]
        // A long edge with a transverse extent below 35 cm. Reject walls
        // and broad stone aprons so they do not stain the empty square.
        const d = Math.hypot(a - x, b - z)
        if (d < 0.21 || Math.abs((u - x) * (b - z) - (v - z) * (a - x)) > 0.35 * d) continue
        yield [x, z, a, b] as const
      }
    }
  }
  finish() {
    const materials = new Map<string, T.Material>()
    for (const { geometry, finish, instances } of this.batches.values()) {
      if (!materials.has(finish)) materials.set(finish, surface(finish, true))
      const batch = new T.InstancedMesh(geometry, materials.get(finish), instances.length)
      instances.forEach(({ matrix, color }, i) => {
        batch.setMatrixAt(i, matrix)
        batch.setColorAt(i, color)
      })
      batch.castShadow = !['light', 'glass', 'leaded', 'plateGlass'].includes(finish)
      batch.receiveShadow = finish !== 'light'
      batch.computeBoundingSphere()
      this.root.add(batch)
    }
    this.faces.forEach(({ positions, colors, uv }, finish) => {
      if (!positions.length) return
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geometry.computeVertexNormals()
      geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      const mat = surface(finish)
      mat.vertexColors = true
      mat.side = T.DoubleSide
      const mesh = new T.Mesh(geometry, mat)
      mesh.castShadow = !receiverOnly.has(finish)
      mesh.receiveShadow = finish !== 'light'
      this.root.add(mesh)
    })
    return this.root
  }
}
export function build(paint: (k: Kit) => void) {
  const k = new Kit()
  paint(k)
  return k.finish()
}
export function disposeGroup(root: T.Object3D) {
  const mats = new Set<T.Material>()
  root.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      if (obj instanceof T.InstancedMesh) obj.dispose()
      obj.geometry.dispose()
      for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) mats.add(m)
    }
  })
  for (const m of mats) {
    if ('map' in m && m.map instanceof T.Texture && !m.map.userData.shared) m.map.dispose()
    m.dispose()
  }
}
