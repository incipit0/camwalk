import { terrainHeight } from '@camwalk/shared'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// William Collyn Community Centre, Wellbrook Way, Girton. The May 2019
// cover and the July 2021 photograph on p.28 of Girton Parish News show
// the pale green walls, brick base, sign and red posts by the glass doors.
// https://www.girton-cambs.org.uk/wp-content/uploads/gpn/2019/GPN-2019-05.pdf#page=1
// https://www.girton-cambs.org.uk/wp-content/uploads/2021/06/GPN-2021-07.pdf#page=28
// The curved glulam beams, metal covering and lower flat roofs were under
// construction in May 2018. The hall has doors onto the bowls terrace.
// https://girton-cambs.org.uk/wp-content/uploads/gpn/2018/GPN-2018-05.pdf#page=27
// https://williamcollyn.co.uk/facilities/
// EA regional survey, 3.2 to 6.3 m. The hall is 9.5 by 17.5 m inside.
// Its position within the 18.5 by 34.9 m outline, the span of its roof,
// setback under the canopy, openings and rear service bays are estimates.
const lime = 'matte:#cbd392'
const block = 'brick:#795d52'
const roof = 'metal:#828d94'
const fascia = 'metal:#616c73'
const frame = 'metal:#46545a'
const red = 'metal:#b23b33'
const plinth = 0.47
const head = 2.67
const high = 3.2

// Opening centres measured from the left jamb of this wall. Zero sill
// denotes glazed doors. Keep the panes back behind the edge of the render.
type Opening = [at: number, width: number, sill: number, lights: number, step?: number]
function wall(k: Kit, width: number, base: number, holes: Opening[]) {
  const pier = (from: number, to: number) => {
    if (to - from < 0.01) return
    const x = (from + to) / 2
    k.box(x, (plinth + base) / 2, -0.09, to - from, plinth - base, 0.18, block)
    k.box(x, (plinth + head) / 2, -0.1, to - from, head - plinth, 0.2, lime)
  }
  k.box(width / 2, (head + high) / 2, -0.1, width, high - head, 0.2, lime)
  let at = 0
  for (const [x, w, sill, n, step = 0.055] of holes) {
    pier(at, x - w / 2)
    at = x + w / 2
    const low = sill || step
    if (sill) {
      k.box(x, (plinth + base) / 2, -0.09, w, plinth - base, 0.18, block)
      k.box(x, (low + plinth) / 2, -0.1, w, low - plinth, 0.2, lime)
      k.box(x, low - 0.027, -0.018, w + 0.04, 0.054, 0.16, fascia)
    } else k.box(x, (base + low) / 2, -0.06, w, low - base, 0.26, fascia)
    k.box(x, (head + low) / 2, -0.14, w, head - low, 0.06, 'glass:#39535e')
    const transom = sill ? (sill > 1.35 ? 2.32 : 2.15) : Math.min(2.42, low + 2.09)
    for (const y of [low + 0.033, transom, head - 0.033]) k.box(x, y, -0.061, w, 0.066, 0.1, frame)
    for (let i = 0; i <= n; i++)
      k.box(x - w / 2 + 0.035 + ((w - 0.07) * i) / n, (head + low) / 2, -0.057, 0.07, head - low, 0.11, frame)
    if (!sill) {
      for (const s of [-1, 1]) {
        k.rod(x + s * 0.125, low + 0.79, 0.048, x + s * 0.125, low + 1.31, 0.048, 0.018, 'metal:#d5d6ce', 6)
        for (const y of [low + 0.84, low + 1.26]) k.box(x + s * 0.125, y, -0.03, 0.034, 0.034, 0.16, frame)
      }
      k.box(x, low + 0.13, -0.048, w, 0.18, 0.09, frame)
      for (let j = 0; j < n; j++)
        k.box(x + w * ((j + 0.5) / n - 0.5), low + 1.38, -0.096, w / n - 0.14, 0.035, 0.018, 'matte:#cbd0c7')
    }
  }
  pier(at, width)
}

