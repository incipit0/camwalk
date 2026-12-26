import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import {
  boards,
  buff,
  cedar,
  copper,
  deck,
  entrance,
  frame,
  garage,
  guard,
  oak,
  opening,
  oriel,
  sliders,
  trim,
  weathered,
  windowBay,
} from './accordiaParts'
import { downpipe, fronted, pierced, rooflight, type Opening } from './ironworksParts'
import { sheet, threshold, walls } from './placeParts'

// ACRA, Accordia Design Guide, 16 March 2020, pp.16, 25–37. The letters
// below identify families in the address schedules, not individual homes.
// https://www.greatercambridgeplanning.org/media/30wjtk0q/accordia-design-guide.pdf
// https://alisonbrooksarchitects.com/project/accordia/
// https://maccreanorlavington.com/projects/detail/accordia
// Fronts and party walls use the local OSM rings. The 2022 EA composite
// gives roof heights including parapets. Where returns are missing, notably
// on Morland Terrace, the neighbouring heights and storeys guide estimates.
// Bay spacing, set-backs, timber ageing, door positions, blinds, the grouping
// of homes inside long outlines and rear studios are reconstructed.

type Draw = (k: Kit, site: Feature) => void
type Side = 1 | -1

// Keep the roof edge square to the surveyed walls even on tapered plans.
function upperRoom(
  k: Kit,
  site: Feature,
  front: number,
  y: number,
  top: number,
  finish: string,
  back: number,
  side: Side
) {
  const [a, b, c, d] = [0, 1, 2, 3].map((j) => site.points[(front + j) % 4])
  const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
  const ring = [mix(a, d, back), mix(b, c, back), mix(b, c, 0.88), mix(a, d, 0.88)]
  walls(
    k,
    site,
    top,
    ({ w }, _, i) => {
      const windows = i % 2 ? [] : [windowBay(side * 0.09 * w, y + 0.04, 0.66 * w, top - y - 0.39, 3)]
      pierced(k, [-w / 2, w / 2], [y - 0.05, top], finish, windows)
      if (i % 2) {
        const count = Math.ceil(w / 0.62)
        for (let j = 1; j < count; j++)
          panel(k, w * (j / count - 0.5), (y + top) / 2, 0.005, 0.022, top - y, 'metal:#564c43')
      }
      trim(k, w, top, finish)
    },
    ring
  )
  deck(k, ring, top - 0.02, finish)
}

function flank(w: number, high: number): Opening[] {
  const openings = [windowBay(-w * 0.23, 1.28, 0.78, 0.99, 1), windowBay(0.17 * w, 3.38, 1.15, 1.91, 1)]
  if (high > 8.1) openings.push(windowBay(-0.23 * w, 6.74, 1.05, 1.24, 1))
  if (high > 10.9) openings.push(windowBay(0.16 * w, 9.5, 0.8, 1.51, 1))
  return openings
}

