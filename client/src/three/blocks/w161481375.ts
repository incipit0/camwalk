import { cowl, fill, openWall, plane, ridged, slab, slate, white } from '../regional/clareHallParts'
import type { Kit } from '../kit'
import { surveyFrame, type Plan } from '../regional/surveyFrame'
import { hole, type Hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Gillian Beer House, the oldest part of West Court, Clare Hall. A private house by Beecher and
// Stamford of about 1963, which the college bought in 1996.
//   Garden front, September 2000: https://www.cambridge2000.com/cambridge2000/html/0009/P9222592.html
//   The same in October 2021, with three ventilators on the ridge:
//   https://commons.wikimedia.org/wiki/File:West_Court,_Clare_Hall_2.jpg
//   History: https://www.clarehall.cam.ac.uk/history/
// Seen: the south front from the lounge to the east wing. Measured in the height survey of December
// 2019: the seven roofs. Estimates: the north wing, the yard and the walls behind.
const black = '#23282a',
  frame = '#e8e8e2'
/** Black iron rail round the roof terrace. */
function rail(k: Kit, l: number, r: number, y: number, z: number) {
  k.box((l + r) / 2, y + 0.98, z, r - l, 0.04, 0.04, black)
  k.box((l + r) / 2, y + 0.1, z, r - l, 0.03, 0.03, black)
  const n = Math.round((r - l) / 0.28)
  for (let i = 0; i <= n; i++)
    k.box(l + ((r - l) * i) / n, y + 0.5, z, i % 6 ? 0.018 : 0.04, 1, i % 6 ? 0.018 : 0.04, black)
}

const model: BuildingDetail = {
  id: 'w161481375',
  name: 'Gillian Beer House',
  aliases: ['Clare Hall West Court'],
  view: [-1246, -45, -1240, -63.5, 3],
  wall: white,
  eaves: 5.2,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 12) return false
    surveyFrame(k, site, 11, (wall) => {
      const plain = (
        a: [number, number],
        b: [number, number],
        top: number,
        holes: Hole[] = [],
        foot?: number
      ) =>
        wall(
          a,
          b,
          (w, base) => {
            openWall(k, w, base, top, holes, white)
            fill(k, holes, { frame, sill: '#d9d8d0' })
          },
          foot
        )
      const pairs = (at: number[], y: number, w = 1.5) => at.map((x) => hole(x, w, y, 1.15))

      // Lounge with the terrace on its roof.
      wall([0, 0], [12.3, 0], (w, base) => {
        const doors = [hole(-1.9, 3.7, 0.12, 2.25), hole(3.2, 3.3, 0.12, 2.25)],
          side = [hole(-4.9, 1.6, 0.95, 1.35)]
        openWall(k, w, base, 3.35, [...side, ...doors], white, [], 0.2)
        fill(k, doors, { frame: '#31383a', lights: 4, deep: 0.16 })
        fill(k, side, { frame, lights: 3 })
        k.box(0, 3.1, 0.06, w + 0.12, 0.5, 0.12, '#efece4')
        k.box(0, 3.37, 0.05, w + 0.2, 0.05, 0.2, black)
        rail(k, -w / 2 + 0.1, w / 2, 3.38, -0.1)
      })
      plain([0, 8], [0, 0], 3.35, [hole(1.6, 1.6, 0.95, 1.35)])
      wall([0, 8], [0, 0], (w) => rail(k, -w / 2, w / 2 - 0.1, 3.38, -0.1), 3.35)
      plane(
        k,
        [
          [0, 0, 3.36],
          [12.3, 0, 3.36],
          [12.3, 8, 3.36],
          [0, 8, 3.36],
        ],
        'felt:#8d8f8c'
      )

      // West range behind the terrace. Its south slope has a strip of glass.
      wall(
        [0, 8],
        [12.3, 8],
        (w) => {
          const lights = [hole(-4.4, 2.1, 3.7, 1.15), hole(4.7, 1.7, 3.7, 1.15)],
            long = [hole(0.4, 5.4, 3.5, 1.45)]
          openWall(k, w, 3.35, 5.2, [...lights, ...long], white)
          fill(k, lights, { frame, lights: 3 })
          fill(k, long, { frame, lights: 7 })
        },
        3.35
      )
      wall([0, 13.2], [0, 8], (w, base) => {
        const lights = [hole(0.6, 1.3, 1, 1.2), hole(0.6, 1.3, 3.7, 1.15)]
        openWall(k, w, base, 5.2, lights, white, [[0, 7]])
        fill(k, lights, { frame })
      })
      ridged(k, [0, 16.2], [8, 13.2], 5.2, 7, 'u', slate, { verge: [0.15, 0] })
      plane(
        k,
        [
          [6.4, 8.35, 5.53],
          [11.4, 8.35, 5.53],
          [11.4, 9.75, 6.5],
          [6.4, 9.75, 6.5],
        ],
        'zinc:#7f9196'
      )
      for (let i = 0; i <= 8; i++)
        k.rod(6.4 + i * 0.625, 5.55, -8.35, 6.4 + i * 0.625, 6.52, -9.75, 0.03, frame, 4)
      plain([5.2, 13.1], [0, 13.2], 5.2, [...pairs([-0.9], 1), ...pairs([-0.9], 3.7)])

      // Cross wing with a gable and a balcony over the garden.
      wall([12.3, 0], [20.2, 0], (w, base) => {
        const door = [hole(-1.4, 3.4, 0.12, 2.25)],
          up = [hole(-0.4, 2.3, 3.12, 2)]
        openWall(k, w, base, 5.2, [...door, ...up], white, [[0, 7.3]], 0.16)
        fill(k, door, { frame: '#31383a', lights: 4, deep: 0.14 })
        fill(k, up, { frame, lights: 3 })
        k.box(-0.6, 2.93, 0.55, 6.7, 0.2, 1.1, '#efece4')
        k.box(-0.6, 3.05, 0.55, 6.8, 0.04, 1.2, black)
        rail(k, -3.9, 2.7, 3.07, 1.05)
        for (const x of [-3.9, 2.7]) k.at(x, 0, 0.55, Math.PI / 2, () => rail(k, -0.5, 0.5, 3.07, 0))
        k.box(3.1, 5.9, 0.02, 0.3, 0.3, 0.04, '#8b9296')
      })
      plain([12.3, 8], [12.3, 0], 5.2, pairs([1.2], 3.7), 3.35)
      plain([20.2, 0], [20.2, 1.9], 5.2)
      wall([20.2, 13.4], [12, 13.4], (w, base) => {
        const lights = [...pairs([-1.8, 1.8], 1), ...pairs([-1.8, 1.8], 3.7)]
        openWall(k, w, base, 5.2, lights, white, [[0, 7.3]])
        fill(k, lights, { frame })
      })
      plain([20.2, 9], [20.2, 13.4], 5.2, [], 2.4)
      ridged(k, [12.3, 20.2], [0, 13.4], 5.2, 7.3, 'd', slate)

      // Link and yard, then the east wing.
      plain([20.2, 1.9], [30.8, 1.9], 5.2, [...pairs([-3.4, 0, 3.4], 1), ...pairs([-3.4, 0, 3.4], 3.7)])
      plain([30.8, 9], [20.2, 9], 5.2, pairs([-3, 0, 3], 3.7, 1.1), 2.4)
      ridged(k, [16.2, 34], [1.9, 9], 5.2, 6.9, 'u', slate, { verge: [0, 0] })
      plane(
        k,
        [
          [20.2, 13.4, 2.45],
          [30.8, 13.4, 2.45],
          [30.8, 9, 2.6],
          [20.2, 9, 2.6],
        ],
        'felt:#8d8f8c'
      )
      wall([30.8, 13.35], [20.2, 13.4], (w, base) => {
        const doors = [hole(-3, 0.95, 0.1, 2.05), hole(2.6, 0.95, 0.1, 2.05)]
        openWall(k, w, base, 2.5, [...doors, ...pairs([0], 1.1, 1.8).map((h) => ({ ...h, Y: 2.05 }))], white)
        fill(k, [hole(0, 1.8, 1.1, 0.95)], { frame, lights: 3 })
        for (const { l, r, y, Y } of doors)
          k.box((l + r) / 2, (y + Y) / 2, -0.08, r - l, Y - y, 0.05, '#4d6a78')
        k.box(0, 2.5, 0.02, w, 0.1, 0.1, '#dfe0dc')
      })
      wall([30.8, -1.2], [37.1, -1.2], (w, base) => {
        const lights = [...pairs([-1.3, 1.5], 1, 1.2), ...pairs([-1.3, 1.5], 3.7, 1.2)]
        openWall(k, w, base, 5.2, lights, white, [[0, 7]])
        fill(k, lights, { frame, sill: '#d9d8d0' })
      })
      plain([37.1, -1.2], [37.3, 13.3], 5.2, [
        ...pairs([-5, -1.6, 2, 5.4], 1, 1.3),
        ...pairs([-5, -1.6, 2, 5.4], 3.7, 1.3),
      ])
      wall([37.3, 13.3], [30.8, 13.4], (w, base) => {
        const lights = [hole(-1.2, 1, 0.1, 2.1), ...pairs([1.4], 1, 1.1), ...pairs([-1.2, 1.4], 3.7, 1.1)]
        openWall(k, w, base, 5.2, lights, white, [[0, 7]])
        fill(k, lights, { frame })
      })
      plain([30.8, 1.9], [30.8, -1.2], 5.2, pairs([0], 3.7, 1.1))
      plain([30.8, 13.4], [30.8, 9], 5.2, [], 2.4)
      ridged(k, [30.8, 37.2], [-1.2, 13.35], 5.2, 7, 'd', slate)

      // North wing.
      const beds = [-5.6, -1.9, 1.9, 5.6]
      const side = (a: Plan, b: Plan, door: number) =>
        wall(a, b, (w, base) => {
          const lights = [...pairs(beds, 1), ...pairs(beds, 3.65)],
            way = hole(door, 1.1, 0.1, 2.15)
          openWall(k, w, base, 5.1, [...lights, way], white)
          fill(k, lights, { frame, sill: '#d9d8d0' })
          k.box(door, 1.15, -0.08, 1.1, 2.15, 0.06, '#4d6a78')
          k.box(door, 1.55, -0.04, 0.6, 1, 0.03, 'glass:#4a565d')
          k.box(door, 2.45, 0.4, 1.7, 0.08, 0.8, '#dfe0dc')
        })
      side([5.2, 29.9], [5.2, 13.1], 3.75)
      side([12, 13.5], [12.1, 29.8], -3.75)
      wall([12.1, 29.8], [5.2, 29.9], (w, base) => {
        const lights = [hole(0, 1.2, 1, 1.2), hole(0, 1.2, 3.65, 1.15)]
        openWall(k, w, base, 5.1, lights, white, [[0, 6.9]])
        fill(k, lights, { frame })
      })
      ridged(k, [5.2, 12.05], [10.6, 29.85], 5.1, 6.9, 'd', slate, { verge: [0, 0.15] })

      // White stacks, and metal ventilators over the cross wing.
      for (const [u, d, top, w] of [
        [4.9, 9.7, 8.7, 1.05],
        [18.4, 8.6, 8.3, 0.8],
        [34, 9.4, 7.9, 0.8],
      ]) {
        slab(k, u, d, 5.4, top, w, 0.7, white)
        slab(k, u, d, top, top + 0.1, w + 0.12, 0.82, '#dcd9cf')
        k.cyl(u, top + 0.4, -d, 0.12, 0.2, 0.65, '#b98a62', 8)
      }
      for (const d of [3.2, 6, 11.4]) cowl(k, 16.25, d, 7.15, 0.75, 0.95, 'metal:#8b9193')
    })
    return true
  },
}
export default model
