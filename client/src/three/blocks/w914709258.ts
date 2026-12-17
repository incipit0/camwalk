import type { Kit } from '../kit'
import { forecourt, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// dRMM's southern hotel, seen from the Ridgeway on 26 March 2022.
// The two outer street fronts have chamfered bays. The courtyard has
// pale panel cladding. The entrance addresses the avenue to the east.
// https://www.cambridge2000.com/cambridge2000/html/2022/P3260193o.html
// https://drmmstudio.com/project/turing-locke-hotel/
// https://democracy.cambridge.gov.uk/documents/s45818/190156finalreport.pdf#page=6
// https://www.hyatt.com/hyatt-centric/en-US/stnct-hyatt-centric-cambridge/hotel-info
const rose = 'stock:#c19383'
const bronze = 'metal:#4d4541'
const steel = 'metal:#a8a8a4'
const dark = 'metal:#333739'
const concrete = 'portland:#d2c6b2'
type Point = [number, number, number]

// Folded plate, with a high point over the south-east corner. Both the
// dark soffit and the silver weathering face show from the square.
function canopy(k: Kit, edge: number, h: number) {
  const x = edge - 28.9
  function corner(i: number, j: number): Point {
    return [x + i * 7.04, h + 2.48 + ((i + j) % 2 ? 0 : 0.94), 1.27 - 6.34 * j]
  }
  const underside = ([x, y, z]: Point): Point => [x, y - 0.117, z]
  function panel(a: Point, b: Point, c: Point) {
    k.tri(a, b, c, 'metal:#b7bfbe')
    k.tri(underside(a), underside(c), underside(b), 'metal:#807972')
  }
  function fascia(a: Point, b: Point) {
    k.tri(a, underside(a), b, steel)
    k.tri(underside(a), underside(b), b, steel)
  }
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      const a = corner(i, j),
        b = corner(i + 1, j),
        c = corner(i + 1, j + 1),
        d = corner(i, j + 1)
      panel(a, b, c)
      panel(a, c, d)
      if (!j) fascia(a, b)
      if (j === 1) fascia(c, d)
      if (!i) fascia(d, a)
      if (i === 3) fascia(b, c)
    }
  }
  for (let i = 0; i <= 4; i++) {
    const [u, y] = corner(i, 1)
    const height = y - h - 0.053
    k.cyl(u, h + height / 2, -5.07, 0.11, 0.11, height, steel, 10)
    if (i % 2) {
      k.rod(u, h + 0.14, -5.07, u - 3.1, h + 2.971, -5.07, 0.074, steel)
      k.rod(u, h + 0.14, -5.07, u + 3.1, h + 2.971, -5.07, 0.074, steel)
    }
  }
  k.box(x + 14, h + 0.51, -0.94, 28.13, 1.041, 0.087, 'glass:#86928e')
  k.box(x + 14, h + 1.039, -0.94, 28.19, 0.046, 0.111, bronze)
}

function rooms(k: Kit, w: number, h: number, n: number, projection: number) {
  const pitch = w / n,
    step = (h - 3.94) / 3
  if (projection) {
    k.box(0, (3.94 + h) / 2, projection / 2, w, h - 3.94, projection, rose)
    k.box(0, 3.951, projection / 2, w, 0.083, projection + 0.064, 'metal:#696159')
  }
  k.at(0, 0, projection, 0, () => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pitch - w / 2
      for (let floor = 0; floor < 3; floor++) {
        const y = 3.94 + (floor + 0.5) * step
        const forward = (i + floor) % 2 === 0
        const z = forward ? 0.181 : 0.026
        const u = x + (floor === 1 ? -0.688 : 0.688)
        if (forward) k.box(x, y, 0.067, pitch - 0.031, step - 0.024, 0.211, 'stock:#c99787')
        k.box(u, y, z, 1.477, 2.893, 0.077, bronze)
        k.box(u, y, z + 0.06, 1.328, 2.74, 0.056, i % 4 ? 'glass:#7f8790' : 'glass:#968f87')
        k.box(u, y - 0.296, z + 0.092, 1.352, 0.063, 0.049, dark)
        k.box(u, y - 1.423, z + 0.106, 1.617, 0.058, 0.217, bronze)
        const s = floor === 1 ? 1 : -1
        k.box(u + s * 0.856, y, z + 0.082, 0.391, 2.922, 0.098, rose, 0, s * 0.541)
        k.box(u, y + 1.461, z + 0.083, 1.65, 0.087, 0.282, 'stock:#996e60')
      }
    }
    k.box(0, h, 0.045, w, 0.092, 0.353, bronze)
  })
}

