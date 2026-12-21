import type { BuildingDetail } from './types'
import { panel } from '../wallPanel'
import { sash } from './trumpingtonSashes'
import { downpipe, grille, laneFooting, vent, waterTable } from './caiusLane'

// CAI014. The two walls share their basement and sill line. Retain
// the change of angle and the short return opposite Great Court.
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf pp.1,5
// https://www.cai.cam.ac.uk/discover/buildings/gonville-court
export default {
  id: 'w137017440',
  name: 'Gonville & Caius · North range on Trinity Lane',
  view: [-22.073, -265.526, -27.07, -262.871, 3.517],
  facade(k, face) {
    const { w, h, z, yaw } = face
    if (Math.cos(yaw) > -0.915 || z > -260) return false
    const bays = w > 20 ? 7 : 2
    const pitch = w / bays
    panel(k, 0, h / 2, 0.023, w + 0.018, h, 'stock:#9d8873')
    const base = laneFooting(k, 'w137017440', face)
    waterTable(k, w, h, base)
    k.box(0, 4.852, 0.047, w, 0.144, 0.158, 'stone:#c3b297')
    for (let j = 0; j < bays; j++) {
      const x = pitch * (j + 0.5) - w / 2
      if (j % 2 === 0) {
        downpipe(k, x - pitch / 2 + 0.217, h, base)
        vent(k, x + 0.318)
        // Hipped dormers. Fold the two cheeks into the ridge and seat
        // the back below the main roof. The tiny dormer has a simple sash.
        const y = h + 1.297
        k.box(x, h + 0.283, -0.68, 1.526, 1.942, 1.318, 'stock:#b59273')
        sash(k, x, h + 0.564, 1.031, 1.013)
        const top: [number, number, number] = [x, y + 0.653, -0.599]
        const finish = 'slate:#968577'
        k.tri([x - 0.906, y, 0.154], [x + 0.906, y, 0.154], top, finish)
        for (const s of [-1, 1]) {
          const u = x + s * 0.906
          k.tri([u, y, 0.154], [u, y, -1.771], top, finish)
          k.tri([u, y, -1.771], [x, y + 0.653, -1.771], top, finish)
        }
      }
      grille(k, x, 1.238, 2.37)
      k.at(x, 0, 0.029, 0, () => sash(k, 0, 6.159, 1.179, 1.883, 0, 3))
    }
    return true
  },
} satisfies BuildingDetail