// FCB06 on the ends of Morland Terrace. ABA01 has a patinated standing
// seam cap with projecting eaves on the middle pairs. FCB07 turns the
// long fronts through a right angle to face the copse east of the mews.
function villa(kind: 'FCB06' | 'ABA01' | 'FCB07', party: number): Draw {
  return (k, site) => {
    const brooklands = kind !== 'FCB07',
      brooks = kind === 'ABA01'
    const front = brooklands ? 2 : 1
    const side: Side = party === (front + 1) % 4 ? 1 : -1
    const high = brooks ? 9.2 : 8.92
    const green = 'metal:#78a398'
    const skin = brooks ? green : copper
    walls(k, site, high, (face, base, i) => {
      const { w } = face,
        half = w / 2
      const cuts: Opening[] = []
      if (i === front) {
        const x = side * (half - 1.19)
        const step = threshold(k, site, face, x) + 0.03
        cuts.push(entrance(x, step, 1.62, brooks ? oak : frame, -side))
        cuts.push(windowBay(-side * 0.155 * w, 0.23, w * 0.49, 2.22, 3, 0.25))
        if (brooks) {
          cuts.push(windowBay(-side * 1.02, 3.1, w * 0.53, 2.53, 3), windowBay(x, 3.1, 0.89, 2.53, 1))
          boards(k, x, 7.35, 0.016, 1.4, 2.8, frame)
        } else {
          oriel(k, -side * 0.145 * w, 2.96, 0.54 * w, 2.71, copper, 0.67, 3)
          cuts.push(windowBay(x, 3.47, 1, 1.97, 1))
        }
        cuts.push(windowBay(-side * 0.146 * w, 6.29, w * 0.51, 2.21, 3, 0.39))
        if (!brooks) cuts.push(windowBay(x, 6.62, 1.1, 1.88, 1))
        k.box(x, 2.5, 0.16, 1.87, 0.14, 0.48, skin)
        downpipe(k, side * (half - 0.17), base, high - 0.25, skin)
        if (!brooks) guard(k, 0, high, 0.011, w - 0.09)
        else k.box(0, high - 0.04, 0.14, w, 0.18, 0.44, green)
      } else if (i === (front + 2) % 4) {
        cuts.push(windowBay(0, 0.05, w - 0.99, 2.4, 4))
        cuts.push(opening(0, 3.02, w - 1.28, 2.53, sliders(4), 1.08, cedar))
        guard(k, 0, 3.03, 0.01, w - 1.23, true)
        cuts.push(
          windowBay(-side * 0.24 * w, 6.5, w * 0.3, 1.92),
          windowBay(side * 0.21 * w, 6.5, w * 0.39, 1.92)
        )
        guard(k, 0, high, 0.01, w - 0.12)
      } else if (i !== party) {
        cuts.push(...flank(w, high))
        if (brooks) boards(k, 0, 7.2, 0.02, 2.6, 2.7, frame)
        else k.box(0, high + 0.45, 0, w, 0.9, 0.16, buff)
      }
      pierced(k, [-half, half], [base, high], buff, cuts)
      if (i !== party) trim(k, w, high, skin)
    })
    deck(k, site.points, high - 0.025)
    upperRoom(k, site, front, high, brooks ? 12.03 : 11.7, skin, brooks ? 0.09 : 0.24, side)
    fronted(k, site, front, (w, depth) => {
      // Chimney blades to the avenue pairs.
      if (!brooklands) return
      const x = side * (w / 2 - 0.57)
      k.box(x, 10.1, -depth * 0.32, 1.04, 5.3, 1.63, brooks ? green : buff)
      k.box(x, 12.76, -depth * 0.32, 1.12, 0.09, 1.7, skin)
    })
  }
}

// The four long, low footprints on Gilmour Road are the paired annexe
// buildings. Keep both garage openings below the studio windows.
// https://media.onthemarket.com/properties/2232890/doc_1_0.pdf (2015)
function studios(k: Kit, site: Feature) {
  const high = 5.59
  walls(k, site, high, (face, base, i) => {
    const { w } = face,
      cuts: Opening[] = []
    for (const s of [-1, 1]) {
      const x = (s * w) / 4
      if (i === 0) {
        const opening = x - s * 0.62
        cuts.push(garage(opening, threshold(k, site, face, opening) + 0.015, w * 0.307, oak))
        const u = s * (w / 2 - 0.9)
        cuts.push(entrance(u, threshold(k, site, face, u) + 0.025, 1.17, weathered, s))
        cuts.push(windowBay(x, 3.39, 3.89, 1.68, 3, 0.24))
      } else if (i === 2) {
        cuts.push(windowBay(x, 2.91, 3.74, 2.27, 3))
        guard(k, x, 2.88, 0.075, 3.81, true)
        cuts.push(windowBay(x, 1.14, 2.7, 1.14))
      }
    }
    pierced(
      k,
      [-w / 2, w / 2],
      [base, 2.67],
      buff,
      cuts.filter((o) => o.y < 2.67)
    )
    pierced(
      k,
      [-w / 2, w / 2],
      [2.67, high],
      copper,
      cuts.filter((o) => o.y >= 2.67)
    )
    trim(k, w, high, frame)
    if (i === 0) downpipe(k, 0, base, high - 0.19, copper)
  })
  deck(k, site.points, high - 0.025, copper)
}

