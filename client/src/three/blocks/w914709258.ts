import type { Kit } from '../kit'
import { pane, panel, quad, reveal, shelf, slats, wall, type Point } from '../regional/eddingtonElevations'
import { forecourt, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// dRMM. Council sections 2.11–2.15 and 8.31 distinguish the elongated
// Lignacite blocks, the rusticated north end and the chromatic glass court.
// The 2022–25 photographs show rotating chamfers, a rounded south-east
// turn and a pleated soffit above the terrace balustrade.
// https://democracy.cambridge.gov.uk/documents/s45818/190156finalreport.pdf#page=6
// https://democracy.cambridge.gov.uk/documents/s45807/190156FUL%20-%20Appendix%20-%20Quality%20Panel%20Report.pdf#page=6
// https://www.cambridge2000.com/cambridge2000/html/2022/P3260193o.html
// https://drmmstudio.com/project/turing-locke-hotel/
// https://architecturetoday.co.uk/eddington-hotel-drmm-cambridge/
// https://eddington-cambridge.co.uk/wp-content/uploads/NWC.07_Design-and-Access-Statement_September-2025_P00_part_2.pdf#page=2
// https://www.google.com/maps/@52.2191798,0.0881356,24a,75y,230.1h,104.02t/data=!3m7!1e1!3m5!1sxKl1wXnUrzuH-sQj2P89Sw!2e0
// https://www.hyatt.com/hyatt-centric/en-US/stnct-hyatt-centric-cambridge/hotel-info
// https://democracy.cambridge.gov.uk/documents/s45818/190156finalreport.pdf#page=27
const rose = 'stock:#ddcad3'
const split = 'stock:#bc9893'
const bronze = 'metal:#554941'
const steel = 'metal:#a8a8a4'
const dark = 'metal:#333739'
const concrete = 'portland:#e6ded1'
const datum = 3.94,
  south = 2.84,
  east = 1.52
const floors = [4.59, 7.561, 10.532]
const rise = 2.971

// The outer fascia zigzags. The underside has four shallow folded diamonds
// on the street side, each picking up the light at a different angle.
function canopy(k: Kit, edge: number, h: number) {
  const x = edge - 28.94,
    span = 30.807,
    step = span / 4
  function corner(i: number, j: number): Point {
    return [x + i * step, h + 2.485 + ((i + j) % 2 ? 0 : 0.815), 4.615 - 7.075 * j]
  }
  const underside = ([x, y, z]: Point): Point => [x, y - 0.123, z]
  function facet(a: Point, b: Point, c: Point) {
    k.tri(a, b, c, 'metal:#b7bfbe')
    const trim = a[0] === b[0] ? '#e4dfd4' : '#fffdf3'
    // Narrow aluminium soffit boards run to the diagonal valley.
    slats(k, underside(a), underside(c), underside(b), null, 19, trim, 0.244)
    // One hairline joint per shared seam.
    if (a[0] > c[0]) return
    const p = underside(a),
      q = underside(c)
    quad(k, p, q, [q[0] + 0.039, q[1] - 0.019, q[2]], [p[0] + 0.039, p[1] - 0.019, p[2]], '#aba69c')
  }
  function fascia(a: Point, b: Point) {
    quad(k, a, underside(a), underside(b), b, 'metal:#e2e2dc')
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const a = corner(i, j),
        b = corner(i + 1, j),
        c = corner(i + 1, j + 1),
        d = corner(i, j + 1)
      if ((i + j) % 2) {
        facet(b, c, d)
        facet(d, a, b)
      } else {
        facet(a, b, c)
        facet(c, d, a)
      }
      if (!j) fascia(a, b)
      else fascia(c, d)
      if (!i) fascia(d, a)
      if (i === 3) fascia(b, c)
    }
  for (let i = 0; i < 4; i++) {
    const [u, y, z] = corner(i, 1)
    const a = y - h - 0.105
    k.box(u, h + a / 2, z, 0.145, a, 0.181, steel)
    for (const s of [-1, 1]) {
      if (i === 0 && s === -1) continue
      const dx = 1.801 * s,
        base = h + 0.973
      const dy = y - 0.114 + ((corner(i + s, 1)[1] - y) * Math.abs(dx)) / step - base
      k.box(u + dx / 2, base + dy / 2, z, Math.hypot(dx, dy), 0.083, 0.112, steel, 0, 0, Math.atan2(dy, dx))
    }
  }
  const last = edge - 1.539
  const support = corner(4, 1)[1] - h - 0.113 + (0.815 * (x + span - last)) / step
  k.box(last, h + support / 2, corner(4, 1)[2], 0.145, support + 0.028, 0.181, steel)
  // The east rail returns behind the round corner. The south balustrade
  // follows the four drops in the brick parapet below.
  wall(k, edge - 0.487, 1.946, edge - 0.487, -9.479, h + 0.324, h + 0.384, dark)
  for (let i = 0; i < 47; i++) {
    const z = 1.907 - i * 0.243
    wall(k, edge - 0.487, z, edge - 0.487, z - 0.028, h - 0.018, h + 0.324, bronze)
  }
}

// The 327 room windows share the same glass instance batch. Preserve the
// stepped reflections by holding the drawn curtain just in front of the
// darker inner pane and behind the metal transom.
function sash(k: Kit, x: number, y: number, z: number, w: number, t: number, index: number) {
  const b = y - t / 2
  const glass = ['glass:#6d787c', 'glass:#626b6c', 'glass:#7d847f', 'glass:#556169', 'glass:#949697']
  pane(k, x, y - 0.027, z, w - 0.117, t - 0.206, glass[index % 5])
  const s = index % 2 ? 1 : -1
  const cloth = (w - 0.152) * [0.24, 0.71, 0.38, 0.13, 0.47, 0.21, 0.86][index % 7]
  const edge = x + s * (w / 2 - 0.074)
  const tint = ['glass:#a29e94', 'glass:#b2b1ad', 'glass:#888b89', 'glass:#8a8d88'][index % 4]
  if (cloth > 0.366) {
    pane(k, edge - (s * cloth) / 2, y - 0.026, z + 0.018, cloth, t - 0.231, tint)
    if (cloth > 0.74) pane(k, edge - s * cloth * 0.68, y - 0.026, z + 0.028, 0.021, t - 0.24, 'glass:#7e7f80')
  }
  panel(k, x, b + t * 0.392, z + 0.041, w, 0.069, bronze)
}

// On each floor the bay extends from the back of one sloped reveal
// through a flush pier to the next. The upper and lower storeys share a
// handing. The middle swaps both the wide jamb and the projecting pier.
function bays(k: Kit, start: number, end: number, h: number, n: number, z: number) {
  const pitch = (end - start) / n,
    window = pitch * 0.393
  function brick(x: number, X: number, b: number, t: number, depth = z) {
    if (X - x > 0.001) wall(k, x, depth, X, depth, b, t, rose, x * 0.537, 0.537)
  }
  const low = z === south ? h - 0.325 : h
  panel(k, (start + end) / 2, (datum + low) / 2, z - 0.441, end - start, low - datum, dark)
  for (const [j, b] of floors.entries()) {
    const reversed = j === 1
    const t = b + rise
    let last = start
    for (let i = 0; i < n; i++) {
      const x = start + (i + (reversed ? 0.728 : 0.272)) * pitch
      const l = x - window / 2,
        r = x + window / 2,
        back = z - 0.372
      const L = Math.max(start + 0.028, l - (reversed ? 0.031 : 0.653))
      const R = Math.min(end - 0.028, r + (reversed ? 0.653 : 0.031))
      brick(last, L, b, t)
      wall(k, L, z, l, back, b, t, rose, L * 0.537, 0.537)
      wall(k, r, back, R, z, b, t, rose, (R - Math.hypot(R - r, z - back)) * 0.537, 0.537)
      sash(k, x, b + rise / 2, back + 0.013, window, rise, i + 9 * j)
      const width = R - L,
        u = (R + L) / 2
      k.box(u, b + 0.016, (back + z + 0.044) / 2, width + 0.025, 0.046, z - back + 0.07, bronze)
      shelf(k, u, t - 0.021, width, back - 0.013, z + 0.013, 'metal:#625550')
      panel(k, u, t - 0.03, z + 0.018, width + 0.025, 0.047, dark)
      last = R
    }
    brick(last, end, b, t)
  }
  // Project the lower and upper collar over alternate sections of the
  // brick face. The return edges carry the long bond round the fold.
  for (const [b, t] of [
    [datum, floors[0]],
    [floors[2] + rise, h],
  ]) {
    const back = z - 0.126,
      paired = b !== datum && z === south
    // dRMM's south photograph shows one projecting crest over each
    // pair of rooms. The four gaps under the folded roof admit a rail.
    if (paired) {
      const terrace = end - 8 * pitch
      brick(start, terrace, b, t, back)
      brick(terrace, end, b, low, back)
      shelf(k, (start + terrace) / 2, t + 0.012, terrace - start, 0, back, bronze)
      shelf(k, (terrace + end) / 2, low + 0.012, end - terrace, 0, back, bronze)
    } else brick(start, end, b, t, back)
    for (let i = 0; i < n; i += paired ? 2 : 1) {
      const l = start + i * pitch,
        x = l + (paired ? 0.904 : 0.452) * pitch,
        X = l + (paired ? 2 : 0.971) * pitch
      wall(k, x, back, x, z, b, t, rose, x * 0.537)
      brick(x, X, b, t)
      wall(k, X, z, X, back, b, t, rose, X * 0.537)
      shelf(k, (x + X) / 2, t, X - x, back, z, bronze)
      if (b === datum) shelf(k, (x + X) / 2, b, X - x, back, z, 'metal:#8a8178')
      if (paired) {
        panel(k, (x + X) / 2, t, z + 0.014, X - x, 0.07, bronze)
        const rail = i >= n - 8
        panel(k, (l + x) / 2, rail ? low : t, back + 0.013, x - l, 0.07, bronze)
        if (rail) {
          panel(k, (l + x) / 2, h + 0.061, back - 0.081, x - l, 0.054, dark)
          for (let j = 0; j < 28; j++)
            panel(k, l + ((j + 0.5) * (x - l)) / 28, h - 0.147, back - 0.089, 0.034, 0.406, dark)
        }
      }
    }
    if (b === datum) shelf(k, (start + end) / 2, b, end - start, 0, back, 'metal:#857d74')
    else if (!paired) shelf(k, (start + end) / 2, t + 0.012, end - start, 0, back, bronze)
  }
  if (z !== south) panel(k, (start + end) / 2, h, z + 0.014, end - start, 0.07, bronze)
}

// A rounded stack of banded brick specials centred on the end of the
// recessed ground floor. Carry the soffit all the way to the east return.
// Use a short straight extension to absorb the small change in street yaw.
function bend(k: Kit, x: number, h: number) {
  const d = south - east
  function point(i: number, offset = 0) {
    const a = (i * Math.PI) / 20
    const r = east + offset
    return i === 11 ? [x + east, -0.018] : [x + r * Math.sin(a), d + r * Math.cos(a)]
  }
  let u = x * 0.537
  for (let i = 0; i < 11; i++) {
    const [a, b] = point(i),
      [c, e] = point(i + 1)
    wall(k, a, b, c, e, datum, h, rose, u, 0.537)
    u += Math.hypot(a - c, b - e) * 0.537
    k.tri([x, datum, 0], [a, datum, b], [c, datum, e], 'metal:#857d74')
    k.tri([x, h, 0], [c, h, e], [a, h, b], bronze)
    // Each projecting course has a shaded underside that runs back to
    // the wall, tapering out where the turn meets the avenue elevation.
    const [A, B] = point(i, 0.067),
      [C, E] = point(i + 1, 0.067)
    for (let j = 0; j < 44; j++) {
      const y = 4.633 + j * 0.2
      // Use the diagonal to A so both facets still stand proud as the
      // final corner C returns to the underlying masonry.
      quad(k, [c, y, e], [C, y + 0.054, E], [A, y + 0.054, B], [a, y, b], '#644941')
    }
    for (const y of [...floors, h]) wall(k, A, B, C, E, y - 0.022, y + 0.036, bronze)
  }
}

// The northern bays switch to vertical recesses in darker rusticated
// blockwork. No new street entrance is implied on the adjoining frontage.
function returnBays(k: Kit, w: number, h: number, n: number, z: number, juliets = false) {
  const pitch = w / n,
    back = z - 0.218
  wall(k, -w / 2, back, w / 2, back, datum, h, split, 0, 0.536)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * pitch,
      opening = pitch * 0.437
    panel(k, x, (floors[0] + h - 0.91) / 2, back + 0.021, opening, h - 0.91 - floors[0], dark)
    for (const s of [-1, 1]) {
      const edge = x + (s * opening) / 2
      const a = s > 0 ? edge : x - pitch / 2,
        b = s > 0 ? x + pitch / 2 : edge
      wall(k, a, z, b, z, datum, h, split, 0.531 * a, 0.531)
      wall(k, edge, z, edge, back, datum, h, 'stock:#996e64', 0, 0.54)
    }
    for (const [j, b] of floors.entries()) {
      sash(k, x, b + rise / 2, back + 0.033, opening, rise - 0.184, j * 11 + i)
      k.box(x, b + 0.046, (z + back + 0.045) / 2, opening + 0.01, 0.137, z + 0.057 - back, bronze)
      if (juliets) {
        panel(k, x, b + 1.143, z - 0.04, opening, 0.045, bronze)
        for (let m = 0; m < 11; m++)
          panel(k, x + ((m - 5) * opening) / 11, b + 0.621, z - 0.049, 0.024, 1.03, dark)
      }
    }
    panel(k, x, h - 0.452, z, opening, 0.901, split)
    shelf(k, x, h - 0.91, opening, back, z, bronze)
  }
  panel(k, 0, h, z + 0.016, w, 0.092, bronze)
  for (const y of [datum, h + 0.012]) shelf(k, 0, y, w, 0, z, bronze)
}

