import type { Kit } from '../kit'
import { bay, casement, door, gauge, iron, lintel, plate, sash, wall, white } from '../regional/mawsonJoinery'
import {
  garden,
  gardenDepth,
  pipe,
  plain,
  range,
  red,
  rooflight,
  stack,
  type Paint,
} from '../regional/mawsonTerraces'
import { mix, panel, sheet } from './botolphMasonry'
import type { BuildingDetail } from './types'

// 32–38 Mawson Road at Cross Street. The May 2020 photograph is close to
// No. 38 and shows three houses, divided here at measured party lines. The
// red one could be 32 or 34. The back and the end wall are plain estimates.
// https://capturingcambridge.org/petersfield/mawson-road/38-mawson-road/
const sooty = 'stock:#c3b79c',
  pale = 'stock:#d8ceb0',
  cream = '#f0e2bb',
  brown = '#4d2a22',
  stone = '#e6dfca'
const arch = gauge(['brick:#c26f5a', 'brick:#ad5c49'], 0, 0.26, 0.12)
const eaves = 5.6,
  rise = 2.65

// Projecting square window of six lights with a shallow lead roof.
function squareBay(k: Kit, x: number, base: number) {
  const half = 1.36,
    out = 0.4,
    sill = 0.78,
    head = 2.62,
    rail = 2.06
  k.box(x, (sill + base) / 2, out / 2, 2 * half - 0.06, sill - base, out, sooty)
  k.box(x, sill, out / 2 + 0.03, 2 * half + 0.12, 0.1, out + 0.1, cream)
  k.box(x, head + 0.1, out / 2, 2 * half, 0.24, out, cream)
  k.box(x, head + 0.21, out / 2 + 0.03, 2 * half + 0.08, 0.06, out + 0.06, cream)
  k.box(x, head + 0.29, out / 2 + 0.05, 2 * half + 0.2, 0.09, out + 0.14, iron)
  const t = head + 0.335
  sheet(
    k,
    [x - half - 0.1, t, out + 0.12],
    [x + half + 0.1, t, out + 0.12],
    [x + half + 0.1, t + 0.15, 0],
    [x - half - 0.1, t + 0.15, 0],
    'metal:#6d747b'
  )
  for (const s of [-1, 1])
    k.tri(
      ...((s > 0
        ? [
            [x + half + 0.1, t, out + 0.12],
            [x + half + 0.1, t, 0],
            [x + half + 0.1, t + 0.15, 0],
          ]
        : [
            [x - half - 0.1, t, 0],
            [x - half - 0.1, t, out + 0.12],
            [x - half - 0.1, t + 0.15, 0],
          ]) as [[number, number, number], [number, number, number], [number, number, number]]),
      'metal:#6d747b'
    )
  const lights = (w: number, columns: number) => {
    panel(k, 0, (sill + head) / 2, -0.06, w, head - sill, 'glass:#4a565c', 0.95, 0.75)
    for (let i = 0; i <= columns; i++) {
      const edge = i === 0 ? 0.06 : i === columns ? -0.06 : 0
      k.box(w * (i / columns - 0.5) + edge, (sill + head) / 2, -0.03, 0.12, head - sill, 0.09, cream)
    }
    for (const [y, h, d] of [
      [sill + 0.08, 0.07, 0.09],
      [rail, 0.11, 0.17],
      [head - 0.03, 0.08, 0.09],
    ])
      k.box(0, y, d / 2 - 0.075, w, h, d, cream)
  }
  k.at(x, 0, out, 0, () => lights(2 * half, 3))
  for (const s of [-1, 1]) k.at(x + s * half, 0, out / 2, (s * Math.PI) / 2, () => lights(out, 1))
}

