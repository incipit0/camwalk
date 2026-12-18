import type { Kit } from '../kit'
import { pale, recess, iron } from '../blocks/regionalDetails'
import { northArms, roundel } from './stationArms'
import { gault, hip, horizontal, panel, stone } from './stationJoinery'

type Point = [number, number, number]
const white = '#f1eee1'
const ink = '#272536'

// The public arcade and both carriage returns share these angles. Keep
// the soffit UVs in metres along each arch, independent of its radius.
export const archSegments = 18
const arc = Array.from({ length: archSegments + 1 }, (_, i) => {
  const angle = (i * Math.PI) / archSegments
  return [Math.cos(angle), Math.sin(angle)]
})

export function archProfile(x: number, y: number) {
  return (i: number, r: number, z: number): Point => [x + r * arc[i][0], y + r * arc[i][1], z]
}

// The front edge follows the bevel of the projecting modillion. Its
// upper and lower ends are buried in the cornice and frieze respectively.
export function bracket(k: Kit, x: number) {
  k.box(x, 7.951, 0.144, 0.152, 0.625, 0.576, pale, 0.714)
  const pt = (a: number): Point => [
    x + 0.086 * Math.cos((a * Math.PI) / 4),
    7.13 + 0.086 * Math.sin((a * Math.PI) / 4),
    0.194,
  ]
  for (let i = 0; i < 8; i++) k.tri([x, 7.13, 0.253], pt(i), pt(i + 1), pale)
}

// Both ends retain the former carriage arch. On the south return a
// smaller arched sash sits in the infill. The north has a pedestrian arch
// alongside it. These are closed elevations, including the upper reveals.
// https://www.cambridge.gov.uk/media/2781/station-area-development-framework.pdf#page=45
// https://www.google.com/maps/@?api=1&map_action=pano&pano=HFMybSlofpZdpTO__ItLtw&heading=133&pitch=6
function returnArch(k: Kit, x: number, y: number, radius: number, mullion: boolean, sill = 0) {
  const p = archProfile(x, y)
  for (let i = 0; i < archSegments; i++) {
    k.tri([x, y, 0.064], p(i, radius, 0.064), p(i + 1, radius, 0.064), mullion ? 'glass:#46555b' : '#292824')
    const back = p(i, radius, 0.046),
      forward = p(i, radius, 0.218),
      edge = p(i, radius + 0.184, 0.028)
    const t = (i * radius * Math.PI) / archSegments,
      next = ((i + 1) * radius * Math.PI) / archSegments
    k.tri(back, forward, p(i + 1, radius, 0.218), recess, [
      [t, 0],
      [t, 0.172],
      [next, 0.172],
    ])
    k.tri(back, p(i + 1, radius, 0.218), p(i + 1, radius, 0.046), recess, [
      [t, 0],
      [next, 0.172],
      [next, 0],
    ])
    k.tri(forward, edge, p(i + 1, radius + 0.184, 0.028), pale)
    k.tri(forward, p(i + 1, radius + 0.184, 0.028), p(i + 1, radius, 0.218), pale)
  }
  k.box(x, y - 0.058, 0.108, 2 * radius + 0.628, 0.146, 0.297, pale)
  for (const side of [-1, 1])
    k.box(x + side * (radius + 0.086), (y + sill) / 2, 0.021, 0.19, y - sill, 0.272, stone)
  if (mullion) panel(k, x, y + radius / 2, 0.091, 0.05, radius, '#f3efe5')
}

export function arcadeEnd(k: Kit, width: number, north: boolean) {
  const x = north ? 1.618 : -0.058
  const r = 2.036
  k.box(0, 3.461, -0.059, width - 0.048, 7.029, 0.181, gault)
  returnArch(k, x, 4.68, r, north)
  roundel(k, x - 2.48, 6.476, 0.029, north ? 'magdalene' : 'sidney')
  if (north) roundel(k, x + 2.48, 6.476, 0.029, 'beaufort')
  if (north) {
    returnArch(k, -2.717, 3.354, 1.092, false)
    panel(k, -2.717, 1.612, 0.067, 2.166, 3.298, '#454741')
    panel(k, x, 2.248, 0.074, 4.057, 4.591, 'glass:#52605e')
    for (const u of [-1, 0, 1]) panel(k, x + u * 1.023, 2.243, 0.101, 0.069, 4.591, '#684b42')
    for (const y of [0.823, 3.015]) panel(k, x, y, 0.108, 4.071, 0.088, '#684b42')
    panel(k, -2.723, 5.75, 0.102, 3.49, 1.781, recess)
    panel(k, -2.723, 5.75, 0.121, 3.296, 1.583, 'stock:#efdfc0')
  } else {
    returnArch(k, x, 2.516, 0.841, true, 0.765)
    panel(k, x, 1.648, 0.068, 1.673, 1.665, 'glass:#495158')
    for (const u of [-1, 0, 1]) panel(k, x + u * 0.419, 1.652, 0.091, 0.038, 1.697, white)
    for (const v of [1.241, 1.653, 2.071]) panel(k, x, v, 0.106, 1.668, 0.035, white)
    k.box(x, 0.771, 0.073, 2.084, 0.137, 0.327, pale)
  }
  k.box(0, 7.648, 0.091, width, 1.392, 0.218, stone)
  k.box(0, 7.485, 0.179, width + 0.212, 0.145, 0.238, pale)
  k.box(0, 8.214, 0.27, width + 0.038, 0.195, 0.836, pale)
  k.box(0, 8.316, 0.694, width + 0.11, 0.13, 0.122, iron)
  const count = Math.round(width / 0.553)
  for (let j = 0; j < count; j++) bracket(k, width * ((j + 0.5) / count - 0.5))
}

