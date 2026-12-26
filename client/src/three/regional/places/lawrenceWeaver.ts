import { region } from '../../../geo/region'
import { raisedFootway, roadSection } from '../footways'
import { cycle } from '../madingleyFurniture'
import { streetParking } from '../parking'
import type { Place } from '../placePainters'
import { alongParts, hedge, lampColumn } from '../placeParts'
import { strip } from '../ruralParts'
import plan, { lamps } from './plans/lawrenceWeaver'

// The committee records the two cycle lanes on 6 April 2022 (22/15/JDCC).
// https://democracy.cambridge.gov.uk/mgAi.aspx?ID=28765
// Red asphalt and white separators, with blocks at Falmouth Avenue and
// a change to grey pavers at the bus stop. October 2024 and April 2026.
// Estimate widths, table limits, markings and colours from these views.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=vGqWeHI5_stdRjaslI-DvQ&heading=58.91
// https://www.google.com/maps/@?api=1&map_action=pano&pano=HJiGWvMqzDc7bcz84O1gRA&heading=231.57
// https://www.google.com/maps/@?api=1&map_action=pano&pano=A-3EIUUXf_y8UdQvFDOYCw&heading=50.35
const asphalt = 'asphalt:#aaa7a1'
const blocks = 'herringbone:#ebecef'
const white = 'marking:#e4e3d9'
const yellow = 'marking:#dbb950'
const level = -0.005

// The three-way junction at Randal Way drops the two footways. Share the
// last Lawrence Weaver cross-section with the start of Galton Road too.
const end = roadSection(region.roads.find((r) => r.id === 'w656658121')!, 4)

export default {
  ribbon(k, f, i, section) {
    streetParking(k, f.id, i)
    for (const side of [-1, 1]) raisedFootway(f, i, side, section, k)
    const s =
      f.id === 'w999743746'
        ? {
            ...section,
            point: (t: number, r: number, y: number) => (t === 0 ? end.point(1, r, y) : section.point(t, r, y)),
          }
        : section
    const { half, d } = s
    if (f.id === 'w999743747') {
      strip(k, s, -half, half, blocks, level)
      // North-side bus cage. Stop short of the turns into the plaza.
      const mark = (a: number, b: number, l: number, r: number) =>
        strip(k, s, l, r, yellow, 0.001, a / d, b / d)
      mark(6, 32, -2.9, -2.66)
      for (let a = 6; a < 32; a += 2) mark(a, a + 1, -0.51, -0.39)
      for (const a of [6, 31.88]) for (const r of [-2.5, -1.31]) mark(a, a + 0.12, r, r + 0.92)
      return
    }

    // The widened section maps the ordinary 2.95 m half width to 4.35 m.
    // Divide that one surface into a centre, two 9 cm lines and red lanes.
    function lanes(t: number, u: number, table = false) {
      strip(k, s, -1.97, 1.97, table ? 'herringbone:#ffe2bc' : asphalt, level, t, u)
      for (const side of [-1, 1]) {
        strip(k, s, side * 1.97, side * 2.03, table ? 'stone:#d2ccbc' : white, level, t, u)
        strip(k, s, side * 2.03, side * half, table ? 'herringbone:#e68e75' : 'asphalt:#a96759', level, t, u)
      }
    }
    function symbols(metres: number) {
      const [x, z] = f.points[i],
        [a, b] = f.points[i + 1]
      const yaw = Math.atan2(x - a, z - b)
      for (const side of [-1, 1]) {
        const [u, , v] = s.point(metres / d, side * 2.49, 0)
        cycle(k, u, v, yaw + (side > 0 ? Math.PI : 0))
      }
    }
    if (s.bends) {
      // Both outer arms narrow towards the next way. Terminate the two
      // red lanes at the same station as the end of the broad section.
      const turn = s.bends[0]
      lanes(0, turn)
      const south = f.id === 'w155192041'
      strip(k, s, -half, half, south ? asphalt : blocks, level, turn, 1)
      if (south) {
        symbols(18)
        for (let a = 2; a < 50; a += 6) strip(k, s, -0.035, 0.035, white, 0.001, a / d, (a + 3) / d)
      } else {
        for (const sign of [-1, 1])
          for (let q = 0.25; q < 2; q += 0.76) {
            const r = sign * q
            k.tri(
              s.point(turn, r - 0.18, 0.001),
              s.point(turn, r + 0.18, 0.001),
              s.point(turn + 0.58 / d, r, 0.001),
              white
            )
          }
      }
    } else if (i === 3) {
      const a = 1 - 9 / d
      lanes(0, a)
      lanes(a, 1, true)
    } else if (i === 4) {
      const b = 8 / d
      lanes(0, b, true)
      lanes(b, 1)
      symbols(19)
    } else {
      lanes(0, 1)
      if (i === 1) {
        symbols(11)
        symbols(67)
      }
    }
  },

  *paint(k) {
    for (const [name, line, depth, height] of plan.walls) {
      if (name === 'field' || name === 'timber') {
        const timber = name === 'timber'
        const tint = timber ? 'matte:#937a5d' : 'metal:#414647'
        const w = timber ? 0.105 : 0.052
        yield* alongParts(k, line, timber ? 2.1 : 2.5, (span, _, last) => {
          for (const x of last ? [-span / 2, span / 2] : [-span / 2])
            k.box(x, height / 2 - 0.06, 0, w, height + 0.12, w, tint)
          for (const y of timber ? [0.55, 1.03] : [0.29, 0.68, 1.07])
            k.box(0, y, timber ? 0.064 : 0, span, timber ? 0.14 : 0.043, timber ? 0.038 : 0.043, tint)
        })
      } else {
        hedge(k, line, height, depth, name === 'drive' ? '#637b45' : '#6e8444')
        yield
      }
    }
    for (const { point, yaw } of lamps) {
      lampColumn(k, ...point, yaw, 6.1, 'metal:#737c80')
      yield
    }
  },
} satisfies Place
