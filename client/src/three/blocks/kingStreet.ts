import type { Kit } from '../kit'

const stone = 'portland:#c3b79f'
const brass = 'metal:#b49a5c'
const iron = 'metal:#282827'

/** A projecting sign with a bracket, stays and separate artwork facing each approach. */
export function blade(k: Kit, x: number, label: string, paint: string, ink: string) {
  k.box(x, 3.54, 0.76, 0.056, 0.068, 1.22, iron)
  k.rod(x, 3.9, 0.08, x, 3.55, 0.86, 0.026, iron)
  for (const z of [0.61, 1.15]) k.box(x, 3.43, z, 0.022, 0.22, 0.022, iron)
  k.box(x, 3.04, 0.88, 0.08, 0.63, 0.82, paint)
  for (const side of [-1, 1])
    k.sign(x + side * 0.046, 3.04, 0.88, 0.79, 0.6, label, paint, ink, (side * Math.PI) / 2, {
      border: true,
      weight: 700,
      height: 0.39,
      pixelsPerMetre: 360,
    })
}

/** Metal casements in recessed surrounds above the shops. */
export function casement(k: Kit, x: number, y: number, w: number, h: number, frame: string, count: number) {
  k.box(x, y, 0.033, w + 0.12, h + 0.16, 0.08, '#504a40')
  k.box(x, y, 0.079, w, h, 0.034, 'glass:#46505a')
  for (let j = 0; j <= count; j++) k.box(x + w * (j / count - 0.5), y, 0.118, 0.052, h + 0.05, 0.064, frame)
  for (const dy of [-0.5, 0.21, 0.5]) k.box(x, y + dy * h, 0.127, w, 0.05, 0.056, frame)
  k.box(x, y - h * 0.5 - 0.066, 0.084, w + 0.22, 0.098, 0.197, stone)
}

type Shop = {
  paint: string
  room: string
  label?: string
  ink?: string
  serif?: boolean
  entrance: number // fraction across the shop as viewed from the street
  pub?: boolean
}

/** Shop elevations share a single parallax room per unit. The door is set back
 * from the projecting window frames and replaces a bay, never a pasted panel. */
export function storefront(
  k: Kit,
  w: number,
  { paint, room, label, ink = '#fff8e3', serif, entrance, pub }: Shop
) {
  const door = (entrance - 0.5) * w
  const opening = pub ? 1.63 : 1.38
  const sill = pub ? 0.82 : 0.41
  k.box(0, 1.45, 0.021, w, 2.9, 0.052, room)
  k.box(0, 3.056, 0.123, w, 0.643, 0.266, paint)
  k.box(0, 3.418, 0.195, w, 0.106, 0.415, paint)
  k.box(0, 3.492, 0.202, w, 0.042, 0.443, 'metal:#4d4942')
  k.box(0, 2.746, 0.165, w, 0.07, 0.355, pub ? brass : paint)
  if (label)
    k.sign(0, 3.068, 0.263, Math.min(w * 0.92, label.length * 0.4 + 0.6), 0.527, label, 'transparent', ink, 0, {
      raised: true,
      font: serif ? 'Georgia,serif' : 'Arial,sans-serif',
      weight: serif ? 600 : 700,
      height: 0.78,
      tracking: serif ? 0.095 : 0.06,
      pixelsPerMetre: 355,
    })
  for (const side of [-1, 1]) {
    const start = door + (side * opening) / 2
    const length = w / 2 - side * start
    const n = Math.max(1, Math.round(length / (pub ? 1.48 : 1.98)))
    for (const x of [side * (w / 2 - 0.067), start]) {
      k.box(x, 1.393, 0.146, 0.136, 2.786, 0.305, paint)
      k.box(x, 0.231, 0.179, 0.174, 0.462, 0.332, paint)
      k.box(x, 2.646, 0.19, 0.179, 0.132, 0.362, paint)
    }
    if (length < 0.3) continue
    const mid = start + side * length * 0.5
    k.box(mid, (2.69 + sill) / 2, 0.143, length, 2.69 - sill, 0.011, 'plateGlass:#697c87')
    k.box(mid, sill / 2, 0.115, length, sill, 0.237, paint)
    k.box(mid, sill, 0.163, length, 0.085, 0.33, paint)
    k.box(mid, 2.21, 0.196, length, 0.07, 0.099, paint)
    for (let i = 0; i < n; i++) {
      const x = start + (side * (i + 0.5) * length) / n
      if (i) k.box(x - (side * 0.5 * length) / n, 1.373, 0.199, 0.068, 2.687, 0.121, paint)
      if (pub) {
        k.box(x, 0.414, 0.246, length / n - 0.184, 0.55, 0.056, '#263e3b')
        k.box(x, 0.414, 0.275, length / n - 0.276, 0.458, 0.03, paint)
        k.box(x, 2.453, 0.187, 0.033, 0.51, 0.052, paint)
      }
    }
  }
  k.box(door, 0.074, 0.207, opening, 0.144, 0.428, stone)
  k.box(door, 1.382, 0.072, opening - 0.078, 2.556, 0.02, 'plateGlass:#465769')
  for (const y of [0.316, 2.215]) k.box(door, y, 0.102, opening, y < 1 ? 0.34 : 0.086, 0.076, paint)
  k.box(door, 1.228, 0.113, 0.074, 2.088, 0.099, paint)
  for (const s of [-1, 1]) {
    const x = door + s * 0.104
    k.cyl(x, 1.198, 0.195, 0.018, 0.018, 0.44, pub ? brass : 'metal:#bebcbb', 8)
    for (const y of [1.01, 1.383]) k.box(x, y, 0.14, 0.023, 0.022, 0.124, iron)
  }
}