// Council report 8.34 and the north-west view on sheet 6 show the
// expanded aluminium screen along part of Ryle Yard. The ramp behind it
// and the continuation into Turing Locke are outside this footprint.
function yard(k: Kit, w: number, h: number, screen: boolean) {
  const n = Math.round(w / 3.57),
    pitch = w / n,
    left = -w / 2
  returnBays(k, w, h, n, 0.284, screen)
  panel(k, 0, 1.914, 0.027, w, 4.03, split)
  for (let i = 0; i < n; i++) {
    const x = left + (i + 0.5) * pitch
    if (screen && i < 6) continue
    panel(k, x, 1.964, 0.058, 1.867, 2.924, dark)
    pane(k, x, 1.948, 0.097, 1.72, 2.753, 'glass:#546260')
    reveal(k, x, 1.964, 1.86, 2.924, 0.057, 0.214, bronze)
    panel(k, x, 1.49, 0.145, 1.726, 0.041, dark)
  }
  if (!screen) return
  for (let i = 0; i < 3; i++) {
    const x = left + (2 * i + 1) * pitch,
      a = x - pitch + 0.239,
      b = x + pitch - 0.239
    panel(k, x, 1.884, 0.062, b - a, 3.72, '#383c39')
    reveal(k, x, 1.884, b - a, 3.72, 0.057, 0.218, bronze)
    for (const s of [-1, 1]) {
      const y = 1.88 - s * 1.841,
        z = 0.112 + s * 0.006
      for (let u = a - 1.95; u < b - 0.046; u += 0.171) {
        const l = Math.max(u, a),
          r = Math.min(u + 2.03, b - 0.024)
        const rise = (t: number) => y + ((t - u) * s * 3.682) / 2.03
        quad(k, [l, rise(l), z], [l + 0.024, rise(l), z], [r + 0.024, rise(r), z], [r, rise(r), z], '#777f79')
      }
    }
    for (let m = -2; m <= 2; m++) panel(k, x + (m * (b - a)) / 6, 1.884, 0.15, 0.039, 3.724, bronze)
    panel(k, x, 3.686, 0.164, b - a, 0.113, dark)
  }
}