export default {
  id: 'w134834424',
  name: '32–38 Mawson Road',
  view: [1222.6, 499.4, 1218.6, 493.2, 2.8],
  mass(k, site) {
    const [a, b, c, d] = site.points
    const first = 0.419,
      second = 0.764
    const f1 = mix(a, b, first),
      g1 = mix(d, c, first),
      f2 = mix(a, b, second),
      g2 = mix(d, c, second)
    const depth = gardenDepth('w143954794', a, b)
    const total = Math.hypot(b[0] - a[0], b[1] - a[1])
    // Setback in the frame of each separate house.
    const from = (t: number) => (u: number) => depth(u + (t - 0.5) * total)

    const corner: Paint = (w, base, h, grade) => {
      wall(
        k,
        w,
        base,
        h,
        sooty,
        [
          casement(-0.72, 3.3, 1.22, 1.66, 2, 0.68, { paint: brown, head: arch, sill: stone, depth: 0.09 }),
          casement(2.54, 3.3, 0.86, 1.66, 2, 0.68, { paint: brown, head: arch, sill: stone, depth: 0.09 }),
          door(2.56, 0.98, 2.34, grade(2.56), base, brown, {
            leaf: 'glazed',
            frame: brown,
            light: 0.24,
            head: arch,
          }),
        ],
        stone
      )
      // The painted stone course sits below each gauged red head.
      for (const [x, v] of [
        [-0.72, 1.22],
        [2.54, 0.86],
      ])
        k.box(x, 4.92, -0.03, v, 0.09, 0.07, stone)
      squareBay(k, -0.86, base)
      stack(k, 0.36 - w / 2, -4.1, h + 1.7, h + 3.55, sooty, 3)
      pipe(k, 0.12 - w / 2, base, h)
      for (const x of [-0.5, 1.75]) rooflight(k, x, h + 1.42, -2.05, Math.atan2(rise, 4.1), 0.75, 0.9)
      // The mapped front leaves no room for the low walls in the photograph,
      // so garden() only draws them where the footway stands clear.
      garden(k, -w / 2, w / 2, from(first / 2), {
        gate: [2, w / 2 - 0.05],
        wall: sooty,
        coping: 'brick:#c4583c',
        height: 0.56,
      })
    }
    range(k, site, {
      plan: [a, f1, g1, d],
      eaves,
      rise,
      wall: sooty,
      join: 'right',
      right: false,
      front: corner,
      back: plain(k, sooty, () => [
        sash(-1.6, 3.3, 0.9, 1.35),
        sash(1.4, 3.3, 0.9, 1.35),
        sash(0, 0.9, 1.3, 1.4),
      ]),
      left(w, base, h, grade) {
        plain(k, pale)(w, base, h, grade)
        // Cream downpipe and street plate on the Cross Street end.
        k.cyl(w / 2 - 1.05, (h + base) / 2 + 0.2, 0.09, 0.055, 0.055, h - base + 0.4, '#d9cda6', 8)
        k.sign(w / 2 - 2.1, 3.15, 0.02, 0.95, 0.17, 'CROSS STREET', '#f1f0ea', '#202224', 0, {
          font: 'Arial,sans-serif',
          weight: 700,
          height: 0.6,
          border: true,
          pixelsPerMetre: 420,
        })
      },
    })
    range(k, site, {
      plan: [f1, f2, g2, g1],
      eaves,
      rise,
      wall: pale,
      join: 'both',
      left: false,
      right: false,
      front(w, base, h, grade) {
        const splay = lintel(0.27, 0.06, 0.09)
        const style = { bars: 3 as const, head: splay }
        wall(
          k,
          w,
          base,
          h,
          pale,
          [
            door(-2.1, 0.92, 2.32, grade(-2.1), base, '#3a3b45', { head: splay }),
            sash(-1.95, 3.32, 0.92, 1.5, style),
            sash(0.85, 3.32, 0.92, 1.5, style),
            sash(0.7, 0.76, 1.08, 1.56, style),
          ],
          '#e9e5da'
        )
        stack(k, 0, -4.05, h + 1.7, h + 3.4, pale, 3, { pot: '#b0593f' })
        pipe(k, 0.02 - w / 2, base, h)
        garden(k, -w / 2, w / 2, from((first + second) / 2), {
          gate: [-w / 2 + 0.1, -1.55],
          wall: 'brick:#7c5a50',
          height: 0.6,
        })
      },
      back: plain(k, pale, () => [sash(-1.2, 3.3, 0.9, 1.35), sash(1.2, 0.9, 1.1, 1.4)]),
    })
    range(k, site, {
      plan: [f2, b, c, g2],
      eaves: 5.95,
      rise,
      wall: red,
      verge: '#e8e2d2',
      front(w, base, h, grade) {
        const style = { bars: 1 as const }
        wall(
          k,
          w,
          base,
          h,
          red,
          [
            door(-1.4, 0.88, 2.5, grade(-1.4), base, '#3d3131', { head: lintel(0.24, 0.1) }),
            sash(-1.38, 3.86, 0.74, 1.48, { ...style, head: lintel(0.24, 0.1) }),
            sash(0.3, 3.86, 0.72, 1.48, style),
            sash(1.18, 3.86, 0.72, 1.48, style),
          ],
          '#e6e0d2'
        )
        lintel(0.24, 0.12)(k, 0.74, 5.34, 1.6)
        k.box(0.74, 4.6, -0.02, 0.17, 1.48, 0.08, white)
        k.cyl(0.74, 4.58, 0.035, 0.045, 0.045, 1.24, white, 10)
        for (const y of [3.93, 5.24]) k.box(0.74, y, 0.035, 0.15, 0.12, 0.12, white)
        bay(k, 0.74, grade(0.74), {
          w: 2.42,
          front: 1.5,
          out: 0.38,
          sill: 0.84,
          head: 2.6,
          roof: 3.5,
          bars: 1,
          dado: red,
          columns: false,
        })
        k.box(0.74, 1.74, 0.35, 0.14, 1.72, 0.12, white)
        // Small moulded brackets below the sill.
        for (const u of [0.1, 0.74, 1.38])
          plate(
            k,
            [
              [u - 0.05, 0.55],
              [u + 0.05, 0.55],
              [u + 0.08, 0.78],
              [u - 0.08, 0.78],
            ],
            0.3,
            0.45,
            white
          )
        k.box(0, h - 0.22, 0.02, w, 0.1, 0.07, 'brick:#a96c5f')
        stack(k, 0.4 - w / 2, -4.05, h + 1.7, h + 3.3, red, 4, { pot: '#b0593f' })
        pipe(k, 0.08 - w / 2, base, h)
        pipe(k, w / 2 - 0.1, base, h)
      },
      back: plain(k, red, () => [sash(-0.9, 3.5, 0.85, 1.35), sash(0.9, 0.9, 1.1, 1.4)]),
    })
    return true
  },
} satisfies BuildingDetail
