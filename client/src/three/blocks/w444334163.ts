import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { campusRoof } from './academicRange'
import { elevation, steel } from './hillsCollege'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// Linda Sinclair Building, completed 2016. Purbeck Road is the 58 m
// south elevation. The performing arts rooms turn the corner onto Hills
// Road. The coloured panes, light divisions and roof array are estimates.
// https://www.rhpartnership.co.uk/assets/uploads/documents/CSE_-_Hills_Road_New_Classroom_Block.pdf
// https://democracy.cambridge.gov.uk/documents/b8340/140564FUL%20Hills%20Road%20Report%20and%20Drawings%2006th-Aug-2014%2009.30%20Planning.pdf?T=9
const brick = 'brick:#b96c58'
const frame = 'metal:#999d9c'
const panes = ['glass:#638f93', 'glass:#aaa486', 'glass:#668099', 'glass:#a66b55']
const h = 10.7

function classroom(k: Kit, x: number, y: number) {
  k.box(x, y, 0.034, 2.273, 2.288, 0.12, steel)
  panel(k, x - 0.196, y, 0.101, 1.716, 2.126, 'glass:#526675')
  panel(k, x - 0.723, y, 0.11, 0.061, 2.168, frame)
  panel(k, x - 0.196, y + 0.611, 0.11, 1.716, 0.058, frame)
  // The louvred panel occupies one side of each window.
  for (let i = 0; i < 8; i++) panel(k, x + 0.894, y + (i - 3.5) * 0.265, 0.109, 0.324, 0.094, 'metal:#696d6d')
  k.box(x, y - 1.156, 0.119, 2.366, 0.094, 0.249, frame)
}
function studio(k: Kit, x: number, i: number) {
  k.box(x, 5.403, 0.037, 1.167, 9.481, 0.136, steel)
  for (let j = 0; j < 6; j++) panel(k, x, 1.475 + j * 1.57, 0.11, 1.018, 1.496, panes[(i * 3 + j) % 4])
  for (const sign of [-1, 1]) k.box(x + sign * 0.624, 5.403, 0.105, 0.135, 9.68, 0.36, brick)
}

const model: BuildingDetail = {
  id: 'w444334163',
  name: 'Linda Sinclair Building',
  partOf: 'r2201037',
  view: [1302.3, 1807.64, 1293.92, 1798.87, 5.29],
  wall: brick,
  roof: 'metal:#737778',
  eaves: h,
  roofRise: 0,
  facade: () => true,
  extra(k, { points: p }) {
    for (const edge of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
      elevation(k, p, edge, (w) => {
        k.box(0, 10.684, -0.016, w + 0.033, 0.116, 0.282, frame)
        if (edge >= 6 && edge <= 10) return
        for (const y of [3.59, 7.16, 10.325]) {
          k.box(0, y, 0.028, w, 0.175, 0.129, 'brick:#a65946')
          panel(k, 0, y - 0.18, 0.029, w, 0.06, 'brick:#d98969')
        }
      })
    elevation(k, p, 0, (w) => {
      // Glazed western lobby, classrooms, then the tall studio openings.
      for (let i = 0; i < 12; i++) {
        const x = -w / 2 + 2.412 + i * 3.62
        if (i === 0) {
          k.at(x, 0, 0.119, 0, () => glazedEntrance(k, 2.92, 3.167, steel, true))
          k.box(x, 3.251, 0.751, 4.24, 0.21, 1.761, steel)
        }
        for (let j = i === 0 ? 1 : 0; j < 3; j++) classroom(k, x, 1.984 + j * 3.516)
      }
      for (let i = 0; i < 5; i++) studio(k, 16.833 + i * 2.563, i)
      campusRoof(
        k,
        [
          [-28.41, 0],
          [27.36, 0],
          [27.36, -8.21],
          [-28.41, -8.21],
        ],
        brick,
        h,
        11.7,
        0.5
      )
      const pitch = Math.atan2(1, 4.105)
      for (let i = 0; i < 24; i++)
        k.box(-24.18 + i * 1.47, 11.401, -2.241, 1.432, 0.051, 2.763, 'glass:#364857', pitch)
    })
    elevation(k, p, 1, (w) => {
      for (let i = 0; i < 4; i++) studio(k, w * ((i + 0.5) / 4 - 0.5), i + 1)
    })
    // Rear return between the theatre and the music room.
    for (const [edge, n] of [
      [2, 2],
      [4, 2],
      [11, 5],
      [12, 4],
    ])
      elevation(k, p, edge, (w) => {
        for (let i = 0; i < n; i++) {
          const x = w * ((i + 0.5) / n - 0.5)
          for (let j = 0; j < 3; j++) {
            if (edge === 4 && i === 1 && !j)
              k.at(x, 0, 0.113, 0, () => glazedEntrance(k, 1.934, 2.72, steel, true))
            else classroom(k, x, 1.984 + j * 3.516)
          }
        }
      })
  },
}
export default model
