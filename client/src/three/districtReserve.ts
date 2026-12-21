import {
  InstancedMesh,
  InterleavedBufferAttribute,
  Mesh,
  Texture,
  type BufferAttribute,
  type Group,
} from 'three'
import type { District } from './districtStream'
import { paintBytes } from './drySurface'

// Estimate only the resources owned by a completed Kit. Include one copy
// of each backing array, each possible GPU buffer and each local sign canvas
// with its RGBA8 mip chain. Shared city textures have a separate lifetime.
export function districtBytes(model: Group) {
  let bytes = paintBytes.get(model) ?? 0
  const seen = new Set<object>()
  function count(attribute: BufferAttribute | InterleavedBufferAttribute | null) {
    if (!attribute) return
    const source = attribute instanceof InterleavedBufferAttribute ? attribute.data : attribute
    if (seen.has(source)) return
    seen.add(source)
    const { array } = source
    bytes += array.byteLength
    if (!seen.has(array.buffer)) {
      seen.add(array.buffer)
      bytes += array.buffer.byteLength
    }
  }
  function canvas(map: Texture) {
    if (seen.has(map) || map.userData.shared || !map.image) return
    seen.add(map)
    let { width, height } = map.image
    bytes += width * height * 4
    for (;;) {
      bytes += width * height * 4
      if (!map.generateMipmaps || (width === 1 && height === 1)) break
      width = Math.max(1, width >> 1)
      height = Math.max(1, height >> 1)
    }
  }
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    const { geometry, material } = object
    if (!seen.has(geometry)) {
      seen.add(geometry)
      count(geometry.index)
      for (const key in geometry.attributes) count(geometry.attributes[key])
    }
    if (object instanceof InstancedMesh) {
      count(object.instanceMatrix)
      count(object.instanceColor)
    }
    for (const m of Array.isArray(material) ? material : [material]) if (m.map instanceof Texture) canvas(m.map)
  })
  return bytes
}

type Saved = { model: Group; bytes: number; expires: number; revision?: number; arrival: boolean }

// Bound both local ownership and the number of scene graphs. A quick
// station return can cross the entire map, unlike a turn at a tile edge.
export class DistrictReserve {
  private saved = new Map<District, Saved>()
  private bytes = 0

  constructor(
    private retire: (model: Group) => void,
    private limit = 12 * 1024 ** 2
  ) {}

  private remove(district: District, entry: Saved) {
    this.saved.delete(district)
    this.bytes -= entry.bytes
  }

  has(district: District) {
    return this.saved.has(district)
  }

  take(district: District) {
    const entry = this.saved.get(district)
    if (!entry) return
    this.remove(district, entry)
    if (entry.expires > performance.now() && entry.revision === district.detail?.revision()) return entry.model
    this.retire(entry.model)
  }

  keep(district: District, model: Group, arrival: boolean) {
    const bytes = districtBytes(model)
    if (bytes > this.limit) return this.retire(model)
    while (this.bytes + bytes > this.limit || this.saved.size >= 8) {
      // Reclaim older edge blocks before a recent walkable arrival.
      const items = [...this.saved]
      const oldest = items.find(([, e]) => !e.arrival) ?? (arrival && items[0])
      if (!oldest) return this.retire(model)
      this.remove(...oldest)
      this.retire(oldest[1].model)
    }
    this.bytes += bytes
    const revision = district.detail?.revision()
    const expires = performance.now() + (arrival ? 15000 : 30000)
    this.saved.set(district, { model, bytes, expires, revision, arrival })
  }

  expire(retained?: Set<District>) {
    if (!this.saved.size) return
    const now = performance.now()
    for (const [district, entry] of this.saved) {
      if (now < entry.expires && (entry.arrival || !retained || retained.has(district))) continue
      this.remove(district, entry)
      this.retire(entry.model)
    }
  }

  clear() {
    for (const entry of this.saved.values()) this.retire(entry.model)
    this.saved.clear()
    this.bytes = 0
  }
}
