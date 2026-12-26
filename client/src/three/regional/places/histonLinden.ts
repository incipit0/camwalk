import { glazedEntrance } from '../../blocks/shopDisplays'
import { range } from '../histonParts'
import { glazed, pave, shrub, threshold } from '../placeParts'
import type { Place } from '../placePainters'

// College accommodation at 100 Histon Road. The April 2013 report
// §§2.4–2.8 and 8.34–8.36 puts four storeys on Histon Road, a low
// timber link at the bend and three storeys to the east. The fourth
// floor sets back four metres from the main road. The eastern top
// steps back 1.8 m from Linden Close. EA 2022 composite and OSM steps.
// https://democracy.cambridge.gov.uk/documents/s18073/121576FUL%20-%20Report.pdf#page=21
// https://www.cambridge2000.com/cambridge2000/html/2014/P80419118.html
// https://docs.planning.org.uk/20260106/179/T7GSUNDXHUQ00/2t740z5qgo0h201a.pdf#page=4
// Louvres, lights, parapet depths and planting inferred from the block
// arrangement, not individual room plans. The link follows the mapped facets.
const brick = 'brick:#b0775c',
  bronze = 'metal:#4c4741',
  frame = 'metal:#504f4b',
  top = 'metal:#646360'
const sill = 'stone:#c9b69c',
  timber = '#b3835c',
  sedum = 'grass:#778257'

