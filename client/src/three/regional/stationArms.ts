import type { Kit } from '../kit'
import { stroke } from './stationJoinery'

// Jo Edkins' photographic index and Cambridgeshire HER 04906, pp. 38–39.
// https://www.theedkins.co.uk/jo/walks/plaques.htm#station
// https://capturingcambridge.org/wp-content/uploads/2023/01/CHER-enq.-2102.pdf#page=41
// The 32 stone roundels are only about 75 cm across. Use painted fields
// and simplified charges, all in the same colour batch.
const blue = '#3578b4',
  red = '#b02d43',
  gold = '#e7bf6e',
  white = '#f1eee3',
  ink = '#343438',
  green = '#306656'

// Field colours run anticlockwise from the upper right.
const colours = {
  robinson: [blue],
  wolfson: [white],
  newHall: [ink],
  clareHall: [ink, ink, red, red],
  darwin: [blue, white, white, red],
  churchill: [ink],
  selwyn: [white, red, white, white],
  magdalene: [blue],
  beaufort: [red, blue, red, blue],
  catharine: [red],
  kings: [ink],
  trinityHall: [white],
  pembroke: [blue, white, white, blue],
  peterhouse: [red],
  city: [red, red, ink, ink],
  leeds: [red, blue, red, blue],
  hardwicke: [white],
  northumberland: [blue, red, blue, red],
  lyndhurst: [blue],
  university: [red],
  clare: [ink],
  caius: [green, white, white, green],
  corpus: [red, blue, red, blue],
  queens: [white, blue, red, blue],
  jesus: [red],
  sidney: [gold, white, white, gold],
  trinity: [white],
  emmanuel: [white],
  downing: [blue],
  fitzwilliam: [red],
  girton: [white, green, white, green],
  newnham: ['#ccced3'],
}
type Arms = keyof typeof colours
type Point = [number, number, number]

export const northArms: Arms[] = [
  'robinson',
  'wolfson',
  'newHall',
  'clareHall',
  'darwin',
  'churchill',
  'selwyn',
]
export const westArms: Arms[] = [
  'catharine',
  'kings',
  'trinityHall',
  'pembroke',
  'peterhouse',
  'city',
  'leeds',
  'hardwicke',
  'northumberland',
  'lyndhurst',
  'university',
  'clare',
  'caius',
  'corpus',
  'queens',
  'jesus',
]
export const southArms: Arms[] = ['trinity', 'emmanuel', 'downing', 'fitzwilliam', 'girton']

