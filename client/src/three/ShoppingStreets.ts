import { city, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { plate } from './Stonework'
import { marketEnd } from './sidneySurface'
import { laneWays, marketLanes, sections, cover, insetPanel, terrace, type Row } from './MarketLanes'

// Cross sections follow the bends of the surveyed pedestrian ways. Each side
// has its own width to stop the stone at shop thresholds and church walls.
// Market Street https://www.geograph.org.uk/photo/7393550 and /photo/7247233
// Petty Cury https://www.love-cambridge.com/wp-content/uploads/2025/12/Petty-Cury-scaled.jpg
// Rose Crescent https://www.geograph.org.uk/photo/5293036
function line(id: string) {
  return city.roads.find((f) => f.id === id)!.points
}
export const shoppingWays = new Set([
  ...laneWays,
  'w169385438',
  'w13864094',
  'w53517174',
  'w147493298',
  'w674008068',
  'w147493277',
  'w1039414784',
])
const iron = 'metal:#494944'
const edge = 'stone:#b5aea4'
// Fillet the joins where the centreline turns. Carry the width along
// the same curve so the outside flagstones keep their scale at bends.
function rounded(rows: Row[]) {
  const output: Row[] = [rows[0]]
  for (let i = 1; i < rows.length - 1; i++) {
    const a = rows[i - 1],
      b = rows[i],
      c = rows[i + 1]
    const start = Math.hypot(a[0] - b[0], a[1] - b[1]),
      end = Math.hypot(c[0] - b[0], c[1] - b[1])
    const d = Math.min(3.9, 0.43 * start, 0.43 * end)
    for (let j = 0; j <= 4; j++) {
      const t = j / 4
      output.push(
        b.map((v, l) => v + d * (((1 - t) ** 2 * (a[l] - v)) / start + (t ** 2 * (c[l] - v)) / end)) as Row
      )
    }
  }
  output.push(rows[rows.length - 1])
  return output
}
type Station = {
  along: number
  right: number
  point(offset: number, height: number): [number, number, number]
}

// Mitre each kerb and half-flag at the section ends. Continue a stone
// spanning two sections through the cut, using one 610 × 450 mm slab
// from dressFlags per tile. Each 1.8 m shift picks a new stone sample.
function dressedEdge(k: Kit, a: Station, b: Station, sign: number, top: number, checked: boolean) {
  function course(from: number, to: number, pitch: number, y: number, h: number, tones: string[]) {
    const edgeAt = (offset: number, height: number) => {
      const p = a.point(sign * offset, height),
        q = b.point(sign * offset, height)
      return (t: number): [number, number, number] => {
        const f = (t - a.along) / (b.along - a.along)
        return [p[0] + f * (q[0] - p[0]), height, p[2] + f * (q[2] - p[2])]
      }
    }
    const inner = edgeAt(from, y),
      outer = edgeAt(to, h)
    for (let i = Math.floor(a.along / pitch); i * pitch < b.along; i++) {
      const start = Math.max(a.along, i * pitch),
        end = Math.min(b.along, (i + 1) * pitch)
      if (end - start < 1e-7) continue
      const p = inner(start),
        q = outer(start),
        r = outer(end),
        s = inner(end)
      const phase = 1.8 * (i % 17)
      const u = phase + 0.61 * (start / pitch - i),
        v = phase + 0.61 * (end / pitch - i)
      const tone = tones[i % tones.length]
      k.tri(p, q, r, tone, [
        [u, 0],
        [u, 0.45],
        [v, 0.45],
      ])
      k.tri(p, r, s, tone, [
        [u, 0],
        [v, 0.45],
        [v, 0],
      ])
    }
  }
  course(1.602, 1.812, 0.943, top, top - 0.001, ['flags:#ccc7bc', 'flags:#bebaae', 'flags:#c9c3ba'])
  if (checked) {
    course(1.812, 2.065, 0.493, 0.031, 0.031, ['flags:#948e82', 'flags:#d6c3a2'])
    course(2.065, 2.318, 0.493, 0.031, 0.031, ['flags:#dfcfb1', 'flags:#9e998d'])
  }
}

// Meet the oblique end of Market Hill’s asphalt between the kerbs by
// the lamp. The outer stones also slope onto the square at the return.
const marketCorner = 82.97
function apronRamp(k: Kit, a: Station, b: Station) {
  const [road, cap] = line('w147493268').slice(-3)
  const slope = (road[0] - cap[0]) / (road[1] - cap[1])
  const profile = (node: Station) => {
    const [x, , z] = node.point(0, 0)
    const y = 0.031
    let width = node.right,
      lip = x >= marketCorner ? -0.026 : y
    const crossing = x > 77.5 && x < 82.5
    if (crossing) {
      const [u, , v] = node.point(1, 0)
      // Project the footway onto the cap of the final full-width span.
      width = (cap[1] - z + slope * (cap[0] - x)) / (v - z + slope * (u - x))
      lip = -0.008
    }
    const offsets = [1.588, 1.602, 1.812, width - 0.62, width - 0.167, width]
    const heights = [0.023, y + 0.001, y, y, lip + (y - lip) * (0.167 / 0.62), lip]
    const points = offsets.map((d, i) => node.point(d, heights[i]))
    const uv = offsets.map((d): Vec2 => [d, node.along])
    return { points, uv, crossing }
  }
  const from = profile(a),
    to = profile(b)
  const flags = 'flags:#e1ceab'
  const border = 'flags:#b9b1a3'
  if (!from.crossing && to.crossing) {
    // Cut the last flag back to the western kerb at the dropped corner.
    const p = from.points[5],
      r = to.points[5],
      x = r[0] + slope * (p[2] - r[2])
    const [u, , v] = a.point(0, 0),
      t = (x - p[0]) / a.right
    k.tri(p, [x, p[1], p[2]], r, border, [
      from.uv[5],
      [a.right + (p[0] - u) * t, a.along + (p[2] - v) * t],
      to.uv[5],
    ])
  }
  for (const [i, material] of [edge, 'flags:#ccc7bc', flags, flags, border].entries()) {
    k.tri(from.points[i], from.points[i + 1], to.points[i + 1], material, [
      from.uv[i],
      from.uv[i + 1],
      to.uv[i + 1],
    ])
    k.tri(from.points[i], to.points[i + 1], to.points[i], material, [from.uv[i], to.uv[i + 1], to.uv[i]])
  }
}

// The warm pavers cool towards the grey blocks under the telephone boxes.
function brickLane(x: number) {
  if (x < 79.5) return 'herringbone:#dec1ad'
  if (x < 81) return 'herringbone:#d3bfaf'
  if (x < 82) return 'herringbone:#ccc0b6'
  if (x < marketCorner) return 'herringbone:#c1c0bf'
  if (x < 126) return 'brindle:#b7c3cd'
  if (x < 129) return 'brindle:#c0c4c6'
  if (x < 132) return 'brindle:#c7c6c1'
  return 'brindle:#d2c7bb'
}
function ribbon(k: Kit, rows: Row[], route: 'market' | 'rose' | 'petty') {
  for (const { a, b, d, quad } of sections(k, rows)) {
    if (route === 'market') {
      // On the north of Market Hill, the grilles have a single soldier
      // course beside them. The checked paving only begins after the
      // crossing by Market House, on the approach to Market Street.
      // https://panoramax.ign.fr/#focus=pic&pic=8999e7ec-1213-4d9b-b20c-a7caf11ea259
      const east = a.point(0, 0)[0]
      const mary = east < marketCorner
      const rim = !mary && east < 122
      const crossing = east > 113.5 && east < 127.8
      const run = rim ? 1.352 : 1.442
      quad(-run, run, 0.002, brickLane(east))
      for (const sign of [-1, 1]) {
        const side = sign === 1 ? 'right' : 'left'
        if (rim) quad(sign * run, sign * 1.442, 0.002, 'flags:#928e82', 0.002, sign * run, sign * 1.442, 2.21)
        // Meet the channel at its flanges to keep the grating clear at
        // grazing angles. Its UVs stay in metres through each bend.
        quad(sign * 1.442, sign * 1.455, 0.002, 'metal:#766655', 0.003)
        quad(sign * 1.455, sign * 1.568, 0.003, 'grate:#5b534b')
        quad(sign * 1.568, sign * 1.581, 0.003, iron, 0.002)
        quad(sign * 1.581, sign * 1.588, 0.002, 'stone:#6d645c', 0.023)
        if (sign > 0 && mary && east > 76.5) {
          apronRamp(k, a, b)
          continue
        }
        const top = 0.032
        quad(sign * 1.588, sign * 1.602, 0.023, edge, top)
        const checked = !mary && !rim && !crossing
        if (mary) quad(sign * 1.602, sign * 1.812, top, 'flags:#ccc7bc', top - 0.001)
        else dressedEdge(k, a, b, sign, top, checked)
        // The west end at Radcliffe Court (September 2020 Street View).
        // Unchecked slabs extend past the red projecting Five Guys sign,
        // which lies opposite x=127 on the centreline.
        if (crossing && sign < 0) {
          quad(-1.812, -a.left, 0.031, 'york:#e0d0b2', 0.031, -1.812, -b.left)
          continue
        }
        if (rim) {
          if (sign < 0) {
            quad(-1.812, -2.428, 0.031, 'setts:#acb0b7', 0.031, -1.812, -2.428, 1.105)
            quad(-2.428, -a.left, 0.031, 'york:#c9bfac', 0.031, -2.428, -b.left)
          } else {
            // Span the narrow triangular gaps where the stalls turn
            // diagonally to meet the apron of Market House.
            const widening = (x: number) => Math.max(0, Math.min(2.351, (118.55 - x) * 0.676, (x - 84) * 0.54))
            // The darker field turns towards the market, leaving a
            // curved shoulder of flagstones at the lip of the square.
            const arc = (x: number) => 1.812 + Math.max(0, Math.min(1, (x - 118) / 5.05)) ** 2 * 1.35
            const here = arc(east),
              next = arc(b.point(0, 0)[0])
            if (next > 1.812 || here > 1.812) quad(1.812, here, 0.031, 'flags:#d7cbb6', 0.031, 1.812, next)
            // The narrow apron outside the stall pitches repeats the
            // carriageway bond. It tapers out at the Market House corner.
            const width = (x: number) => Math.min(1.72, Math.max(0, (113.5 - x) * 0.48))
            const start = here + width(east),
              end = next + width(b.point(0, 0)[0])
            if (start > here || end > next) {
              // Close the cut bricks into the rougher stall pitches
              // with a narrow course of smaller blocks (survey m18).
              const u = Math.max(here, start - 0.157),
                v = Math.max(next, end - 0.157)
              quad(here, u, 0.031, 'herringbone:#b9b9af', 0.031, next, v)
              quad(u, start, 0.031, 'setts:#a99b8c', 0.031, v, end, 1.136)
            }
            // The outer course falls onto the square. End the fall in a
            // triangular cut before the level paving at Market House.
            const outer = a.right + widening(east),
              far = b.right + widening(b.point(0, 0)[0])
            const u = east < 116.89 ? outer - 0.62 : outer,
              v = b.point(0, 0)[0] < 116.89 ? far - 0.62 : far
            const cobble = 'cobble:#a89f94',
              scale = 1.396
            quad(start, u, 0.031, cobble, 0.031, end, v, scale)
            if (v < far) quad(u, outer, 0.031, cobble, -0.026, v, far, scale)
            else if (u < outer)
              k.tri(a.point(u, 0.031), a.point(outer, -0.026), b.point(far, 0.031), cobble, [
                [u * scale, a.along * scale],
                [outer * scale, a.along * scale],
                [far * scale, b.along * scale],
              ])
          }
          continue
        }
        // Lay the buff flags beside the checked strip to avoid competing
        // depth and a second set of joints beneath the half-flags.
        const start = sign * (checked ? 2.318 : 1.812)
        quad(
          start,
          sign * a[side],
          0.031,
          checked ? 'york:#e1ceab' : 'flags:#e1ceab',
          0.031,
          start,
          sign * b[side]
        )
      }
    } else {
      const rose = route === 'rose'
      const y = rose ? 0.006 : 0.009
      quad(
        -a.left,
        a.right,
        y,
        rose ? 'flags:#c9bcaa' : 'flags:#f0dfad',
        y,
        -b.left,
        b.right,
        rose ? 0.91 : 0.87
      )
      if (rose) continue
      // The dark inlays are flat grey flags enclosing short rectangular
      // fields. The southern band follows the piers of the shopping arcade.
      const band = 'flags:#ada89e'
      // At the east arm of Lion Yard the columns project into the run.
      // The two bands pass between them and the Phone Boss threshold.
      // https://theedkins.co.uk/jo/walks/lapettyb.jpg
      const east = (x: number) => Math.min(1, Math.max(0, (x - 196) / 7))
      const uA = east(a.point(0, 0)[0]),
        uB = east(b.point(0, 0)[0])
      const rightA = (a.right - 1.746) * (1 - uA) + 0.736 * uA,
        rightB = (b.right - 1.746) * (1 - uB) + 0.736 * uB
      const leftA = -1.055 - 0.798 * uA,
        leftB = -1.055 - 0.798 * uB
      quad(leftA - 0.292, leftA, y + 0.0016, band, y + 0.0016, leftB - 0.292, leftB)
      quad(rightA, rightA + 0.286, y + 0.0016, band, y + 0.0016, rightB, rightB + 0.286)
      quad(rightA + 0.286, a.right, y + 0.0013, 'flags:#948b7e', y + 0.0013, rightB + 0.286, b.right)
      function across(v: number, along: number): [number, number, number] {
        const p = a.point(leftA + (rightA - leftA) * v, 0),
          q = b.point(leftB + (rightB - leftB) * v, 0)
        const t = (along - a.along) / d
        return [p[0] + t * (q[0] - p[0]), y + 0.002, p[2] + t * (q[2] - p[2])]
      }
      const steps = uA === 1 ? 3 : 1
      for (let j = 0; j < steps; j++) {
        const rise = 0.371 * j
        for (let i = Math.floor((a.along - rise) / 3.74); i * 3.74 + rise < b.along; i++) {
          const u = Math.max(a.along, i * 3.74 + rise),
            v = Math.min(b.along, i * 3.74 + rise + 0.398)
          if (v <= u) continue
          const p = across(j / steps, u),
            q = across((j + 1) / steps, u),
            r = across((j + 1) / steps, v),
            s = across(j / steps, v)
          k.tri(p, q, r, band, [
            [0, u],
            [3.32 / steps, u],
            [3.32 / steps, v],
          ])
          k.tri(p, r, s, band, [
            [0, u],
            [3.32 / steps, v],
            [0, v],
          ])
          if (j === 0 && steps === 3 && i % 2 === 0 && u === i * 3.74) {
            const [x, , z] = across(-0.057, u + 0.16)
            // The inlay passes under Sidney's higher footway at x ≈ 253.93.
            // End the grilles on the last exposed course of Petty Cury.
            if (x > 253.93) continue
            k.at(x, y, z, 0.33, () => {
              plate(k, 0, 0.005, 0, 0.319, 0.285, iron)
              for (let l = -2; l <= 2; l++) {
                plate(k, l * 0.056, 0.008, 0, 0.012, 0.263, '#86847c')
                plate(k, 0, 0.009, l * 0.048, 0.291, 0.011, '#86847c')
              }
            })
          }
        }
      }
    }
  }
}
// Red windbreaks, square ribbed bollard and flush double inspection cover
// in front of the four arches, photographed in File:12 Market Hill, Cambridge.jpg.
function marketHouse(k: Kit) {
  // The old setts flare out diagonally to the foot of the square,
  // filling the whole junction between the paving and market stalls.
  const front: Row[] = [
    [129.56, -197.33, 1.46, 3.93],
    [129.32, -193.24, 3.24, 9.55],
    [129.06, -189.07, 2.894, 11.26],
    [129.42, -186.55, 2.908, 9.06],
  ]
  for (const { a, b, quad } of sections(k, rounded(front))) {
    quad(0.01, a.left, 0.037, 'flags:#d2c8b5', 0.037, 0.01, b.left)
    quad(a.left, a.right, 0.036, 'cobble:#a49b90', 0.036, b.left, b.right, 1.396)
  }
  const black = 'metal:#232428'
  for (const [x, z, y] of [
    [120.41, -199.86, 0.031],
    [122.35, -196.24, 0.031],
  ])
    k.at(x, y, z, 0.498, () => {
      k.box(0, 0.48, 0, 0.198, 0.96, 0.198, black)
      k.box(0, 0.964, 0, 0.186, 0.019, 0.186, 'metal:#45423f')
      for (let i = 0; i < 17; i++) k.box(0, 0.541 + i * 0.023, 0, 0.212, 0.012, 0.212, 'metal:#393839')
    })
  cover(k, [116.89, -195.69], [124.76, -199.83], 0.353, -2.91, 0.032)
  k.at(126.31, 0.032, -192.215, 0.056, () => {
    k.box(0, 0.491, 0, 0.208, 0.984, 0.206, black)
    for (let i = 0; i < 18; i++) k.box(0, 0.579 + i * 0.023, 0, 0.223, 0.011, 0.219, 'metal:#434241')
    k.box(0.032, -0.015, -1.465, 1.133, 0.051, 0.586, iron)
    for (const s of [-1, 1]) {
      k.box(0.032 + s * 0.278, 0.013, -1.465, 0.531, 0.009, 0.526, 'metal:#70665e')
      k.box(0.032 + s * 0.278, 0.019, -1.465, 0.686, 0.005, 0.019, iron, 0, s * 0.758)
    }
  })
  k.at(125.517, 0.032, -195.337, 0, () => {
    for (const [x, z] of [
      [0, 0],
      [0.911, 0],
      [1.822, 0],
      [0, -1.049],
      [0.911, -1.049],
      [1.822, -1.049],
    ]) {
      k.cyl(x, 0.435, z, 0.029, 0.044, 0.881, black)
      k.cyl(x, 0.013, z, 0.147, 0.163, 0.026, black)
    }
    for (const u of [0.456, 1.367]) {
      k.box(u, 0.467, 0, 0.873, 0.683, 0.035, '#bd5962')
      k.box(u, 0.467, -1.049, 0.873, 0.683, 0.035, '#b74b5b')
      k.box(u, 0.701, -0.547, 0.647, 0.051, 0.671, black)
      k.cyl(u, 0.369, -0.547, 0.039, 0.046, 0.693, black)
    }
    k.box(0, 0.467, -0.525, 0.042, 0.683, 1.053, '#be5262')
    k.sign(-0.023, 0.487, -0.525, 0.86, 0.093, 'MARKET HOUSE', '#be5262', '#653440', -1.571, { border: false })
  })
  // Iron fingerpost on Rose Crescent and the black bollard at the crossing.
  k.at(105.782, 0.032, -197.811, 0.404, () => {
    k.cyl(0, 1.947, 0, 0.054, 0.084, 3.891, black)
    k.cyl(0, 0.411, 0, 0.111, 0.126, 0.822, iron)
    k.ball(0, 3.938, 0, 0.092, 0.103, 0.092, black)
    for (const s of [-1, 1]) {
      k.box(s * 0.688, 3.084, 0, 1.329, 0.498, 0.054, black)
      k.sign(
        s * 0.688,
        3.102,
        -0.032,
        1.244,
        0.211,
        s < 0 ? 'Market Square' : 'Trinity Street',
        '#252627',
        '#efede0',
        Math.PI,
        { border: false }
      )
    }
  })
}
// Stazione's pavement terrace stops short of the Trailfinders doorway.
function stazione(k: Kit) {
  const blue = '#343b64',
    steel = 'metal:#bbbcb9',
    wicker = '#292321'
  k.at(terrace[0], 0.012, terrace[1], terrace[2], () => {
    for (const x of [1, 2.88, 4.74, 6.62])
      k.at(x, 0, 1.34, 0, () => {
        k.box(0, 0.761, 0, 0.719, 0.05, 0.749, '#49352c')
        k.cyl(0, 0.389, 0, 0.05, 0.05, 0.754, iron)
        k.cyl(0, 0.044, 0, 0.233, 0.244, 0.05, iron)
        k.cyl(0.07, 0.87, -0.228, 0.029, 0.037, 0.18, '#3b4234')
        k.cyl(0.07, 0.985, -0.228, 0.016, 0.016, 0.069, '#3b4234')
        for (const s of [-1, 1]) {
          k.box(s * 0.252, 0.801, 0, 0.076, 0.026, 0.25, '#f1ece0')
          k.cyl(s * 0.175, 0.824, 0.182, 0.016, 0.026, 0.069, steel)
          k.ball(s * 0.175, 0.888, 0.182, 0.046, 0.056, 0.046, 'metal:#9ab6c6')
          k.box(s * 0.594, 0.445, 0, 0.423, 0.054, 0.452, wicker)
          k.box(s * 0.807, 0.686, 0, 0.036, 0.437, 0.453, wicker)
          for (const v of [-0.209, 0.209]) {
            k.rod(s * 0.815, 0.899, v, s * 0.765, 0.018, v, 0.017, steel)
            k.rod(s * 0.388, 0.015, v, s * 0.421, 0.64, v, 0.017, steel)
            k.rod(s * 0.416, 0.644, v, s * 0.793, 0.655, v, 0.018, steel)
          }
        }
      })
    for (const x of [0.048, 2.843, 5.642])
      for (const z of [0.61, 2.09]) k.cyl(x, 1.211, z, 0.025, 0.025, 2.412, steel)
    k.box(2.838, 2.42, 1.35, 5.754, 0.051, 1.81, blue)
    k.box(2.838, 2.318, 2.246, 5.754, 0.194, 0.022, blue)
    k.box(5.697, 2.318, 1.343, 0.032, 0.194, 1.81, blue)
    // Clear weather screens rolled into loops under the end valance.
    for (const z of [0.947, 1.743])
      for (let i = 0; i < 6; i++) {
        const lift = (t: number) => 2.206 - 0.167 * Math.sin((Math.PI * t) / 6)
        k.rod(
          5.666,
          lift(i),
          z - 0.399 + i * 0.133,
          5.666,
          lift(i + 1),
          z - 0.266 + i * 0.133,
          0.05,
          'metal:#aaa8a0'
        )
      }
    for (const x of [1.44, 4.24])
      k.at(x, 0, 2.09, 0, () => {
        k.box(0, 0.579, 0, 2.775, 0.866, 0.044, blue)
        for (const y of [0.157, 0.996]) k.rod(-1.39, y, 0.003, 1.39, y, 0.003, 0.025, '#232639')
        for (const u of [-0.573, 0.837]) {
          k.sign(u, 0.715, 0.029, 0.957, 0.284, 'stazione', blue, '#ccb375', 0, { border: false, weight: 400 })
          k.sign(u, 0.475, 0.029, 0.841, 0.09, 'R E S T A U R A N T', blue, '#e7e1cd', 0, { border: false })
          k.ball(u - 0.664, 0.615, 0.029, 0.157, 0.157, 0.012, '#e7e1cd')
          k.ball(u - 0.664, 0.615, 0.041, 0.122, 0.122, 0.012, blue)
        }
      })
    for (const [x, z] of [
      [6.64, 2.09],
      [7.64, 2.09],
      [7.64, 0.61],
    ]) {
      k.cyl(x, 0.509, z, 0.032, 0.032, 1, steel)
      k.cyl(x, 0.041, z, 0.067, 0.141, 0.074, steel)
    }
    k.box(6.64, 0.94, 2.09, 2, 0.051, 0.019, '#1d1b21')
    k.box(7.64, 0.94, 1.35, 0.019, 0.051, 1.48, '#1d1b21')
  })
}
export function shoppingStreets(k: Kit) {
  stazione(k)
  marketLanes(k)
  marketHouse(k)
  // The OSM centreline at the west junction runs towards a dropped
  // crossing. Keep the brick run parallel to Radcliffe Court here.
  const rows: Row[] = [
    [116.89, -195.69, 6.05, 3.3],
    [124.76, -199.83, 6.79, 4.66],
    [132.22, -204.93, 6.55, 4.78],
    [143.21, -212.37, 5.49, 4.94],
    [157.55, -219.34, 5.68, 5.1],
    [171.6, -225.14, 6.44, 5.91],
    [189.78, -232.76, 7.68, 5.81],
    [201.4, -235.68, 7.93, 5.66],
    marketEnd, // The ramp and mitred return are laid with Sidney Street.
  ]
  // Continue around the north rim of Market Hill towards the telephone
  // boxes. The turn at Franco Manca is visible in Geograph 8164910.
  // One mitred turn between St Mary’s Street and Market Hill. Separately
  // capped ribbons left a gap beside the church and overlapped at GAIL’s.
  // Extend the broad northern flags to the surveyed shop line w13864148.
  const mary: Row[] = line('w147493298')
    .slice(0, -1)
    .map(([x, z]) => [x, z, x < 50 ? 6.84 : x > 77 ? 7.85 : 8.16, 5.14])
  const hill: Row[] = [
    [marketCorner, -173.33, 7.32, 4.86],
    [96.12, -179.99, 6.54, 4.85],
    [106.73, -189.36, 5.04, 4.56],
    [111.34, -193.15, 5.6, 5.16],
  ]
  // Keep the flags out of the granite fan at Senate House Hill.
  ribbon(k, rounded([[27.16, -169.08, 4.4, 4.62], ...mary, ...hill, ...rows]), 'market')
  // Recessed service covers on the pavement at no. 24, opposite the
  // mouth of Market Passage (survey e14, September 2020). Sizes estimated.
  insetPanel(k, 172.49, -221.14, 0.031, 0.39, 0.82, 0.62)
  insetPanel(k, 173.27, -221.47, 0.031, 0.39, 0.55, 0.42)
  // Paired, diagonally ribbed covers on the market side of the kerb.
  for (const t of [0.45, 0.496]) cover(k, [82.97, -173.33], [96.12, -179.99], t, 2.44, 0.032)
  for (const [i, t, x] of [
    [0, 0.71, 0.68],
    [2, 0.61, -0.84],
    [4, 0.38, -0.68],
    [5, 0.61, 0.79],
  ]) {
    const [a, b] = rows[i],
      [c, d] = rows[i + 1]
    cover(k, [a, b], [c, d], t, x)
  }
  const rose = line('w13864094')
  const roseRows: Row[] = rose.map(([x, z], i) => [x, z, i === 0 ? 2.57 : 4.5, i === 0 ? 2.44 : 3.92])
  roseRows[0] = [48.69, -254.91, 3.65, 3.47]
  // Re-centre on the tapered run of shop thresholds. The mapped axis
  // drifts about a metre east as the crescent feeds into Market Hill.
  roseRows.splice(-1, 0, [96.62, -221.39, 3.49, 3.44], [101.37, -207.45, 3.32, 3.48])
  roseRows[roseRows.length - 1] = [104.95, -198.31, 4.4, 4.2]
  ribbon(k, rounded(roseRows), 'rose')
  // Rose Crescent, April 2019, looking south. The slim course of
  // small pavers follows the wall past Dulcis and around the bend onto
  // w13864148. Let the edge run under the plinths and the arcade return.
  for (const { a, quad } of sections(k, [
    [95.89, -212.86, 0, 0],
    [98.18, -204.62, 0, 0],
    [100.86, -197.795, 0, 0],
  ])) {
    const outer = a.along === 0 ? -0.646 : -0.497
    quad(outer, 0, 0.013, 'setts:#b9b19e', 0.013, -0.497, 0, 1.254)
  }
  const petty = line('w53517174')
  // Between Timpson and Lion Yard the mapped road runs just over one
  // metre from the north doors. Use the midpoint between the thresholds
  // for the decorative bands so both drains stay in the pedestrian area.
  ribbon(
    k,
    rounded([
      [...petty[0], 5.65, 6.42],
      [156, -120.36, 4.8, 4.97],
      [174, -124.04, 3.77, 3.91],
      [192, -128.96, 3.72, 3.91],
      [201, -131.92, 3.27, 3.73],
      [231, -142.03, 4.16, 4.14],
      [249, -148.29, 4.32, 4.3],
      // End the taper 7 m before Sidney’s centreline, under its wide
      // pavement. The oblique north edge otherwise crosses the slot drain.
      [260.6, -152.93, 4.85, 4.99],
    ]),
    'petty'
  )
}