// A shallow metal vault above the hall, overhanging the street and meeting
// the lower roof over the changing rooms. All distances here run back from
// the short street front, with the bowls green on the viewer's left.
function vault(k: Kit) {
  const span = 11.3,
    run = 21.45
  const y = (x: number) => 6.3 - 2.43 * ((x - span / 2) / (span / 2)) ** 2
  const point = (x: number, z: number, drop = 0): P3 => [x, y(x) - drop, z]
  const steps = 16
  for (let i = 0; i < steps; i++) {
    const a = (span * i) / steps,
      b = (span * (i + 1)) / steps
    const l = i === 0 ? -0.48 : a,
      r = i === steps - 1 ? span + 0.36 : b
    const front = 0.52,
      back = -run - 0.24
    sheet(k, [point(l, front), point(r, front), point(r, back), point(l, back)], roof)
    sheet(
      k,
      [point(r, front, 0.22), point(l, front, 0.22), point(l, back, 0.22), point(r, back, 0.22)],
      'matte:#b7b9ab'
    )
    for (const z of [front, back]) {
      const band = [point(l, z, 0.22), point(r, z, 0.22), point(r, z), point(l, z)]
      const end = z > 0 ? 0 : -run
      const panel: P3[] = [[a, high, end], [b, high, end], point(b, end, 0.11), point(a, end, 0.11)]
      sheet(k, z > 0 ? band : band.reverse(), fascia)
      sheet(k, z > 0 ? panel : panel.reverse(), lime)
    }
    // Narrow seams catch the light over the curved leading edge.
    if (i) k.box(a, y(a), -run / 2, 0.029, 0.064, run + 0.47, fascia)
    // Individual photovoltaic modules over the south-east slope. Their
    // position and number are estimated from the parish's 2024 site study.
    if (i >= 1 && i <= 5)
      for (let j = 0; j < 7; j++) {
        const z = -2.5 - 2.16 * j
        sheet(
          k,
          [
            point(a + 0.045, z, -0.065),
            point(b - 0.045, z, -0.065),
            point(b - 0.045, z - 2, -0.065),
            point(a + 0.045, z - 2, -0.065),
          ],
          'glass:#30404f'
        )
      }
  }
  for (const x of [0, span]) {
    k.box(x + (x ? -0.075 : 0.075), (high + y(x) - 0.1) / 2, -run / 2, 0.15, y(x) - 0.1 - high, run, lime)
    const e = x ? span + 0.36 : -0.48
    k.box(e, y(e) - 0.1, -run / 2, 0.13, 0.24, run + 0.98, fascia)
    k.box(e + (x ? 0.12 : -0.12), y(e) - 0.17, -run / 2, 0.16, 0.15, run + 0.87, roof)
  }
}