export function roundel(k: Kit, x: number, y: number, z: number, arms: Arms) {
  const p = (i: number, r: number, d: number): Point => [
    x + r * Math.cos((i * Math.PI) / 8),
    y + r * Math.sin((i * Math.PI) / 8),
    z + d,
  ]
  // All 32 sloping stone rings share one tapered cylinder mesh.
  k.cyl(x, y, z + 0.054, 0.322, 0.386, 0.114, 'portland:#d6c4a6', 16, Math.PI / 2)
  const fields = colours[arms]
  const centre: Point = [x, y, z + 0.115]
  let u = p(0, 0.264, 0.115)
  for (let i = 0; i < 16; i++) {
    const v = p(i + 1, 0.264, 0.115)
    k.tri(centre, u, v, fields[Math.floor(i / 4)] ?? fields[0])
    u = v
  }
  let layer = 0.118
  const face = (u: number, v: number): Point => [x + u, y + v, z + layer]
  function band(ax: number, ay: number, bx: number, by: number, r: number, tint: string) {
    layer += 0.0025
    stroke(k, x + ax, y + ay, x + bx, y + by, z + layer, 2 * r, tint)
  }
  function jewel(u: number, v: number, tint: string, r = 0.05) {
    layer += 0.0025
    k.tri(face(u - r, v), face(u + r, v), face(u, v + r), tint)
    k.tri(face(u - r, v), face(u, v - r), face(u + r, v), tint)
  }
  function chevron(h: number, tint: string, r = 0.03) {
    for (const s of [-1, 1]) band(0, h, s * 0.163, h - 0.137, r, tint)
  }
  function cross(tint: string, r: number, len = 0.242) {
    band(-len, 0, len, 0, r, tint)
    band(0, -len, 0, len, r, tint)
  }
  function three(tint: string) {
    jewel(0, -0.118, tint, 0.062)
    for (const s of [-1, 1]) jewel(s * 0.112, 0.064, tint, 0.062)
  }

  switch (arms) {
    case 'catharine':
      for (let i = 0; i < 8; i++) {
        const u = (i * Math.PI) / 4,
          v = ((i + 1) * Math.PI) / 4
        band(0.166 * Math.cos(u), 0.166 * Math.sin(u), 0.166 * Math.cos(v), 0.166 * Math.sin(v), 0.017, gold)
        k.tri(
          face(0, 0),
          face(0.145 * Math.cos(u), 0.145 * Math.sin(u)),
          face(0.169 * Math.cos(u + 0.184), 0.169 * Math.sin(u + 0.184)),
          gold
        )
      }
      break
    case 'kings':
      band(-0.137, 0.169, 0, 0.169, 0.041, blue)
      band(0, 0.169, 0.137, 0.169, 0.041, red)
      three(white)
      break
    case 'trinityHall':
      // A crescent within the white field.
      for (let i = 0; i < 12; i++) {
        k.tri(face(0, 0), p((i * 4) / 3, 0.175, 0.121), p(((i + 1) * 4) / 3, 0.175, 0.121), ink)
      }
      layer = 0.123
      jewel(0, 0.092, white, 0.139)
      jewel(0, 0.141, ink, 0.089)
      break
    case 'pembroke':
      for (const v of [-0.123, 0, 0.123]) band(-0.195, v, 0, v, 0.023, blue)
      band(0.122, -0.19, 0.122, 0.19, 0.044, red)
      break
    case 'peterhouse':
      for (const u of [-0.093, 0, 0.093]) band(u, -0.076, u, 0.155, 0.027, gold)
      jewel(0, -0.166, gold)
      break
    case 'city':
      chevron(0.115, gold, 0.046)
      for (const s of [-1, 1]) jewel(s * 0.087, -0.025, red, 0.065)
      band(-0.13, -0.169, 0.13, -0.169, 0.034, blue)
      break
    case 'hardwicke':
      cross(blue, 0.052)
      jewel(0, 0, gold, 0.059)
      break
    case 'lyndhurst':
      jewel(0, 0, white, 0.202)
      cross(ink, 0.021, 0.152)
      for (const s of [-1, 1]) jewel(s * 0.15, 0.131, gold, 0.03)
      break
    case 'university':
      cross(white, 0.05)
      for (const x of [-1, 1])
        for (const y of [-1, 1]) band(x * 0.068, y * 0.113, x * 0.171, y * 0.113, 0.025, gold)
      jewel(0, 0, red, 0.042)
      break
    case 'sidney':
      band(-0.193, 0.123, -0.044, -0.094, 0.051, ink)
      for (let i = 0; i < 4; i++) {
        jewel(-0.172 + i * 0.033, 0.055 - i * 0.046, ink, 0.039)
        jewel(-0.131 + i * 0.033, 0.113 - i * 0.046, ink, 0.039)
      }
      for (const s of [-1, 1]) band(0.108, -0.131, 0.108 + s * 0.068, 0.024, 0.021, blue)
      k.tri(face(0.108, -0.13), face(0.072, 0.116), face(0.144, 0.116), blue)
      break
    case 'trinity':
    case 'wolfson':
      chevron(0.087, red, 0.042)
      three(arms === 'trinity' ? red : ink)
      break
    case 'clareHall':
    case 'clare':
      for (const h of [0.113, 0.004, -0.098]) chevron(h, gold, 0.022)
      if (arms === 'clare') band(0.101, -0.152, 0.101, 0.15, 0.028, red)
      break
    case 'girton':
      cross(white, 0.045)
      cross(green, 0.016)
      for (const s of [-1, 1]) jewel(s * 0.102, s * 0.102, red)
      break
    case 'fitzwilliam':
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) jewel(i * 0.129, j * 0.129, white, 0.063)
      break
    case 'darwin':
    case 'selwyn':
    case 'churchill':
      for (const s of [-1, 1]) band(s * 0.022, 0.164, s * 0.187, -0.06, 0.033, arms === 'darwin' ? red : ink)
      three(arms === 'churchill' ? white : gold)
      break
    case 'downing':
    case 'robinson':
      for (const v of [-0.132, -0.028]) band(-0.187, v, 0.187, v, 0.027, white)
      jewel(0.028, 0.05, gold, 0.122)
      break
    case 'emmanuel':
    case 'newHall':
      jewel(0, 0, arms === 'emmanuel' ? blue : white, 0.117)
      for (const s of [-1, 1]) jewel(s * 0.102, 0.123, arms === 'emmanuel' ? blue : white)
      break
    case 'jesus':
      jewel(0, 0, white, 0.168)
      cross(ink, 0.021, 0.132)
      break
    case 'newnham':
      chevron(0.069, '#79a8c5', 0.064)
      for (const s of [-1, 1]) {
        jewel(s * 0.123, -0.035, ink, 0.046)
        jewel(s * 0.118, 0.121, '#535963', 0.041)
      }
      jewel(0, -0.137, '#535963', 0.042)
      jewel(0, 0.089, gold, 0.083)
      break
    case 'magdalene':
    case 'leeds':
    case 'beaufort':
    case 'northumberland':
    case 'corpus':
    case 'queens':
    case 'caius':
      if (arms === 'magdalene' || arms === 'leeds') cross(gold, 0.036)
      if (arms === 'northumberland' || arms === 'caius') chevron(0.088, white)
      for (const u of [-1, 1])
        for (const v of [-1, 1])
          jewel(u * 0.104, v * 0.104, arms === 'corpus' || arms === 'leeds' ? white : gold, 0.063)
      break
  }
}