type Cell = {
  w: number
  front: boolean
  index: number
  step: (x: number) => number
  foot: number
  high: number
}
type Family = (k: Kit, cell: Cell) => Opening[]

// One roof and one wall per mapped outline. Bay limits are shared by
// opposite elevations. Front means seen from the named street or path.
function row(
  front: number,
  count: number,
  high: number,
  draw: Family,
  party: number[] = [],
  corner?: number
): Draw {
  return (k, site) => {
    walls(k, site, high, (face, foot, i) => {
      const half = face.w / 2,
        cuts: Opening[] = []
      if (i === front || i === (front + 2) % 4) {
        const w = face.w / count
        for (let j = 0; j < count; j++) {
          const centre = -half + w * (j + 0.5)
          const step = (x: number) => threshold(k, site, face, centre + x) + 0.022
          const cell = { w, front: i === front, index: i === front ? j : count - 1 - j, step, foot, high }
          k.at(centre, 0, 0, 0, () => {
            for (const c of draw(k, cell)) cuts.push({ ...c, x: centre + c.x })
          })
        }
      } else if (i === corner) {
        // Turn the pedestrian entrance onto the address street. Garage
        // access is still from the short edge of the mews.
        const u = face.w * 0.259
        cuts.push(
          entrance(-u, threshold(k, site, face, -u) + 0.024, 1.76, oak),
          windowBay(u * 0.69, 0.16, face.w * 0.41, 2.23, 3)
        )
        oriel(k, u * 0.61, 2.79, face.w * 0.42, 2.68, high > 9 ? frame : copper, 0.52, 3)
        cuts.push(windowBay(-u, 3.39, 1.27, 1.91, 1))
        if (high > 9) {
          cuts.push(
            windowBay(u, 6.48, 1.54, 1.87),
            windowBay(-u, 6.48, 1.54, 1.87),
            windowBay(0, 9.15, 2.15, 1.97)
          )
        }
      } else if (!party.includes(i)) cuts.push(...flank(face.w, high))
      pierced(k, [-half, half], [foot, high], buff, cuts)
      if (!party.includes(i)) trim(k, face.w, high)
    })
    deck(k, site.points, high - 0.02)
  }
}

// MLA01 and MLA02. The west sides address the service courts with garages
// and red timber-clad studios. On the pedestrian boulevard a dark framed
// bay shelters the recessed entry. The narrow upper windows are paired.
const avenue: Family = (k, { w, front, index, step, foot, high }) => {
  const x = w * 0.226
  const shade = [0, 0.37, 0, 0.14, 0.57, 0][index % 6]
  if (!front) {
    const cuts = [
      garage(-w * 0.123, step(-w * 0.123), w * 0.56, oak),
      entrance(w * 0.306, step(w * 0.306), 1.22, frame),
    ]
    if (index % 2 === 0) {
      oriel(k, -0.28, 2.68, w * 0.72, 2.74, copper, 0.64, 3)
      boards(k, w * 0.413, 4.02, 0.013, 0.58, 2.64)
    } else {
      cuts.push(opening(0, 2.98, w - 0.72, 2.46, sliders(3), 1.53, cedar))
      guard(k, 0, 2.99, 0.041, w - 0.73)
    }
    cuts.push(
      windowBay(0, 6.24, w * 0.68, 2.12, 3),
      windowBay(-x, 9.02, w * 0.31, 2.06),
      windowBay(x, 9.43, 1.01, 1.65, 1)
    )
    return cuts
  }
  const cuts = [entrance(-x, step(-x), 1.68, oak), windowBay(x, 0.23, w * 0.417, 2.19, 2, shade)]
  oriel(k, -x * 0.79, 2.76, w * 0.527, 2.84, frame, 0.83, 2)
  cuts.push(windowBay(x * 1.19, 3.13, 1.09, 2.35, 1))
  for (const s of [-1, 1]) {
    const u = s * x
    cuts.push(windowBay(u, 5.98, 1.23, 2.37, 1, shade))
    cuts.push(windowBay(u, 8.96, 1.23, 2.17, 1))
  }
  boards(k, x * 0.83, 4.28, 0.01, 0.34, 2.37, oak)
  k.box(w / 2 - 0.166, (high + foot) / 2, 0.068, 0.32, high - foot, 0.16, buff)
  downpipe(k, -w / 2 + 0.15, foot, high - 0.24, copper)
  k.box(-x, 2.53, 0.26, 2.09, 0.11, 0.58, frame)
  return cuts
}

