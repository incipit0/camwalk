import { foundationLevel } from '../../foundations'
import { lodge } from '../burrellsLodge'
import { along, brick, dark, foot, glass, lead, stone } from '../burrellsParts'
import { framedBlock } from '../burrellsSports'
import type { Place } from '../placePainters'
import { cycleStand, garageDoor, pitched } from '../placeParts'
import { level, quad } from '../wychfieldParts'

// Minor buildings around Burrell's Field and the Old Field of Trinity College. The map gives
// their outlines and the 1 m lidar of December 2019 their heights. The college map names the
// works department: https://www.trin.cam.ac.uk/download/burrell-s-field-map/
// The lodge and the house at the Old Field follow the photographs named in burrellsLodge.ts and
// burrellsSports.ts. No photograph of the works or the sheds was found, so they are estimates.
const boards = 'matte:#6f5c47',
  green = 'matte:#4d5b4b'

const place: Place = {
  homes: {
    // Lodge north of the gate, staircase Y
    w133762434(k, site) {
      k.at(-762.5, 0, -304.7, -0.089, () => lodge(k, 14.1, 6.8, foot(k, site)))
    },
    // Works department: two storeys round a yard
    w133762409(k, site) {
      const low = foot(k, site),
        top = 5.9
      site.points.forEach((a, i) =>
        along(k, a, site.points[(i + 1) % site.points.length], (w) => {
          quad(k, 0, w, low, top, 0, brick)
          k.box(w / 2, top + 0.02, 0.02, w + 0.2, 0.3, 0.3, dark)
          k.box(w / 2, 2.95, 0.02, w, 0.18, 0.06, stone)
          if (w < 9) return
          const yard = i === 3 || i === 4,
            n = Math.floor(w / 3.2)
          for (let j = 0; j < n; j++) {
            const x = ((j + 0.5) / n) * w
            k.box(x, 4.35, 0.02, 1.7, 1.15, 0.07, dark)
            quad(k, x - 0.78, x + 0.78, 3.85, 4.85, 0.065, glass)
            if (yard) garageDoor(k, x, 0.02, 2.5, '#56676b', '#3b4249')
            else {
              k.box(x, 1.6, 0.02, 1.7, 1.15, 0.07, dark)
              quad(k, x - 0.78, x + 0.78, 1.1, 2.1, 0.065, glass)
            }
          }
        })
      )
      level(k, site.points, top + 0.12, lead)
    },
    // House at the Old Field: a square of brick panels in a white frame
    w147987918(k, site) {
      k.at(-806.4, 0, -342.5, -0.14, () =>
        framedBlock(k, 13.2, 13.6, foot(k, site), [3.3, 6.3], 8.5, (_, w) => ({
          glass: [
            [0.85, 1],
            [w / 2 - 0.65, 1.1],
            [w / 2 + 0.65, 1.1],
            [w - 0.85, 1],
          ],
          posts: [w / 2],
        }))
      )
    },
    // Long cycle shelter, open to the path
    w166233540(k, site) {
      const low = foot(k, site),
        w = 26.9,
        d = 3.6
      k.at(-732.1, 0, -303.9, -0.081, () => {
        for (let i = 0; i <= 10; i++)
          k.box((i / 10) * (w - 0.2) + 0.1, (low + 2.2) / 2, -0.15, 0.12, 2.2 - low, 0.12, dark)
        k.box(w / 2, (low + 2.15) / 2, -d + 0.1, w, 2.15 - low, 0.06, boards)
        for (let i = 0; i <= 14; i++)
          k.box((i / 14) * w, (low + 2.2) / 2, -d + 0.05, 0.1, 2.2 - low, 0.08, dark)
        for (const x of [0.05, w - 0.05]) k.box(x, (low + 2.15) / 2, -d / 2, 0.06, 2.15 - low, d - 0.3, boards)
        k.box(w / 2, 2.28, -d / 2, w + 0.5, 0.16, d + 0.6, lead)
        // The floor climbs by 0.7 m from one end to the other, so each stand finds the ground.
        for (let i = 0; i < 14; i++) {
          const x = 1.4 + i * 1.85
          k.at(0, k.ground(x, -1.8) - foundationLevel(site), 0, 0, () => cycleStand(k, x, -1.8))
        }
      })
    },
    // Garden shed behind the works
    w166233537(k, site) {
      k.at(-719.3, 0, -366, -0.07, () => {
        const low = foot(k, site)
        k.box(0, (low + 2) / 2, 0, 3.1, 2 - low, 5.5, boards)
        k.box(0.4, 0.95, 2.77, 0.9, 1.9, 0.04, '#5a4a39')
        k.at(0, 0, 0, Math.PI / 2, () =>
          pitched(k, {
            w: 2.75,
            d: 1.55,
            eaves: 1.95,
            ridge: 2.45,
            finish: 'matte:#4c4d4e',
            wall: boards,
            over: 0.15,
            trim: boards,
          })
        )
      })
    },
    // Low store at the edge of the St John's playing fields
    w148053314(k, site) {
      const low = foot(k, site)
      k.at(-690.45, 0, -401.4, -0.44, () => {
        const sides: [number, number, number, number][] = [
          [0, 5.1, 0, 22.4],
          [11.2, 0, Math.PI / 2, 10.2],
          [0, -5.1, Math.PI, 22.4],
          [-11.2, 0, -Math.PI / 2, 10.2],
        ]
        for (const [x, z, yaw, w] of sides)
          k.at(x, 0, z, yaw, () => {
            quad(k, -w / 2, w / 2, low, 3, 0, green)
            if (yaw === 0)
              for (const at of [-7.4, 0, 7.4]) {
                k.box(at, 1.25, 0.03, 3.4, 2.5, 0.06, '#3d4a40')
                for (const s of [-0.85, 0, 0.85]) k.box(at + s, 1.25, 0.07, 0.05, 2.4, 0.03, green)
              }
          })
        pitched(k, { w: 11.2, d: 5.1, eaves: 3, ridge: 3.8, finish: lead, wall: green, over: 0.3, trim: green })
      })
    },
  },
}
export default place
