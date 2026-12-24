import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { ShapeUtils, Vector2 } from 'three'
import { length, yawOf } from '../streetPlan'
import { foundationLevel, wallProfile } from '../foundations'
import { walkHeight } from '../walkHeight'
import { glazedEntrance } from './shopDisplays'
import { casement } from './kingStreet'
import { shopUnit } from '../regional/parade'

// Gibson House, 57–61 Burleigh Street. Sections 1.1 and 1.2 of the
// September 2012 report describe the four shop units, three upper floors
// and rear terrace. The measured plan extends much further back at ground
// level. The full footprint remains the walking barrier.
// https://democracy.cambridge.gov.uk/documents/s13538/11-1442-FUL%2057-61%20Burleigh%20St.pdf#page=2
// https://www.loopnet.com/Listing/57-61-Burleigh-St-Cambridge/31734949/
// https://www.commercialnewsmedia.com/archives/82044
const stock = 'stock:#dfcaab',
  mullion = '#873a31',
  cap = 'stone:#c7bda6',
  trim = 'metal:#4c4541'
const eaves = 12.5,
  terrace = 3.46,
  depth = 13.74

function upper(k: Kit, w: number, front: boolean) {
  const span = w / 5
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * span
    for (let j = 0; j < 3; j++) {
      const y = 4.933 + j * 2.879
      casement(k, x, y, span - (front ? 0.83 : 1.67), 1.747, mullion, 4)
      if (front) k.box(x, y + 0.971, 0.119, span - 0.42, 0.149, 0.295, cap)
    }
    k.box(x, 11.962, 0.143, span - 0.293, 0.212, 0.386, stock)
  }
  for (let i = 0; i <= 5; i++) {
    const x = (i / 5 - 0.5) * (w - 0.291)
    k.box(x, 7.88, 0.086, 0.288, 8.952, 0.273, stock)
  }
  k.box(0, eaves - 0.096, 0.137, w, 0.192, 0.346, cap)
}

const model: BuildingDetail = {
  id: 'w972913152',
  name: 'Gibson House',
  aliases: ['57–61 Burleigh Street'],
  view: [1041.91, -231.28, 1036.09, -225.13, 3.58],
  eaves,
  roofRise: 0,
  wall: stock,
  roof: 'metal:#817d76',
  mass(k, site) {
    const p = site.points
    const a = p[4],
      b = p[5],
      w = length(a, b),
      yaw = yawOf(a, b)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const level = foundationLevel(site)
    const threshold = (u: number) =>
      k.scope === 'building'
        ? 0
        : walkHeight(
            x + u * Math.cos(yaw) + 0.25 * Math.sin(yaw),
            z - u * Math.sin(yaw) + 0.25 * Math.cos(yaw)
          ) - level
    // Only take the street block up to full height. Keep the irregular
    // rear service projection at the ground-floor terrace.
    const slab = p.map(([u, v]): [number, number, number] => [u, terrace, v])
    for (const [a, b, c] of ShapeUtils.triangulateShape(
      p.map(([u, v]) => new Vector2(u, v)),
      []
    ))
      k.tri(slab[a], slab[c], slab[b], 'stone:#9b9486')
    p.forEach((q, i) => {
      if (i === 4) return
      const r = p[(i + 1) % p.length],
        l = length(q, r)
      const base = k.scope === 'building' ? -0.1 : wallProfile(q, r, level, -0.12).base
      k.at((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, yawOf(q, r), () => {
        k.box(0, (terrace + base) / 2, -0.091, l + 0.023, terrace - base, 0.182, stock)
        k.box(0, terrace, 0.011, l, 0.16, 0.192, cap)
        if (i === 2) k.box(0, 1.536, 0.017, 3.4, 3.154, 0.103, 'grate:#6a6960')
      })
    })
    k.at(x, 0, z, yaw, () => {
      k.box(0, eaves / 2 - 0.063, -depth / 2, w, eaves + 0.126, depth, stock)
      k.box(0, eaves, -depth / 2, w + 0.042, 0.128, depth + 0.12, trim)
      // The high return around 15.6 m is set back from the public wall.
      k.box(0, 13.63, -6.21, w - 0.78, 2.32, 6.31, 'metal:#706b62')
      k.box(0, 14.828, -6.21, w - 0.624, 0.16, 6.49, trim)
      k.box(0, 15.245, -6.39, 5.61, 0.763, 3.51, 'grate:#838077')
      upper(k, w, true)
      k.at(0, 0, -depth, Math.PI, () => upper(k, w, false))
      const lobby = 2.36,
        unit = (w - lobby) / 4
      const styles = ['pine', 'pearl', 'slate', 'plum'] as const
      for (const [i, style] of styles.entries()) {
        const u = (i - 1.5) * unit + (Math.sign(i - 1.5) * lobby) / 2
        k.at(u, 0, 0, 0, () => shopUnit(k, unit, style, i, (dx) => threshold(u + dx)))
      }
      const step = threshold(0)
      k.at(0, step, 0, 0, () => glazedEntrance(k, lobby - 0.34, 2.796 - step, trim, true))
      for (const s of [-1, 1]) k.box(s * (lobby / 2 - 0.087), 1.654, 0.157, 0.18, 3.518, 0.307, stock)
      k.box(0, 3.105, 0.182, lobby, 0.637, 0.298, trim)
      k.sign(0, 3.105, 0.339, lobby - 0.085, 0.43, 'GIBSON HOUSE', 'transparent', '#f3e4c5', 0, {
        tracking: 0.072,
        weight: 500,
        height: 0.642,
        raised: true,
      })
      k.box(0, 3.527, 0.186, w, 0.134, 0.426, cap)
    })
    return true
  },
}
export default model
