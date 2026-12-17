import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { eaves, paradeRoof, type Point } from './millParadeRoof'

const slate = 'slate:#88888b',
  lead = 'metal:#484349',
  cream = '#f0ebdb'

// Chimneys sit astride the ridge. Only the western neighbour builds each.
function stack(k: Kit, [x, y, z]: Point, yaw: number, wall: string) {
  k.at(x, y, z, yaw, () => {
    k.box(0, 0.19, 0, 0.67, 1.62, 1.18, wall)
    for (const h of [0.72, 1.01]) k.box(0, h, 0, 0.77, 0.125, 1.28, 'brick:#a88769')
    for (const p of [-0.36, 0, 0.36]) {
      k.cyl(0, 1.32, p, 0.108, 0.153, 0.52, '#ac6c49', 9)
      k.cyl(0, 1.55, p, 0.133, 0.133, 0.074, '#8e5137', 9)
    }
  })
}

export function westShop(
  front: Vec2,
  wall: string,
  paint: (k: Kit, w: number) => void,
  chimney = false
): Pick<BuildingDetail, 'wall' | 'roof' | 'roofRise' | 'eaves' | 'facade' | 'extra'> {
  return {
    wall,
    roof: slate,
    roofRise: 0,
    eaves,
    extra: paradeRoof(front, wall, slate, chimney ? stack : undefined),
    facade(k, { a, b, w }) {
      if (near(a, ...front)) {
        k.box(0, 6.235, 0.037, w, 0.205, 0.133, 'stock:#b59a79')
        k.box(0, 6.39, 0.057, w, 0.139, 0.259, lead)
        k.cyl(0.093 - w / 2, 4.86, 0.103, 0.052, 0.052, 2.95, lead, 8)
        paint(k, w)
      } else if (b[0] > a[0] && b[1] > a[1] && w > 3) {
        // Rear services only. Do not put doors or windows in party walls.
        for (const side of [-1, 1]) {
          k.box(side * w * 0.22, 4.62, 0.031, 1.1, 1.43, 0.089, 'sash:#d0c9ba')
          k.box(side * w * 0.22, 3.89, 0.062, 1.24, 0.101, 0.185, 'stone:#aea28f')
        }
        k.box(0, 1.029, 0.024, 1.035, 2.18, 0.094, '#554d47')
      }
      return true
    },
  }
}

// Paired gabled dormers sit back on the roof. The masonry gables at 2 and 4
// break the gutter and rise directly above the windows below.
export function attic(k: Kit, x: number, paint: string, width: number, gable?: string) {
  const half = width / 2,
    toe = gable ? 0.078 : -0.575,
    top = gable ? 7.991 : 7.928,
    rise = gable ? 0.915 : 0.823
  const run = half + 0.113,
    drop = (run * rise) / half
  const cladding = gable ?? 'slate:#625f61'
  k.at(x, 0, toe, 0, () => {
    k.box(0, (top + 6.33) / 2, -1.58, width, top - 6.33, 3.16, cladding)
    k.tri([-half, top, 0], [half, top, 0], [0, top + rise, 0], cladding)
    const wy = top - 0.738
    k.box(0, wy, 0.033, width - 0.224, 1.303, 0.089, paint)
    const panes = width < 1.35 ? 1 : 2
    const pitch = (width - 0.298) / panes
    for (let i = 0; i < panes; i++)
      k.box((i - (panes - 1) / 2) * pitch, wy, 0.084, pitch - 0.064, 1.147, 0.039, 'glass:#98a9b3')
    for (const side of [-1, 1]) {
      for (const z of [-1.82, 0.185]) {
        const verge = z > 0
        k.box(
          (side * run) / 2,
          top + rise - drop / 2,
          z,
          Math.hypot(run, drop),
          verge ? 0.135 : 0.09,
          verge ? 0.102 : 3.985,
          verge ? paint : slate,
          0,
          0,
          -side * Math.atan2(rise, half)
        )
      }
    }
    if (!gable) {
      k.cyl(0, top + rise + 0.084, 0.16, 0.021, 0.045, 0.284, lead, 7)
      k.ball(0, top + rise + 0.231, 0.16, 0.053, 0.062, 0.053, lead)
    } else {
      // The high brick gables continue just above the slate ridge.
      k.tri([-half, top, -3.16], [0, top + rise, -3.16], [half, top, -3.16], cladding)
    }
    k.box(0, wy - 0.064, 0.109, width - 0.306, 0.055, 0.04, paint)
    k.box(0, wy - 0.67, 0.087, width - 0.11, 0.094, 0.204, paint)
  })
}

// Shallow projecting sash frames on the rebuilt pair at 2–4. The
// narrow sash at No. 2 sits flush, below a red brick soldier course.
// https://www.geograph.org.uk/photo/6713959
export function townSash(k: Kit, x: number, paired: boolean) {
  const width = paired ? 2.602 : 1.09,
    depth = paired ? 0.243 : 0.068
  const surround = paired ? '#4c413b' : 'brick:#a76850'
  k.box(x, 4.87, depth / 2, width, 2.076, depth, surround)
  for (const side of paired ? [-1, 1] : [0]) {
    const centre = x + side * 0.61,
      w = paired ? 1.164 : 0.968
    k.box(centre, 4.87, depth, w, 1.946, 0.084, cream)
    k.box(centre, 4.87, depth + 0.052, w - 0.109, 1.836, 0.042, 'glass:#aab7c0')
    k.box(centre, 4.86, depth + 0.085, w - 0.042, 0.055, 0.055, cream)
    if (paired) k.box(centre, 3.723, 0.126, 0.111, 0.221, 0.215, surround, -0.28)
  }
  k.box(x, 3.815, depth / 2, width + 0.165, 0.117, depth + 0.209, '#504844')
  k.box(x, 5.965, depth / 2, width + 0.215, 0.157, depth + 0.151, surround)
}

