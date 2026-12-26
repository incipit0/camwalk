import { length, yawOf } from '../roadPlan'
import type { BuildingDetail } from './types'

// The 28th's hire page places the ramp at the front of the rebuilt hall
// and an exit at each end. The public footway runs from the end of
// Flamsteed Road past the garages, north and east of the hut.
// https://www.28thcambridgescouts.org.uk/group/scouthut.html (23 January 2019)
// https://www.cambridgescouts.org.uk/groups/28thcambridge/ (checked 26 December 2026)
// The body, railings and paved approach are in streets/w3993185. The
// projecting fascia, rainwater goods, lights and lettering are estimates.
export default {
  id: 'w172506990',
  name: '28th Cambridge Scout Hut',
  aliases: ['28th Cambridge Scout Group', "28th Cambridge (St John's) Scout Group"],
  view: [1657.6, 1554.8, 1654, 1572.05, 2.08],
  extra(k, site, eaves) {
    const [back, left, right] = site.points,
      w = length(left, right),
      d = length(left, back),
      centre = w / 2
    const green = 'enamel:#325949',
      light = 'metal:#d8dcd4',
      dark = 'metal:#424b49'
    k.at(left[0], 0, left[1], yawOf(left, right), () => {
      // The deep cap turns the corner and runs the length of the hall.
      for (const x of [0, w]) {
        k.box(x, eaves - 0.12, -d / 2, 0.21, 0.26, d + 0.21, green)
        for (const z of [-0.42, -d + 0.42]) {
          const edge = x + (x === 0 ? -0.067 : 0.067)
          k.cyl(edge, eaves / 2, z, 0.056, 0.056, eaves - 0.06, dark, 8)
          for (const h of [0.49, 2.71]) k.cyl(edge, h, z, 0.068, 0.068, 0.065, light, 8)
        }
      }
      for (const z of [0, -d]) k.box(centre, eaves - 0.12, z, w, 0.26, 0.21, green)
      // The entrance is centred in the short elevation, with a high
      // cantilevered roof clear of the gate and the width of the walk.
      k.box(centre, 2.71, 0.82, 3.58, 0.14, 1.73, light)
      k.box(centre, 2.78, 1.66, 3.66, 0.24, 0.1, green)
      for (const s of [-1, 1]) {
        k.box(centre + s * 1.57, 3.15, 0.78, 0.047, 0.047, 1.67, dark, 0.47)
        k.box(centre + s * 1.19, 2.3, 0.112, 0.17, 0.23, 0.17, dark)
        k.box(centre + s * 1.19, 2.31, 0.202, 0.13, 0.18, 0.045, '#eee4c5')
      }
      k.box(centre, 3.28, 0.089, 3.89, 0.65, 0.12, green)
      k.sign(centre, 3.28, 0.157, 3.68, 0.46, '28th Cambridge Scouts', '#325949', '#f4f2e4', 0, {
        border: false,
        weight: 600,
      })
    })
  },
} satisfies BuildingDetail
