import {
  brick,
  first,
  flatRoof,
  plainSide,
  plant,
  prows,
  roof,
  slit,
  undercroft,
} from '../regional/charterHouse'
import { sheet, walls } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// North wing of Charter House, 62 to 68 Hills Road, with a bank on the ground
// floor until 2023. Outline: OpenStreetMap. Roof and plant room: Environment
// Agency 1 m lidar of 2022. Front: Geograph 6493127, 31 May 2020, 6020915,
// 29 August 2018, and 7646239, 3 March 2023. Floor levels, the rear and the ramp
// behind the brick wall are estimates.
const steel = 'metal:#e2e3df',
  dark = 'glass:#3c484d',
  tread = 'stone:#d6d1c4'

const model: BuildingDetail = {
  id: 'w45829746',
  name: 'Charter House, north wing',
  partOf: 'w45829747',
  view: [856.9, 843.5, 841.6, 843, 6],
  wall: brick,
  eaves: roof,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    walls(k, site, roof, ({ w }, base, i) => {
      if (i === 0) {
        // The brick stair tower fills the corner between the wings.
        const tower = 13.65 - w / 2
        k.box(tower, (15.4 + base) / 2, -0.9, 2.5, 15.4 - base, 3.2, brick)
        for (const s of [-1, 1]) k.box(tower + s * 0.95, 7.8, 0.76, 0.5, 15.9, 0.12, brick)
        slit(k, tower, 0.71, 3, 14.2)
        k.box(tower - 0.2, 1.05, 0.72, 0.95, 2.1, 0.05, 'enamel:#2c4a7a')
        prows(k, w, { from: 14.9, to: w, bays: 1, square: true })
        undercroft(k, w, { from: 14.9, to: w, bays: 1, depth: 1.4, floor: 0.6, trim: [0, 1.4], bank: true })
        // Ramp behind a low brick wall
        const r = 16.55 - w / 2
        k.box(r, 0.2, 0.65, 4.2, 0.9, 1.2, 'stone:#a7a297')
        k.box(r, 0.22, 1.3, 4.3, 1, 0.24, 'stock:#a98a5e')
        k.box(r, 0.75, 1.3, 4.4, 0.07, 0.34, 'stone:#c2bbab')
        for (const y of [1.15, 1.55]) k.box(r, y, 1.3, 4.2, 0.05, 0.05, steel)
        for (const x of [-2.1, -0.7, 0.7, 2.1]) k.box(r + x, 1.15, 1.3, 0.05, 0.8, 0.05, steel)
      } else if (i === 1) {
        const bay = w / 4,
          door = 3 * bay
        prows(k, w, { from: 0, to: w, bays: 4, ends: [false, true] })
        undercroft(k, w, { from: 0, to: door, bays: 3, depth: 1.4, floor: 0.6, trim: [1.4, 0], bank: true })
        // Office entrance in the last bay, between brick returns
        const top = first - 0.6,
          l = door - w / 2,
          r = w / 2
        sheet(
          k,
          [
            [l, top, 0],
            [l, top, -2.6],
            [r, top, -2.6],
            [r, top, 0],
          ],
          'matte:#d6d5cf'
        )
        sheet(
          k,
          [
            [l, 0.6, -2.6],
            [l, 0.6, 0],
            [r, 0.6, 0],
            [r, 0.6, -2.6],
          ],
          'stone:#b5b0a5'
        )
        k.box((l + r) / 2, (top + 0.6) / 2, -2.55, bay, top - 0.6, 0.1, dark)
        for (const x of [-1.4, 0, 1.4])
          k.box((l + r) / 2 + x, 2.05, -2.47, 0.08, top - 0.6, 0.06, 'metal:#3b4245')
        for (const x of [l + 0.12, r - 0.3]) k.box(x, (top + base) / 2, -1.25, 0.24, top - base, 2.5, brick)
        k.box((l + r) / 2, top - 0.35, 0.05, bay - 0.3, 0.7, 0.16, 'matte:#39464e')
        k.box((l + r) / 2, 0.2, -0.05, bay, 0.78, 0.1, 'stone:#a7a297')
        // Three steps with open risers, and handrails
        for (let j = 0; j < 3; j++) {
          k.box(0, 0.53 - j * 0.2, 0.2 + j * 0.36, w + 0.3, 0.09, 0.42, tread)
          k.box(0, 0.1 - j * 0.1, 0.14 + j * 0.36, w + 0.2, 0.76 - j * 0.2, 0.3, 'stone:#7d786e')
        }
        for (let x = 3; x < w; x += 5.93)
          for (const s of [-0.5, 0.5]) {
            const u = x + s - w / 2
            k.rod(u, 1.55, -0.1, u, 1, 1.15, 0.025, steel, 6)
            k.rod(u, 0.5, -0.1, u, 1.55, -0.1, 0.025, steel, 6)
            k.rod(u, 0.1, 1.15, u, 1, 1.15, 0.025, steel, 6)
          }
      } else if (i === 2) {
        // Blank above the roofs of Nos 56 to 60
        k.box(0, (roof + 3.3) / 2, -0.12, w, roof - 2.7, 0.24, brick)
      } else plainSide(k, w, base, 0, w, 5)
    })
    flatRoof(k, site)
    const [, , c, d] = site.points
    plant(k, [825.7, 837.3], c, d, 7.5, 4.6, 17)
    // Cradle for the window cleaners, as in the 2016 photograph
    k.at(838.5, 0, 846, 1.1, () => {
      for (const x of [-0.5, 0.5]) for (const z of [-0.4, 0.4]) k.box(x, roof + 1.2, z, 0.08, 2.4, 0.08, steel)
      for (const y of [0.9, 1.7, 2.4]) k.box(0, roof + y, 0, 1.1, 0.07, 0.9, steel)
    })
    return true
  },
}
export default model
