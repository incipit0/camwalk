import type { Kit } from '../kit'
import { chimney, corners, range, slates } from '../regional/downingNorth'
import { walls } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// East block beside Downing College Chapel, by A. T. Scott, 1950 to 1953.
// Storeys, windows, cornice, blocking course, pipes and stack: the photographs
// listed in ../regional/downingNorth.ts, and Cambridge 2000 photo P6271560.
// Heights: Environment Agency 1 m lidar. Doors: the mapped steps.
// The spacing of the bays and the whole north side are estimated.
const id = 'w134800769'
const wide = 19.83,
  long = 21.94
/** The front with the chapel, then the front that stands 2.5 m further back. */
const near = [1.6, 5.2, 8.8, 12.4, 16],
  far = [2.4, 6.1, 9.8, 13.5, 17.2, 20.3]

function roofs(k: Kit) {
  k.at(406.4, 0, 314.8, 0.54, () => {
    slates(k, [-0.1, wide - 0.3], [-12.2, -0.3], [9.95, 12], [0, 5.9])
    chimney(k, 3.7, -2.5, 10.4, 12.45)
    chimney(k, 15.6, -9.6, 10.6, 12.6)
  })
  // The lower roof runs on into the hip of the other.
  k.at(422, 0, 302.5, 0.515, () => {
    slates(k, [-4.6, long - 0.3], [-8.86, -0.3], [9.95, 11.45], [0, 4.3])
    chimney(k, 12.2, -4.6, 11, 12.5)
  })
}

const model: BuildingDetail = {
  id,
  name: 'Chapel Range East, Downing College',
  partOf: 'w134800768',
  view: [429.5, 322.5, 419.6, 306.6, 5],
  eaves: 10.04,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    walls(k, site, 10.04, ({ w }, base, i) => {
      const ends = corners(site.points, i)
      const plain = { w, base, ends, seed: i + 11 }
      if (i === 0) range(k, { ...plain, bays: near, door: 8.8, pipes: [3.4, 14.2] })
      else if (i === 2) range(k, { ...plain, bays: far, door: 13.5, pipes: [4.25, 15.35] })
      else if (i === 4) range(k, { ...plain, bays: far.map((u) => w - u), pipes: [6.6], rear: true })
      else if (i === 6) range(k, { ...plain, bays: near.map((u) => w - u), pipes: [5.6], rear: true })
      else if (i !== 7) range(k, { ...plain, rear: true }) // Edge 7 is the party wall of the chapel.
    })
    roofs(k)
    return true
  },
}
export default model
