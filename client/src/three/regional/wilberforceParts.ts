import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import { rigid, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { along, pave } from './placeParts'

/** Ornament on wall `i` of a mapped house. +X runs from the left corner and +Z faces outdoors. */
export function onWall(k: Kit, id: string, i: number, paint: (w: number) => void) {
  const site: Feature = region.buildings.find((b) => b.id === id)!
  const a = site.points[i],
    b = site.points[(i + 1) % site.points.length]
  rigid(k, foundationLevel(site), () =>
    k.at(a[0], 0, a[1], yawOf(a, b), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
  )
}

/** A band of paving along a line, with square ends. */
export function band(k: Kit, line: Vec2[], wide: number, y: number, tint: string) {
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [u, v] = [((b[0] - a[0]) / d) * (wide / 2), ((b[1] - a[1]) / d) * (wide / 2)]
    pave(
      k,
      [
        [a[0] - v, a[1] + u],
        [b[0] - v, b[1] + u],
        [b[0] + v, b[1] - u],
        [a[0] + v, a[1] - u],
      ],
      y,
      tint
    )
  })
}

/** Plain black bars between two rails, about as tall as a walker's chest. */
export function bars(k: Kit, line: Vec2[], height = 1.5, paint = 'metal:#33363a') {
  along(k, line, 2.7, (w) => {
    k.box(-w / 2, height / 2, 0, 0.06, height + 0.1, 0.06, paint)
    for (const y of [0.14, height - 0.1]) k.box(0, y, 0, w, 0.04, 0.03, paint)
    const n = Math.round(w / 0.135)
    for (let i = 1; i < n; i++) {
      const x = (i / n - 0.5) * w
      // Two faces are enough for a bar this thin.
      for (const s of [1, -1])
        k.tri(
          [x - s * 0.011, 0.06, s * 0.011],
          [x + s * 0.011, 0.06, s * 0.011],
          [x + s * 0.011, height, s * 0.011],
          paint
        )
      for (const s of [1, -1])
        k.tri(
          [x - s * 0.011, 0.06, s * 0.011],
          [x + s * 0.011, height, s * 0.011],
          [x - s * 0.011, height, s * 0.011],
          paint
        )
    }
  })
}

/** Weathered posts with three rails. */
export function rails(k: Kit, line: Vec2[], height = 1.15, paint = 'matte:#8b7a62') {
  along(k, line, 2.4, (w, _, last) => {
    for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, height / 2, 0, 0.11, height + 0.2, 0.11, paint)
    for (const y of [0.35, 0.7, height - 0.1]) k.box(0, y, 0.05, w, 0.1, 0.035, paint)
  })
}
