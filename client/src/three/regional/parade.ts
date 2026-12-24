import type { Kit } from '../kit'
import { casement } from '../blocks/kingStreet'
import { displayCase, glazedEntrance, type Display } from '../blocks/shopDisplays'
import { sash } from './housing'
import type { ShopRow } from './streetStudies'
import type { StreetElevation } from './groundFloor'

// Trim and merchandise describe the architecture. They do not establish
// who occupies the shop. Names belong to documented, individual models.
type Style = { paint: string; goods: Display; stripe?: string; shade?: boolean }
const styles = {
  berry: { paint: '#944335', goods: 'home', stripe: '#eedab9', shade: true },
  pine: { paint: '#305049', goods: 'shelves', stripe: '#c0a163' },
  blue: { paint: '#284870', goods: 'folds', stripe: '#eee5dc' },
  pearl: { paint: '#dbd7c3', goods: 'home', stripe: '#746144' },
  ochre: { paint: '#a76b36', goods: 'shelves', stripe: '#ebd698', shade: true },
  slate: { paint: '#353c48', goods: 'fashion' },
  plum: { paint: '#6a3447', goods: 'folds', stripe: '#ddc3a6' },
  moss: { paint: '#546450', goods: 'home', shade: true },
  red: { paint: '#a32e2c', goods: 'fashion', stripe: '#f6e8cf' },
  gallery: { paint: '#353537', goods: 'prints', stripe: '#c1a168' },
  black: { paint: '#2e3133', goods: 'shelves', stripe: '#dbcba0' },
} satisfies Record<string, Style>
export type ShopStyle = keyof typeof styles
const coping = 'stone:#dac5a3'
const iron = 'metal:#3c3b36'

function awning(k: Kit, w: number, c: string, stripe?: string) {
  const count = stripe ? Math.max(9, Math.round(w / 0.56) * 2 + 1) : 1
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * w
    const colour = i % 2 && stripe ? stripe : c
    k.box(x, 2.907, 0.884, w / count, 0.045, 1.423, colour, 0.315)
    k.box(x, 2.596, 1.554, w / count, 0.187, 0.049, colour)
  }
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.116)
    k.rod(x, 2.406, 0.257, x, 2.679, 1.48, 0.019, iron, 6)
  }
}

// Signs use small, double-sided trade symbols. Avoid inventing the
// name of a tenant or loading a separate image for every shop.
function emblem(k: Kit, stock: Display, colour: string) {
  const line = (x: number, y: number, u: number, v: number) => {
    k.box(
      (x + u) / 2,
      (y + v) / 2,
      0,
      Math.hypot(u - x, v - y) + 0.018,
      0.024,
      0.017,
      colour,
      0,
      0,
      Math.atan2(v - y, u - x)
    )
  }
  if (stock === 'prints') {
    for (const s of [-1, 1]) {
      line(-0.174, 0.127 * s, 0.174, 0.127 * s)
      line(0.174 * s, -0.11, 0.174 * s, 0.11)
    }
    line(-0.149, -0.079, -0.043, 0.039)
    line(-0.043, 0.039, 0.061, -0.078)
    line(0.016, -0.028, 0.083, 0.041)
    line(0.083, 0.041, 0.145, -0.028)
  } else if (stock === 'shelves') {
    for (let j = -1; j < 2; j++) line(0.184 * j, -0.093, 0.184 * j, 0.104)
    for (const s of [-1, 1]) {
      line(0, 0.073, s * 0.184, 0.104)
      line(0, -0.122, s * 0.184, -0.091)
    }
  } else if (stock === 'home') {
    line(-0.065, 0.132, 0.065, 0.132)
    for (const s of [-1, 1]) line(s * 0.065, 0.132, s * 0.124, 0.018)
    line(-0.124, 0.018, 0.124, 0.018)
    line(0, 0.057, 0, -0.116)
    line(-0.082, -0.116, 0.082, -0.116)
  } else {
    line(-0.23, -0.084, 0.23, -0.084)
    for (const s of [-1, 1]) line(0, 0.051, s * 0.23, -0.084)
    line(0, 0.051, 0, 0.097)
    line(0, 0.097, 0.042, 0.128)
    line(0.042, 0.128, 0.005, 0.153)
    line(0.005, 0.153, -0.036, 0.128)
  }
}