const model: BuildingDetail = {
  id: 'w675122441',
  name: 'The William Collyn Community Centre',
  view: [-2051.4, -3038.2, -2045, -3023.8, 2.95],
  eaves: 3.2,
  roofRise: 3.1,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const [, b, c] = site.points
    const level = foundationLevel(site)
    const base =
      k.scope === 'building'
        ? -0.12
        : Math.min(...site.points.map((p, i) => wallFooting(p, site.points[(i + 1) % 4], level, -0.12)))
    // The ground rises about 0.7 m to the back corner. Keep the doors
    // clear of it, with a level apron under the main canopy.
    const yaw = yawOf(b, c)
    const floor = (x: number, depth: number) =>
      k.scope === 'building'
        ? 0
        : terrainHeight(
            b[0] + x * Math.cos(yaw) - depth * Math.sin(yaw),
            b[1] - x * Math.sin(yaw) - depth * Math.cos(yaw)
          ) - level
    const entry = floor(14.94, 0) + 0.09
    k.at(b[0], 0, b[1], yaw, () => {
      // The entrance turns back inside the mapped corner. Two red columns
      // stand under its deep soffit, clear of both the footway and the drive.
      wall(k, 11.3, base, [
        [2.04, 2.46, 0.86, 3],
        [4.75, 2.14, 0.86, 2],
      ])
      k.at(11.3, 0, 0, Math.PI / 2, () => wall(k, 1.64, base, []))
      k.at(11.3, 0, -1.64, 0, () => wall(k, 7.21, base, [[3.52, 5.62, 0, 6, entry + 0.02]]))
      k.box(14.94, (base + entry) / 2, -0.8, 7.16, entry - base, 1.69, 'flags:#b3ab9b')
      k.box(14.96, 3.02, -0.68, 7.53, 0.31, 2.21, 'matte:#d8d8c5')
      for (const x of [11.72, 18.04]) {
        k.cyl(x, (base + 2.9) / 2, -0.21, 0.116, 0.116, 2.9 - base, red, 12)
        k.cyl(x, entry + 0.15, -0.21, 0.145, 0.145, 0.3, fascia, 12)
      }
      for (const [y, words] of [
        [2.18, 'WILLIAM COLLYN'],
        [1.65, 'COMMUNITY CENTRE'],
      ] as const)
        k.sign(8.52, y, 0.016, 4.71, 0.47, words, 'transparent', '#303b3b', 0, {
          font: 'Arial, sans-serif',
          height: 0.76,
          weight: 600,
          border: false,
          tracking: 0.04,
          raised: true,
        })
      k.box(10.92, 1.21, 0.036, 0.17, 0.26, 0.074, frame)
      k.box(10.92, 1.24, 0.079, 0.095, 0.083, 0.014, 'matte:#b7bfc1')
      // Long run of glazing and French doors beside the bowling green.
      k.at(0, 0, -34.9, -Math.PI / 2, () =>
        wall(k, 34.9, base, [
          [2.7, 2.08, 1.62, 2],
          [6.3, 2.08, 1.62, 2],
          [10.42, 2.52, 0.9, 3],
          [15.13, 2.94, 0, 4, floor(0, 19.77) + 0.045],
          [18.7, 3.24, 0.63, 3],
          [22.26, 2.96, 0, 4, floor(0, 12.64) + 0.045],
          [25.82, 3.28, 0.63, 3],
          [29.42, 2.98, 0, 4, floor(0, 5.48) + 0.045],
          [32.78, 2.05, 0.86, 2],
        ])
      )
      k.at(18.51, 0, -1.64, Math.PI / 2, () =>
        wall(k, 33.26, base, [
          [2.38, 2.5, 0.86, 3],
          [6.08, 2.5, 0.86, 3],
          [10.26, 1.83, 0, 2, floor(18.51, 11.9) + 0.045],
          [15.43, 1.6, 1.64, 2],
          [18.1, 1.6, 1.64, 2],
          [22.8, 1.6, 1.64, 2],
          [28.34, 1.84, 0, 2, floor(18.51, 29.98) + 0.045],
          [31.16, 1.5, 1.6, 2],
        ])
      )
      k.at(18.51, 0, -34.9, Math.PI, () =>
        wall(k, 18.51, base, [
          [2.1, 1.6, 1.65, 2],
          [5, 1.6, 1.65, 2],
          [9.25, 2.04, 0, 2, floor(9.26, 34.9) + 0.045],
          [14.9, 2.68, 1.6, 3],
        ])
      )
      vault(k)
      // Flat runs, fascia, rainwater goods and rooflights.
      k.box(14.95, 3.2, -10.5, 7.59, 0.21, 21.9, roof)
      k.box(9.24, 3.2, -28.37, 18.92, 0.21, 13.84, roof)
      k.box(14.96, 3.12, 0.45, 7.54, 0.35, 0.09, fascia)
      k.box(18.74, 3.14, -17.36, 0.09, 0.32, 35.61, fascia)
      k.box(9.24, 3.14, -35.28, 19.02, 0.32, 0.09, fascia)
      k.box(-0.21, 3.14, -28.26, 0.09, 0.32, 14.06, fascia)
      for (const z of [-3.46, -14.42, -30.42, -34.47]) {
        k.cyl(-0.085, (base + 3.17) / 2, z, 0.06, 0.06, 3.17 - base, fascia, 6)
        if (z > -21.5) k.rod(-0.085, 3.15, z, -0.61, 3.25, z, 0.06, fascia, 6)
      }
      for (const z of [-5.9, -15.1, -27.78, -34.47])
        k.cyl(18.59, (base + 3.17) / 2, z, 0.06, 0.06, 3.17 - base, fascia, 6)
      for (const x of [4.08, 9.08, 14.08]) {
        k.box(x, 3.39, -28.7, 2.45, 0.22, 1.48, fascia)
        k.box(x, 3.515, -28.7, 2.31, 0.045, 1.34, 'glass:#587079')
      }
    })
    return true
  },
}
export default model