// Lobby and dining room glimpses behind the plate glass. The dark centre
// screen under the southern canopy remains closed at the mapped route.
function arcade(k: Kit, w: number, depth: number, n: number) {
  const market = depth === south
  const start = -w / 2 - (market ? 0 : 0.246),
    end = w / 2 - (market ? east - 0.244 : 0)
  const pitch = (end - start) / (n * 2),
    mid = (end + start) / 2
  panel(k, mid, 1.935, 0.026, end - start, 4.026, dark)
  k.box(mid, 2.071, 0.236, end - start - 0.035, 3.748, 0.022, 'plateGlass:#9ebdca')
  for (let i = 0; i < n * 2; i++) {
    const x = start + (i + 0.5) * pitch
    const recessed = market ? Math.abs(x + 3.23) < 11.1 : Math.abs(x - 7) < 5.6
    const tint = recessed
      ? 'glass:#223636'
      : ['glass:#53574f', 'glass:#455151', 'glass:#727571', 'glass:#5b625a'][i % 4]
    pane(k, x, 2.047, 0.059, pitch - 0.037, 3.707, tint)
    if (!recessed) {
      if (i % 6 < 3) {
        const edge = x - pitch / 2 + 0.198
        for (let j = 0; j < 5; j++)
          panel(k, edge + j * 0.099, 2.084, 0.094, 0.073, 3.498, j % 2 ? '#68675a' : '#868675')
      } else {
        panel(k, x, 0.647, 0.093, pitch - 0.066, 0.793, '#594b3f')
        panel(k, x, 1.053, 0.127, pitch - 0.062, 0.057, '#a48c6d')
        if (i % 3 === 0) pendant(k, x, 2.647)
      }
      if ((market && i >= 26) || (!market && i <= 4)) {
        // Dining room glazing wraps the corner. Pendant groups and the
        // back of the banquette sit behind the low silver sill.
        for (const s of [-1, 1]) pendant(k, x + s * 0.499, 2.515 + ((i + s) % 3) * 0.121)
        panel(k, x, 0.737, 0.148, pitch - 0.031, 0.274, '#493f36')
        panel(k, x, 0.861, 0.163, pitch - 0.032, 0.035, '#9e8057')
        panel(k, x, 0.541, 0.183, pitch - 0.031, 0.135, '#917257')
        shelf(k, x, 0.605, pitch - 0.031, 0.109, 0.185, '#ac8552')
      }
    } else {
      // Deep shade at the arcade and the reflected column line.
      panel(k, x, 2.837, 0.081, pitch - 0.041, 1.885, '#2a3131')
      if (i % 3 === 1) panel(k, x, 2.041, 0.106, 0.172, 3.575, '#797666')
    }
    const edge = x - pitch / 2
    k.box(edge, 2.087, 0.155, 0.058, 3.746, 0.224, dark)
    if (i % 4 === 1) {
      const u = w * ((i + 0.5) / (2 * n) - 0.5)
      k.cyl(u, (datum - 0.051) / 2, depth - 0.441, 0.199, 0.199, datum + 0.051, concrete, 12)
    }
  }
  k.box(mid, 0.106, 0.146, end - start, 0.298, 0.297, bronze)
  panel(k, mid, 0.269, 0.295, end - start, 0.054, steel)
  k.box(mid, 3.864, 0.199, end - start - 0.063, 0.138, 0.257, dark)
  // Standing joints between the soffit boards.
  const y = datum - 0.014
  slats(
    k,
    [start, y, 0.294],
    [end, y, 0.294],
    [end, y, depth - 0.15],
    [start, y, depth - 0.15],
    n * 10,
    '#8e877b'
  )
  forecourt(k, -w / 2, w / 2, depth)
}