// FCB08. Broad copper-clad bays between deep cut-out loggias.
const facingAvenue: Family = (k, { w, front, index, step, foot, high }) => {
  const s = index % 2 ? 1 : -1,
    x = w * 0.239 * s
  if (!front) {
    return [
      garage(-x * 0.65, step(-x * 0.65), w * 0.49),
      entrance(x, step(x), 1.53, frame),
      windowBay(0, 3.54, w * 0.62, 1.82, 3),
      windowBay(x, 6.19, w * 0.29, 2.18),
      windowBay(-x, 6.19, w * 0.29, 2.18),
      windowBay(0, 9.42, w * 0.62, 1.47, 3),
    ]
  }
  const cuts = [entrance(-x, step(-x), 1.77, frame), windowBay(0.72 * x, 0.19, w * 0.467, 2.23, 3)]
  oriel(k, x * 0.78, 2.73, w * 0.52, 2.92, copper, 0.74, 3)
  cuts.push(
    windowBay(-x * 1.1, 3.19, 1.25, 2.17, 1),
    windowBay(x, 6.23, 1.63, 2.17, 2, 0.43),
    windowBay(-x * 0.8, 6.23, w * 0.391, 2.17, 2)
  )
  cuts.push(opening(0, 8.93, w - 0.99, 2.18, sliders(4), 1.51, weathered))
  guard(k, 0, 8.91, 0.028, w - 1.03)
  downpipe(k, -s * (w / 2 - 0.17), foot, high - 0.25, copper)
  return cuts
}

