import type { Kit } from '../kit'
import { glazing, oak, roundWindow, satin, soldierBand, stock } from '../regional/eddington'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// MUMA ground plan and main hall sections, May 2018, and the completed
// entrance terrace photographed from Community Square on 25 June 2018.
// https://www.gooood.cn/the-community-centre-and-nursery-of-university-of-cambridge-by-muma.htm
// https://www.cambridge2000.com/cambridge2000/html/2018/P62514700m.html
// https://architecturetoday.co.uk/storeys-fields-forever/
const stone = 'portland:#ddd4c1'
const top = 15.85

// Omitted headers at the two ends are open to the ventilation plenum.
// Draw the staggered shadows as faces rather than thousands of box instances.
function attic(k: Kit, w: number, end: boolean) {
  k.box(0, top - 0.215, 0.022, 0.43, w, 0.063, stock, 0, 0, Math.PI / 2)
  k.box(0, top, -0.048, w + 0.053, 0.07, 0.23, satin)
  const n = Math.floor((w - 0.7) / 0.45)
  for (let j = 0; j < 15; j++) {
    const y = 11.36 + j * 0.263
    for (let i = 0; i < n; i++) {
      const x = (i + (j % 2 ? 0.7 : 0.2) - n / 2) * 0.45
      const tint = end ? '#5c5045' : '#988771'
      k.tri([x, y, 0.023], [x + 0.149, y, 0.023], [x, y + 0.106, 0.023], tint)
      k.tri([x + 0.149, y, 0.023], [x + 0.149, y + 0.106, 0.023], [x, y + 0.106, 0.023], tint)
    }
  }
}

function hall(k: Kit, h: number) {
  const w = Math.hypot(22.5, 2.9),
    d = 12.06
  k.box(w / 2, (top + h) / 2 - 0.01, -d / 2, w, top - h + 0.02, d, stock)
  k.box(w / 2, top - 0.01, -d / 2, w - 0.24, 0.058, d - 0.23, 'metal:#82817c')
  for (const s of [0, 1]) {
    k.at(w / 2, 0, -s * d, s * Math.PI, () => {
      attic(k, w, false)
      glazing(k, 0, 9.04, w - 0.95, 3.75, 18)
      for (const y of [6.37, 6.83, 11.095])
        k.box(0, y, 0.016, 0.202, w, 0.055, 'stock:#d4c1a6', 0, 0, Math.PI / 2)
    })
  }
  k.at(0, 0, -d / 2, -Math.PI / 2, () => {
    attic(k, d, true)
    // The dark tall stair light and oak double doors sit towards the south.
    const x = d / 2 - 2.41
    glazing(k, x, 7.14, 2.46, 7.71, 1)
    k.box(x, 7.04, 0.176, 2.29, 0.045, 0.048, satin)
    k.box(x, 1.27, 0.047, 2.25, 2.58, 0.113, '#533c2c')
    for (const s of [-1, 1]) {
      k.box(x + s * 0.462, 1.164, 0.108, 0.91, 2.34, 0.067, oak)
      k.cyl(x + s * 0.138, 1.08, 0.202, 0.019, 0.019, 0.526, satin, 8)
      k.box(x + s * 1.083, 1.24, 0.114, 0.17, 2.49, 0.225, stock)
    }
    k.box(-2.36, 5.81, 0.078, 0.38, 10.58, 0.18, satin)
    k.box(-1.038, 0.36, 0.129, 5.95, 0.235, 0.29, stone)
  })
  k.at(w, 0, -d / 2, Math.PI / 2, () => {
    attic(k, d, true)
    glazing(k, 0, 1.73, d - 1.02, 3.51, 6)
  })
}

