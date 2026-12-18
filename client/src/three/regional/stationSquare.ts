import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'

// The four adjoining pedestrian areas are surveyed as closed highways.
// Elsewhere a closed highway can just be a route around a block.
const plazas = new Set(['w1159704447', 'w1442892782', 'w1442894849', 'w1159704446'])
export function isStationSquare({ id, tags, points }: Feature) {
  if (!plazas.has(id)) return false
  const end = points[points.length - 1]
  return (
    tags.highway === 'pedestrian' && points.length > 3 && end[0] === points[0][0] && end[1] === points[0][1]
  )
}

// Orient the paving courses along the ticket hall or the Station Road frontage.
// Set the plaza on the walking plane. The crossing footways lie underneath it.
export function paveStationSquare(k: Pick<Kit, 'tri'>, f: Feature) {
  const ring = f.points.slice(0, -1).map((p) => new Vector2(...p))
  const road = f.id === 'w1442894849' || f.id === 'w1159704446'
  const along = road
    ? new Vector2(1307.3 - 1273.1, 1060.5 - 1053.2).normalize()
    : new Vector2(1342.3 - 1366.1, 1113.4 - 1060).normalize()
  const across = new Vector2(-along.y, along.x)
  const uv = ring.map((p): Vec2 => [p.dot(along) * 1.5, -p.dot(across) * 1.5])
  const points = ring.map(({ x, y }): [number, number, number] => [x, 0, y])
  for (const [a, b, c] of ShapeUtils.triangulateShape(ring, []))
    k.tri(points[a], points[c], points[b], road ? 'flags:#e9d6b8' : 'flags:#d7bca8', [uv[a], uv[c], uv[b]])
}

// The Clayton frontage has a mapped footway (w1212222957), but no
// separate area between it and the building. The east end shares both
// vertices with w1442894849. Taper to the kerb of w134578407 in the west.
// https://www.geograph.org.uk/photo/7836240
export function stationRoadApron(k: Pick<Kit, 'tri'>) {
  const edge: Vec2[] = [
    [1203.4, 1035.7],
    [1207.9, 1037.1],
    [1254.1, 1047.6],
  ]
  const kerb: Vec2[] = [
    [1200.6, 1047.1],
    [1205.35, 1048.4],
    [1251.2, 1057.2],
  ]
  function course(t: number, y: number) {
    return edge.map(([x, z], i): [number, number, number] => [
      x + (kerb[i][0] - x) * t,
      y,
      z + (kerb[i][1] - z) * t,
    ])
  }
  for (const [from, to, y, finish] of [
    [0, 1, 0, 'flags:#e9d6b8'],
    [0.68, 0.691, 0.005, 'grate:#6b6861'],
    [0.969, 1, 0.004, 'flags:#c5bcae'],
    [1, 1.28, -0.049, 'flags:#d9c6ae'],
  ] as const) {
    const a = course(from, y),
      b = course(to, y)
    for (let i = 1; i < a.length; i++) {
      k.tri(a[i - 1], b[i - 1], a[i], finish)
      k.tri(a[i], b[i - 1], b[i], finish)
    }
  }
}

// The bus turn widens between Station Road (w1014649839) and Station
// Place (w329465081). Pair the opposing kerbs in ticket-hall coordinates
// at the bends in the two pedestrian outlines. The intervening bands
// approximate the red surfacing and grey wheel tracks in the square photo.
function busTurn(k: Kit) {
  const sections = [
    [3.55, 46.3, 13.23, 46.11],
    [0.07, 27.22, 10.82, 35.8],
    [-0.02, 24.3, 11.35, 32.22],
    [1.57, 19.75, 11.9, 28.64],
    [4.22, 16.6, 14.05, 25.49],
    [7.09, 14.44, 16.21, 22.35],
    [10.23, 13.37, 19.85, 21.22],
    [14.56, 12.76, 23.51, 20.08],
    [40.77, 12.76, 40.77, 20.49],
  ]
  // Join the surrounding asphalt below the mapped road ribbons at both
  // ends. Through the bend the broad coloured carriageway takes priority.
  function at(i: number, t: number): [number, number, number] {
    const [x, z, u, v] = sections[i]
    const y = i === 0 || i === sections.length - 1 ? -0.033 : 0.002
    return [x + (u - x) * t, y, z + (v - z) * t]
  }
  const kerb = 'flags:#ead4bd',
    red = 'asphalt:#cb8c7d',
    grey = 'aggregate:#bbb3a8'
  for (let i = 1; i < sections.length; i++) {
    let left = 0
    for (const [right, tint] of [
      [0.035, kerb],
      [0.184, red],
      [0.38, grey],
      [0.6, red],
      [0.806, grey],
      [0.965, red],
      [1, kerb],
    ] as const) {
      const a = at(i - 1, left),
        b = at(i - 1, right),
        c = at(i, right),
        d = at(i, left)
      k.tri(a, b, c, tint)
      k.tri(a, c, d, tint)
      left = right
    }
  }
}

function pavingBands(k: Kit) {
  return function strip(left: number, right: number, from: number, to: number, y: number, tint: string) {
    const a: Vec2 = [left, -from],
      b: Vec2 = [right, -from]
    const c: Vec2 = [right, -to],
      d: Vec2 = [left, -to]
    k.tri([left, y, from], [left, y, to], [right, y, to], tint, [a, d, c])
    k.tri([left, y, from], [right, y, to], [right, y, from], tint, [a, c, b])
  }
}

