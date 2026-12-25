import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import type { Kit } from '../kit'
import { wayfinding } from './junction'
import { iron } from './magdaleneCourt'
import type { Ground } from './magdaleneGrounds'
import { roadSection } from './roadSection'

// Cast-iron bollards line both kerbs of Magdalene Street. They stand close
// together below First Court and wider apart by the shops. The blue sign gives
// southbound traffic priority over the narrow stretch. Spacing is estimated.
// 18 June 2016: https://www.geograph.org.uk/photo/5223151
// 21 May 2020: https://www.geograph.org.uk/photo/6480679
// 28 July 2023: https://www.geograph.org.uk/photo/7906738
// 28 April 2024: https://www.geograph.org.uk/photo/7797455
const street = region.roads.find((f) => f.id === 'w3992970')!
const segment = 1
/** Metres from the axis, just behind the face of either kerb. */
export const collegeKerb = 3.09,
  shopKerb = -3.24
const row = (from: number, to: number, gap: number) =>
  Array.from({ length: Math.floor((to - from) / gap) + 1 }, (_, i) => from + i * gap)
// Leave the college gate and the carriageway beside No. 25 open.
export const collegeRow = [...row(5.6, 15.4, 1.95), ...row(22.9, 47.8, 1.95)]
export const lowerRow = row(12.9, 24.4, 3.7),
  upperRow = row(32.4, 58.4, 3.7)

export function kerbPoint(along: number, offset: number): Vec2 {
  const { point, d } = roadSection(street, segment)
  const [x, , z] = point(along / d, offset, 0)
  return [x, z]
}

export function bollards(k: Kit, ground: Ground, stations: number[], offset: number) {
  for (const s of stations) {
    const [x, z] = kerbPoint(s, offset)
    k.at(x, ground(x, z), z, 0, () => {
      k.cyl(0, 0.45, 0, 0.052, 0.062, 1, iron, 10)
      k.cyl(0, 0.06, 0, 0.07, 0.075, 0.2, iron, 10)
      for (const y of [0.76, 0.84]) k.cyl(0, y, 0, 0.061, 0.061, 0.03, iron, 10)
      k.ball(0, 0.95, 0, 0.053, 0.05, 0.053, iron)
    })
  }
}

/** The priority sign faces traffic coming down from Castle Street. */
export function prioritySign(k: Kit, ground: Ground) {
  const [x, z] = kerbPoint(50.2, 3.46),
    [u, v] = kerbPoint(51.2, 3.46)
  k.at(x, ground(x, z), z, Math.atan2(u - x, v - z), () => {
    for (const s of [-1, 1]) k.cyl(s * 0.24, 1.2, -0.04, 0.03, 0.03, 2.6, 'metal:#7d8286', 8)
    k.box(0, 2.12, 0, 0.66, 0.66, 0.02, '#e9ebe8')
    k.box(0, 2.12, 0.006, 0.62, 0.62, 0.02, '#1c5fa8')
    k.box(0, 1.62, 0, 0.66, 0.28, 0.02, '#ecede8')
    // White for the direction with priority, red for oncoming traffic.
    for (const [s, w, tint] of [
      [-1, 0.09, '#f2f3ef'],
      [1, 0.065, '#c22f2b'],
    ] as const) {
      const c = s * 0.14,
        up = -s,
        tip = 2.12 + up * (s < 0 ? 0.26 : 0.17),
        neck = tip - up * 0.17
      k.box(c, 2.12 - up * 0.07, 0.018, w, 0.3, 0.008, tint)
      const l: [number, number, number] = [c - up * w * 1.5, neck, 0.024],
        r: [number, number, number] = [c + up * w * 1.5, neck, 0.024]
      k.tri(l, r, [c, tip, 0.024], tint)
    }
    for (const [y, w, text] of [
      [1.675, 0.46, 'Priority over'],
      [1.565, 0.62, 'oncoming vehicles'],
    ] as const)
      k.sign(0, y, 0.013, w, 0.1, text, 'transparent', '#1b1d1c', 0, wayfinding)
  })
}
