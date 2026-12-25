import type { Vec2 } from '../../geo'
import { band, downpipe, fronted } from '../regional/trumpingtonRowParts'
import { even, like, part, ranks } from '../regional/unionRoadParts'
import { pitched } from '../regional/placeParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// St Alban's Catholic Primary School, behind its playground on Union Road. The two-storey range
// is of the 1930s. School and address, December 2026:
// https://get-information-schools.service.gov.uk/Establishments/Establishment/Details/150571
// Seen: https://www.geograph.org.uk/photo/974571 and 974573 of 21 September 2008.
// Measured: heights and the outline of the low hall from the Environment Agency 1 m height survey
// flown on 11 December 2019. Estimated: the hall, the north side and the number of windows.
const brick = like('brick:#8a5041'),
  stone = 'portland:#d6cab0',
  red = 'metal:#9d4a46'
const steel = { across: 3, bars: [0.25, 0.5, 0.75], frame: '#ecebe4', glass: 'glass:#52606a', sill: stone }

const model: BuildingDetail = {
  id: 'w136299683',
  name: "St Alban's Catholic Primary School",
  view: [672, 685, 667, 665.5, 5],
  wall: brick,
  roof: 'matte:#6f7172',
  eaves: 9.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 22) return false
    fronted(k, site, 6, () => {
      const rows: Vec2[] = [
        [1.1, 4.3],
        [5.7, 8],
      ]
      const wall = { wall: brick, coping: stone, foot: -0.7 }
      part(k, {
        ...wall,
        at: [0, 25, 0, 10.7],
        top: 9.4,
        right: false,
        front: (n) => ({
          holes: [...ranks(even(3.4, n - 0.4, 6), 2.4, rows), ...ranks([1.7], 1.3, [[5.7, 7.6]])],
          look: steel,
          more() {
            // Red doors in a lobby at the near end, and red pipes
            k.box(1.7, 1.5, 0.5, 2.6, 3, 1, brick)
            k.box(1.7, 3.05, 0.55, 2.8, 0.14, 1.2, stone)
            for (const s of [-1, 1]) k.box(1.7 + s * 0.47, 1.1, 1.02, 0.9, 2.1, 0.06, '#a3302f')
            for (const s of [-1, 1]) panel(k, 1.7 + s * 0.47, 1.6, 1.056, 0.5, 0.6, 'glass:#4b5963')
            for (const x of [3.3, n * 0.55]) k.cyl(x, 4.4, 0.09, 0.055, 0.055, 8.8, red, 6)
            band(k, [0, n], [8.5, 8.7], 0.07, brick)
          },
        }),
        left: (n) => ({ holes: ranks(even(1, n - 1, 3), 1.6, rows), look: steel }),
        back: (n) => ({ holes: ranks(even(1, n - 1, 6), 2.2, [rows[1]]), look: steel }),
      })
      // Stair which stands forward at the far end
      part(k, {
        ...wall,
        at: [25, 32.1, -1.7, 10.7],
        top: 9.6,
        front: (n) => ({
          holes: ranks([n / 2], 2, [
            [1.5, 2.8],
            [4, 4.9],
            [6.6, 8.3],
          ]),
          look: steel,
          more() {
            panel(k, n / 2, 3.4, 0.012, 2, 1, '#8fa3b4')
            k.box(n / 2, 5.2, 0.05, 2.9, 0.4, 0.2, stone)
            downpipe(k, 0.3, [0, 9.2])
          },
        }),
        right: (n) => ({ holes: ranks([n * 0.7], 1.6, [rows[1]]), look: steel }),
        back: (n) => ({ holes: ranks([n / 2], 1.6, [rows[1]]), look: steel }),
      })
      part(k, {
        ...wall,
        at: [32.1, 37.2, 2.8, 11.9],
        top: 4.3,
        left: false,
        front: (n) => ({ holes: ranks([n / 2], 2, [[1.1, 2.6]]), look: steel }),
        right: (n) => ({ holes: ranks(even(1, n - 1, 2), 1.8, [[1.1, 2.6]]), look: steel }),
      })
      // Low rooms and the hall behind
      part(k, {
        ...wall,
        at: [-0.3, 12, 10.7, 16.2],
        top: 4,
        front: false,
        right: false,
        left: (n) => ({ holes: ranks(even(1, n - 1, 3), 1.8, [[1.1, 2.6]]), look: steel }),
        back: false,
      })
      part(k, {
        ...wall,
        at: [5.9, 12, 16.2, 21.4],
        top: 4,
        front: false,
        right: false,
        back: (n) => ({ holes: ranks([n * 0.4], 1.8, [[1.1, 2.6]]), look: steel }),
      })
      part(k, {
        ...wall,
        coping: undefined,
        roof: false,
        at: [12, 27, 10.8, 44.2],
        top: 2.9,
        front: false,
        left: (n) => ({ holes: ranks(even(11, n - 1, 6), 2.2, [[1, 2.4]]), look: steel }),
        right: (n) => ({ holes: ranks(even(1, n - 1, 8), 2.2, [[1, 2.4]]), look: steel }),
        back: (n) => ({ holes: ranks(even(1, n - 1, 3), 2.2, [[1, 2.4]]), look: steel }),
      })
      k.at(19.5, 0, -27.5, Math.PI / 2, () =>
        pitched(k, {
          w: 16.7,
          d: 7.5,
          eaves: 2.9,
          ridge: 4.5,
          finish: 'metal:#8d9492',
          wall: brick,
          trim: '#d9d6ca',
        })
      )
    })
    return true
  },
}
export default model
