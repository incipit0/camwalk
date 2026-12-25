import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheetRoof } from '../regional/coleridgeBlocks'
import { casement } from '../regional/homeFronts'
import { coat, facing, frameOn, onPlan, wall, type Bed, type Plane } from '../regional/planBlocks'
import type { BuildingDetail } from './types'

// Flat-roofed hall at the Hobart Road end of Coleridge Community College. No
// photograph or date was found. The 2022 survey gives a hall 5.7 m high with a
// lower annexe towards the path and a narrow strip along the north. The brick,
// the pale lintels and copings and the white windows are taken from the main
// school of 1937. The number and the places of the openings are estimates.
const brick = coat('brick:#8c5a48')
const pale = '#cfc8ba',
  white = '#e9e7df',
  felt = '#6f7072'

// U runs along the north side from the corner by the path. The hall lies at
// negative V.
const frame = frameOn([2315.6, 1174.2], [2340.8, 1180.3])
const high = 5.75,
  annexe = 3.3,
  strip = 2.75

type Bay = { x: number; w: number; low: number; top: number; lights: number; door?: boolean }
/** Brick wall under a coping with pale bands over its windows. */
function side(bed: Bed, p: Vec2, q: Vec2, top: number, bays: Bay[] = [], foot?: number) {
  const { k } = bed
  wall(bed, p, q, {
    brick,
    under: top,
    foot,
    phase: p[0] + p[1],
    openings: bays,
    detail(w) {
      k.box(w / 2, top + 0.03, -0.06, w + 0.1, 0.16, 0.34, pale)
      for (const { x, w, low, top, lights, door } of bays) {
        const h = top - low
        k.box(x, top + 0.11, 0.005, w + 0.3, 0.22, 0.05, pale)
        if (door) {
          k.box(x, low + h / 2, -0.06, w, h, 0.06, white)
          for (const s of [-1, 1]) {
            k.box(x + s * w * 0.24, low + h / 2, -0.02, w * 0.44, h - 0.1, 0.05, '#3f5a6b')
            k.box(x + s * w * 0.24, low + h * 0.7, 0.006, w * 0.26, h * 0.34, 0.014, 'glass:#3b4751')
          }
          continue
        }
        casement(k, x, low, w, h, -0.09, lights, 'bars', white, Math.round(x))
        k.box(x, low - 0.03, 0.02, w + 0.12, 0.06, 0.2, pale)
      }
    },
  })
}
function lid(bed: Bed, ring: Vec2[], height: number) {
  const plane: Plane = [0, 0, height - 0.02]
  sheetRoof(bed, ring, plane, felt)
}
const row = (n: number, first: number, step: number, bay: Omit<Bay, 'x'>): Bay[] =>
  Array.from({ length: n }, (_, i) => ({ ...bay, x: first + i * step }))

const model: BuildingDetail = {
  id: 'w44023718',
  name: 'Coleridge Community College, north hall',
  partOf: 'w242463243',
  view: [2312.8, 1168.3, 2318.5, 1175.4, 2.6],
  eaves: high,
  mass(k: Kit, site) {
    onPlan(k, site, frame, high, (bed) => {
      const [l, r, n, s] = [8.08, 31.32, -3.52, -16.79]
      const stripEnd = 25.9,
        foot = -20.27
      lid(
        bed,
        [
          [l, s],
          [r, s],
          [r, n],
          [l, n],
        ],
        high
      )
      lid(
        bed,
        [
          [0, foot],
          [l, foot],
          [l, 0],
          [0, 0],
        ],
        annexe
      )
      lid(
        bed,
        [
          [l, n],
          [stripEnd, n],
          [stripEnd, 0],
          [l, 0],
        ],
        strip
      )
      // Hall. High windows leave the lower wall free.
      const tall = { w: 2.3, low: 3.45, top: 5, lights: 4 }
      side(bed, [r, n], [l, n], high, row(5, 3, 4.3, tall))
      side(bed, [l, s], [r, s], high, row(5, 3, 4.3, tall))
      side(bed, [r, s], [r, n], high, [{ x: 6.6, w: 1.9, low: -0.16, top: 2.1, lights: 0, door: true }])
      side(bed, [l, n], [l, s], high, [], annexe - 0.1)
      // Changing rooms and stores round it.
      const small = { w: 1.5, low: 1.35, top: 2.3, lights: 3 }
      side(bed, [0, 0], [0, foot], annexe, [
        ...row(3, 2.2, 3.1, small),
        { x: 11.4, w: 1.7, low: 0.2, top: 2.3, lights: 0, door: true },
        ...row(2, 14.8, 3.1, small),
      ])
      side(bed, [0, foot], [l, foot], annexe, row(2, 2.2, 3.6, small))
      side(bed, [l, foot], [l, s], annexe)
      side(bed, [l, 0], [0, 0], annexe, row(2, 2.2, 3.6, small))
      side(
        bed,
        [stripEnd, 0],
        [l, 0],
        strip,
        row(5, 2, 3.4, { ...small, w: 1.2, low: 1.25, top: 2.05, lights: 2 })
      )
      side(bed, [stripEnd, n], [stripEnd, 0], strip)
      // The survey shows plant on the annexe roof.
      facing(bed, [2.6, -8], [5.4, -8], (w) => k.box(w / 2, annexe + 0.95, -1.2, w, 1.9, 2.2, '#8d9194'))
    })
    return true
  },
}
export default model
