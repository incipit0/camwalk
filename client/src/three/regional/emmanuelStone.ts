import type { Kit } from '../kit'

// Limestone walling at Emmanuel, on two shared scans laid at the size of the
// real stones. Neither has the pale mortar of the stock brick.
// North Court is split stone in courses of about 7 cm with dark open beds,
// https://www.geograph.org.uk/photo/7818482 and /photo/5337125. The Old
// Library and the passage are squared rubble, mostly 10 to 15 cm high,
// https://www.geograph.org.uk/photo/5553483 and /photo/7818077.
// Metres of scan along and up the wall per metre of stone, then the light the
// darker scans need to match those photographs.
const gauges: Record<string, [number, number, number]> = {
  setts: [0.54, 1.85, 1.35],
  rubble: [2.45, 2.8, 3],
}
type Corner = [number, number, number]

/** Triangles of coursed stone take this gauge. Every other finish is unchanged. */
export function stonework(k: Kit): Kit {
  const fine = Object.create(k) as Kit
  fine.tri = (a, b, c, tint, uv, shade) => {
    const gauge = gauges[tint.split(':')[0]]
    if (!gauge) return k.tri(a, b, c, tint, uv, shade)
    const [along, up, light] = gauge
    const flat = uv ?? [a, b, c].map((p): [number, number] => [p[0], p[1]])
    k.tri(
      a,
      b,
      c,
      tint,
      flat.map(([u, v]): [number, number] => [u * along, v * up]),
      (shade ?? [1, 1, 1]).map((s) => s * light) as Corner
    )
  }
  return fine
}
