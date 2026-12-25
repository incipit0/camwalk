import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { bench } from '../girtonGarden'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { beds, benches, benchYaw, cars, lot, lotYaw, plots, shed, sheds } from './plans/greensRoadHomes'

// Grounds of the Cambridge Victoria Homes: the car park with pink cherries at
// its corners, beds along the older bungalows, benches before the pavilion and
// the allotments, all on the pictures of https://cambridgevictoriahomes.chessck.co.uk
// (undated panorama, Pavilion and Allotments pages). The allotments are mapped.
// Estimates: size and marking of the car park, the parked cars, the pattern of
// the plots and what grows there, and the sheds.
const soil = 'aggregate:#6a5643',
  flags = 'flags:#cfc8b8',
  greens = ['#86a35c', '#a3b374', '#6f9160']
/** Heading of a line along the plots, for boxes with their long side on it. */
const row = Math.atan2(77.1, 16.6)

function* carPark(k: Kit) {
  pave(k, [lot(-8.5, -6.2), lot(10.5, -6.2), lot(10.5, 6.6), lot(-8.5, 6.6)], -0.013, 'asphalt:#8b8987')
  terrain(k, () => {
    for (let i = 0; i <= 7; i++) {
      const [x, z] = lot(-7.4 + i * 2.5, -3.6)
      k.at(x, 0, z, lotYaw, () => k.box(0, 0, 0, 0.09, 0.008, 4.6, 'marking:#dedbd0'))
    }
  })
  yield
  for (const [e, s, paint] of cars) {
    parkedCar(k, { centre: lot(e + 0.2, s), yaw: lotYaw + (paint % 2) * Math.PI, paint, scale: 1, height: 1 })
    yield
  }
}

function* allotments(k: Kit) {
  for (const [i, [s, r]] of beds.entries()) {
    const at = (a: number, b: number) => plots(s + a, r + b)
    const long = sheds.includes(i) ? 5 : 7.6
    pave(k, [at(0, 0), at(long, 0), at(long, 3.2), at(0, 3.2)], -0.018, soil)
    terrain(k, () => {
      for (let j = 0; j < 4; j++) {
        // Low round rows in two lengths, single plants, and bare soil where a crop is over
        const crop = (i * 3 + j * 2) % 5,
          leaf = 'grass:' + greens[(i + j) % 3],
          [x, z] = at(long / 2, 0.45 + j * 0.77)
        if (crop === 0) continue
        k.at(x, 0, z, row, () => {
          if (crop === 1)
            for (let n = 0; n < 6; n++) {
              const wide = 0.2 + ((i + n * 2) % 3) * 0.03
              k.ball((n / 5 - 0.5) * (long - 1), wide * 0.55, 0, wide, wide * 0.8, wide, leaf)
            }
          else {
            const cut = (((i * 5 + j * 3) % 7) / 7 - 0.5) * 2.4,
              end = long / 2 - 0.3
            k.rod(-end, 0.02, 0, cut - 0.25, 0.02, 0, 0.1 + (crop % 2) * 0.05, leaf, 6)
            if (crop < 4) k.rod(cut + 0.25, 0.01, 0, end, 0.01, 0, 0.09, leaf, 6)
          }
        })
      }
      if (i % 4 === 1) {
        // Bean canes over the last row
        for (let j = 0; j < 7; j++) {
          const [x, z] = at(0.6 + j * 0.6, 2.5),
            [X, Z] = at(0.6 + j * 0.6, 3)
          k.at((x + X) / 2, 0, (z + Z) / 2, row, () => {
            for (const side of [-1, 1])
              k.box(0, 0.95, side * 0.12, 0.025, 1.95, 0.025, 'matte:#a68a5c', side * 0.13)
          })
        }
        const [x, z] = at(2.4, 2.75)
        k.at(x, 0, z, row, () => k.box(0, 1.82, 0, 3.8, 0.03, 0.03, 'matte:#a68a5c'))
      }
      if (i % 5 === 2) {
        const [x, z] = at(long + 0.2, 0.5)
        k.at(x, 0, z, 0, () => {
          k.cyl(0, 0.42, 0, 0.27, 0.37, 0.86, 'matte:#3a3d3e', 12)
          k.cyl(0, 0.88, 0, 0.29, 0.29, 0.07, 'matte:#33363a', 12)
        })
      }
    })
    yield
  }
  for (const i of sheds) {
    const [x, z] = plots(...shed(i))
    terrain(k, () =>
      k.at(x, 0, z, row, () => {
        k.box(0, 0.9, 0, 2.2, 2, 1.6, 'matte:' + ['#7a6650', '#6f7a66', '#84694f'][i % 3])
        k.box(-0.3, 0.85, 0.81, 0.7, 1.6, 0.03, 'matte:#5f5040')
        k.box(0.6, 1.25, 0.81, 0.5, 0.5, 0.03, 'glass:#4a5860')
        for (const s of [-1, 1]) k.box(0, 2.04, s * 0.44, 2.4, 0.04, 1, 'matte:#4e5052', s * 0.36)
      })
    )
    yield
  }
}

const place: Place = {
  *paint(k) {
    yield* carPark(k)
    yield
    // Path to each pair of doors of the western row, and low shrubs between
    const wall = (u: number, out: number): Vec2 => [
      320.4 + 0.217 * u + 0.976 * out,
      -1235 - 0.976 * u + 0.217 * out,
    ]
    for (const u of [5.3, 15.9])
      pave(k, [wall(u - 1.4, 0), wall(u + 1.4, 0), wall(u + 1.1, 4), wall(u - 1.1, 4)], -0.03, flags)
    for (const [i, u] of [0.7, 2, 3.2, 7.6, 9, 10.6, 12.2, 13.4, 18, 19.4, 20.6].entries()) {
      const [x, z] = wall(u, 0.95)
      shrub(k, x, z, 0.5 + (i % 3) * 0.16, ['#5b7a48', '#8b7f93', '#6d8a4c'][i % 3])
      if (i % 3 === 2) yield
    }
    for (const [x, z] of benches) terrain(k, () => k.at(x, 0, z, benchYaw, () => bench(k, 'matte:#7d5f45')))
    yield
    yield* allotments(k)
  },
}
export default place
