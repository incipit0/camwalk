// OSM highway centre lines (landscape.json) and surveyed heights in
// metres above the Cam (5.38 m ODN). Keeping these six short baselines
// here lets the server place walkers without loading the city model.
type Point = [number, number]
type Grade = (t: number) => number
export const deckSteps = 20

// Deck levels come from the Environment Agency 1 m last-return DSM.
// The bare-earth DTM removes the spans. Interpolate between clear road
// returns, damping the slopes to zero on opposite sides of a crest.
function grade(...stations: Point[]): Grade {
  const slopes = stations.slice(1).map(([t, y], i) => (y - stations[i][1]) / (t - stations[i][0]))
  const tangent = stations.map((_, i) => {
    const a = slopes[i - 1] ?? slopes[i],
      b = slopes[i] ?? a
    return a * b > 0 ? (2 * a * b) / (a + b) : 0
  })
  return (t) => {
    let i = 0
    while (i + 2 < stations.length && t > stations[i + 1][0]) i++
    const [a, y] = stations[i],
      [b, z] = stations[i + 1]
    const u = (t - a) / (b - a),
      v = 1 - u
    return y + (z - y) * u * u * (1 + 2 * v) + (b - a) * u * v * (v * tangent[i] - u * tangent[i + 1])
  }
}

// Queens' straight ramps and short centre landing are independent of
// the tangent truss below them. Fit the 32 ft circle of the 15.44 m
// design to the shorter mapped path between the two building lines.
// https://history.queens.cam.ac.uk/college/mathematical-bridge
const timberWest: Point = [-173.38, 202.6],
  timberEast: Point = [-161.64, 195.13]
const timberSpan = Math.hypot(timberEast[0] - timberWest[0], timberEast[1] - timberWest[1])
export const woodenRise = 1.15
const timberDeck = (t: number) => 2.15 + 0.07 * t + woodenRise * Math.min(1, t / 0.425, (1 - t) / 0.425)
export const timberRadius = (32 * 0.3048 * timberSpan) / 15.44
export const timberOrigin = timberDeck(0.5) - 0.19 - timberRadius

function interpolate(levels: number[], step: number) {
  const i = Math.max(0, Math.min(Math.floor(step), levels.length - 2))
  return levels[i] + (levels[i + 1] - levels[i]) * (step - i)
}

// Soffits are estimates from the side elevations. Keep the shape of
// each opening independent of the road profile, especially at Silver
// Street where the road itself is nearly level over the stone arch.
function section(
  a: Point,
  b: Point,
  w: number,
  height: Grade,
  underside: (deck: number, u: number, x: number) => number,
  approach = 0,
  offset = 0
) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const angle = Math.atan2(-dz, dx),
    half = Math.hypot(dx, dz) / 2
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const point = (t: number, v: number): Point => [
    a[0] + dx * t + s * (v + offset),
    a[1] + dz * t + c * (v + offset),
  ]
  const [x, z] = point(0.5, 0)
  const soffit = (t: number) => underside(height(t), 2 * t - 1, (2 * t - 1) * half)
  const samples = (sample: Grade) =>
    Array.from({ length: deckSteps + 2 * approach + 1 }, (_, i) => sample((i - approach) / deckSteps))
  const top = samples(height),
    bottom = samples(soffit)
  return {
    point,
    w,
    angle,
    approach,
    x,
    z,
    c,
    s,
    half,
    top,
    bottom,
    height: (t: number) => interpolate(top, t * deckSteps + approach),
    soffit: (t: number) => interpolate(bottom, t * deckSteps + approach),
  }
}

const masonry = (deck: number, u: number) => deck - 0.41 - 1.65 * u * u
const sections: Record<string, ReturnType<typeof section>> = {
  // King's. Trees obscure the first quarter, so mirror the clear side.
  w12727892: section(
    [-217.23, 21.68],
    [-243.15, 25.77],
    2.62,
    grade([0, 3.47], [0.25, 4.17], [0.5, 4.49], [0.75, 4.11], [1, 3.57]),
    masonry
  ),
  // Silver Street. Continue the grade across the two skew approaches.
  w13488289: section(
    [-137.43, 227.33],
    [-149.26, 237.25],
    4.73,
    grade(
      [-0.7, 2.98],
      [-0.35, 3.02],
      [0, 3.01],
      [0.4, 3.05],
      [0.75, 3.02],
      [1, 2.95],
      [1.3, 2.87],
      [1.7, 2.71]
    ),
    (_, u) => 2.72 - 1.85 * u * u - 0.72 * u ** 6,
    14,
    -0.54
  ),
  w25757308: section(
    [-225.62, -112.66],
    [-248.03, -110.44],
    2.9,
    grade([0, 3.12], [0.3, 3.58], [0.5, 3.46], [0.75, 3.17], [1, 2.66]),
    masonry
  ),
  // Garret Hostel climbs further on the west than the east.
  w143623493: section(
    [-254.87, -198.06],
    [-229.47, -213.66],
    1.9,
    grade([0, 2.34], [0.25, 3.25], [0.5, 4.11], [0.62, 4.24], [0.75, 4.13], [1, 3.14]),
    (deck) => deck - 0.29
  ),
  w148215555: section(timberWest, timberEast, 1.4, timberDeck, (deck, _, x) =>
    Math.min(deck - 0.25, timberOrigin + Math.sqrt(timberRadius ** 2 - x * x) - 0.2)
  ),
  w166155996: section(
    [-259.67, -297.29],
    [-239.39, -295.48],
    2.15,
    grade([0, 2.28], [0.25, 2.6], [0.5, 2.78], [0.75, 2.73], [1, 2.53]),
    (deck, u) => deck - 0.3 - 1.42 * u * u
  ),
}

export const raised = (f: { id: string }) => Object.hasOwn(sections, f.id)
export const bridgeSection = (f: { id: string }) => sections[f.id]
const spans = Object.values(sections)

// Interpolate the actual mesh chords. A boat must clear both the
// smooth profile and the facets beneath it. No allocations per query.
function elevation(x: number, z: number, below: boolean, margin: number) {
  for (const span of spans) {
    const dx = x - span.x,
      dz = z - span.z
    if (Math.abs(dx * span.s + dz * span.c) > span.w + margin + (below ? 0.3 : 1e-8)) continue
    const u = (dx * span.c - dz * span.s) / span.half
    const end = below ? 1 : 1 + (2 * span.approach) / deckSteps
    if (Math.abs(u) > end + margin / span.half + 1e-8) continue
    if (below && Math.abs(u) >= 1) return 0
    const levels = below ? span.bottom : span.top
    const step = ((1 + u) * deckSteps) / 2 + span.approach
    return Math.max(0, interpolate(levels, step))
  }
}

export const camDeckHeight = (x: number, z: number) => elevation(x, z, false, 0)
export const camHeadroom = (x: number, z: number, margin = 0) => elevation(x, z, true, margin) ?? Infinity