// FCB09 and FCB10. On the mews side each carport has a pedestrian door
// beside it. On the garden side floor-to-ceiling sliders face the lawns.
function court(front: number, count: number, high: number, crown: number, corner = false): Draw {
  return (k, site) => {
    row(
      front,
      count,
      high,
      (k, { w, front, index, step, foot }) => {
        const s = index % 2 ? -1 : 1
        const x = s * w * 0.25
        if (!front) {
          const cuts = [windowBay(0, 0.08, w * 0.72, 2.37, 4)]
          cuts.push(opening(0, 3, w - 0.94, 2.37, sliders(4, index % 3 === 1 ? 0.44 : 0), 0.97, cedar))
          guard(k, 0, 3, 0.012, w - 0.99)
          return cuts
        }
        const cuts = [
          corner ? windowBay(x, 0.81, 1.46, 1.53) : entrance(x, step(x), 1.58, frame),
          garage(-x * 0.64, step(-x * 0.64), w * 0.421),
        ]
        if (corner || w > 7.1) {
          oriel(k, -x * 0.73, 2.8, 0.47 * w, 2.61, copper, 0.47, 3)
          cuts.push(windowBay(x, 3.66, 1.43, 1.61, 1))
        } else {
          cuts.push(windowBay(x, 3.34, w * 0.31, 1.94, 2), windowBay(-x * 0.72, 3.34, w * 0.39, 1.94, 2))
        }
        downpipe(k, w / 2 - 0.16, foot, high - 0.24, copper)
        boards(k, x, 2.58, 0.015, 1.89, 0.255, oak)
        return cuts
      },
      [],
      corner ? 3 : undefined
    )(k, site)
    fronted(k, site, front, (width, d, at) => {
      const w = width / count
      for (let j = 0; j < count; j++) {
        const x = -width / 2 + (j + 0.5) * w
        if (!crown) {
          const [u, v] = at((j + 0.5) / count, d * 0.49)
          rooflight(k, u, high, v, 0, 1.06, 1.6)
          continue
        }
        // The open part of each roof terrace stops at a full-height brick
        // blade. The residential room is set back on the other side.
        const side = j % 2 ? -1 : 1,
          wide = w * 0.59
        const u = x + side * w * 0.17,
          deep = d * 0.7
        k.box(u, (crown + high) / 2 - 0.03, -d * 0.52, wide, crown - high + 0.06, deep, copper)
        for (const s of [-1, 1]) {
          k.at(u, high, -d * 0.52 + (s * deep) / 2, s === 1 ? 0 : Math.PI, () => {
            sliders(3)(k, wide - 0.23, crown - high - 0.19, 0.085)
            k.box(0, crown - high - 0.05, 0.055, wide + 0.063, 0.095, 0.206, copper)
          })
        }
        k.box(x - w / 2 + 0.18, high + 0.86, -d * 0.47, 0.36, 2.14, d * 0.94, buff)
        guard(k, x + 0.11, high, 0.025, w - 0.34)
        guard(k, x, high, -d + 0.08, w - 0.12)
      }
    })
  }
}

// FCB12, 2–10 Richard Foster Road. The fronts look west, away from the
// access lane. Retain the open upper terraces described in the 2017 report.
// https://democracy.cambridge.gov.uk/documents/s38505/ENFORCEMENT%20CE5734%20-%20Report.pdf
function richardFoster(k: Kit, site: Feature) {
  row(3, 9, 6.06, (k, { w, front, index, step }) => {
    const x = 0.225 * w
    if (front) {
      oriel(k, x, 2.86, w * 0.394, 2.76, copper, 0.72, 3)
      return [
        windowBay(0, 0.09, w - 0.95, 2.39, 5),
        windowBay(-x, 3.45, w * 0.36, 2.12, 3, index === 4 ? 0.51 : 0),
      ]
    }
    const cuts = [entrance(x, step(x), 1.93, weathered), windowBay(0, 3.45, w * 0.64, 2.09, 4)]
    const y = step(-x)
    cuts.push(
      opening(
        -x,
        y,
        w * 0.43,
        2.63 - y,
        (k, width, h, d) => {
          panel(k, 0, h / 2, 0.012, width, h, 'matte:#34342d')
          boards(k, 0, h * 0.4, 0.025, width, 0.8 * h, 'matte:#50493e')
          k.box(0, 0.01, d / 2, width, 0.04, d, 'stone:#aba398')
        },
        1.16,
        'matte:#8b7c69'
      )
    )
    return cuts
  })(k, site)
  fronted(k, site, 3, (width, d) => {
    const w = width / 9
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * w
      // Solid masonry at one end, an open deck at the other.
      k.box(x - 1.47, 7.32, -d * 0.51, 4.8, 2.69, d * 0.66, buff)
      k.box(x - 1.47, 8.7, -d * 0.51, 4.97, 0.12, d * 0.68, copper)
      for (let s of [-1, 1]) {
        k.at(x - 1.47, 6.12, -d * 0.51 + s * d * 0.33, s === 1 ? 0 : Math.PI, () =>
          sliders(3)(k, 4.06, 2.18, 0.13)
        )
        guard(k, x, 6.04, s === 1 ? -0.1 : -d + 0.13, w - 0.22)
      }
      k.box(x - w / 2 + 0.24, 7.01, -1.03, 0.48, 4.69, 1.86, buff)
      k.box(x - w / 2 + 0.24, 9.38, -1.03, 0.54, 0.09, 1.94, 'stone:#c7c4b6')
      k.box(x - w / 2 + 0.24, 9.53, -1.03, 0.24, 0.24, 0.33, frame)
    }
  })
}

