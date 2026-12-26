import { rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { bench } from '../girtonGarden'
import type { Place } from '../placePainters'
import { hedge, pave } from '../placeParts'
import { benches, boundary, patch, plot, plotYaw, tables } from './plans/beagleAllotment'

// Darwin Green Allotment. Mapped boundary w1414044784, service approach
// w1450145335, footpath w1564493981 and shared building w1564493980,
// OSM 16 December 2026. The last is in the Cornford Drive street study.
// The twelve plots, strips of grass, shared beds and hedge follow p. 5
// of the BDW2 drawing pack before the JDCC on 20 July 2022.
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// The building is larger on the map, so the shared beds stop short of it.
// Crop choices, orchard trees, tables, path widths and heights are estimates.

const soil = ['aggregate:#68513c', 'aggregate:#786249', 'aggregate:#5c493a']
const leaves = ['#89a655', '#63905a', '#758946', '#93aa6d', '#708e75']
const timber = 'matte:#89694a'

// Divide a large plot with unplanted walking strips. A few runs have
// already been harvested, others retain two or three rows of greens.
function* crops(k: Kit, index: number, u: number, v: number, wide: number, long: number) {
  const groups = long > 30 ? 5 : 2
  const step = long / groups
  const rows = Math.floor(wide / 1.12)
  for (let i = 0; i < groups; i++) {
    const from = v + i * step + 0.21,
      to = v + (i + 1) * step - 0.21
    pave(k, patch(u, u + wide, from, to), -0.018, soil[(i + index) % 3])
    terrain(k, () => {
      for (let j = 0; j < rows; j++) {
        const kind = (j + 3 * index + i * 2) % 7
        if (kind === 0 || (kind === 4 && index % 3 === 1)) continue
        const x = u + ((j + 0.5) * wide) / rows
        const [a, b] = plot(x, from + 0.36),
          [c, d] = plot(x, to - 0.36)
        k.rod(a, 0.015, b, c, 0.015, d, 0.09 + (kind % 3) * 0.038, 'grass:' + leaves[(kind + index) % 5], 5)
        if (kind > 3) continue
        for (let t = from + 0.6; t < to - 0.2; t += kind === 2 ? 0.57 : 0.85) {
          const [px, pz] = plot(x, t)
          rigid(k, k.ground(px, pz), () =>
            clump(k, [px, 0.05, pz], 0.22 + 0.08 * kind, 0.55, leaves[(kind + i + index) % 5], {
              seed: t + j,
              cards: 5,
              spikes: kind === 1,
            })
          )
        }
      }
    })
    yield
  }
}

// Thin timber edging flush enough to step over.
function bed(k: Kit, u: number, v: number, wide: number, tint: string) {
  pave(k, patch(u - wide / 2, u + wide / 2, v - 0.66, v + 0.66), 0.058, soil[0])
  const [x, z] = plot(u, v)
  terrain(k, () =>
    k.at(x, 0, z, plotYaw, () => {
      for (const side of [-1, 1]) {
        k.box(0, 0.045, 0.66 * side, wide, 0.15, 0.055, timber)
        k.box((wide * side) / 2, 0.045, 0, 0.055, 0.15, 1.37, timber)
      }
      for (let j = -wide / 2 + 0.25; j < wide / 2; j += 0.49)
        for (const side of [-1, 1])
          rigid(k, k.ground(j, 0.31 * side), () =>
            clump(k, [j, 0.06, 0.31 * side], 0.27 + 0.03 * side, 0.48, tint, { seed: j * side, cards: 7 })
          )
    })
  )
}

const place: Place = {
  *paint(k) {
    hedge(k, boundary, 1.22, 0.63, '#668246')
    yield
    // Porous hardstanding below the mapped approach, with white bay
    // ends. The mapped road and path retain their surfaces and heights.
    pave(k, patch(28.5, 40.8, -146.25, -124.9), -0.032, 'aggregate:#b5a58d')
    for (const v of [-138.6, -135.85, -133.1, -130.35, -127.6])
      pave(k, patch(29.15, 34.35, v, v + 0.07), -0.017, 'marking:#e2ddca')
    yield
    // Five plots against the sloping edge behind the Beagle Road row,
    // six against the Cornford gardens, one long strip to their east.
    for (let j = 0; j < 5; j++) {
      const front = -143.6 + j * 0.56
      yield* crops(k, j, 42.6 + 7.98 * j, front, 6.72, -124.2 - front)
    }
    for (let j = 0; j < 6; j++) yield* crops(k, 5 + j, 29.4 + 8.83 * j, -104.65, 7.53, 17.4)
    yield* crops(k, 11, 83.6, -140.75, 6.1, 53.45)
    // A walk past the short western beds turns into the communal space.
    pave(k, patch(38.52, 41.07, -125, -115.65), -0.034, 'aggregate:#cbbd99')
    pave(k, patch(39.5, 61.6, -115.65, -111.68), -0.034, 'aggregate:#cbbd99')
    pave(k, patch(61.6, 73.9, -122.76, -106.56), -0.034, 'aggregate:#cbbd99')
    pave(k, patch(48.9, 61.6, -122.4, -115.65), -0.034, 'aggregate:#cbbd99')
    for (const [j, v] of [-121.48, -117.65, -113.82, -110.1, -107.55].entries()) {
      bed(k, 33.84, v, 7.6, leaves[j])
      yield
    }
    bed(k, 43.58, -108.5, 8.52, leaves[1])
    bed(k, 54.4, -108.5, 8.52, leaves[3])
    yield
    bed(k, 69.7, -120.8, 5.92, leaves[4])
    bed(k, 69.7, -117.6, 5.92, leaves[2])
    yield
    for (const [i, [u, v]] of benches.entries()) {
      const [x, z] = plot(u, v)
      terrain(k, () => k.at(x, 0, z, plotYaw + i * Math.PI, () => bench(k, timber)))
    }
    for (const [u, v] of tables) {
      const [x, z] = plot(u, v)
      terrain(k, () =>
        k.at(x, 0, z, plotYaw, () => {
          for (const side of [-1, 1]) {
            k.box(0.65 * side, 0.36, 0, 0.09, 0.77, 0.75, 'metal:#525b52')
            k.box(0, 0.64, 0.28 * side, 1.52, 0.11, 0.055, timber)
          }
          for (const y of [-0.3, -0.1, 0.1, 0.3]) k.box(0, 0.75, y, 1.82, 0.07, 0.188, timber)
        })
      )
    }
  },
}
export default place
