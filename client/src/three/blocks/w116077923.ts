import type { Vec2 } from '../../geo'
import { aboveCam } from '../regional/forumFrame'
import { paintHall } from '../regional/forumHall'
import { paintPergola, paintWing } from '../regional/forumWing'
import { forumTints } from '../regional/hauserCladding'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// Glazed hall, cafe deck and two-storey south wing of the Entrepreneurship Centre, 2010.
// https://commons.wikimedia.org/wiki/File:West_Cambridge_site_-_geograph.org.uk_-_4124414.jpg 26 June 2014
// https://www.geograph.org.uk/photo/5604081 19 November 2017, east glass and landing
// https://www.geograph.org.uk/photo/1662075 12 January 2010, wing, terrace frame and roof
// https://wilkinsoneyre.com/projects/university-of-cambridge-hauser-forum deck, louvres and hall, about 2010
// Measured: floor, both roofs and the terrace frame, from the Environment
// Agency 1 m survey. Seen: glass grid, overhangs, brackets, ties and red walls.
// Estimated: tints, bay counts, room depths, and the wing's north and west
// walls. The cafe reopened under a new name in January 2026. No view of its new
// lettering was found, so it carries no name here.
const model: BuildingDetail = {
  id: 'w116077923',
  name: 'Entrepreneurship Centre, south wing',
  partOf: 'w164365620',
  view: [-1870.6, -500.4, -1880, -512.6, 5],
  wall: forumTints.pale[0],
  eaves: 7.6,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 11) return false
    const [nw, sw, se, bend, ne, link, range, west, wingNe, wingNw, wingSw] = site.points
    // The hall's inner corner lies on the south end of the main range.
    const t = 0.837,
      inner: Vec2 = [range[0] + (west[0] - range[0]) * t, range[1] + (west[1] - range[1]) * t]
    // The deck and roof stop in front of the wing's louvres.
    const w = length(wingSw, nw),
      [ex, ez] = [(nw[0] - wingSw[0]) / w, (nw[1] - wingSw[1]) / w]
    const front = (u: number): Vec2 => [nw[0] + ex * u - ez * 0.98, nw[1] + ez * u + ex * 0.98]
    aboveCam(k, site, () => {
      paintHall(k, { nw, sw, se, bend, ne, link, range, inner }, front(-3.15), front(0.02))
      paintWing(k, { sw: wingSw, se: nw, inner, range: west, ne: wingNe, nw: wingNw })
      paintPergola(k, west, range)
    })
    return true
  },
}
export default model
