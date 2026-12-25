import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { cycleRow } from '../regional/stEdmundsCycles'
import { quad } from '../regional/stEdmundsHomes'
import type { P3 } from '../regional/stEdmundsShell'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Low flat roof on dark timber posts, bent around the entrance bed. The
// longer arm is level. The other climbs with the ground towards the college.
const timber = 'matte:#4a2f29',
  fascia = 'matte:#6b3b31',
  felt = 'matte:#56585a'
const top = 2.42,
  far = top + 0.58
const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

function arm(
  k: Kit,
  level: number,
  back: [Vec2, Vec2],
  front: [Vec2, Vec2],
  rise: [number, number],
  bays: number
) {
  const at = (p: Vec2, y: number): P3 => [p[0], y, p[1]]
  const [a, b] = back,
    [d, c] = front
  // The deck, then its boarded underside.
  quad(k, at(a, rise[0]), at(b, rise[1]), at(c, rise[1]), at(d, rise[0]), felt)
  const s = -0.13
  quad(k, at(d, rise[0] + s), at(c, rise[1] + s), at(b, rise[1] + s), at(a, rise[0] + s), 'matte:#5d4a41')
  for (const [p, q] of [back, front]) {
    const w = length(p, q),
      m = mix(p, q, 0.5)
    k.at(m[0], (rise[0] + rise[1]) / 2, m[1], yawOf(p, q), () => {
      const slope = Math.atan2(rise[1] - rise[0], w)
      k.box(0, -0.1, 0, w / Math.cos(slope) + 0.06, 0.26, 0.07, fascia, 0, 0, slope)
      k.box(0, 0.045, 0, w / Math.cos(slope) + 0.08, 0.03, 0.11, 'metal:#7d8082', 0, 0, slope)
    })
  }
  for (let i = 0; i <= bays; i++) {
    const t = 0.02 + (0.96 * i) / bays
    const y = rise[0] + (rise[1] - rise[0]) * t - 0.13
    const p = mix(a, b, t),
      q = mix(d, c, t),
      w = length(p, q)
    for (const u of [mix(p, q, 0.05), mix(p, q, 0.95)]) {
      const foot = (k.scope === 'building' ? 0 : k.ground(...u) - level) - 0.25
      k.box(u[0], (y + foot) / 2, u[1], 0.11, y - foot, 0.11, timber)
    }
    const m = mix(p, q, 0.5)
    k.at(m[0], y - 0.08, m[1], yawOf(p, q), () => k.box(0, 0, 0, w - 0.12, 0.16, 0.07, timber))
  }
}

function endBoard(k: Kit, p: Vec2, q: Vec2, y: number) {
  const m = mix(p, q, 0.5)
  k.at(m[0], y, m[1], yawOf(p, q), () => {
    k.box(0, -0.1, 0, length(p, q) + 0.07, 0.26, 0.07, fascia)
    k.box(0, 0.045, 0, length(p, q) + 0.08, 0.03, 0.11, 'metal:#7d8082')
  })
}

const model: BuildingDetail = {
  id: 'w147318805',
  name: 'St Edmund’s College entrance cycle shelter',
  partOf: 'w60375445',
  view: [-562.8, -961.5, -567, -956.5, 1.5],
  wall: timber,
  roof: felt,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    const [elbow, east, eastInner, inner, northInner, north] = site.points
    const level = foundationLevel(site)
    arm(k, level, [elbow, east], [inner, eastInner], [top, top], 7)
    arm(k, level, [north, elbow], [northInner, inner], [far, top], 6)
    endBoard(k, east, eastInner, top)
    endBoard(k, northInner, north, far)
    // Hoops stand square to the back of each arm.
    const rows: [Vec2, Vec2, number[]][] = [
      [mix(elbow, inner, 0.5), mix(east, eastInner, 0.5), [1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0]],
      [mix(north, northInner, 0.5), mix(elbow, inner, 0.5), [0, 1, 0, 1, 1, 0, 1, 0, 1, 1]],
    ]
    for (const [p, q, bikes] of rows) {
      const w = length(p, q)
      k.at(p[0], 0, p[1], yawOf(p, q) + Math.PI / 2, () =>
        cycleRow(k, 0, 1.5, w - 1.3, 1.1, (i) => bikes[i % bikes.length])
      )
    }
    return true
  },
}
export default model
