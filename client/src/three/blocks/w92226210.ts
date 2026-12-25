import {
  block,
  brick,
  bronze,
  concrete,
  face,
  felt,
  gallery,
  inCourt,
  onWall,
  opening,
  parapet,
  pierced,
  plate,
  type Hole,
} from '../regional/newHallCourt'
import type { BuildingDetail } from './types'

// North range of Fountain Court at Murray Edwards College: a glazed gallery with
// a common room on the lawn, and the walkway past the hall to the lodge.
// Plan: OpenStreetMap. Roof levels: Environment Agency lidar.
// Court front: the matching range across the court, Cmglee, September 2014,
//   https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_New_Hall_Fountain_Court.jpg
// Lawn side: cut-away drawing in the estates strategy by Walters and Cohen, 2024,
//   https://www.waltersandcohen.com/projects/murray-edwards-college-cambridge
// There is no close photograph of the lawn side. Its windows are estimates from
// the drawing, and so are the high lights of the walkway.
const low = 13.9,
  top = 18.7,
  band = 17.62

const model: BuildingDetail = {
  id: 'w92226210',
  name: 'Fountain Court North Range, Murray Edwards College',
  partOf: 'w155165981',
  view: [-624.8, -1183.6, -624.6, -1174.4, 3],
  wall: brick,
  eaves: 4.1,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    inCourt(k, site, () => {
      onWall(k, [-41.2, -11.85], [-12.9, -11.9], (w) => gallery(k, w, 12, 13.2, 4))
      onWall(k, [-12.9, -11.9], [20.02, -12], (w) => {
        const lights = Array.from({ length: 5 }, (_, i): Hole => [18.6 + i * 1.6, 16.7, 1.2, 0.7])
        parapet(k, 0, w, band, top, concrete)
        pierced(k, [0, w], [13.3, band], lights, brick)
        for (const hole of lights) opening(k, hole, 0.2, bronze)
      })
      // Lawn side of the walkway. Orchard Court stands against the middle of it.
      onWall(k, [20.05, -17.68], [6.31, -17.74], (w) => {
        const lights = Array.from({ length: 5 }, (_, i): Hole => [0.75 + i * 2.6, 16.65, 1.85, 0.72])
        parapet(k, 0, w, band, top)
        pierced(k, [0, w], [low, band], lights, brick)
        for (const hole of lights) opening(k, hole, 0.22, bronze, { posts: [0.92] })
      })
      onWall(k, [-5.46, -17.94], [-16.64, -17.88], (w) => {
        const lights = Array.from({ length: 4 }, (_, i): Hole => [0.6 + i * 2.6, 15.6, 2.1, band - 15.6])
        parapet(k, 0, w, band, top)
        pierced(k, [0, w], [low, band], lights, brick)
        for (const hole of lights) opening(k, hole, 0.24, bronze, { posts: [1.05], rails: [0.55] })
      })
      // Side entrance beside the common room
      onWall(k, [-16.64, -17.88], [-16.67, -20.7], (w) => {
        face(k, 0, w, low, band, 0, brick)
        parapet(k, 0, w, band, top)
      })
      onWall(k, [-16.67, -20.7], [-22.76, -20.86], (w) => {
        const door: Hole = [1.5, 14.62, 1.9, 2.5]
        parapet(k, 0, w, band, top)
        pierced(k, [0, w], [low, band], [door], brick)
        opening(k, door, 0.5, bronze, { posts: [0.92, 0.98], rails: [0.7], bar: 0.09 })
      })

      // Common room: pairs of tall doors between brick piers
      const high = 20,
        lintel = 18.75
      const front = (a: [number, number], b: [number, number], at: number[]) =>
        onWall(k, a, b, (w) => {
          const holes = at.map((x): Hole => [x, 15.1, 2.1, 2.75])
          parapet(k, 0, w, lintel, high)
          pierced(k, [0, w], [low, lintel], holes, brick)
          for (const hole of holes) {
            opening(k, hole, 0.36, bronze, { posts: [1, 1.1], rails: [0.7, 2.15], bar: 0.09 })
            k.box(hole[0] + 1.05, 18, -0.02, 2.3, 0.3, 0.1, concrete)
            k.box(hole[0] + 1.05, 14.98, 0.02, 2.2, 0.24, 0.8, concrete)
          }
        })
      front([-22.76, -20.86], [-22.64, -27.03], [2])
      front([-22.64, -27.03], [-41.31, -27.42], [1.5, 5.9, 10.4, 14.9])
      front([-41.31, -27.42], [-41.25, -20.3], [2.4])
      onWall(k, [-41.2, -17.85], [-22.7, -17.85], (w) => face(k, 0, w, 18.5, high, 0, brick))
      onWall(k, [-41.2, -20.3], [-41.2, -17.85], (w) => face(k, 0, w, 18.5, high, 0, brick))
      onWall(k, [-22.72, -17.85], [-22.74, -20.86], (w) => face(k, 0, w, 18.5, high, 0, brick))

      plate(k, -41, -27.1, -22.9, -17.95, 19.8, felt)
      plate(k, -41.2, -17.85, 20, -12, 18.58, felt)
      plate(k, -22.72, -20.6, -16.8, -17.85, 18.58, felt)
      for (let i = 0; i < 3; i++) {
        const x = -38 + i * 5.4
        block(k, [x, x + 2.2], [19.8, 20.15], [-23.6, -21.4], 'metal:#a3a8a8', 'fblr')
        plate(k, x, -23.6, x + 2.2, -21.4, 20.15, 'glass:#93a4a8')
      }
    })
    return true
  },
}
export default model
