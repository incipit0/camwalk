import type { Kit } from '../kit'
import { panel } from './hughesHall'
import { brick, frame, glass, lead, stone } from './wolfsonParts'

// End wall and pieces of the Western Field of Wolfson College which its other courts lack.

/**
 * Blank end of a range under its gable, with one slot of windows and a broad pier which stands well
 * above the roof. Seen on the west side in the background of a sales photograph of 2025, and at the
 * east end of the Chancellor's Centre in one by the architects.
 */
export function endWall(k: Kit, w: number, h: number, ridge: number, storey: number) {
  const mid = w / 2,
    top = ridge + 0.85
  k.box(mid, h - 0.3, 0.06, w + 0.1, 0.6, 0.2, lead)
  k.box(mid, (top - 0.35) / 2, 0.02, 1.9, top + 0.35, 0.5, brick)
  k.box(mid, top + 0.05, 0.02, 2.02, 0.12, 0.62, lead)
  const x = mid - 1.55
  k.box(x, (h - 0.6) / 2 - 0.1, 0.03, 1.1, h - 0.4, 0.14, stone)
  for (let f = 0; f < 3; f++) {
    const y = 0.78 + f * storey
    k.box(x, y + 0.85, 0.11, 0.8, 1.7, 0.04, frame)
    panel(k, x - 0.33, x + 0.33, y + 0.5, y + 1.62, 0.134, glass)
    panel(k, x - 0.33, x + 0.33, y + 0.08, y + 0.43, 0.134, glass)
  }
}
