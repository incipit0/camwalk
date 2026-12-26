import { rigid, terrain } from '../../kit'
import { clump } from '../../plants'
import { bench } from '../girtonGarden'
import type { Place } from '../placePainters'
import { hedge, pave } from '../placeParts'
import { plot, plotYaw } from './plans/beagleAllotment'
import { edge, seat } from './plans/sedgwickPocket'

// Pocket park looking into the junction of w1186042011 and w1186042013.
// Cambridge JDCC, 20 July 2022, BDW2 site plan and pocket park, pp. 4 and 8.
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// Fit the lawn, timber trail and seat to the narrower gap between the
// December 2026 OSM plots. Tree sizes, finishes and planting estimated.
const place: Place = {
  *paint(k) {
    // Follow both footways about 8 cm under the flags. The long lawn
    // and the planted bed have their own outlines above this paving.
    pave(
      k,
      [
        plot(-83.18, -74.29),
        plot(-77.81, -74.28),
        plot(-77.81, -66.79),
        plot(-76.54, -63.6),
        plot(-76.54, -60.6),
        plot(-83.51, -60.6),
      ],
      -0.029,
      'flags:#b6b1a6'
    )
    pave(
      k,
      [
        plot(-82.64, -72.04),
        plot(-82.46, -72.62),
        plot(-82.02, -72.95),
        plot(-81.42, -73.13),
        plot(-77.83, -73.13),
        plot(-77.83, -66.84),
        plot(-82.02, -66.84),
        plot(-82.64, -67.23),
      ],
      -0.019,
      'grass:#9db96e'
    )
    pave(
      k,
      [
        plot(-83.26, -62.23),
        plot(-82.88, -62.74),
        plot(-78.76, -64.81),
        plot(-78.13, -64.7),
        plot(-77.05, -60.99),
        plot(-83.26, -60.99),
      ],
      -0.016,
      'grass:#71894e'
    )
    hedge(k, edge, 1.06, 0.55, '#506b3f')
    yield
    terrain(k, () => k.at(seat[0], 0, seat[1], plotYaw + Math.PI, () => bench(k, 'matte:#866347')))
    // Sleepers and stepping rounds are low enough to step across.
    terrain(k, () => {
      const [x, z] = plot(-81.99, -67.47),
        [u, v] = plot(-80.73, -68.78)
      k.rod(x, 0.047, z, u, 0.047, v, 0.112, 'matte:#976947', 9)
      for (let i = 0; i < 6; i++) {
        const [a, b] = plot(-80.34 + i * 0.32, -69.21 - i * 0.51)
        const h = 0.081 + 0.027 * (i % 3)
        k.cyl(a, h / 2 - 0.025, b, 0.15, 0.16, h + 0.05, 'matte:#825835', 9)
        k.cyl(a, h, b, 0.143, 0.145, 0.016, 'matte:#c59d73', 9)
      }
    })
    yield
    for (const [u, v, n] of [
      [-82.68, -61.91, 6],
      [-80.41, -61.82, 7],
      [-80.58, -62.61, 6],
      [-78.4, -63.54, 3],
    ]) {
      for (let j = 0; j < n; j++) {
        const [x, z] = plot(u + j * 0.36, v - j * 0.17)
        rigid(k, k.ground(x, z), () =>
          clump(k, [x, 0, z], 0.37 + (j % 3) * 0.04, 0.61, j % 2 ? '#7b974c' : '#58763b', {
            seed: u + j,
            cards: 14,
            spikes: j % 3 === 0,
          })
        )
      }
    }
  },
}
export default place