function pendant(k: Kit, x: number, y: number) {
  panel(k, x, (y + 3.819) / 2, 0.113, 0.018, 3.819 - y, '#544940')
  panel(k, x, y + 0.11, 0.128, 0.063, 0.078, bronze)
  const rim = (i: number): Point => [
    x + 0.112 * Math.cos((i * Math.PI) / 4),
    y + 0.114 * Math.sin((i * Math.PI) / 4),
    0.142,
  ]
  for (let i = 0; i < 8; i++) k.tri([x, y, 0.142], rim(i), rim(i + 1), i < 4 ? '!#d7a368' : '!#f6ddad')
}

function lobby(k: Kit, x: number) {
  const timber = ['#8c6649', '#86634c', '#936f52', '#79543d']
  panel(k, x, 1.933, 0.346, 5.779, 4.013, '#4f3929')
  for (const s of [-1, 1]) {
    const u = x + s * 0.676
    panel(k, u, 1.521, 0.382, 1.281, 3.112, '#a97e58')
    pane(k, u, 1.595, 0.417, 1.069, 2.698, 'glass:#42555c')
    panel(k, u - s * 0.43, 1.62, 0.44, 0.039, 2.616, '#86765c')
    panel(k, u, 0.141, 0.458, 1.218, 0.132, bronze)
    pane(k, x + s * 1.812, 1.789, 0.409, 0.824, 3.316, 'glass:#546365')
    for (let i = 0; i < 7; i++) panel(k, x + s * (1.46 + 0.118 * i), 1.788, 0.441, 0.041, 3.208, '#5e5c4e')
    const handle = x + s * 0.164
    k.box(handle, 1.254, 0.55, 0.048, 1.294, 0.047, 'metal:#ddc097')
    for (const y of [0.758, 1.75]) k.box(handle, y, 0.494, 0.038, 0.037, 0.118, 'metal:#ba9566')
    // Staved returns to the timber portal, within the old column line.
    const side = x + s * 2.265
    wall(k, side, 1.519, side, 0.319, 0, 3.589, '#735341')
    wall(k, x + s * 2.817, 1.519, x + s * 2.817, 0.294, 0, 3.589, '#705440')
    panel(k, x + s * 2.541, 1.782, 1.519, 0.554, 3.616, '#453129')
    for (let i = 0; i < 8; i++) {
      panel(k, side + s * (0.039 + i * 0.068), 1.778, 1.539, 0.048, 3.619, timber[i % 4])
      const z = 0.357 + i * 0.147
      wall(k, side - s * 0.014, z, side - s * 0.014, z + 0.126, 0, 3.552, timber[i % 4])
    }
  }
  pane(k, x, 3.297, 0.398, 2.647, 0.345, 'glass:#536167')
  shelf(k, x, 3.442, 5.814, 0.344, 2.814, '#765947')
  for (let i = 0; i < 36; i++) shelf(k, x + (i - 17.5) * 0.16, 3.427, 0.133, 0.347, 2.804, timber[i % 4])
  for (const s of [-1, 1]) wall(k, x + s * 2.908, 0.341, x + s * 2.908, 2.819, 3.44, 3.968, '#815b42')
  shelf(k, x, 3.968, 5.814, 0.344, 2.818, bronze)
  panel(k, x, 3.704, 2.818, 5.821, 0.532, '#78543d')
  panel(k, x, 3.484, 2.831, 5.819, 0.032, '#ab8365')
  k.sign(x, 3.709, 2.842, 5.19, 0.382, 'HYATT CENTRIC CAMBRIDGE', 'transparent', '#fff2de', 0, {
    font: 'Arial,sans-serif',
    weight: 500,
    height: 0.738,
    tracking: 0.092,
    raised: true,
    border: false,
  })
}

