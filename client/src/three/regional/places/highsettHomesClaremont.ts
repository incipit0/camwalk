import type { Kit } from '../../kit'
import { gravel } from '../hillsVillas'
import type { Place } from '../placePainters'
import { gardenWall, hedge, pave, shrub } from '../placeParts'
import { court, ends, garden, half, hedges, wall } from './plans/highsettHomesClaremont'

// The court of Claremont: a garden inside a gravel drive with one-way traffic, between two short
// terraces of the 1860s. Pevsner calls it a gravelled garden, and the New Town and Glisson Road
// appraisal of 2012 an open landscaped court. Geograph 5399601 (2017) shows the drive, the low
// planting and a sumac at the west end. The outline of the garden, its hedges and the other trees
// are estimates, and so is the wall at the east end.
const place: Place = {
  // One sheet of gravel takes the place of the mapped drive.
  ribbon() {},
  *paint(k: Kit) {
    pave(
      k,
      [court(-3.8, -3.3), court(4.9, -3.3), court(4.9, -6), court(33, -6), court(33, 7.8), court(-3.8, 7.8)],
      -0.012,
      gravel
    )
    yield
    pave(k, garden, 0.004, 'stone:#bdb5a6')
    const inner = garden.map(([x, z]): [number, number] => {
      const [cx, cz] = court((ends[0] + ends[1]) / 2, 0)
      return [cx + (x - cx) * 0.985, cz + (z - cz) * 0.97]
    })
    pave(k, inner, 0.012, 'grass:#78a556')
    yield
    for (const [, line, depth, height] of hedges) {
      hedge(k, line, height, depth, '#6b8a52')
      yield
    }
    const tints = ['#5d7f45', '#93873c', '#46683a', '#7b4a3a']
    for (let s = ends[0] + 1; s < ends[1]; s += 4.6) {
      const i = Math.round(s)
      shrub(k, ...court(s, ((i % 3) - 1) * half * 0.35), 0.7 + (i % 3) * 0.15, tints[i % 4])
      yield
    }
    // Low plants at the foot of both terraces, between the bays.
    for (const [s, o] of [
      [8.2, -5.7],
      [15.8, -5.7],
      [28.6, -5.7],
      [7.6, 7.5],
      [19.4, 7.5],
      [29.4, 7.5],
    ]) {
      shrub(k, ...court(s, o), 0.45, tints[Math.round(s) % 3])
      yield
    }
    gardenWall(k, wall, 1.9, 'stock:#c9c4b4', 'stone:#c9c0b0', 0.28)
  },
}
export default place
