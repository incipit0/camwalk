import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { lampColumn, pave, shrub, sheet, type P3 } from '../placeParts'
import { lamps, pylon } from './plans/clareStreet'

// Grounds of the offices in Castle Park, called Journey Campus since 2024.
//
// Paving and trees: owner's plan, November 2024, laid on the mapped walls of number 5,
// which it fits to 0.3 m. The colour of the paving is an estimate.
// https://cdn.novaloca.com/docs/793_182990_33892655-da7f-477b-bfd7-bf79ac1b0a55.pdf
// Signs and lamps: photographs in the same brochure and by the maker of the signs.
// https://www.signbox.co.uk/case-studies/castle-yard-cambridge/
//
// Bank against Castle Court: emergency headquarters of the county council, built in 1987
// below a mound of earth beside the car park. The plan has it green all over.
// https://iamanerd.org.uk/cambridgeshire-county-council-emergency-hq-bunker-with-virtual-tour/
// Its height is the middle of the Environment Agency survey of 11 December 2019. The
// slope, the shaft on top and the shrubs are estimates. No view of the outside was found.
const paving: Vec2[][] = [
  // Before number 6, between it and numbers 5 and 7.
  [[-307.7, -1143.2], [-326.4, -1160.8], [-321, -1169.1], [-304.6, -1161.8], [-292.9, -1155.2], [-304, -1143], [-306.1, -1145]], // prettier-ignore
  // Along the south-west side of numbers 7 to 9.
  [
    [-321.5, -1128.1], [-306.1, -1145], [-280.3, -1120.7], [-254.1, -1096.5], [-250.2, -1091.9], [-239.8, -1082],
    [-243, -1078.7], [-247.9, -1073.4], [-254.6, -1072.2], [-260.1, -1077.3], [-258.7, -1081.9], [-264.1, -1089.9],
    [-277.6, -1104.7], [-284, -1111.9], [-291.5, -1120.5], [-305.5, -1127.5], [-317.1, -1123.9],
  ], // prettier-ignore
  // Before the doors of numbers 5 and 4, and between number 8 and number 9.
  [[-329.8, -1131], [-323.9, -1125.5], [-327.1, -1122], [-330.5, -1125.2], [-342.4, -1112.2], [-343.9, -1113.7]], // prettier-ignore
  [[-345.8, -1111.6], [-339, -1105.2], [-344.9, -1098.7], [-351.7, -1105.1]], // prettier-ignore
  [[-261.8, -1139.1], [-259.5, -1137], [-276.9, -1118], [-279.1, -1120.1]], // prettier-ignore
]
/** Planting along the foot of the bank and before the offices: position and size. */
const shrubs: [x: number, z: number, size: number][] = [
  [-286.2, -1118, 1.1],
  [-281, -1112.4, 1.4],
  [-277.4, -1109, 1],
  [-270.8, -1102.6, 1.3],
  [-264.6, -1096.2, 1.1],
  [-259.6, -1090.8, 1.4],
  [-331.5, -1125.4, 1],
  [-334.7, -1122, 1.2],
  [-341.6, -1113.6, 1],
  [-311.4, -1144.7, 0.9],
  [-314.6, -1147.5, 1.1],
]
const grass = 'grass:#7d9c52',
  dark = 'metal:#2b2e31'

/** Earth over the shelter. It leans on the deck of Castle Court. */
function bank(k: Kit, site: Feature) {
  const p = site.points,
    level = foundationLevel(site),
    top = 2.2
  const foot = ([x, z]: Vec2): P3 => [x, terrainHeight(x, z) - level - 0.05, z]
  const shift = ([x, z]: Vec2, along: number, back: number): P3 => [
    x - 0.705 * along - 0.72 * back,
    top,
    z - 0.71 * along + 0.69 * back,
  ]
  const [a, b] = [shift(p[4], 2, 2.4), shift(p[5], -2.4, 2.4)],
    [c, d] = [shift(p[6], -2.4, 0), shift(p[0], 2, 0)]
  const slope = (low: Vec2[], high: P3[]) => {
    const ring = [...low.map(foot), ...high]
    for (let i = 1; i < ring.length - 1; i++) sheet(k, [ring[0], ring[i], ring[i + 1]], grass)
  }
  // Every face runs left to right as seen from outside.
  slope([p[4], p[5]], [b, a])
  slope([p[5], p[6]], [c, b])
  slope([p[0], p[1]], [d])
  slope([p[1], p[2]], [d])
  slope([p[2], p[3]], [d])
  slope([p[3], p[4]], [a, d])
  sheet(k, [a, b, c, d], grass)
  // Concrete head of a shaft with a steel hatch and two vents.
  k.at((b[0] + c[0]) / 2 + 5, top, (b[2] + c[2]) / 2 + 5, 0.78, () => {
    k.box(0, 0.45, 0, 2.6, 0.9, 1.8, 'concrete:#b3afa3')
    k.box(0, 0.93, 0, 1.5, 0.08, 1.1, '#4f5a50')
    for (const x of [4, 9]) {
      k.cyl(x, 0.45, 0.3, 0.09, 0.09, 0.9, '#7b8280', 8)
      k.cyl(x, 0.95, 0.3, 0.17, 0.12, 0.12, '#7b8280', 8)
    }
  })
}

const place: Place = {
  homes: { w242456146: bank },
  *paint(k) {
    for (const area of paving) {
      pave(k, area, -0.03, 'herringbone:#b9a493')
      yield
    }
    for (const [x, z, size] of shrubs) shrub(k, x, z, size)
    yield
    for (const [x, z, yaw] of lamps) lampColumn(k, x, z, yaw, 5, dark)
    yield
    terrain(k, () =>
      k.at(pylon[0], 0, pylon[1], -2.76, () => {
        k.box(0, 1.35, 0, 0.62, 2.9, 0.16, '#23262a')
        const style = { font: 'Arial,sans-serif', weight: 500, height: 0.66, border: false }
        ;['Journey Campus', 'No. 4  No. 5', 'No. 7  No. 8', 'No. 9'].forEach((text, i) =>
          k.sign(0, 2.45 - i * 0.24, 0.086, 0.54, i ? 0.13 : 0.1, text, '#23262a', '#f4f4f0', 0, style)
        )
      })
    )
  },
}
export default place
