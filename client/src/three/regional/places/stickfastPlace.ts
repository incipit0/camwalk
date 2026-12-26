import type { Place } from '../placePainters'

// Stickfast Place. OSM, December 2026, maps paving stones between Milne
// Avenue and Gildenhowe, crossing the rear access w1178631260. See also
// Hill's June 2023 plan and the garage fronts in the street study.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2023/06/32501_HILL_Knights_Park_host_brochure_Update_v9_LR.pdf#page=6
// The axis passes 2.53 m from the end unit w1255756258. Only about 7.6 m
// separates the garage fronts from the rear doors along Florey Terrace.
// Infer a shared lane with flush margins. Colours and courses estimated.
type Edge = [left: number, right: number, margin?: number]
const milne: Edge = [-3.71, 3.32, 1.37]
const turn: Edge = [-3.52, 4.92]
const gildenhowe: Edge = [-3.56, 3.56, 1.4]

// Run a dark course along each pale margin. The mouths fit the dropped
// pavements of the two adjoining streets. Distances restart at the bend.
const edge = 'pavers:#ded1be',
  channel = 'pavers:#958573'
const finishes = [edge, channel, 'herringbone:#c8b297', channel, edge]
function courses([l, r, margin = 1.58]: Edge) {
  return [l, l + margin, l + margin + 0.14, r - margin - 0.14, r - margin, r]
}

export default {
  ribbon(k, _f, i, { point, d }) {
    const stations: [number, Edge][] =
      i === 0
        ? [
            [0, milne],
            [4.55, milne],
            [8.4, [-4.69, 4.43]],
            [22.62, [-4.84, 4.43]],
            [d, turn],
          ]
        : [
            [0, turn],
            [4.1, [-2.92, 5.24]],
            [6, [-2.6, 5.2]],
            [11.77, [-2.75, 5.06]],
            [26.67, [-3.21, 4.68]],
            [41.47, [-3.47, 4.31]],
            [50.5, [-3.65, 4.08]],
            [52.65, gildenhowe],
            [d, gildenhowe],
          ]
    for (let j = 1; j < stations.length; j++) {
      const [a, start] = stations[j - 1],
        [b, end] = stations[j]
      const left = courses(start).map((r) => point(a / d, r, -0.013)),
        right = courses(end).map((r) => point(b / d, r, -0.013))
      for (const [n, finish] of finishes.entries()) {
        k.tri(left[n], left[n + 1], right[n + 1], finish)
        k.tri(left[n], right[n + 1], right[n], finish)
      }
    }
  },
} satisfies Place