export default {
  homes: {
    w394391085(k, site) {
      const p = site.points
      range(k, site, p, 0, 6.05, brick, sedum, (face, i) => {
        const { w } = face
        const link = (i >= 2 && i <= 10) || (i >= 21 && i <= 29)
        const west = i === 32
        const n =
          i === 31 || i === 33 || i === 19
            ? 5
            : i === 32 || i === 16
              ? 4
              : i === 11
                ? 3
                : i === 13 || i === 24
                  ? 2
                  : w > 3.18
                    ? 1
                    : 0
        if (link) {
          // Short returns make the centre read as a single timber band.
          k.box(0, 3, 0.038, w + 0.027, 6.06, 0.13, '#937053')
          const m = Math.ceil(w / 0.35)
          for (let j = 0; j < m; j++) k.box(((j + 0.5) / m - 0.5) * w, 3, 0.113, 0.069, 6, 0.056, timber)
        }
        k.box(0, 6.04, 0.036, w + 0.024, 0.137, 0.245, frame)
        if (i === 31 || i === 32 || i === 19 || i === 16) {
          k.box(0, 2.92, 0.014, w, 0.136, 0.093, 'brick:#8b533e')
          k.box(0, 0.214, 0.017, w, 0.512, 0.085, 'brick:#895541')
        }
        if (!n) return
        for (let j = 0; j < n; j++) {
          const x = w * ((j + 0.5) / n - 0.5)
          const entry = west && j === 1
          const wide = link ? 1.54 : i === 16 ? 1.31 : 1.53
          for (let floor = 0; floor < 2; floor++) {
            const y = 0.568 + 2.93 * floor
            if (entry && !floor) {
              const ground = threshold(k, site, face, x)
              k.at(x, ground, 0, 0, () => glazedEntrance(k, 2.13, 2.65 - ground, frame, true))
              k.box(x, 2.747, 0.684, 3.04, 0.146, 1.615, bronze)
              k.box(x + 1.27, 1.28, 0.073, 0.236, 0.553, 0.131, 'metal:#aaa395')
            } else {
              k.at(x, 0, link ? 0.154 : 0, 0, () => {
                glazed(k, 0, y, wide, 1.93, { lights: 2, frame, sill: link ? bronze : sill })
                // Timber blades shade the side of the tall glazing.
                if (!link && (i === 31 || i === 19 || west)) {
                  for (const d of [0.056, 0.19])
                    k.box(wide / 2 + d, y + 0.971, 0.109, 0.065, 2.02, 0.247, timber)
                }
              })
            }
          }
        }
      })
      // Three red-brick floors on the corner, with a metal penthouse
      // pulled back towards the courtyard on the fourth.
      range(k, site, [p[31], p[32], p[33], p[0]], 6.02, 8.83, brick, top, ({ w }, i) => {
        const n = [5, 4, 5, 3][i]
        k.box(0, 8.81, 0.034, w + 0.025, 0.113, 0.179, bronze)
        for (let j = 0; j < n; j++) {
          const x = w * ((j + 0.5) / n - 0.5)
          glazed(k, x, 6.41, 1.53, 1.88, { lights: 2, frame, sill })
          if (i < 2) for (const d of [0.821, 0.955]) k.box(x + d, 7.35, 0.109, 0.065, 2.02, 0.247, timber)
        }
      })
      range(k, site, [p[31], [-422.7, -1510], [-423.3, -1496.9], p[0]], 8.8, 11.67, bronze, top, ({ w }, i) => {
        const n = i === 3 ? 3 : 4
        k.box(0, 11.64, 0.035, w + 0.063, 0.142, 0.214, frame)
        for (let j = 0; j < n; j++) {
          const x = w * ((j + 0.5) / n - 0.5)
          glazed(k, x, 9.25, 1.68, 1.92, { lights: 2, frame: '#b2a89b', sill: bronze })
          if (j) k.box(x - w / (2 * n), 10.23, 0.019, 0.042, 2.76, 0.065, 'metal:#746958')
        }
      })
      // The eastern third floor follows the garden steps, leaving a
      // strip of the lower roof exposed on the street side.
      range(
        k,
        site,
        [
          p[11],
          p[12],
          p[13],
          p[14],
          p[15],
          p[16],
          [-372.66, -1501.54],
          [-377.35, -1502.55],
          [-377.38, -1503.88],
          [-393.95, -1507.2],
        ],
        6.02,
        8.96,
        bronze,
        top,
        ({ w }, i) => {
          const n = [3, 0, 2, 0, 1, 3, 1, 0, 5, 2][i]
          k.box(0, 8.916, 0.027, w + 0.046, 0.148, 0.208, frame)
          for (let j = 0; j < n; j++) {
            const x = w * ((j + 0.5) / n - 0.5)
            glazed(k, x, 6.51, 1.57, 1.96, { lights: 2, frame: '#afa89c', sill: bronze })
            if (j) k.box(x - w / (2 * n), 7.48, 0.021, 0.039, 2.83, 0.067, 'metal:#746958')
          }
        }
      )
    },
  },
  *paint(k) {
    // Leave the mapped footway along Linden Close and the service road
    // south of the building unbroken. A contrast strip leads to the lobby.
    pave(
      k,
      [
        [-426.7, -1510.2],
        [-427.4, -1497],
        [-431.25, -1497.13],
        [-430.53, -1510.43],
      ],
      -0.028,
      'flags:#cbbca7'
    )
    pave(
      k,
      [
        [-426.91, -1506.93],
        [-427.1, -1503.65],
        [-430.87, -1503.86],
        [-430.73, -1507.11],
      ],
      -0.024,
      'herringbone:#a47b65'
    )
    pave(
      k,
      [
        [-430.53, -1510.43],
        [-430.4, -1513.62],
        [-426.53, -1513.42],
        [-426.7, -1510.2],
      ],
      -0.03,
      'flags:#cbbca7'
    )
    yield
    pave(
      k,
      [
        [-426.7, -1510.2],
        [-410.1, -1509.4],
        [-410, -1512.86],
        [-426.53, -1513.42],
      ],
      -0.036,
      'grass:#94a268'
    )
    pave(
      k,
      [
        [-410.1, -1509.4],
        [-410.3, -1505.2],
        [-407.5, -1505.1],
        [-407.4, -1506.9],
        [-406.4, -1507.9],
        [-406.16, -1512.72],
        [-410, -1512.86],
      ],
      -0.03,
      'aggregate:#bfb6a8'
    )
    for (const [x, z] of [
      [-425.2, -1511.32],
      [-424.1, -1511.28],
      [-422.98, -1511.24],
      [-416.53, -1510.99],
      [-415.22, -1510.92],
      [-413.86, -1510.86],
    ]) {
      shrub(k, x, z, 0.68, '#586d44')
    }
    yield
    // Gravel behind a strip of grass wraps the stepped eastern end.
    pave(
      k,
      [
        [-393.7, -1509.1],
        [-377, -1505.7],
        [-377.4, -1503.7],
        [-372.5, -1502.8],
        [-372.02, -1505.02],
        [-375.27, -1505.68],
        [-374.95, -1507.19],
        [-393.39, -1511.1],
      ],
      -0.032,
      'aggregate:#c8ba9d'
    )
    for (const [x, z] of [
      [-391.82, -1509.62],
      [-390.89, -1509.43],
      [-389.96, -1509.23],
      [-382.1, -1507.59],
      [-381.08, -1507.39],
      [-380.02, -1507.21],
      [-378.9, -1506.98],
    ]) {
      shrub(k, x, z, 0.58, '#73824b')
    }
  },
} satisfies Place