// FCB14–15. The shorter Kingfisher and Wilkinson houses have individual
// low-pitched copper roofs. Repeat their rise along the continuous runs
// to the south. Roof pitches are estimates between EA height bounds.
function courtside(front: number, count: number, high: number, ridge: number, oriels = false): Draw {
  return (k, site) => {
    row(front, count, high, (k, { w, front, index, step, foot }) => {
      const wide = w > 6
      const side = index % 2 ? 1 : -1
      const x = w * 0.27 * side
      if (!front)
        return [
          windowBay(0, 0.14, w * 0.74, 2.24, wide ? 4 : 3),
          windowBay(-x, 3.67, w * 0.29, 1.64, 1),
          windowBay(x * 0.67, 3.67, w * 0.39, 1.64, 2),
        ]
      const door = entrance(x, step(x), wide ? 1.54 : 1.24, frame, side)
      const cuts = [door, garage(-x * 0.67, step(-x * 0.67), wide ? w * 0.46 : w * 0.491, oak)]
      if (oriels) oriel(k, -x * 0.67, 2.91, w * 0.51, 2.58, frame, 0.54, 3)
      else cuts.push(windowBay(-x * 0.67, 3.21, w * 0.49, 2.09, 2, index % 3 === 0 ? 0.31 : 0))
      cuts.push(windowBay(x, 3.49, wide ? 1.46 : 0.87, 1.81, 1))
      downpipe(k, side * (w / 2 - 0.094), foot, high - 0.2, copper)
      return cuts
    })(k, site)
    // Each pitch uses the actual corners on both long edges.
    fronted(k, site, front, (_, d, at) => {
      for (let j = 0; j < count; j++) {
        const left = j / count,
          right = (j + 1) / count,
          middle = (j + 0.54) / count
        const xyz = (u: number, z: number, y: number): [number, number, number] => {
          const [a, b] = at(u, z)
          return [a, y, b]
        }
        const a = xyz(left, 0, high),
          b = xyz(middle, 0, ridge),
          c = xyz(right, 0, high),
          e = xyz(left, d, high),
          f = xyz(middle, d, ridge),
          g = xyz(right, d, high)
        sheet(k, [a, c, b], buff)
        sheet(k, [g, e, f], buff)
        sheet(k, [a, b, f, e], copper)
        sheet(k, [b, c, g, f], copper)
        for (const [p, q] of [
          [a, b],
          [b, c],
          [e, f],
          [f, g],
          [b, f],
        ])
          k.rod(...p, ...q, 0.058, frame, 5)
      }
    })
  }
}

// FCB13. Deep doors between brick screens looking south to Aberdeen Square.
const square: Family = (k, { w, front, step, index, high }) => {
  const x = w * 0.231
  if (!front)
    return [
      garage(-x * 0.79, step(-x * 0.79), w * 0.465),
      entrance(x, step(x), 1.48, frame),
      windowBay(0, 3.31, w * 0.63, 2.09, 3),
      windowBay(0, 6.73, w * 0.63, 1.78, 3),
    ]
  k.box(w / 2 - 0.23, high / 2, 0.21, 0.45, high, 0.52, buff)
  k.box(0, high - 0.28, 0.23, w - 0.44, 0.53, 0.45, buff)
  guard(k, 0, 3.22, 0.18, w - 0.66)
  guard(k, 0, 6.35, 0.18, w - 0.66)
  return [
    windowBay(0, 0.09, w - 0.67, 2.45, 3),
    opening(0, 3.23, w - 0.61, 2.51, sliders(3), 1.32, cedar),
    opening(0, 6.34, w - 0.61, 2.22, sliders(3, index === 2 ? 0.35 : 0), 0.94, weathered),
  ]
}

