import {
  cowl,
  dark,
  fill,
  openWall,
  plane,
  quad,
  seams,
  slab,
  slate,
  upright,
  white,
  wires,
} from '../regional/clareHallParts'
import { surveyFrame } from '../regional/surveyFrame'
import { hole, type Hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Salje Building, West Court, Clare Hall. Cowper Griffith Architects, 2009 to 2010.
//   Front Court side, September 2010: https://www.cambridge2000.com/cambridge2000/html/2010/P91218309.html
//   North-east corner, September 2010: https://www.cambridge2000.com/cambridge2000/html/2010/P91718334.html
//   Two single slopes of three storeys, set off from each other, with raised entrances:
//   https://www.cowpergriffith.co.uk/salje-institute/
// Seen: the west, north and north-east sides. Measured in the height survey of December 2019: walls
// of 8.4 m and a middle line at 10.1 m. Estimates: the south end and half of the east side.
const metal = 'metal:#8d9499',
  trim = 'metal:#9aa0a3',
  timber = 'matte:#a9764a',
  frame = '#5d656b'

const model: BuildingDetail = {
  id: 'w161481381',
  name: 'Salje Building',
  partOf: 'w161481375',
  view: [-1196.5, -97, -1204, -92, 4],
  wall: white,
  eaves: 8.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 11) return false
    surveyFrame(k, site, 10, (wall) => {
      const crest = 10.1,
        eaves = 8.35,
        west = 15.2,
        east = 18.1
      // Front Court: boxed windows in white brick, and rooms behind metal under the eaves.
      wall([0, west], [0, 0], (w, base) => {
        const at = [-5.4, -1.8, 1.8, 5.4]
        const boxes = at.flatMap((x) => [hole(x, 1.9, 0.75, 1.65), hole(x, 1.9, 3.7, 1.65)])
        openWall(k, w, base, 6, boxes, white, [], 0.1)
        for (const { l, r, y, Y } of boxes) {
          // Zinc boxes that lean out a little at the top.
          for (const x of [l + 0.03, r - 0.03]) k.box(x, (y + Y) / 2, 0.12, 0.07, Y - y, 0.42, metal)
          for (const v of [y, Y]) k.box((l + r) / 2, v, 0.14, r - l + 0.12, 0.08, 0.46, metal)
          k.box(l + 0.32, (y + Y) / 2, 0.2, 0.5, Y - y - 0.1, 0.04, metal)
        }
        fill(k, boxes, { frame, lights: 1, deep: 0.02 })
        const lights = [-6.4, -2.6, 1.6, 6.7].map((x) => hole(x, 1.5, 6.3, 1.6))
        k.at(0, 0, -0.1, 0, () => {
          openWall(k, w, 6, 8.2, lights, metal, [], 0.08)
          fill(k, lights, { frame, lights: 1, deep: 0.06 })
          seams(k, -w / 2, w / 2, 6, 8.2, 0, metal, 0.7)
        })
        k.box(0, 6, 0, w, 0.05, 0.2, trim)
        // Louvres in front of the gutter.
        for (const z of [0.25, 0.45, 0.65, 0.85]) k.box(0, 8.24, z, w + 0.6, 0.04, 0.09, trim)
        for (const x of [-7, -3.5, 0, 3.5, 7]) k.box(x, 8.2, 0.45, 0.06, 0.05, 0.95, trim)
      })
      const gable = (a: [number, number], b: [number, number], rise: 1 | -1, holes: Hole[]) =>
        wall(a, b, (w, base) => {
          openWall(k, w, base, 8.2, holes, white)
          fill(k, holes, { frame, lights: 1 })
          upright(
            k,
            [
              [-w / 2, 8.2],
              [w / 2, 8.2],
              [(rise * w) / 2, crest],
            ],
            metal
          )
          seams(
            k,
            -w / 2 + (rise > 0 ? w * 0.4 : 0),
            w / 2 - (rise > 0 ? 0 : w * 0.4),
            8.2,
            8.75,
            0,
            metal,
            0.7
          )
        })
      gable([0, 0], [7, 0], 1, [hole(-1, 1.3, 1, 1.5), hole(-1, 1.3, 3.9, 1.5), hole(1.6, 0.6, 6.4, 1.1)])
      gable([7, west], [0, west], -1, [hole(0.4, 1.2, 6.4, 1.3)])
      wall([7, 0], [11.8, 0], (w, base) => {
        const glazed = { l: -w / 2 + 0.1, r: w / 2 - 0.1, y: 0.2, Y: 7.9 }
        quad(k, -w / 2, w / 2, base, 0.2, 0, white)
        fill(k, [glazed], { frame, lights: 3, bars: [0.33, 0.37, 0.68, 0.72], deep: -0.02 })
        slab(k, 0, -0.1, 7.9, 8.1, w, 0.5, metal)
      })
      // Short gable end of the east half, over the glazed stair.
      wall(
        [7, 2],
        [13.9, 2],
        (w) =>
          upright(
            k,
            [
              [-w / 2, 8],
              [w / 2, 8],
              [w / 2, eaves],
              [-w / 2, crest],
            ],
            metal
          ),
        8
      )
      wall([11.8, 0], [11.8, 1.95], (w, base) => quad(k, -w / 2, w / 2, base, 8, 0, white))
      plane(
        k,
        [
          [7, 0, 8.05],
          [11.9, 0, 8.05],
          [11.9, 2, 8.15],
          [7, 2, 8.15],
        ],
        dark
      )
      wall([11.8, 2], [13.9, 2], (w, base) => {
        const small = [hole(0, 0.6, 1, 1.2), hole(0, 0.6, 3.9, 1.2)]
        openWall(k, w, base, 8.2, small, white)
        fill(k, small, { frame, lights: 1 })
      })

      // Brook side: glazed rooms behind balconies of timber slats.
      wall([13.9, 2], [13.9, 11.4], (w, base) => {
        const doors = [0.15, 3.05].flatMap((y) => [hole(-2.3, 2.6, y, 2.25), hole(2.2, 2.6, y, 2.25)])
        openWall(k, w, base, 6, doors, white)
        fill(k, doors, { frame, lights: 3 })
        k.at(0, 0, -0.1, 0, () => {
          const up = [hole(-2.6, 1.6, 6.3, 1.6), hole(2.2, 2.4, 6.05, 2)]
          openWall(k, w, 6, 8.25, up, metal, [], 0.08)
          fill(k, up, { frame, lights: 2, deep: 0.06 })
          seams(k, -w / 2, w / 2, 6, 8.25, 0, metal, 0.7)
        })
        for (const [i, y] of [0.1, 3, 5.95].entries()) {
          const [l, r] = i === 2 ? [0.4, w / 2] : [-w / 2 + 0.3, w / 2]
          k.box((l + r) / 2, y - 0.1, 0.65, r - l, 0.16, 1.3, '#6d6f6c')
          for (let n = 0; n < 8; n++) k.box((l + r) / 2, y - 0.12 + n * 0.125, 1.32, r - l, 0.085, 0.04, timber)
          k.at(l, 0, 0.66, Math.PI / 2, () => {
            for (let n = 0; n < 8; n++) k.box(0, y - 0.12 + n * 0.125, 0, 1.3, 0.085, 0.04, timber)
          })
          wires(k, l, r, y + 0.1, 1.32, 1.02, trim)
        }
      })
      // The zinc bay at the corner, with two boxed windows.
      const bay = 6.7,
        ring: [number, number][] = [
          [13.9, 11.4],
          [19.2, 11.4],
          [19.1, 14.7],
          [14.7, 17.6],
        ]
      ring.slice(1).forEach((b, i) => {
        const a = ring[i]
        wall(a, b, (w, base) => {
          quad(k, -w / 2, w / 2, base, bay, 0, metal)
          seams(k, -w / 2, w / 2, base, bay, 0, metal, 0.62)
          if (i === 0) {
            const open = [0.15, 3.05].map((y) => hole(-0.6, 2, y, 2.2))
            k.at(0, 0, 0.12, 0, () => fill(k, open, { frame, lights: 2, deep: 0.08 }))
          }
          if (i < 2) return
          for (const y of [0.95, 3.75]) {
            k.box(0.9, y + 0.75, 0.22, 1.7, 1.5, 0.42, 'glass:#4a565d')
            for (const v of [y, y + 1.5]) k.box(0.9, v, 0.25, 1.85, 0.1, 0.55, trim)
            for (const x of [0.05, 0.9, 1.75]) k.box(x, y + 0.75, 0.45, 0.06, 1.5, 0.06, trim)
          }
          k.box(-1.7, 3.2, 0.03, 0.1, 4.6, 0.05, '#2b3034')
        })
      })
      plane(
        k,
        [
          [13.9, 11.4, bay],
          [19.2, 11.4, bay - 0.35],
          [19.1, 14.7, bay - 0.35],
          [14.7, 17.6, bay],
          [13.9, 17.7, bay],
        ],
        dark
      )
      wall(
        [13.9, 11.4],
        [13.9, east - 0.3],
        (w) => quad(k, -w / 2, w / 2, bay - 0.4, 8.25, 0, white),
        bay - 0.4
      )

      // North side: the gable of the east half, then the glazed stair in the corner.
      wall([14.7, 17.6], [4, 18.4], (w, base) => {
        const small = [-1.2, 0.6].flatMap((x) => [hole(x, 0.55, 1.2, 1.1), hole(x, 0.55, 3.9, 1.1)])
        const cut = w / 2 - 3
        pillars()
        openWall(k, w, base, 8.2, [...small, hole(1.4, 0.6, 6.5, 1.2)], white, [
          [w / 2, 9.3],
          [cut, crest],
        ])
        fill(k, [...small, hole(1.4, 0.6, 6.5, 1.2)], { frame, lights: 1 })
        function pillars() {
          k.box(-w / 2 + 0.4, 4, 0.06, 0.1, 8, 0.1, '#c9cccb')
        }
      })
      wall([4, 18.4], [4.2, west], (w, base) => {
        quad(k, -w / 2, w / 2, base, 0.2, 0, white)
        fill(k, [{ l: -w / 2 + 0.05, r: w / 2 - 0.05, y: 0.2, Y: 7.9 }], {
          frame,
          lights: 2,
          bars: [0.33, 0.37, 0.68, 0.72],
          deep: -0.02,
        })
        quad(k, -w / 2, w / 2, 7.9, 9.4, 0, metal)
      })
      // Both slopes, their eaves and the ventilators on the line between them.
      plane(
        k,
        [
          [-0.35, west + 0.1, 8.26],
          [-0.35, -0.1, 8.26],
          [7, -0.1, crest],
          [7, west + 0.1, crest],
        ],
        slate
      )
      plane(
        k,
        [
          [14.3, 1.9, 8.24],
          [14.3, 17.8, 8.24],
          [7, 18.3, crest],
          [7, 1.9, crest],
        ],
        slate
      )
      plane(
        k,
        [
          [4, 18.45, 9.35],
          [4, west, 9.35],
          [7, west, crest],
          [7, 18.3, crest],
        ],
        slate
      )
      slab(k, 14.3, 9.8, 8.1, 8.26, 0.08, 16, trim)
      for (const d of [3.4, 8.4, 13.4]) cowl(k, 7, d, 9.75, 1.05, 1.5, metal)
    })
    return true
  },
}
export default model
