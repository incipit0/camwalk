import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { slate } from './millCoopShops'
import { ellipse, jamb, panel, quad } from './millPanels'
import type { Point } from './millParadeRoof'

// The row on either side of the old windmill site, Nos 50–56 Mill Road.
// Keep slender strips and inlaid details in one mesh per finish. The room
// surfaces stay instanced so their projected interiors retain parallax.
// https://capturingcambridge.org/wp-content/uploads/2015/09/The-Mill-in-Mill-Road-first_edn_rev-2015-09-24.pdf#page=27
export const black = '#252326'
const nickel = '#c1bfb5'

// The pots above Nos. 54 and 56 have flared rims and a dark open throat.
const octagon = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4
  return [Math.cos(angle), Math.sin(angle)]
})

export function pot(k: Kit, x: number, y: number, z: number) {
  const ring = (h: number, r: number): Point[] => octagon.map(([u, v]) => [x + r * u, y + h, z + r * v])
  const bottom = ring(0, 0.144),
    neck = ring(0.391, 0.139),
    lip = ring(0.478, 0.165)
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8
    quad(k, bottom[i], bottom[j], neck[j], neck[i], '#bb7354')
    quad(k, neck[i], neck[j], lip[j], lip[i], '#97593d')
    if (i > 0 && i < 7) k.tri(lip[0], lip[i], lip[j], '#49362c')
  }
}

// Two cast bracket patterns survive. Pointed sunk panels flank the two
// grills. Rounded tops with pale infill are visible further east.
function consoleBracket(k: Kit, x: number, top: number, dark: string, edge: string, round: boolean) {
  const y = top - 0.345
  k.box(x, y, 0.311, 0.244, 0.53, 0.216, dark)
  quad(
    k,
    [x - 0.122, y - 0.454, 0.236],
    [x + 0.122, y - 0.454, 0.236],
    [x + 0.122, y - 0.258, 0.417],
    [x - 0.122, y - 0.258, 0.417],
    edge
  )
  for (const s of [-1, 1]) {
    const side = x + s * 0.122
    k.tri([side, y - 0.454, 0.236], [side, y - 0.256, 0.417], [side, y - 0.256, 0.219], dark)
    panel(k, x + s * 0.073, y - 0.162, 0.424, 0.013, 0.151, edge)
  }
  const crest = y + 0.25
  if (round) {
    ellipse(k, x, crest, 0.426, 0.137, 0.144, edge, 12)
    ellipse(k, x, crest, 0.432, 0.089, 0.102, '#e7d7bb')
    panel(k, x, crest - 0.088, 0.437, 0.178, 0.176, '#e7d7bb')
  } else {
    k.tri([x - 0.148, crest, 0.427], [x + 0.148, crest, 0.427], [x, crest + 0.148, 0.427], edge)
    k.tri(
      [x - 0.083, crest - 0.023, 0.438],
      [x + 0.083, crest - 0.023, 0.438],
      [x, crest + 0.082, 0.438],
      black
    )
    panel(k, x, y + 0.085, 0.432, 0.166, 0.285, black)
    panel(k, x, y + 0.082, 0.438, 0.128, 0.248, dark)
  }
  panel(k, x, y - 0.244, 0.425, 0.239, 0.037, edge)
  for (const i of [-1, 0, 1]) {
    const u = x + i * 0.055
    quad(
      k,
      [u - 0.009, y - 0.445, 0.252],
      [u + 0.009, y - 0.445, 0.252],
      [u + 0.009, y - 0.267, 0.418],
      [u - 0.009, y - 0.267, 0.418],
      dark
    )
  }
}

export function surround(
  k: Kit,
  w: number,
  pier: number,
  top: number,
  paint: string,
  edge: string,
  round = false
) {
  k.box(0, top - 0.418, 0.102, w - 0.023, 0.839, 0.23, paint)
  k.box(0, top - 0.025, 0.144, w - 0.01, 0.073, 0.381, edge)
  k.box(0, top - 0.81, 0.142, w - 0.042, 0.079, 0.329, paint)
  panel(k, 0, top - 0.744, 0.225, w - 0.15, 0.016, edge)
  panel(k, 0, top - 0.092, 0.226, w - 0.15, 0.027, black)
  for (const s of [-1, 1]) {
    const x = (s * (w - pier)) / 2
    jamb(k, x, 1.398, 0.111, pier - 0.008, 2.872, 0.252, paint)
    if (pier < 0.5) {
      k.box(x, 0.164, 0.141, pier - 0.002, 0.388, 0.272, paint)
      for (const i of [-1, 0, 1]) panel(k, x + 0.049 * i, 1.526, 0.244, 0.014, 2.26, edge)
      panel(k, x, 0.367, 0.251, pier, 0.03, edge)
    }
    consoleBracket(k, s * (w / 2 - Math.max(0.144, pier - 0.19)), top, paint, edge, round)
  }
}