function court(k: Kit, w: number, h: number) {
  if (w < 2) {
    panel(k, 0, h / 2, 0.025, w, h, '#c7c8c3')
    return
  }
  panel(k, 0, (h + datum) / 2, 0.022, w, h - datum, '#dfe8e2')
  // The courtyard returns are shaded by the white rainscreen. Model
  // the column line as engaged piers to keep the passage closed.
  panel(k, 0, 1.952, 0.024, w, 4.003, dark)
  shelf(k, 0, datum, w, 0.028, 0.29, steel)
  panel(k, 0, datum + 0.278, 0.294, w, 0.56, '#dbe5dd')
  shelf(k, 0, datum + 0.558, w, 0.021, 0.295, steel)
  panel(k, 0, 0.089, 0.212, w, 0.251, steel)
  const n = Math.round(w / 3.524),
    pitch = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * pitch
    panel(k, x, (h - 0.909 + datum) / 2, 0.037, 1.416, h - 0.909 - datum, dark)
    for (const s of [-1, 1]) {
      panel(k, x + s * 0.738, (h + datum) / 2, 0.056, 0.019, h - datum - 0.345, '#707579')
      wall(k, x + s * 0.71, 0.038, x + s * 0.71, 0.109, datum, h - 0.716, steel)
      const u = x + s * pitch * 0.25
      pane(k, u, 2.036, 0.073, pitch * 0.5 - 0.058, 3.68, i % 3 ? 'glass:#4e6263' : 'glass:#6d766f')
      panel(k, u + s * 0.621, 2.036, 0.096, 0.318, 3.643, i % 2 ? '#62645a' : '#7d8071')
    }
    panel(k, x, 0.539, 0.118, pitch - 0.093, 0.645, '#484b43')
    if (i % 2) k.cyl(x, (datum - 0.051) / 2, 0.064, 0.178, 0.178, datum + 0.051, concrete, 12)
    for (const [j, b] of floors.entries()) {
      sash(k, x, b + rise / 2 - 0.026, 0.071, 1.348, rise - 0.214, i + j * 3)
      slats(
        k,
        [x - 0.67, b, 0.118],
        [x - 0.67, b + 0.15, 0.118],
        [x + 0.67, b + 0.15, 0.118],
        [x + 0.67, b, 0.118],
        3,
        '#acaea9',
        0.14
      )
    }
    panel(k, x + pitch / 2 - 0.023, (h + datum) / 2, 0.056, 0.014, h - datum, '#828584')
  }
  for (const b of floors.slice(1)) panel(k, 0, b - 0.021, 0.047, w, 0.181, '#d6dedd')
  for (let i = 1; i < 10; i++) panel(k, 0, datum - 0.128 + i * 1.011, 0.035, w, 0.027, '#808884')
  panel(k, 0, h - 0.119, 0.057, w, 0.238, '#d3d8d6')
  k.box(0, h, 0.058, w + 0.047, 0.088, 0.224, steel)
}
const model: BuildingDetail = {
  id: 'w914709258',
  name: 'Hyatt Centric Cambridge',
  aliases: ['37 Eddington Avenue', 'Hyatt Centric'],
  view: [-2037, -1622, -2049, -1652.42, 7],
  wall: rose,
  roof: 'metal:#8f8d87',
  eaves: 14.36,
  roofRise: 0,
  // Keep the pillars on the footprint and recess the lower glazing.
  // The covered route to the court is closed in the collision map.
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z]) => {
        if (near([x, z], -2084.6, -1651.5)) return [-2084.684, -1654.34]
        if (near([x, z], -2026.4, -1653)) return [-2028.01, -1655.8]
        if (near([x, z], -2029.1, -1738.7)) return [-2030.62, -1738.66]
        return [x, z]
      }),
    }
  },
  facade(k, { a, w, h }) {
    if (near(a, -2084.684, -1654.34)) {
      k.at(0.76, 0, 0, 0, () => {
        const span = w + 1.52,
          turn = span / 2 - east
        bays(k, -span / 2, turn, h, 16, south)
        wall(k, -span / 2, 0, -span / 2, south, datum, h, rose, 0, 0.537)
        bend(k, turn, h)
        arcade(k, span, south, 16)
        canopy(k, span / 2, h)
      })
    } else if (near(a, -2028.01, -1655.8)) {
      const splitAt = w * (17 / 23 - 0.5)
      bays(k, -w / 2, splitAt, h, 17, east)
      k.at((splitAt + w / 2) / 2, 0, 0, 0, () => returnBays(k, w / 2 - splitAt, h, 6, east))
      wall(k, w / 2, east, w / 2, 0, datum, h, split)
      arcade(k, w, east, 23)
      lobby(k, -w / 4)
      k.at(0, 0, 1.52, 0, () => forecourt(k, -w / 2, w / 2, 5.479))
    } else if (
      near(a, -2042.1, -1738.5) ||
      near(a, -2039.6, -1667.7) ||
      near(a, -2067.6, -1666.6) ||
      near(a, -2068.9, -1666.6)
    )
      court(k, w, h)
    // Leave the two party walls against w1064072659 unfenestrated.
    else if (near(a, -2091.6, -1737.3)) yard(k, w, h, true)
    else if (near(a, -2090.2, -1691.4) || near(a, -2081.4, -1691.6)) yard(k, w, h, false)
    return true
  },
}
export default model
