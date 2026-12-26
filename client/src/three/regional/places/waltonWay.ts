import type { Place } from '../placePainters'

// Walton Way, around the turn into Rudduck Way. OSM December
// 2026 maps paving stones, with a centre line that comes within 1.2 m of
// the garages at w640386506. Follow the walls, shifting the shared surface
// at the rear access and again over Milne Avenue. The flush edges, drainage
// courses and colours are estimated. Hill's street plan, October 2021.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2021/10/knights-park-host-brochure.pdf#page=6
type Width = [left: number, right: number, margin?: number]
const turn: Width = [-4.27, 5.79, 1.48]
const walton: Width[] = [[-3.83, 2.27], [-4.78, 1.46], [-3.64, 4.43], [-2.59, 4.86], turn]
const rudduck: Width[] = [
  turn,
  [-4.72, 4.81, 1.51],
  [-4.58, 4.82, 1.51],
  [-3.58, 5.43, 1.48],
  [-4.68, 4.77, 1.51],
  [-4.78, 4.77, 1.51],
  [-4.58, 4.71, 1.51],
  [-4.42, 4.42, 1.48],
]

// A thin dark soldier course outlines a lighter strip beside each row.
// Carry the drain straight along the middle of each panel of paving.
function courses([l, r, margin = 1.34]: Width) {
  const middle = (l + r) / 2
  return [l, l + margin, l + margin + 0.16, middle - 0.11, middle + 0.11, r - margin - 0.16, r - margin, r]
}
const sill = 'flags:#d1c3ac',
  edging = 'pavers:#ad9983',
  lane = 'herringbone:#c6b39d'
const finishes = [sill, edging, lane, 'pavers:#91846f', lane, edging, sill]

export default {
  ribbon(k, f, i, section) {
    const mews = f.id === 'w585442406'
    const joints = mews ? walton : rudduck
    const stations: [number, Width][] = [[0, joints[i]]]
    if (mews) {
      // Open the mews out to meet the end walls either side of Milne Avenue.
      if (i === 1) stations.push([0.17, [-4.68, 4.28]], [0.66, [-4.44, 4.75]])
      if (i === 2) stations.push([0.2, [-2.99, 4.16]], [0.41, [-2.91, 4.16]], [0.51, [-2.81, 4.85]])
      if (i === 3) stations.push([0.8, [-1.63, 5.25]])
    } else {
      // Shift the two light margins past the corners of Beech and Ash.
      if (i === 0) stations.push([0.245, [-2.92, 5.73, 1.51]], [0.6, [-4.61, 4.84, 1.51]])
      if (i === 3) stations.push([0.08, [-3.52, 5.47, 1.5]], [0.47, [-4.62, 4.84, 1.51]])
    }
    // The ends of two separately streamed ways share the same mitre.
    // The bisector comes from the incident OSM segments at the cycle path.
    const corner = mews ? i === 3 : i === 0
    const point = (t: number, r: number, y: number) => {
      const p = section.point(t, r, y)
      if (corner) {
        const end = mews ? 1 : 0
        const [x, , z] = section.point(end, 0, y),
          q = section.point(end, r, y)
        const scale = mews ? t : 1 - t
        p[0] += (x - 0.31473161 * r - q[0]) * scale
        p[2] += (z - 1.28400594 * r - q[2]) * scale
      }
      return p
    }
    stations.push([1, joints[i + 1]])
    for (let j = 1; j < stations.length; j++) {
      const [t, a] = stations[j - 1],
        [u, b] = stations[j]
      const left = courses(a),
        right = courses(b)
      for (const [m, finish] of finishes.entries()) {
        const p = point(t, left[m], -0.017),
          q = point(t, left[m + 1], -0.017)
        const r = point(u, right[m + 1], -0.017),
          s = point(u, right[m], -0.017)
        k.tri(p, q, r, finish)
        k.tri(p, r, s, finish)
      }
    }
  },
} satisfies Place
