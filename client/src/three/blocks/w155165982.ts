import type { Kit } from '../kit'
import {
  block,
  brick,
  bronze,
  concrete,
  face,
  felt,
  gallery,
  inCourt,
  light,
  lining,
  onWall,
  opening,
  parapet,
  pierced,
  plate,
  timber,
  type Hole,
} from '../regional/newHallCourt'
import type { BuildingDetail } from './types'

// South range of Fountain Court, with the garden front of Murray Edwards College.
// Plan: OpenStreetMap. Roof levels: Environment Agency lidar.
// Garden front: the college's own view of June 2024 and Kim Fyson, 23 July 2013,
//   https://www.geograph.org.uk/photo/4029105
// Court front: Cmglee, September 2014,
//   https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_New_Hall_Fountain_Court.jpg
// The openings from 26 to 58 m along the garden front are measured from the 2024
// view. Estimated: those further west, and the east and south sides of the wing.
const frame = 'metal:#cfd2cd',
  curtain = 'matte:#d9d8cf'
const low = 13.9,
  band = 18.15,
  top = 19.42

/** Two levels of rooms: a wide window, a smooth concrete panel and the lights of the floor below. */
function study(k: Kit, x: number) {
  const w = 2.9,
    deep = 0.32,
    hole: Hole = [x, low, w, band - low]
  lining(k, hole, deep, brick)
  light(k, [x, 16.3, w, band - 16.3], -deep, frame, { posts: [1.9], rails: [] })
  k.box(x + 2.4, 17.32, 0.02 - deep, 0.95, 0.06, 0.06, frame)
  face(k, x + 0.08, x + 0.52, 16.36, band - 0.06, 0.012 - deep, curtain)
  face(k, x, x + w, 15.22, 16.3, 0.1 - deep, concrete)
  plate(k, x, -deep, x + w, 0.1 - deep, 16.3, concrete)
  plate(k, x, -deep, x + w, 0.1 - deep, 15.22, concrete, true)
  light(k, [x + 0.35, low, w - 0.7, 15.22 - low], -deep, frame, { posts: [1.35], rails: [0.95] })
  for (const at of [x, x + w - 0.35]) face(k, at, at + 0.35, low, 15.22, 0.06 - deep, brick)
}

/** Red-brown timber doors under a fixed light, one step above the terrace. */
function doors(k: Kit, hole: Hole) {
  const [x, y, w, h] = hole
  opening(k, hole, 0.4, timber, { posts: [w / 2 - 0.06, w / 2 + 0.06], rails: [0.75, h - 0.62], bar: 0.12 })
  k.box(x + w / 2, y - 0.12, -0.12, w, 0.24, 0.66, concrete)
  for (const s of [-0.18, 0.18]) k.box(x + w / 2 + s, y + 1.1, -0.29, 0.03, 0.24, 0.05, frame)
}

const model: BuildingDetail = {
  id: 'w155165982',
  name: 'Fountain Court South Range, Murray Edwards College',
  partOf: 'w155165981',
  view: [-634.5, -1105.5, -629.5, -1122.4, 3],
  wall: brick,
  eaves: 4.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 12) return false
    inCourt(k, site, () => {
      onWall(k, [-44.79, 20.98], [13.27, 20.69], (w) => {
        const rooms = [2.6, 9.3, 13.4, 19.4, 26.1, 33].map((x): [number, () => void] => [x, () => study(k, x)]),
          hall: Hole = [38.2, 14.95, 2.9, band - 14.95],
          common: Hole = [48.4, 14.95, 2.6, band - 14.95],
          long: Hole = [51.85, 14.95, 6, band - 14.95]
        pierced(
          k,
          [0, w],
          [low, band],
          [...rooms.map(([x]): Hole => [x, low, 2.9, band - low]), hall, common, long],
          brick
        )
        for (const [, paint] of rooms) paint()
        doors(k, hall)
        doors(k, common)
        opening(k, long, 0.3, frame, { posts: [3], rails: [2.62] })
        k.box(long[0] + 3, 15.72, -0.26, 5.9, 0.22, 0.05, '#dcdcd4')
        for (const x of [1.5, 4.5]) k.box(long[0] + x, band - 0.3, -0.27, 0.06, 0.5, 0.06, frame)
        k.box(long[0] + 3, 14.88, 0.04, 6.1, 0.14, 0.2, concrete)
        parapet(k, 0, w, band, top)
      })
      // West end, up to the library
      onWall(k, [-44.66, 15.48], [-44.79, 20.98], (w) => {
        const hole: Hole = [1.7, 16.3, 1.9, band - 16.3]
        pierced(k, [0, w], [low, band], [hole], brick)
        opening(k, hole, 0.3, frame, { posts: [1.2] })
        parapet(k, 0, w, band, top)
      })
      onWall(k, [-4.89, 12.11], [-41.45, 11.91], (w) => gallery(k, w, 15, 13.2, 2))
      onWall(k, [13.5, 12.25], [4.6, 12.05], (w) => {
        const high = [1, 3.4, 5.8].map((x): Hole => [x, 17, 1.9, 0.7])
        pierced(k, [0, w], [13.6, 18.7], high, brick)
        for (const hole of high) opening(k, hole, 0.2, bronze, { posts: [0.95] })
      })

      // Wing towards the drive
      onWall(k, [13.27, 20.69], [13.15, 26.65], (w) => {
        const hole: Hole = [1.2, 14.95, 2.7, band - 14.95]
        pierced(k, [0, w], [low, band], [hole], brick)
        doors(k, hole)
        parapet(k, 0, w, band, top)
      })
      onWall(k, [13.15, 26.65], [19.95, 26.65], (w) => {
        const hole: Hole = [2, 15.7, 2.8, band - 15.7]
        pierced(k, [0, w], [low, band], [hole], brick)
        opening(k, hole, 0.3, frame, { posts: [1.4], rails: [1.75] })
        parapet(k, 0, w, band, top)
      })
      onWall(k, [19.95, 26.65], [19.95, 12.38], (w) => {
        const holes = [2.2, 6.2, 10.2].map((x): Hole => [x, 16.6, 1.9, 1.3])
        pierced(k, [0, w], [low, band], holes, brick)
        for (const hole of holes) opening(k, hole, 0.25, frame, { posts: [0.95] })
        parapet(k, 0, w, band, top)
      })

      const deck = 18.55
      plate(k, -41.6, 12, 19.75, 20.8, deck, felt)
      plate(k, -44.6, 15.5, -41.6, 20.8, deck, felt)
      plate(k, 13.4, 20.8, 19.75, 26.5, deck, felt)
      // Low rooflights over the corridor between the rooms
      for (let i = 0; i < 6; i++) {
        const x = -38 + i * 6.2
        block(k, [x, x + 1.8], [deck, deck + 0.32], [15.4, 16.6], 'metal:#a3a8a8', 'fblr')
        plate(k, x, 15.4, x + 1.8, 16.6, deck + 0.32, 'glass:#93a4a8')
      }
      // Raised roof of the common room behind the parapet
      block(k, [-17.8, -4.8], [deck, 19.35], [14.6, 20.3], felt)
      block(k, [3.2, 19.4], [deck, 19.35], [14.6, 20.3], felt)
    })
    return true
  },
}
export default model