// Three-faced Victorian oriels. The cheeks splay into the brick. The
// centre light on the restaurant is a single broad sash (2017 elevation).
// https://democracy.cambridge.gov.uk/documents/s40925/Drawing%20Pack%20December%202017.pdf#page=73
export function oriel(k: Kit, x: number, paint: string, w: number, panes: number) {
  const run = 0.345,
    depth = 0.587,
    corner = w / 2,
    cheek = Math.hypot(run, depth)
  k.at(x, 0, 0, 0, () => {
    function frame(length: number, n: number) {
      k.box(0, 4.817, 0, length, 2.134, 0.096, paint)
      const pitch = (length - 0.081) / n
      for (let i = 0; i < n; i++)
        k.box((i - (n - 1) / 2) * pitch, 4.817, 0.059, pitch - 0.083, 1.943, 0.042, 'glass:#a1afb9')
      k.box(0, 4.729, 0.087, length, 0.067, 0.054, paint)
      for (const y of [3.684, 5.923]) k.box(0, y, 0.005, length + 0.061, 0.129, 0.216, paint)
      k.box(0, 6.019, 0.02, length + 0.079, 0.066, 0.237, lead)
    }
    k.at(0, 0, depth, 0, () => frame(w, panes))
    for (const s of [-1, 1]) {
      k.at(s * (corner + run / 2), 0, depth / 2, s * Math.atan2(depth, run), () => frame(cheek, 1))
      k.box(s * corner, 3.57, depth / 2, 0.088, 0.136, depth, paint)
      k.box(s * corner, 3.508, 0.224, 0.088, 0.105, 0.489, paint, -0.411)
    }
    for (const h of [3.659, 5.97]) {
      k.box(0, h, depth / 2, w, 0.083, depth, paint)
      k.tri([-corner, h, 0], [-corner - run, h, 0], [-corner, h, depth], paint)
      k.tri([corner, h, 0], [corner, h, depth], [corner + run, h, 0], paint)
    }
  })
}

// Display windows sit forward of the inset door. Use local
// edges so offset private doors and transoms can differ at each address.
export function display(
  k: Kit,
  left: number,
  right: number,
  paint: string,
  glass: string,
  sill: number,
  head: number
) {
  const x = (left + right) / 2,
    w = right - left
  k.box(x, (sill + head) / 2, 0.127, w, head - sill, 0.158, paint)
  k.box(x, (sill + head) / 2, 0.209, w - 0.098, head - sill - 0.087, 0.038, glass)
  k.box(x, sill, 0.152, w + 0.018, 0.088, 0.241, paint)
}

export function door(k: Kit, x: number, w: number, paint: string, panel: number, glass: string) {
  k.box(x, 1.34, 0.048, w, 2.8, 0.081, paint)
  k.box(x, 2.476, 0.091, w - 0.113, 0.418, 0.035, glass)
  k.box(x, (panel + 2.15) / 2, 0.093, w - 0.197, 2.15 - panel, 0.04, glass)
  k.box(x, 0.047, 0.124, w - 0.067, 0.08, 0.156, 'stone:#847b70')
  k.box(x - w * 0.336, 1.091, 0.14, 0.032, 0.31, 0.065, 'metal:#bdad89')
  if (panel > 0.45) k.box(x, 0.39, 0.101, w * 0.43, 0.077, 0.042, 'metal:#665547')
}

export function panelDoor(k: Kit, x: number, w: number, paint: string, shadow: string) {
  k.box(x, 1.345, 0.068, w, 2.806, 0.105, paint)
  k.box(x, 2.437, 0.125, w - 0.125, 0.471, 0.038, 'glass:#817a79')
  for (const side of [-1, 1]) {
    for (const [y, h] of [
      [0.527, 0.707],
      [1.393, 0.793],
      [1.955, 0.257],
    ]) {
      k.box(x + side * w * 0.222, y, 0.13, w * 0.36, h, 0.038, shadow)
      k.box(x + side * w * 0.222, y, 0.151, w * 0.28, h - 0.091, 0.027, paint)
    }
  }
  k.box(x, 0.977, 0.158, w * 0.366, 0.066, 0.042, 'metal:#a99873')
  k.ball(x + w * 0.371, 1.124, 0.174, 0.045, 0.045, 0.034, 'metal:#bc8e47')
}

export function pilaster(k: Kit, x: number, paint: string, cap = paint) {
  k.box(x, 1.684, 0.117, 0.241, 3.484, 0.182, paint)
  k.box(x, 0.33, 0.149, 0.256, 0.724, 0.203, paint)
  for (const dx of [-0.065, 0, 0.065]) k.box(x + dx, 1.765, 0.211, 0.022, 1.89, 0.021, paint)
  k.box(x, 3.109, 0.173, 0.255, 0.75, 0.288, cap)
  for (const y of [2.793, 3.449]) k.box(x, y, 0.181, 0.296, 0.107, 0.331, cap)
}