function bracket(k: Kit, x: number, wash: string, goods: Display, ink: string) {
  k.box(x, 3.579, 0.726, 0.042, 0.062, 1.271, iron)
  k.rod(x, 3.88, 0.052, x, 3.596, 0.81, 0.021, iron, 6)
  for (const z of [0.628, 1.135]) k.box(x, 3.464, z, 0.02, 0.183, 0.02, iron)
  k.box(x, 3.084, 0.88, 0.12, 0.598, 0.777, wash)
  for (const s of [-1, 1]) k.at(x + s * 0.071, 3.084, 0.88, (s * Math.PI) / 2, () => emblem(k, goods, ink))
}

export function shopUnit(
  k: Kit,
  w: number,
  style: ShopStyle,
  i: number,
  threshold: (x: number) => number,
  head = 3.42
) {
  const { paint, goods, stripe, shade }: Style = styles[style]
  const centre = w > 6.43
  const opening = centre ? 1.78 : 1.228
  const door = centre ? 0 : (i % 2 ? 1 : -1) * (w / 2 - opening / 2 - 0.243)
  const step = threshold(door)
  const h = head - 0.665
  k.box(0, head - 0.347, 0.139, w - 0.012, 0.637, 0.295, paint)
  k.box(0, head - 0.047, 0.176, w, 0.098, 0.394, iron)
  k.box(0, h + 0.027, 0.168, w, 0.098, 0.377, paint)
  if (stripe)
    for (const s of [-1, 1]) k.box(0, head - 0.343 + s * 0.205, 0.299, w - 0.168, 0.029, 0.032, stripe)
  if (shade) awning(k, w - 0.308, paint, stripe)
  else if (i % 3 === 1) bracket(k, 0.574 - w / 2, paint, goods, stripe ?? '#ddd0b6')
  else if (i % 3 !== 0 || !stripe) k.at(0, head - 0.343, 0.305, 0, () => emblem(k, goods, stripe ?? '#d8c9ab'))
  k.at(0, step, 0, 0, () => {
    const top = h - step
    k.at(door, 0, 0, 0, () => glazedEntrance(k, opening, top, paint, centre))
    for (const side of [-1, 1]) {
      const limit = side * (w / 2 - 0.209)
      const edge = door + (side * opening) / 2
      const width = side * (limit - edge)
      if (width > 0.64) {
        k.at((edge + limit) / 2, 0, 0, 0, () =>
          displayCase(k, width, top, paint, goods, i + (side > 0 ? 1 : 0))
        )
        k.box(edge, top / 2, 0.159, 0.106, top, 0.314, paint)
        k.box((edge + limit) / 2, -0.094, 0.129, width, 0.218, 0.277, paint)
      }
      const x = side * (w / 2 - 0.112)
      k.box(x, top / 2 - 0.096, 0.14, 0.201, top + 0.211, 0.337, paint)
      k.box(x, 0.188, 0.151, 0.222, 0.516, 0.371, coping)
      k.box(x, top - 0.038, 0.183, 0.269, 0.173, 0.382, paint)
    }
  })
}

