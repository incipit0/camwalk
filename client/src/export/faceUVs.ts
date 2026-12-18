import type { Matrix3 } from 'three'

// Chrome has f16round. Node 22 needs the equivalent round-to-nearest-even
// for the small, finite values used in the export checks.
const half =
  (Math as Math & { f16round?: (n: number) => number }).f16round ??
  ((value: number) => {
    const step = 2 ** Math.max(-24, Math.floor(Math.log2(Math.abs(value))) - 10)
    const units = value / step
    const lo = Math.floor(units)
    return (units - lo === 0.5 && lo % 2 === 0 ? lo : Math.round(units)) * step
  })

function area(uv: Float32Array, i: number, packed = false) {
  const read = (j: number) => (packed ? half(uv[j]) : uv[j])
  const x = read(i),
    y = read(i + 1)
  return (read(i + 2) - x) * (read(i + 5) - y) - (read(i + 4) - x) * (read(i + 3) - y)
}

// The survey grid can clip a roof into millimetre-wide slivers. If packing
// makes one edge disappear, shift a single coordinate by one precision
// step. Preserve the winding and leave all unaffected faces alone.
function keepArea(uv: Float32Array, i: number) {
  if (area(uv, i, true)) return
  const winding = Math.sign(area(uv, i)) || 1
  for (let j = i; j < i + 6; j++) {
    const value = uv[j]
    const step = Math.max(0.25, Math.abs(value)) / 1024
    for (const delta of [step, -step]) {
      uv[j] = value + delta
      if (area(uv, i, true) * winding > 0 && area(uv, i) * winding > 0) return
    }
    uv[j] = value
  }
  // All three UVs rounded to the same point. Give this subpixel fragment
  // a tiny local patch, keeping the first corner at the authored position.
  uv[i + 2] = uv[i] + Math.max(0.5, Math.abs(uv[i])) / 1024
  uv[i + 3] = uv[i + 1]
  uv[i + 4] = uv[i]
  uv[i + 5] = uv[i + 1] + (winding * Math.max(0.5, Math.abs(uv[i + 1]))) / 1024
}

// Only Kit's unshared triangles can be remapped independently. Never wrap
// each corner separately. That would break texture interpolation at seams.
export function faceUVs(p: Float32Array, n: Float32Array, uv: Float32Array, a: number, map?: Matrix3) {
  const i = 2 * a
  // The walk can project a vertical return onto a line. Project such
  // triangles onto their dominant plane at the original texture scale.
  if (Math.abs(area(uv, i)) <= 1e-10) {
    const x = Math.abs(n[3 * a])
    const y = Math.abs(n[3 * a + 1])
    const z = Math.abs(n[3 * a + 2])
    const u = x >= y && x >= z ? 2 : 0
    const v = y > x && y >= z ? 2 : 1
    for (let j = a; j < a + 3; j++) {
      uv[2 * j] = p[3 * j + u] * (map?.elements[0] ?? 1)
      uv[2 * j + 1] = p[3 * j + v] * (map?.elements[4] ?? 1)
    }
  }
  const limit = map ? 0.5 : 8
  for (let j = i; j < i + 2; j++) {
    const lo = Math.min(uv[j], uv[j + 2], uv[j + 4])
    const hi = Math.max(uv[j], uv[j + 2], uv[j + 4])
    if (lo >= -limit && hi <= limit) continue
    const shift = Math.round((lo + hi) / 2)
    uv[j] -= shift
    uv[j + 2] -= shift
    uv[j + 4] -= shift
  }
  if (map) keepArea(uv, i)
}