// The north range is the Old Ticket Office. Robinson Kenning & Gallagher,
// April 2026, pp. 8 and 13–19, show seven openings under a parapet and a hipped
// slate roof and stepped ends behind. No new courtyard objects.
export function oldTicketOffice(k: Kit, w: number) {
  const casework = 'portland:#ac9e7e'
  const sash = '#eee7d7'
  const front = 'stock:#fff0ca'
  k.box(0, 5.729, -4.327, w, 2.866, 8.566, front)
  k.box(0, 3.489, 0.016, w, 7.188, 0.061, front)
  k.box(0, 0.166, 0.079, w + 0.044, 0.36, 0.146, recess)
  for (const [y, h, d] of [
    [5.624, 0.116, 0.203],
    [5.77, 0.118, 0.296],
    [6.839, 0.149, 0.232],
    [7.145, 0.199, 0.403],
  ]) {
    k.box(0, y, 0.082, w + 0.085, h, d, pale)
  }
  k.box(0, 7.238, 0.119, w + 0.116, 0.083, 0.433, iron)
  const step = w / 7
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * step
    const door = j === 0 || j === 3 || j === 4
    const sill = door ? 0 : 0.975
    roundel(k, x, 6.317, 0.046, northArms[j])
    panel(k, x, (4.348 + sill) / 2, 0.076, 1.615, 4.348 - sill, '#312c26')
    k.box(x, 4.426, 0.101, 1.822, 0.154, 0.273, casework)
    k.box(x, 4.588, 0.154, 2.078, 0.156, 0.357, casework)
    for (const s of [-1, 1]) {
      k.box(x + s * 0.883, (4.391 + sill) / 2, 0.128, 0.184, 4.391 - sill, 0.236, casework)
      panel(k, x + s * 0.768, (4.296 + sill) / 2, 0.183, 0.075, 4.296 - sill, sash)
    }
    if (door) {
      const blue = j === 4
      const rail = blue ? '#367297' : '#2c2726'
      panel(k, x, 1.289, 0.147, 1.469, 2.591, rail)
      panel(k, x, 1.296, 0.179, 0.031, 2.605, blue ? '#1b4558' : '#171616')
      for (const s of [-1, 1]) {
        const u = x + s * 0.364
        panel(k, u, 1.944, 0.161, 0.543, 1.034, blue ? '#28597b' : '#191c20')
        for (const y of [0.422, 0.945]) panel(k, u, y, 0.163, 0.548, 0.422, blue ? '#28597b' : '#1b1715')
        if (blue) k.box(x + s * 0.139, 1.17, 0.194, 0.036, 0.426, 0.077, 'metal:#c6aa72')
        else panel(k, u, 1.291, 0.177, 0.36, 0.053, '#a7906d')
      }
      panel(k, x, 0.068, 0.196, 1.449, 0.132, recess)
    } else {
      k.box(x, sill, 0.159, 1.936, 0.135, 0.296, pale)
      k.box(x, 1.84, 0.118, 1.468, 1.554, 0.042, 'cafeWindow:#596d54')
      panel(k, x, 1.793, 0.175, 1.464, 0.053, sash)
      for (const s of [-1, 1]) panel(k, x + s * 0.242, 1.848, 0.155, 0.044, 1.671, sash)
    }
    panel(k, x, 3.262, 0.139, 1.468, 1.237, 'glass:#424849')
    if (!door) panel(k, x, 3.267, 0.171, 1.464, 0.04, sash)
    for (const s of [-1, 1]) panel(k, x + s * 0.242, 3.252, 0.156, 0.044, 1.263, sash)
    for (const y of [2.625, 3.909]) panel(k, x, y, 0.188, 1.482, 0.102, sash)
    if (door) panel(k, x, 4.078, 0.179, 1.464, 0.242, sash)
    if (j === 0 || j === 3)
      k.sign(x, 4.078, 0.194, 1.339, 0.211, 'OLD TICKET OFFICE', '#e5dfcf', ink, 0, {
        font: 'Arial',
        height: 0.636,
      })
    if (j === 1 || j === 3) {
      k.box(x - step * 0.5, 2.944, 0.223, 0.071, 0.089, 0.404, iron)
      k.box(x - step * 0.5, 2.927, 0.411, 0.438, 0.079, 0.104, iron)
      horizontal(k, x - step * 0.5, 2.882, 0.41, 0.387, 0.075, '!#e0be8f')
    }
  }
  k.sign(-step * 1.5, 5.136, 0.133, 5.783, 0.573, 'OLD TICKET OFFICE', 'transparent', '#28231c', 0, {
    font: 'Arial',
    pixelsPerMetre: 128,
    height: 0.832,
    tracking: 0.042,
    raised: true,
  })
  const half = w / 2 - 0.115
  k.at(0, 0, -4.419, 0, () => hip(k, 2 * half, 8.29, 7.21, 1.483, 3.572, 'slate:#747577'))
  for (const side of [-1, 1]) {
    for (let level = 0; level < 5; level++) {
      k.box(side * half, 7.305 + 0.271 * level, -4.419, 0.243, 0.286, 8.478 - level * 1.553, front)
    }
    k.box(side * (half - 0.035), 2.878, 0.103, 0.098, 5.822, 0.115, iron)
  }
  k.box(half, 8.576, -4.419, 0.424, 0.412, 1.716, front)
  k.box(half, 8.803, -4.419, 0.442, 0.093, 1.782, stone)
}
