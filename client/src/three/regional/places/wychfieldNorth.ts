import type { Feature } from '../../../geo'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { sheet, threshold, walls } from '../placeParts'
import { glass, hole, level, pierced, quad } from '../wychfieldParts'

// Wychfield north court, Trinity Hall. Boulton House by Arup Associates.
// The 8 April 2000 view identifies the generous projecting windows. Compare
// the paired precast columns of Herrick House in the existing garden model.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080654.html
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080655.html
// Four storeys under an 11.1 m flat roof from the EA regional range. The
// eastern door is aligned with the mapped steps. Bay divisions, blinds,
// structure behind the bays, and cycle shed finishes and heights are estimates.

const precast = 'matte:#c4bfb1',
  frame = 'metal:#848985',
  shadow = 'matte:#444948'

function boulton(k: Kit, site: Feature) {
  const top = 11.1,
    pitch = 2.66
  walls(k, site, top, (face, base, side) => {
    const { w } = face
    const count = side % 2 === 0 ? 8 : 4,
      step = (w - 0.58) / count
    // The east walk climbs westwards into the second bay from the south.
    const entrance = -w / 2 + 0.29 + step * 1.5
    const bottom = threshold(k, site, face, entrance) + 0.035
    const door = side === 0 ? hole(entrance, 2.04, bottom, 2.48 - bottom, 0.34) : undefined
    pierced(k, [-w / 2, w / 2], [Math.min(base, bottom - 0.1), top], door ? [door] : [], precast)
    if (door) {
      glass(k, door, -0.332, { frame: shadow, lights: 2, bars: [0.84] })
      for (const d of [-0.095, 0.095]) k.box(entrance + d, 1.19, -0.23, 0.036, 0.54, 0.04, frame)
      k.box(entrance, 2.59, 0.39, 2.56, 0.18, 0.98, precast)
      k.box(entrance, bottom - 0.03, -0.05, 2.09, 0.07, 0.65, 'stone:#b9b4a8')
    }
    for (let i = 0; i <= count; i++) {
      const centre = (i - count / 2) * step
      for (const d of [-0.162, 0.162])
        k.box(centre + d, (base + top + 0.28) / 2, 0.075, 0.168, top + 0.28 - base, 0.29, precast)
    }
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5 - count / 2) * step,
        wide = step - 0.66
      const left = x - wide / 2,
        right = x + wide / 2
      if (!(door && i === 1)) quad(k, left, right, base, 0.4, 0.009, shadow)
      for (let f = 0; f < 4; f++) {
        if (door && !f && i === 1) continue
        const low = 0.65 + f * pitch,
          high = low + 1.94
        const tint = (i + side + 3 * f) % 7 < 2 ? 'glass:#657176' : 'glass:#46565c'
        // Aluminium returns and a concrete tray outside the frame. Use
        // sheets for the two cheeks and head to keep all 95 bays light.
        k.box(x, low - 0.07, 0.2, wide + 0.1, 0.16, 0.46, precast)
        quad(k, left, right, low, high, 0.374, tint)
        for (const [a, b] of [
          [left, 0],
          [right, 0.414],
        ]) {
          const c = 0.414 - b
          sheet(
            k,
            [
              [a, low, b],
              [a, low, c],
              [a, high, c],
              [a, high, b],
            ],
            frame
          )
          quad(k, a - 0.034, a + 0.034, low, high, 0.415, frame)
        }
        sheet(
          k,
          [
            [left, high, 0.414],
            [right, high, 0.414],
            [right, high, 0],
            [left, high, 0],
          ],
          frame
        )
        quad(k, left, right, high - 0.04, high + 0.025, 0.418, frame)
        quad(k, left, right, low, low + 0.05, 0.418, frame)
        const mullion = x + wide * 0.21
        quad(k, mullion - 0.028, mullion + 0.028, low, high, 0.414, frame)
        if ((i + 2 * f + side) % 4 === 2) quad(k, left, right, high - 0.51, high, 0.381, 'matte:#d2cdbb')
      }
    }
    for (let f = 1; f < 4; f++) quad(k, -w / 2, w / 2, f * pitch + 0.29, f * pitch + 0.327, 0.01, shadow)
    k.box(0, top, 0, w, 0.09, 0.26, frame)
  })
  level(k, site.points, top, 'matte:#686e6d')
}

// The slim store beside Dean House and the deeper one south of Boulton.
// Both are mapped as bicycle parking. The screen stays closed at foot level.
function shelter(k: Kit, site: Feature) {
  const slim = site.id === 'w165746359'
  const h = slim ? 2.24 : 2.48,
    boarding = 'matte:#796957',
    post = 'metal:#484d48'
  walls(k, site, h, ({ w }, base, side) => {
    const openSide = side === 1 || (slim && side === 3)
    const sill = openSide ? 1.28 : h - 0.22
    quad(k, -w / 2, w / 2, base, sill, 0, boarding)
    quad(k, -w / 2, w / 2, sill, h, -0.11, shadow)
    const n = Math.ceil(w / (openSide ? 0.24 : 0.52))
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w
      if (i % 6 === 0) k.box(x, (h + base) / 2, 0.01, 0.07, h - base, 0.075, post)
      else if (openSide) quad(k, x - 0.054, x + 0.054, sill, h, 0.018, boarding)
    }
    k.box(0, sill, 0.012, w, 0.067, 0.062, post)
    k.box(0, h - 0.085, 0, w, 0.17, 0.18, frame)
    if (side === 1 && !slim) {
      quad(k, -0.91, 0.91, base, 2.19, 0.052, 'matte:#61695c')
      for (const d of [-0.91, 0, 0.91]) k.box(d, 1.08, 0.076, 0.05, 2.22, 0.048, post)
    }
  })
  level(k, site.points, h, 'metal:#655f55')
}

export default {
  homes: { w4938539: boulton, w103374556: shelter, w165746359: shelter },
} satisfies Place