// A single backing behind the door light, fanlight and main window avoids
// switching the interior panorama in the middle of a frontage.
export function room(k: Kit, x: number, w: number, h: number, tint: string) {
  k.box(x, h / 2, 0.012, w, h + 0.042, 0.032, tint)
}

export function glazedDoor(
  k: Kit,
  x: number,
  w: number,
  paint: string,
  pull: number,
  base: number,
  sharedFanlight = false
) {
  k.box(x, 0.01, 0.124, w, 0.068, 0.255, '#a49b8b')
  k.box(x, base / 2 + 0.022, 0.102, w, base - 0.044, 0.105, paint)
  const h = sharedFanlight ? 2.268 : 2.692
  for (const s of [-1, 1]) jamb(k, x + s * (w / 2 - 0.042), 0.044 + h / 2, 0.11, 0.084, h, 0.126, paint)
  k.box(x, 2.279, 0.116, w, 0.106, 0.117, paint)
  k.box(x, (2.231 + base) / 2, 0.085, w - 0.162, 2.231 - base, 0.013, 'plateGlass:#c0cfdb')
  const handle = x + pull * (w / 2 - 0.096)
  k.box(handle, 1.115, 0.186, 0.062, 0.379, 0.075, nickel)
  panel(k, handle, 1.103, 0.228, 0.031, 0.298, '#5f5751')
}

// Fine steel pendant cages in both restaurants. Keep the near and far
// wires distinct against the bulb without a new material per fitting.
export function pendant(k: Kit, x: number, y: number) {
  panel(k, x, (2.84 + y) / 2, 0.064, 0.011, 2.84 - y, black)
  panel(k, x, y + 0.096, 0.079, 0.061, 0.072, '#554334')
  ellipse(k, x, y, 0.081, 0.038, 0.063, '!#ffda87', 8)
  for (const s of [-1, 1]) {
    const b = x + s * 0.108
    quad(
      k,
      [x + s * 0.033, y + 0.108, 0.087],
      [x + s * 0.046, y + 0.108, 0.087],
      [b + s * 0.012, y - 0.02, 0.087],
      [b, y - 0.02, 0.087],
      black
    )
    quad(
      k,
      [b, y - 0.02, 0.087],
      [b + s * 0.012, y - 0.02, 0.087],
      [x + s * 0.076, y - 0.105, 0.087],
      [x + s * 0.062, y - 0.105, 0.087],
      black
    )
  }
  panel(k, x, y - 0.102, 0.09, 0.147, 0.014, black)
}

// Each of these four footprints terminates on one straight yard wall.
// Keep the existing back door and windows in place, with separate heads,
// sills, a bottom rail and the gutter over the service side.
export function windmillShop(
  front: Vec2,
  wall: string,
  eaves: number,
  draw: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'roof' | 'eaves' | 'roofRise' | 'facade'> {
  return {
    wall,
    roof: slate,
    eaves,
    roofRise: 0,
    facade(k, { a, b, w }) {
      if (near(a, ...front)) draw(k, w)
      else if (b[0] > a[0] && b[1] > a[1] && w > 3.8) {
        k.box(0, 1.026, 0.028, 1.046, 2.357, 0.067, '#44433e')
        panel(k, 0, 1.584, 0.078, 0.874, 0.847, 'glass:#96a39f')
        panel(k, 0, 0.59, 0.077, 0.803, 0.867, '#363633')
        panel(k, 0, 1.59, 0.088, 0.037, 0.899, '#615d56')
        panel(k, 0, 1.594, 0.092, 0.903, 0.034, '#58544f')
        panel(k, 0, 0.116, 0.079, 0.968, 0.054, '#69645b')
        k.box(0, 2.263, 0.027, 1.267, 0.116, 0.124, '#c6b79c')
        panel(k, -0.407, 1.04, 0.087, 0.118, 0.035, nickel)
        const aperture = (x: number, y: number, width: number, h: number) => {
          k.box(x, y, 0.038, width, h, 0.091, 'sash:#d8cdc0')
          k.box(x, y - h / 2, 0.056, width + 0.2, 0.093, 0.202, '#c0b19a')
          panel(k, x, y + h / 2 + 0.07, 0.007, width + 0.18, 0.139, '#ab8465')
        }
        for (const s of [-1, 1]) {
          aperture(s * w * 0.286, 1.541, 0.931, 1.122)
          if (eaves > 5) aperture(s * w * 0.234, 4.598, 1.069, 1.539)
        }
        k.box(0, eaves - 0.051, 0.044, w, 0.128, 0.171, '#494641')
        k.box(0.14 - w / 2, eaves / 2 - 0.071, 0.042, 0.082, eaves + 0.142, 0.101, '#50504b')
      }
      return true
    },
  }
}
