type Vec = [number, number, number]
const cell = (n: number) => Math.floor(n / 16)
const key = (x: number, z: number) => x * 4096 + z
export const signedArea = (a: Vec, b: Vec, c: Vec) =>
  (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])

// Keep the original strips in local metres. The same triangle plane added to
// terrainHeight gives the exact lift anywhere inside a clipped terrain facet.
// Only the physics mesh needs the extra intersections with the DTM grid.
export function surfaceBuilder() {
  const bins = new Map<number, number[]>()
  const data: number[] = []
  let references = 0
  const vertex = (v: Vec) => data.push(v[0], v[1], v[2])
  function insert(index: number, a: Vec, b: Vec, c: Vec) {
    const x0 = cell(Math.min(a[0], b[0], c[0])),
      x1 = cell(Math.max(a[0], b[0], c[0])),
      z0 = cell(Math.min(a[2], b[2], c[2])),
      z1 = cell(Math.max(a[2], b[2], c[2]))
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        const id = key(x, z)
        const bin = bins.get(id)
        if (bin) bin.push(index)
        else bins.set(id, [index])
        references++
      }
  }
  function add(a: Vec, b: Vec, c: Vec) {
    const area = signedArea(a, b, c)
    if (Math.abs(area) < 1e-6) return
    insert(data.length, a, b, c)
    vertex(a)
    vertex(area > 0 ? b : c)
    vertex(area > 0 ? c : b)
  }
  // Keep each regional quad once. A negative reference names the second
  // triangle (A,C,D) so lookup and the adaptive collider can share storage.
  function quad(a: Vec, b: Vec, c: Vec, d: Vec) {
    if (Math.abs(signedArea(a, b, c)) >= 1e-6) insert(data.length, a, b, c)
    if (Math.abs(signedArea(a, c, d)) >= 1e-6) insert(~data.length, a, c, d)
    vertex(a)
    vertex(b)
    vertex(c)
    vertex(d)
  }

  function finish(): SurfaceIndex {
    // Compact the thousands of small buckets into one count-prefixed list.
    const cells = new Map<number, number>()
    const faces = new Int32Array(references + bins.size)
    let cursor = 0
    for (const [id, entries] of bins) {
      cells.set(id, cursor)
      faces[cursor++] = entries.length
      faces.set(entries, cursor)
      cursor += entries.length
    }
    // Match the GPU and Rapier coordinate precision at the street edges.
    return { cells, faces, points: Float32Array.from(data) }
  }
  return {
    add,
    quad,
    finish,
    get length() {
      return data.length
    },
  }
}

export type SurfaceIndex = { cells: Map<number, number>; faces: Int32Array; points: Float32Array }

// Return the uppermost local surface at this point, including a sloped
// transition. The caller supplies the level of the underlying ground.
export function surfaceHeight({ cells, faces, points }: SurfaceIndex, x: number, z: number, y: number) {
  const bin = cells.get(key(cell(x), cell(z)))
  if (bin === undefined) return y
  const last = bin + faces[bin]
  for (let j = bin + 1; j <= last; j++) {
    const i = faces[j]
    const a = i < 0 ? ~i : i,
      b = a + (i < 0 ? 6 : 3),
      c = b + 3
    const dx = x - points[a],
      dz = z - points[a + 2]
    const bx = points[b] - points[a],
      bz = points[b + 2] - points[a + 2]
    const cx = points[c] - points[a],
      cz = points[c + 2] - points[a + 2]
    const area = bz * cx - bx * cz
    const u = (dz * cx - dx * cz) / area
    if (u < -1e-8) continue
    const v = (bz * dx - bx * dz) / area
    if (v < -1e-8) continue
    if (u + v <= 1 + 1e-8) {
      const h = points[a + 1]
      y = Math.max(y, h + u * (points[b + 1] - h) + v * (points[c + 1] - h))
    }
  }
  return y
}