export const houses: Record<string, Draw> = {
  // Morland Terrace, west to east. Garage fronts face Gilmour Road.
  w161784732: villa('FCB06', 1),
  w161784741: villa('FCB06', 3),
  w161784729: villa('ABA01', 1),
  w161784724: villa('ABA01', 3),
  w161784736: villa('ABA01', 1),
  w161784727: villa('ABA01', 3),
  w161784738: villa('FCB06', 1),
  w161784368: villa('FCB06', 3),
  w210229145: studios,
  w210229147: studios,
  w210229138: studios,
  w210229129: studios,
  // Gilmour Road, Henslow Mews, Copse Way. Pairs overlooking the copse.
  w161815602: villa('FCB07', 0),
  w161815601: villa('FCB07', 2),
  w161785993: villa('FCB07', 0),
  w161785998: villa('FCB07', 2),
  w161785995: villa('FCB07', 0),
  w161785997: villa('FCB07', 2),
  w161785992: villa('FCB07', 0),
  w161785996: villa('FCB07', 2),
  w161786617: villa('FCB07', 0),
  w161786616: villa('FCB07', 2),
  w161786614: villa('FCB07', 0),
  w161786619: villa('FCB07', 2),
  w161810667: villa('FCB07', 0),
  w161810659: villa('FCB07', 2),
  w161815605: villa('FCB07', 0),
  w161815603: villa('FCB07', 2),
  // The two service lanes behind the western Aberdeen Avenue rows.
  w161809963: richardFoster,
  w161809961: row(1, 1, 11.63, avenue, [0], 2),
  w161809965: row(1, 16, 11.63, avenue, [0, 2]),
  w161810662: row(1, 1, 11.63, avenue, [2], 0),
  w172944074: row(1, 1, 11.42, avenue, [0], 2),
  w161790642: row(1, 11, 11.42, avenue, [2]),
  // Four-bay fronts on the opposite side of the avenue.
  w161790641: row(3, 4, 11.7, facingAvenue),
  w161790644: row(3, 4, 11.7, facingAvenue),
  w161790640: row(3, 4, 11.98, facingAvenue),
  // North to south across the four green courts, including the corner units.
  w161815606: court(2, 1, 5.88, 8.57, true),
  w161785529: court(2, 7, 5.88, 8.57),
  w161815604: court(0, 1, 5.88, 8.57, true),
  w161785994: court(0, 7, 5.88, 8.57),
  w161790654: court(2, 8, 5.83, 0),
  w161790638: court(0, 8, 5.83, 0),
  w161805687: court(2, 1, 5.88, 8.53, true),
  w161810658: court(2, 7, 5.88, 8.53),
  w161805690: court(0, 1, 5.88, 8.53, true),
  w161805693: court(0, 7, 5.88, 8.53),
  w161789371: courtside(2, 7, 5.76, 6.82),
  w161789372: courtside(0, 6, 6.51, 7.6, true),
  // Four narrow Kingfisher fronts turn onto Wilkinson Place. The other
  // eight on Kingfisher Way run south to the substation.
  w161800991: courtside(2, 1, 5.83, 7.15),
  w161800986: courtside(2, 1, 5.83, 7.15),
  w161800981: courtside(2, 1, 5.83, 7.15),
  w161800993: courtside(2, 1, 5.83, 7.15),
  w161800982: courtside(3, 8, 5.91, 7.21, true),
  w161800980: courtside(1, 1, 5.85, 7.16),
  w161800988: courtside(1, 1, 5.85, 7.16),
  w161800992: courtside(1, 1, 5.85, 7.16),
  w161800984: courtside(1, 1, 5.85, 7.16),
  w161800985: courtside(1, 1, 5.85, 7.16),
  w161800990: courtside(1, 1, 5.85, 7.16),
  w161800989: courtside(1, 1, 5.85, 7.16),
  w161800987: courtside(1, 1, 5.85, 7.16, true),
  w161790637: row(0, 6, 9.22, square),
}