// The real five risers are represented by their nosings, flush for the
// walking surface. Both runs follow the endpoints of w623882027–044.
function terrace(k: Kit, w: number) {
  const l = -w / 2,
    r = w / 2
  function slab(x: number, u: number, z: number, v: number, tint: string) {
    const y = -0.011
    k.tri([x, y, z], [x, y, v], [u, y, v], tint)
    k.tri([x, y, z], [u, y, v], [u, y, z], tint)
  }
  slab(l, r, -0.94, 9.62, 'flags:#e4ddcf')
  for (let i = 0; i < 5; i++) {
    const edge = l - i * 0.346,
      front = 9.62 + i * 0.346
    for (const [a, b, tint] of [
      [0, 0.297, 'flags:#d2cbbf'],
      [0.297, 0.346, 'marking:#938b7e'],
    ] as const) {
      slab(edge - b, edge - a, 0, front, tint)
      slab(edge - 0.346, r, front + a, front + b, tint)
    }
  }
}

const model: BuildingDetail = {
  id: 'w501347128',
  name: "Storey's Field Centre",
  aliases: ['Storey’s Field Community Centre'],
  view: [-1995, -1623, -1977.35, -1638, 4.9],
  wall: stock,
  roof: 'metal:#8d8b80',
  eaves: 5.28,
  roofRise: 0,
  // Set the foyer glass behind the mapped line. Only the outermost
  // course of the stepped brick jamb meets the terrace.
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z]) =>
        near([x, z], -1994.7, -1650.4) || near([x, z], -1976.1, -1648) ? [x + 0.119, z - 0.922] : [x, z]
      ),
    }
  },
  extra(k, _b, h) {
    k.at(-1977.5, 0, -1637.2, -Math.atan2(2.9, 22.5), () => hall(k, h))
  },
  facade(k, { a, w, h }) {
    if (near(a, -1975.981, -1648.922) || near(a, -1955, -1634.3) || near(a, -1980.6, -1662.9)) return true
    if (near(a, -1977.5, -1637.2)) {
      // Long stone seat within a corbelled reveal beneath the south light.
      k.box(0, 1.35, 0.014, w - 1.82, 2.19, 0.056, 'stock:#bdab90')
      for (let i = 0; i < 4; i++) {
        const inset = 0.93 - 0.13 * i
        k.box(0, 2.38 + i * 0.093, 0.055 + i * 0.045, w - inset * 2, 0.102, 0.123, stock)
        for (const s of [-1, 1]) k.box(s * (w / 2 - inset), 1.28, 0.051 + i * 0.045, 0.14, 2.57, 0.111, stock)
      }
      k.box(0, 0.343, 0.146, w - 1.9, 0.235, 0.287, stone)
      for (let i = -3; i <= 3; i++) k.box(i * 2.63, 0.508, 0.139, 0.14, 0.13, 0.274, stone)
      return true
    }
    soldierBand(k, w, h)
    if (near(a, -1994.581, -1651.322)) {
      k.at(0, 0, 0.93, 0, () => terrace(k, w))
      glazing(k, -2.15, 1.714, 3.63, 3.49, 2)
      glazing(k, 5.14, 1.714, 6.63, 3.49, 4)
      for (const x of [-2.15, 5.14]) {
        k.box(x, 2.56, 0.179, x < 0 ? 3.5 : 6.5, 0.085, 0.064, satin)
        for (const s of [-1, 1]) k.cyl(x + s * 0.135, 1.22, 0.24, 0.025, 0.025, 0.81, satin, 8)
      }
      k.box(0, h - 0.95, 0.605, w, 1.841, 1.15, stock)
      for (let i = 0; i < 8; i++)
        k.box(-w / 2 + i * 0.176, 1.747, 0.64 - i * 0.074, 0.186, 3.501, 1.08 - i * 0.141, stock)
    } else if (near(a, -1992.9, -1664.4)) {
      glazing(k, 3.14, 2.176, 4.11, 2.551, 3)
      k.box(3.14, 2.683, 0.177, 4.01, 0.075, 0.069, satin)
      roundWindow(k, -0.781, 1.803, 0.342)
    } else if (near(a, -1953.4, -1646.3)) {
      roundWindow(k, 2.491, 2.758, 0.98)
      roundWindow(k, -4.21, 1.406, 1.21)
      k.box(-4.21, 0.745, 0.16, 1.719, 1.519, 0.068, 'glass:#425b62')
    } else if (near(a, -1971.3, -1659.8)) glazing(k, 0, 1.74, 6.21, 3.48, 4)
    return true
  },
}
export default model
