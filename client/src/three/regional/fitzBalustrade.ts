import { terrain, type Kit } from '../kit'
import { fitzBoundary } from './fitzBoundary'

// 17 July 2024, Bastian Greshake Tzovaras, Panoramax. The main gate
// stands between two pairs of wreath piers. The masonry gives way to
// iron fencing at the garden wicket beside the Marlay link.
// https://panoramax.openstreetmap.fr/images/a3/20/da/cb/0549-42fb-bf89-27ffd0870192.jpg
// https://panoramax.openstreetmap.fr/images/74/78/b5/6b/b7ed-4478-96a2-df7096f1aca7.jpg
const iron = 'metal:#273b35',
  gold = 'metal:#ca9d48'
const stone = 'portland:#c6bcab',
  plinth = 'portland:#817766',
  cap = 'portland:#998e7b'

function pier(k: Kit, w: number, wreath: boolean) {
  k.box(0, 0.265, 0, w, 0.818, w, plinth)
  k.box(0, 0.694, 0, w + 0.04, 0.105, w + 0.04, cap)
  k.box(0, 1.486, 0, w - 0.23, 1.494, w - 0.23, stone)
  k.box(0, 2.24, 0, w - 0.072, 0.102, w - 0.072, cap)
  k.box(0, 2.358, 0, w + 0.194, 0.14, w + 0.194, plinth)
  k.box(0, 2.457, 0, w - 0.06, 0.067, w - 0.06, cap)
  if (!wreath) return
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    k.box(0.24 * Math.cos(a), 1.563 + 0.24 * Math.sin(a), (w - 0.23) / 2, 0.094, 0.128, 0.147, plinth, 0, 0, a)
  }
}

function balustrade(k: Kit, w: number) {
  k.box(0, 0.421, 0, w, 1.135, 0.558, plinth)
  k.box(0, 0.989, 0, w, 0.153, 0.606, cap)
  k.box(0, 1.889, 0, w, 0.135, 0.476, stone)
  k.box(0, 2.003, 0, w, 0.102, 0.584, cap)
  // Simplified protective rail with cast-iron brackets on the street face.
  // https://historicengland.org.uk/listing/the-list/list-entry/1126276
  k.box(0, 0.952, 0.316, w, 0.044, 0.054, iron)
  const posts = Math.ceil(w / 2.5)
  for (let i = 0; i < posts; i++) {
    const x = w * ((i + 0.5) / posts - 0.5)
    k.box(x, 0.633, 0.316, 0.056, 0.752, 0.062, iron)
    k.cyl(x, 1.028, 0.316, 0.003, 0.042, 0.096, gold, 6)
  }
  const count = Math.round(w / 0.477)
  for (let i = 0; i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5)
    // Overlap the two sloping courses at every terrain break.
    k.box(x, 1.14, 0, 0.231, 0.193, 0.231, stone)
    k.cyl(x, 1.502, 0, 0.065, 0.141, 0.563, stone, 6)
    k.box(x, 1.769, 0, 0.198, 0.159, 0.198, stone)
  }
}

function rail(k: Kit, w: number, kind: 'pickets' | 'leaf' | 'wicket') {
  const leaf = kind === 'leaf',
    wicket = kind === 'wicket'
  if (leaf) {
    k.box(0, 0.32, 0, w, 0.408, 0.106, iron)
    k.box(0, 0.586, 0, w, 0.063, 0.102, iron)
    for (const y of [0.969, 1.532]) k.box(0, y, 0, w, 0.082, 0.072, iron)
    k.box(0, 1.761, 0, w, 0.078, 0.091, iron)
    for (const side of [-1, 1]) k.box(side * (w / 2 - 0.052), 1.07, 0, 0.101, 1.98, 0.156, iron)
  } else if (wicket) {
    k.box(0, 0.103, 0, w, 0.083, 0.08, iron)
  } else {
    k.box(0, 0.147, 0, w, 0.533, 0.352, plinth)
    k.box(0, 0.445, 0, w, 0.074, 0.362, cap)
  }
  k.box(0, 1.937, 0, w, 0.05, 0.073, iron)
  const n = Math.round(w / (leaf ? 0.161 : 0.174))
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    const tall = leaf || (!wicket && i % 12 === 0)
    k.box(
      x,
      wicket ? 1.047 : 1.211,
      0,
      leaf ? 0.061 : tall ? 0.044 : 0.029,
      wicket ? 1.924 : 1.596,
      tall ? 0.052 : 0.031,
      iron
    )
    if (tall) {
      k.cyl(x, 2.07, 0, 0.004, 0.056, 0.151, gold, 6)
      if (leaf) k.cyl(x, 0.553, 0, 0.003, 0.042, 0.112, gold, 6)
    }
  }
}

// Keep the pillars vertical and carry each short rail along the grade.
// Only the district owns this street boundary.
export function museumBoundary(k: Kit) {
  terrain(k, () => {
    for (const {
      centre: [x, z],
      yaw,
      width,
      kind,
    } of fitzBoundary) {
      k.at(x, 0, z, yaw, () => {
        if (kind === 'pier' || kind === 'wreath') pier(k, width, kind === 'wreath')
        else if (kind === 'balustrade') balustrade(k, width)
        else rail(k, width, kind)
      })
    }
  })
}