// Looking west from the taxi rank, the benches sit between the display
// windows and the through footway (w1212222960). Keep the central path
// clear. The drainage and light cross bands follow John Sutton's view.
// https://www.geograph.org.uk/photo/6530414
export function stationArcade(k: Kit, pitch: number) {
  const strip = pavingBands(k)
  strip(0, 64.4, 0, 1.13, 0.005, 'flags:#e4d2b8')
  strip(0, 64.4, 1.13, 1.24, 0.009, 'grate:#625e59')
  strip(0, 64.4, 7.14, 7.26, 0.009, 'grate:#69635f')
  for (let i = 0; i < 8; i++) {
    const x = 3.8 + pitch * i
    strip(x - 0.245, x + 0.245, 1.24, 10.71, 0.004, 'flags:#e4dbcb')
    if (i < 2 || i === 4) continue
    k.box(x, 0.21, 0.56, 3.91, 0.407, 0.66, 'metal:#44413d')
    k.box(x, 0.443, 0.56, 4.36, 0.097, 0.787, 'portland:#dbd5ca')
    for (const s of [-1, 1]) k.box(x + s * 2.035, 0.195, 0.56, 0.29, 0.47, 0.787, 'portland:#d7ccbd')
    for (let j = 1; j <= 5; j++) k.box(x, 0.071 * j, 0.898, 3.78, 0.033, 0.039, 'metal:#6e6c66')
  }
}

// Station frame, +X south along the facade, +Z out towards Station Road.
// The steps in the buff threshold and the different paving courses follow
// the CB1 landscape masterplan (651_01(MP)010). Dimensions estimated.
// https://www.orr.gov.uk/sites/default/files/om/land-disposal-notice-cambridge-station.pdf#page=23
// https://www.geograph.org.uk/photo/7915163
export function stationThreshold(k: Kit, width: number) {
  // The taxi rank, bus turn and footway belong to the public square.
  if (k.scope === 'building') return
  const strip = pavingBands(k)
  const edge = width / 2
  const band = 'flags:#f0dcc6'
  // The taxi queue sits inside the U-shaped cutout of w1159704447.
  // Carry the block paving beneath the three service ways and footpaths.
  strip(-70.95, -12.08, 10.72, 41.23, -0.042, 'herringbone:#bbada0')
  busTurn(k)
  strip(-edge, edge, 0, 4.65, 0.005, 'flags:#d3ccbf')
  strip(-16.8, 18.6, 4.65, 7.65, 0.005, 'flags:#e0c799')
  // A continuous flush drain runs past the four doorways.
  strip(-edge, edge, 3.14, 3.29, 0.01, 'grate:#625f59')
  for (const x of [-16.8, 18.6]) strip(x - 0.14, x + 0.14, 4.65, 7.65, 0.009, band)
  strip(-edge, -16.66, 4.65, 4.95, 0.008, band)
  strip(18.46, edge, 4.65, 4.95, 0.008, band)
  strip(-16.94, 18.74, 7.65, 7.95, 0.008, band)
  // The pale joints stop at the taxi kerb on the left and the bus bend
  // on the right. Leave the mapped paths flush with the square.
  for (const [x, end] of [
    [-16.8, 10.7],
    [-6.4, 40.15],
    [4.8, 16.08],
    [15.8, 12.78],
  ]) {
    strip(x - 0.18, x + 0.18, 7.95, end, 0.005, band)
  }
  strip(-12.36, 4.49, 16.16, 16.55, 0.008, band)
  strip(-12.24, -0.12, 26.1, 26.49, 0.008, band)
  strip(-12.08, 1.64, 36.14, 36.53, 0.008, band)

  // The staggered rows protect the glazed frontage. Leave breaks on
  // both diagonal paths, the straight approach and the station arrival.
  function bollard(x: number, z: number) {
    k.cyl(x, 0.493, z, 0.122, 0.122, 1.016, 'metal:#c6c5bd', 16)
    k.cyl(x, 0.996, z, 0.119, 0.119, 0.014, '#d5d1c5', 16)
    k.cyl(x, 0.009, z, 0.139, 0.139, 0.024, 'metal:#646261', 16)
  }
  for (const x of [-16.8, -15.1, -13.4, -11.7, -10, -5, -3.3, 0, 5.1, 6.8, 8.5, 14.9, 16.8, 18.6])
    bollard(x, 7.6)
  for (const x of [-16.8, 18.6]) {
    bollard(x, 6.12)
    bollard(x, 4.59)
  }
  for (let i = 1; i <= 6; i++) {
    bollard(-16.8 - 1.62 * i, 4.59)
    bollard(18.6 + 1.62 * i, 3.08)
  }
  for (const [x, z, side] of [
    [-28.6, 4.6, -1],
    [-6.43, 9.35, 1],
    [9.35, 8.1, 1],
    [29.8, 3.08, 1],
  ]) {
    const finish = 'metal:#3a4145'
    k.cyl(x, 3.06, z, 0.054, 0.091, 6.2, finish, 10)
    k.cyl(x, 0.39, z, 0.114, 0.117, 0.86, finish, 10)
    k.rod(x - side * 0.22, 5.71, z, x + side * 0.52, 6.012, z, 0.032, finish)
    k.rod(x + side * 0.52, 6.012, z, x + side * 1.15, 6.08, z, 0.032, finish)
    k.ball(x + side * 1.2, 6.057, z, 0.34, 0.087, 0.174, finish)
    k.ball(x + side * 1.2, 6.006, z, 0.273, 0.056, 0.142, '!#f7f0d4')
  }
}
