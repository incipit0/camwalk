import { block, curve, deck, face, onSide, rect, soffit, spandrel } from '../regional/judgeParts'
import { elevation, merlons, type Skin } from '../regional/leysParts'
import type { P3 } from '../regional/placeParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Covered way between the Chapel and the library range of Peterhouse, the south
// one of a pair. The arches on columns carry a gallery with three windows on each
// side, below battlements. Cambridge 2000 P4240780 (24 April 2000) shows the
// side to Old Court, and Geograph 3342700 (17 February 2013) the other colonnade
// from the street. The 1 m survey gives the height.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4240780.html
// https://www.geograph.org.uk/photo/3342700
// https://www.british-history.ac.uk/rchme/cambs/pp156-167
const upper = 'portland:#e6dcc4',
  lower = 'portland:#dccfae'
const skin: Skin = { wall: upper, dress: upper, bars: upper }
const spring = 2.15,
  rise = 0.95,
  floor = 3.75,
  top = 6.2

export default {
  id: 'w100408076',
  name: 'Chapel colonnade, Peterhouse',
  partOf: 'w157556168',
  view: [98.8, 331, 77.4, 344.4, 3],
  wall: upper,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4 || !near(p[0], 75.5, 350.1)) return false
    for (const i of [1, 3])
      onSide(k, p[i], p[(i + 1) % 4], (w) => {
        const pitch = w / 3,
          half = pitch / 2 - 0.34
        for (let j = 0; j < 3; j++) {
          const c = pitch * (j + 0.5),
            head = curve(c, spring, half, rise, 8)
          rect(k, c - pitch / 2, c - half, spring, floor, 0, lower)
          rect(k, c + half, c + pitch / 2, spring, floor, 0, lower)
          rect(k, c - half, c + half, spring + rise, floor, 0, lower)
          spandrel(k, head, spring + rise, 0, lower)
          soffit(k, head, 0, -0.5, lower)
        }
        for (let j = 0; j <= 3; j++) {
          const x = Math.min(Math.max(pitch * j, 0.2), w - 0.2)
          k.box(x, spring / 2 - 0.1, -0.25, 0.5, spring + 0.2, 0.5, lower)
          k.box(x, 0.35, -0.22, 0.72, 0.9, 0.66, lower)
          k.box(x, spring - 0.06, -0.22, 0.7, 0.16, 0.66, upper)
          // Half column up to the string
          k.cyl(x, 2.15, 0.06, 0.16, 0.19, 2.7, lower, 8)
          k.box(x, 3.62, 0.08, 0.44, 0.22, 0.4, upper)
        }
        block(k, [0, w], [floor, floor + 0.2], [0, 0.22], upper, 'ftu')
        elevation(
          k,
          [0, w],
          [floor + 0.2, top],
          [{ y: 4.3, h: 1.35, w: 1.15, at: 3, lights: 3, plain: true, depth: 0.12 }],
          skin
        )
        merlons(k, [0, w], top, { wall: upper, cap: upper, pitch: 1.35, high: 0.5 })
      })
    // Ceiling of the walk, and the leads
    face(k, p.map(([x, z]): P3 => [x, floor, z]).reverse(), '#cfc4ad')
    deck(k, p, top, 'metal:#8f979c')
    return true
  },
} satisfies BuildingDetail
