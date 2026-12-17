import type { Kit } from './kit'

// Historic England 1347815, Malcolm Street conservation area appraisal.
// https://historicengland.org.uk/listing/the-list/list-entry/1347815
// https://www.greatercambridgeplanning.org/media/mvcnbknb/malcolm-street.pdf
// Map each address explicitly so the terrace never spills into the rear courts.
const numbers: Record<string, number> = {
  w100322389: 7,
  w100322397: 8,
  w100322395: 9,
  w100322394: 10,
  w100322391: 11,
  w100322362: 16,
  w100322364: 17,
  w100322363: 18,
  w100322372: 19,
  w100322368: 20,
  w100322366: 21,
  w100322369: 22,
  w100322370: 23,
  w100322371: 24,
}
const iron = 'metal:#292829'
const stone = 'portland:#ccc3ad'
const lime = '#efeadd'
const slate = 'slate:#666673'
const brass = 'metal:#cbab66'
const sides = [-1, 1]

function sash(k: Kit, x: number, y: number, w: number, h: number, z: number) {
  k.box(x, y, z, w + 0.19, h + 0.125, 0.085, '#615849')
  k.box(x, y, z + 0.053, w, h, 0.041, 'sash:#d7d5d3')
  for (const side of sides) {
    k.box(x + (side * w) / 2, y, z + 0.082, 0.069, h, 0.057, lime)
    k.box(x, y + (side * h) / 2, z + 0.081, w + 0.063, 0.076, 0.051, lime)
  }
  k.box(x, y, z + 0.098, w, 0.051, 0.056, lime)
  k.box(x, y - h / 2 - 0.086, z + 0.086, w + 0.271, 0.127, 0.257, stone)
}

export function malcolmTerrace(k: Kit, id: string, w: number, h: number, nx: number) {
  const n = numbers[id]
  if (!n || w < 5 || (n < 16 ? nx : -nx) < 0.95) return false
  const bay = w / (w > 7 ? 3 : 2)
  const door = (bay - w) / 2
  const trim = 6.894
  k.box(0, trim / 2, 0.015, w, trim, 0.06, ['stock:#cec2a8', 'stock:#bcb5a4', 'stock:#c6bca9'][n % 3])
  k.box(0, 0.442, 0.062, w, 0.896, 0.151, 'stone:#938575')
  for (let x = door; x < w / 2; x += bay) {
    sash(k, x, 5.104, 1.238, 1.891, 0.077)
    if (x === door) continue
    sash(k, x, 2.322, 1.256, 2.052, 0.077)
    sash(k, x, 0.449, 1.202, 0.632, 0.17)
  }
  // The lidar wall line includes the upper rooms within the steep mansard.
  const rise = h - trim
  k.box(0, trim + rise / 2, 0.141, w, Math.hypot(rise, 0.286), 0.098, slate, -Math.atan2(0.286, rise))
  for (const y of [trim - 0.393, trim - 0.034]) k.box(0, y, 0.163, w, 0.135, 0.337, stone)
  for (let j = 0; j < 18; j++)
    k.box(w * ((j + 0.5) / 18 - 0.5), trim - 0.173, 0.169, 0.151, 0.15, 0.195, 'stock:#afa08a')
  for (const side of sides) {
    const y = trim + Math.min(rise * 0.51, 1.083)
    const x = (side * w) / 4
    k.box(x, y, 0.182, 1.292, 1.422, 0.357, '#57545a')
    k.box(x, y + 0.724, 0.212, 1.376, 0.066, 0.494, iron)
    sash(k, x, y, 0.983, 1.163, 0.387)
  }
  // Glazed rectangular fanlight, recessed four-panel door, brass furniture.
  const paint = ['#363a39', '#263349', '#4b2d2c', '#24423e'][n % 4]
  k.box(door, 1.948, 0.087, 1.373, 2.961, 0.124, lime)
  k.box(door, 1.678, 0.163, 1.117, 2.403, 0.061, paint)
  k.box(door, 3.157, 0.162, 1.122, 0.398, 0.053, 'glass:#475362')
  for (const side of sides) {
    k.box(door + side * 0.19, 3.157, 0.202, 0.025, 0.41, 0.036, lime)
    for (const y of [1.023, 2.193]) {
      k.box(door + side * 0.252, y, 0.202, 0.425, 0.86, 0.036, '#17181b')
      k.box(door + side * 0.252, y, 0.231, 0.366, 0.794, 0.041, paint)
    }
  }
  k.box(door, 1.618, 0.227, 0.281, 0.069, 0.066, brass)
  k.ball(door + 0.475, 1.524, 0.254, 0.046, 0.046, 0.044, brass)
  k.sign(door, 2.724, 0.201, 0.267, 0.159, String(n), 'transparent', '#ead8a6', 0, { height: 0.92 })
  for (let j = 0; j < 3; j++) k.box(door, 0.087 + j * 0.163, 0.647 - j * 0.19, 1.433, 0.171, 0.341, stone)
  // Low rail around each basement well with finials on the principal posts.
  const length = w / 2 - door - 0.793
  const mid = (w - length) / 2
  k.box(mid, 0.108, 0.692, length, 0.212, 0.172, stone)
  for (const y of [0.382, 1.084]) k.box(mid, y, 0.691, length, 0.035, 0.046, iron)
  const count = Math.round(length / 0.155)
  for (let j = 0; j < count; j++) {
    const x = w / 2 - (length * (j + 0.5)) / count
    const main = j === 0 || j === count - 1 || j === Math.floor(count / 2)
    const d = main ? 0.053 : 0.022
    k.box(x, 0.685, 0.691, d, 0.991, d, iron)
    if (main) k.ball(x, 1.225, 0.691, 0.055, 0.08, 0.055, iron)
    else k.cyl(x, 1.211, 0.691, 0, 0.023, 0.084, iron, 4)
  }
  k.cyl(w / 2 - 0.111, trim / 2, 0.252, 0.053, 0.053, trim, iron, 8)
  return true
}
