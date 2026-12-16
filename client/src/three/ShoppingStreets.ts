import { city, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { laneWays, marketLanes, sections, cover, terrace, type Row } from './MarketLanes'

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
function ribbon(k: Kit, rows: Row[], use: 'market' | 'rose' | 'petty' | 'mary') {
  for (const { a, b, d, quad } of sections(k, rows)) {
    function drain(sign: number, x: number, width: number, y: number) {
      quad(x * sign, (x + width) * sign, y, 'grate:#544f49')
      for (const t of [x, x + width - 0.012]) quad(sign * t, sign * (t + 0.012), y + 0.001, iron)
    }
    if (use === 'market' || use === 'mary') {
      // On the north of Market Hill, the grilles have a single soldier
      // course beside them. The checked paving only begins after the
      // crossing by Market House, on the approach to Market Street.
      // https://panoramax.ign.fr/#focus=pic&pic=8999e7ec-1213-4d9b-b20c-a7caf11ea259
      const east = a.point(0, 0)[0]
      const rim = use === 'market' && east < 122
      const crossing = use === 'market' && east > 113.5 && east < 127.8
      const run = rim ? 1.352 : 1.442
      quad(
        -run,
        run,
        0.002,
        use === 'mary'
          ? 'herringbone:#dec1ad'
          : east < 126
            ? 'brindle:#b7c3cd'
            : east < 129
              ? 'brindle:#c0c4c6'
              : east < 132
                ? 'brindle:#c7c6c1'
                : 'herringbone:#d2c7bb'
      )
      for (const sign of [-1, 1]) {
        const side = sign === 1 ? 'right' : 'left'
        if (rim) quad(sign * run, sign * 1.442, 0.002, 'flags:#928e82', 0.002, sign * run, sign * 1.442, 2.21)
        drain(sign, 1.442, 0.139, 0.002)
        quad(sign * 1.581, sign * 1.588, 0.002, 'stone:#6d645c', 0.023)
        // Carry the stalls' edge above the return kerb of Market Hill.
        const top = rim && sign > 0 ? 0.051 : 0.032
        quad(sign * 1.588, sign * 1.602, 0.023, edge, top)
        quad(sign * 1.602, sign * 1.812, top, 'flags:#ccc7bc')
        // The west end at Radcliffe Court (September 2020 Street View).
        // Unchecked slabs extend past the red projecting Five Guys sign,
        // which lies opposite x=127 on the centreline.
        if (crossing && sign < 0) {
          quad(-1.812, -a.left, 0.031, 'flags:#e0d0b2', 0.031, -1.812, -b.left)
          continue
        }
        if (rim) {
          if (sign < 0) {
            quad(-1.812, -2.428, 0.031, 'setts:#acb0b7', 0.031, -1.812, -2.428, 1.105)
            quad(-2.428, -a.left, 0.031, 'york:#c9bfac', 0.031, -2.428, -b.left)
          } else {
            // Span the narrow triangular gaps where the stalls turn
            // diagonally to meet the apron of Market House.
            const widening = (x: number) => Math.max(0, Math.min(2.351, (118 - x) * 0.676))
            // The darker field turns towards the market, leaving a
            // curved shoulder of flagstones at the lip of the square.
            const arc = (x: number) => 1.812 + Math.max(0, Math.min(1, (x - 118) / 5.05)) ** 2 * 1.35
            const here = arc(east),
              next = arc(b.point(0, 0)[0])
            if (next > 1.812 && here > 1.812) quad(1.812, here, 0.05, 'flags:#d7cbb6', 0.05, 1.812, next)
            // The narrow apron outside the stall pitches repeats the
            // carriageway bond. It tapers out at the Market House corner.
            const width = (x: number) => Math.min(1.72, Math.max(0, (113.5 - x) * 0.48))
            const start = here + width(east),
              end = next + width(b.point(0, 0)[0])
            if (start > here || end > next) quad(here, start, 0.05, 'herringbone:#b9b9af', 0.05, next, end)
            quad(
              start,
              a.right + widening(a.point(0, 0)[0]),
              0.05,
              'cobble:#a89f94',
              0.05,
              end,
              b.right + widening(b.point(0, 0)[0]),
              1.396
            )
          }
          continue
        }
        quad(sign * 1.812, sign * a[side], 0.031, 'flags:#e1ceab', 0.031, sign * 1.812, sign * b[side])
        if (use === 'market' && !crossing) {
          // Alternating half-flags outside the granite kerbs. Interpolate
          // along each mitered bend so the grey insets follow the street.
          const tile = 0.493
          function corner(offset: number, t: number): [number, number, number] {
            const u = a.point(sign * offset, 0.034),
              v = b.point(sign * offset, 0.034)
            const f = (t - a.along) / d
            return [u[0] + f * (v[0] - u[0]), 0.034, u[2] + f * (v[2] - u[2])]
          }
          for (let i = Math.floor(a.along / tile); i * tile < b.along; i++) {
            const u = Math.max(a.along, i * tile + 0.004),
              v = Math.min(b.along, (i + 1) * tile - 0.004)
            if (v <= u) continue
            const x = 1.813 + (i % 2) * 0.253,
              r = x + 0.248
            const p = corner(x, u),
              q = corner(r, u),
              t = corner(x, v),
              s = corner(r, v)
            const m = i % 3 === 0 ? 'flags:#a59f92' : 'flags:#978f81'
            k.tri(p, q, t, m, [
              [x, u],
              [r, u],
              [x, v],
            ])
            k.tri(q, t, s, m, [
              [r, u],
              [x, v],
              [r, v],
            ])
          }
        }
      }
    } else {
      const rose = use === 'rose'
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
            k.at(x, y + 0.003, z, 0.33, () => {
              k.box(0, 0, 0, 0.319, 0.005, 0.285, iron)
              for (let l = -2; l <= 2; l++) {
                k.box(l * 0.056, 0.003, 0, 0.012, 0.003, 0.263, '#86847c')
                k.box(0, 0.003, l * 0.048, 0.291, 0.003, 0.011, '#86847c')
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
    [122.35, -196.24, 0.05],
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
  const market = line('w169385438')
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
    [...market[6], 6.74, 5.1],
  ]
  // Continue around the north rim of Market Hill towards the telephone
  // boxes. The turn at Franco Manca is visible in Geograph 8164910.
  const hill: Row[] = [
    [82.97, -173.33, 6.35, 4.05],
    [96.12, -179.99, 6.54, 4.85],
    [106.73, -189.36, 5.04, 4.56],
    [111.34, -193.15, 5.6, 5.16],
  ]
  ribbon(k, rounded([...hill, ...rows]), 'market')
  // Paired, diagonally ribbed covers on the market side of the kerb.
  for (const t of [0.45, 0.496]) cover(k, [82.97, -173.33], [96.12, -179.99], t, 2.44, 0.051)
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
  // w13864148. The display plinths project 0.33 m and 0.17 m respectively.
  for (const { a, quad } of sections(k, [
    [95.89, -212.86, 0, 0],
    [98.18, -204.62, 0, 0],
    [100.86, -197.795, 0, 0],
  ])) {
    const outer = a.along === 0 ? -0.646 : -0.497
    quad(outer, 0, 0.013, 'setts:#b9b19e', 0.013, -0.497, 0, 1.254)
  }
  const mary: Row[] = line('w147493298').map(([x, z]) => [x, z, 4.1, 5.14])
  // Keep the flagstones out of the fan of granite at Senate House Hill.
  // The south return rounds the base of the Richardson lamp at 28, -165.6.
  mary.unshift([27.16, -169.08, 4.4, 4.62])
  mary[mary.length - 1] = [82.97, -173.33, 3.98, 4.86]
  ribbon(k, rounded(mary), 'mary')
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
      [...petty[2], 5.14, 5.38],
    ]),
    'petty'
  )
}
