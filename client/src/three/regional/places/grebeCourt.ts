import type { Place } from '../placePainters'

// Grebe Court. OpenStreetMap at 60b48e4c gives paving stones here and
// on the approach from Garlic Row. Only that approach marks a sidewalk.
// The two gaps at the ends of the flats leave just 3.5 to 3.7 m between
// walls. Estimate a shared drive with flush margins and a darker soldier
// course, widening beside the open green. Fit the edges to the doors and
// the four mapped corners without changing the lawn or the building lines.
type Width = [left: number, right: number, margin: number]
type Cut = [at: number, ...Width]
const first: Width = [-3.84, 3.34, 1.08]
const second: Width = [-2.8, 1.94, 0.93]
const court: Cut[][] = [
  // The gable of w137335467 and the projecting corner of w137335463.
  [
    [0, -3.77, 1.9, 0.94],
    [0.23, -3.54, 1.41, 0.94],
    [0.44, -2.85, 0.95, 0.92],
    [0.535, -2.99, 0.75, 0.92],
    [0.59, -3.1, 0.96, 0.92],
    [0.72, -3.34, 2.34, 0.96],
    [0.89, -3.65, 3.15, 1.05],
    [1, ...first],
  ],
  // Meet the path from w137335456 before the second narrow gap.
  [
    [0, ...first],
    [0.284, -3.29, 3.5, 1.05],
    [0.615, -2.59, 3.46, 1.01],
    [0.66, -2.5, 2.2, 0.97],
    [0.706, -2.4, 1.49, 0.97],
    [0.726, -2.37, 1.38, 0.97],
    [0.964, -1.89, 1.88, 0.97],
    [1, ...second],
  ],
  // The blind return runs past the side wall of w137335461.
  [
    [0, ...second],
    [0.18, -2.8, 3.42, 1.02],
    [1, -2.73, 3.42, 1.02],
  ],
]

const margins = 'pavers:#d1c1a7'
const border = 'pavers:#947c67'
const finishes = [margins, border, 'herringbone:#bea48b', border, margins]

function edges([, l, r, w]: Cut) {
  return [l, l + w, l + w + 0.14, r - w - 0.14, r - w, r]
}

export default {
  ribbon(k, _f, i, { point }) {
    const cuts = court[i]
    // Carry the brick courses over the end of w24746129 at the bend.
    // At the far end the asphalt of w24768267 runs across their mouth.
    const row = (cut: Cut) => {
      const t = cut[0]
      const across = (i === 0 && t >= 0.72) || (i === 1 && t <= 0.284)
      return edges(cut).map((r) => point(t, r, across ? -0.002 : -0.019))
    }
    let start = row(cuts[0])
    for (let j = 1; j < cuts.length; j++) {
      const end = row(cuts[j])
      for (const [n, finish] of finishes.entries()) {
        k.tri(start[n], start[n + 1], end[n + 1], finish)
        k.tri(start[n], end[n + 1], end[n], finish)
      }
      start = end
    }
  },
} satisfies Place