function arcade(k: Kit, w: number, depth: number, n: number) {
  k.box(0, 1.964, 0.034, w, 4.057, 0.128, dark)
  for (let i = 0; i < n * 2; i++) {
    const pitch = w / (2 * n)
    const x = (i + 0.5) * pitch - w / 2
    k.box(x, 1.985, 0.1, pitch - 0.061, 3.773, 0.065, 'glass:#495854')
    if (i % 4 === 1) k.cyl(x, 1.953, depth - 0.441, 0.219, 0.219, 4.042, concrete, 12)
  }
  k.box(0, 0.103, 0.127, w, 0.301, 0.283, bronze)
  forecourt(k, -w / 2, w / 2, depth)
}

function lobby(k: Kit, x: number) {
  k.box(x, 1.964, 0.237, 5.79, 3.994, 0.262, '#644131')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.676, 1.512, 0.394, 1.251, 2.983, 0.135, 'glass:#415963')
    k.box(x + s * 1.836, 1.64, 0.386, 0.844, 3.261, 0.12, 'glass:#556973')
    k.cyl(x + s * 0.162, 1.264, 0.533, 0.027, 0.027, 1.361, 'metal:#d6b37f', 8)
    k.box(x + s * 2.524, 1.913, 0.827, 0.491, 3.868, 1.349, '#995d3f')
  }
  k.box(x, 3.721, 1.526, 5.81, 0.53, 2.593, '#976345')
  k.sign(x, 3.704, 2.837, 4.753, 0.423, 'HYATT CENTRIC', 'transparent', '#ffeed4', 0, {
    font: 'Arial,sans-serif',
    weight: 500,
    height: 0.802,
    tracking: 0.149,
  })
}

function court(k: Kit, w: number, h: number) {
  k.box(0, h / 2, 0.029, w, h, 0.104, '#dce0d9')
  const n = Math.round(w / 3.524)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w
    k.box(x, h / 2, 0.091, 1.338, h - 0.518, 0.079, 'glass:#8fa5ad')
    for (const y of [3.947, 7.411, 10.873]) k.box(x, y, 0.146, 1.36, 0.331, 0.077, steel)
  }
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
        const span = w + 1.52
        rooms(k, span, h, 16, 2.84)
        arcade(k, span, 2.84, 16)
        canopy(k, span / 2, h)
      })
    } else if (near(a, -2028.01, -1655.8)) {
      rooms(k, w, h, 23, 1.52)
      arcade(k, w, 1.52, 23)
      lobby(k, -w / 4)
      k.at(0, 0, 1.52, 0, () => forecourt(k, -w / 2, w / 2, 5.479))
    } else if (near(a, -2042.1, -1738.5) || near(a, -2039.6, -1667.7) || near(a, -2068.9, -1666.6))
      court(k, w, h)
    else if (w > 20) {
      rooms(k, w, h, Math.round(w / 3.57), 0)
      k.box(0, 1.947, 0.028, w, 3.95, 0.098, 'stock:#a38073')
      for (let x = -w / 2 + 2.12; x < w / 2 - 1; x += 3.78)
        k.box(x, 1.926, 0.084, 1.763, 2.761, 0.116, 'glass:#5a6064')
    }
    return true
  },
}
export default model