// The upper work is independent of the divisions below. One tenement
// can span several narrow leases, and shop changes leave its sills intact.
export function upperParade(k: Kit, w: number, h: number, storeys: number, casements: boolean) {
  const span = h - 3.45
  const step = span / (storeys - 1)
  const n = Math.max(1, Math.round(w / (casements ? 3.55 : 2.63)))
  for (let j = 0; j < storeys - 1; j++)
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5),
        y = 3.41 + (j + 0.48) * step
      const tall = Math.min(1.718, step * 0.585)
      if (casements) casement(k, x, y, (w / n) * 0.719, tall, '#ede7da', 3)
      else sash(k, x, y, Math.min(1.24, (w / n) * 0.556), tall, coping, 3)
    }
  k.box(0, h - 0.27, 0.052, w, 0.161, 0.201, coping)
  k.box(0, h - 0.086, 0.109, w, 0.091, 0.258, iron)
  k.cyl(0.117 - w / 2, (h - 0.231) / 2, 0.134, 0.052, 0.052, h - 0.16, iron, 6)
}

// Glazed oculus in a street gable. The roof painter has already checked
// the original footprint and built a closed pitched cap.
function gableLight(k: Kit, w: number, y: number, rise: number) {
  const r = Math.min(0.358, 0.21 * rise, 0.076 * w)
  const centre = y + rise * 0.412
  const end = Math.hypot(w / 2, rise)
  for (const s of [-1, 1])
    k.box((s * w) / 4, y + rise / 2, 0.044, end + 0.069, 0.11, 0.198, iron, 0, 0, -s * Math.atan2(rise, w / 2))
  k.cyl(0, centre, 0.031, r, r, 0.109, iron, 20, Math.PI / 2)
  k.cyl(0, centre, 0.091, r * 0.76, r * 0.76, 0.021, 'glass:#46515b', 20, Math.PI / 2)
  for (const tilt of [0, Math.PI / 2]) k.box(0, centre, 0.111, r * 1.53, 0.022, 0.031, '#e9decb', 0, 0, tilt)
}

export function paintRow(
  k: Kit,
  face: StreetElevation,
  row: ShopRow,
  floors: number,
  id: number,
  gableRise = 0
) {
  const { w, h, ground } = face
  const width = w / row.shops.length
  for (const [i, shop] of row.shops.entries()) {
    const axis = (i + 0.5) * width - w / 2
    k.at(axis, 0, 0, 0, () => shopUnit(k, width, shop, id + i, (u) => ground?.threshold(axis + u) ?? 0))
  }
  upperParade(k, w, h, floors, !!row.casements)
  if (gableRise > 0.68) gableLight(k, w, h, gableRise)
}

// The Grafton's short facets open onto the broader shopping street.
// Keep all the return panes on those chords and the entrance on the
// narrow face. This represents the mapped envelope before redevelopment.
export function arcadeReturn(k: Kit, { w, h, ground }: StreetElevation, entrance: boolean) {
  const bronze = 'metal:#413d3b'
  const top = Math.min(h - 0.46, 7.82)
  const n = Math.max(1, Math.round(w / 1.54))
  k.box(0, (top - 0.21) / 2, 0.053, w, top + 0.23, 0.127, 'glass:#55717a')
  for (let i = 0; i <= n; i++) {
    const x = (w - 0.07) * (i / n - 0.5)
    k.box(x, top / 2, 0.141, 0.078, top, 0.105, bronze)
  }
  for (const y of [2.83, 3.61, 5.164, 6.41, top]) k.box(0, y, 0.155, w, 0.102, 0.126, bronze)
  k.box(0, 3.21, 0.166, w, 0.72, 0.169, '#e2ddd1')
  k.box(0, top + 0.035, 0.161, w, 0.262, 0.352, coping)
  if (entrance) {
    const threshold = ground?.threshold(0) ?? 0
    k.at(0, threshold, 0.142, 0, () => glazedEntrance(k, w - 0.21, 2.817 - threshold, bronze, true))
  } else {
    k.box(0, 0.156, 0.116, w, 0.547, 0.182, 'stone:#655c53')
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      k.box(x, 1.62, 0.142, w / n - 0.123, 2.37, 0.052, 'glass:#3b535e')
    }
  }
}
