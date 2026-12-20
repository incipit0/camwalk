import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { walkHeight } from '../walkHeight'
import { johnsCoping, johnsRails } from './johnsRails'

const iron = 'metal:#303533'
const base = 'portland:#a69e87'
const cap = 'portland:#d9cdb8'

// Approximate the pierced tracery with a few repeated lengths of iron.
// All the bars, small arches and posts share the street's metal box batch.
function arch(k: Kit, x: number, y: number, half: number, rise: number, thickness: number) {
  for (const s of [-1, 1])
    k.box(
      x + (s * half) / 2,
      y + rise / 2,
      0,
      Math.hypot(half, rise) + thickness / 2,
      thickness,
      thickness,
      iron,
      0,
      0,
      -s * Math.atan2(rise, half)
    )
}

// The screen in the lawn between the east range and the chapel.
// Historic England 1125485, Historic Core Appraisal, St John's Street
// (2016), pp. 2, 4. The three bays and band heights follow the photograph.
function firstCourt(k: Kit, w: number) {
  k.box(0, 0.055, 0, w, 0.402, 0.24, base)
  k.box(0, 0.279, 0, w, 0.065, 0.302, cap)
  for (const y of [0.486, 1.235, 1.931, 2.442, 2.984, 3.105])
    k.box(0, y, 0, w, y === 1.931 ? 0.076 : 0.036, 0.064, iron)
  const pitch = w / 42
  for (let i = 0; i <= 42; i++) {
    const x = i * pitch - w / 2
    const post = i % 14 === 0
    const top = post ? 3.33 : i % 2 ? 3.22 : 3.153
    k.box(x, (top + 0.3) / 2, 0, post ? 0.063 : 0.024, top - 0.3, post ? 0.118 : 0.028, iron)
    if (i % 2) arch(k, x, 2.442, pitch, 0.307, 0.027)
    if (post) {
      k.box(x, 0.158, 0, 0.236, 0.393, 0.326, base)
      k.box(x, 3.201, 0, 0.114, 0.075, 0.12, iron)
    }
  }
}

function bars(k: Kit, w: number, low: number, top: number, spacing: number) {
  const count = Math.ceil(w / spacing)
  for (const h of [low + 0.105, top - 0.248, top - 0.116]) k.box(0, h, 0, w, 0.042, 0.06, iron)
  for (let i = 0; i < count; i++)
    k.box(w * ((i + 0.5) / count - 0.5), (low + top) / 2, 0, 0.027, top - low, 0.032, iron)
}

// The separate 1940 gateway into Chapel Court Yard. Historic England
// 1332952 describes the red brick, capped piers and Yales of Beaufort.
// Keep a simple horned silhouette on each pier at street distance.
function pier(k: Kit, w: number) {
  k.box(0, 1.505, 0, w, 3.29, w, 'brick:#dcb9a3')
  k.box(0, 0.13, 0, 0.878, 0.473, 0.878, base)
  k.box(0, 3.104, 0, 0.87, 0.114, 0.87, base)
  k.box(0, 3.221, 0, 0.961, 0.143, 0.961, cap)
  k.box(0, 3.35, 0, 0.614, 0.18, 0.614, base)
  k.ball(0, 3.666, -0.076, 0.203, 0.312, 0.229, cap)
  k.ball(0, 3.989, 0.084, 0.151, 0.165, 0.197, cap)
  for (const s of [-1, 1]) {
    k.box(s * 0.095, 3.665, 0.114, 0.084, 0.492, 0.091, cap, -0.157)
    k.box(s * 0.115, 4.163, 0.047, 0.04, 0.298, 0.049, cap, -0.534, 0, -s * 0.38)
  }
}

function gate(k: Kit, w: number) {
  bars(k, w, 0.079, 2.329, 0.171)
  k.box(0, 1.192, 0, w, 0.059, 0.08, iron)
  for (const s of [-1, 1]) {
    k.box(s * 0.034, 1.185, 0, 0.055, 2.248, 0.085, iron)
    arch(k, (s * w) / 4, 2.224, w / 4, 0.289, 0.044)
    k.box((s * w) / 4, 2.359, 0, 0.041, 0.326, 0.055, iron)
  }
  arch(k, 0, 2.308, w / 2, 0.478, 0.063)
  k.box(0, 2.633, 0, 0.433, 0.433, 0.095, iron, 0, 0, Math.PI / 4)
  k.box(0, 2.635, 0.044, 0.294, 0.294, 0.046, 'metal:#756f59', 0, 0, Math.PI / 4)
}

// The low stone wall is w158932507 on the street, 9 m in front of the
// screen. Keep its uninterrupted collision line. Both the wall and cap
// follow the same terrain chord, with enough foot for the shallow dip.
export function johnsBoundary(k: Kit, a: Vec2, b: Vec2, width: number, yaw: number) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw, () => {
    k.box(0, 0.236, 0, width, 0.806, 0.285, 'stone:#8e8373')
    const { top, height } = johnsCoping
    k.box(0, top - height / 2, 0, width, height, 0.32, 'portland:#b1a793')
  })
  for (const {
    centre: [x, z],
    width: w,
    yaw,
    part,
    height,
  } of johnsRails)
    rigid(k, walkHeight(x, z), () =>
      k.at(x, 0, z, yaw, () => {
        if (part === 'screen') return firstCourt(k, w)
        if (part === 'pier') return pier(k, w)
        if (part === 'gate') return gate(k, w)
        k.box(0, 0.028, 0, w + 0.053, 0.319, 0.18, base)
        k.box(-w / 2, 1.095, 0, 0.077, 1.859, 0.085, iron)
        bars(k, w, 0.155, height, 0.198)
      })
    )
}
