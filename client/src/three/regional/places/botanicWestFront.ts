import { terrain } from '../../kit'
import { fins } from '../botanicWestParts'
import type { Place } from '../placePainters'
import { alongParts, hedge, pave, shrub } from '../placeParts'
import { belt, terrace } from './plans/botanicWestFront'

// Forecourts on the south side of Bateman Street and the green edge of the Botanic Garden
// behind the mews. The raised terrace of No. 57 with its brick wall and railings was seen in
// November 2000: https://www.cambridge2000.com/cambridge2000/html/0011/PB032781.html
// The line, height and width of the belt behind the mews are from the first returns of the
// Environment Agency 1 m survey, 11 December 2019. Its species, all paving and the planting
// before Eden House are estimates.
const paint: Place['paint'] = function* (k) {
  pave(
    k,
    [
      [811.2, 943.3],
      [778.2, 948.2],
      [777.5, 953.3],
      [778.2, 958.6],
      [784.75, 957.7],
      [784.35, 954.7],
      [810.6, 951.25],
    ],
    -0.02,
    'flags:#b9ae9b'
  )
  pave(
    k,
    [
      [668, 966.65],
      [636.2, 971.45],
      [636.2, 974.6],
      [648.2, 973],
      [648.45, 974.7],
      [655.95, 973.7],
      [655.7, 972],
      [667.8, 970.4],
    ],
    -0.02,
    'flags:#bfb6a4'
  )
  yield
  for (const line of terrace)
    yield* alongParts(k, line, 2.7, (size) => {
      k.box(0, 0.3, 0, size + 0.01, 0.9, 0.24, 'brick:#a08a6c')
      k.box(0, 0.78, 0, size + 0.01, 0.07, 0.3, 'stone:#b8b1a2')
      k.box(0, 1.32, 0, size, 0.05, 0.05, 'metal:#55534c')
      fins(k, [-size / 2 + 0.03, size / 2 - 0.03], [0.8, 1.3], [-0.015, 0.015], {
        step: 0.45,
        thick: 0.03,
        finish: 'metal:#55534c',
      })
    })
  for (const [x, z, size] of [
    [808.6, 945.6, 0.9],
    [805.8, 945.9, 1.1],
    [802.6, 946.4, 0.8],
    [667, 968.6, 0.9],
    [664.9, 969, 0.7],
    [656.6, 970.4, 0.9],
    [647.4, 971.5, 0.8],
    [638.1, 972.8, 0.9],
  ]) {
    shrub(k, x, z, size, size > 0.85 ? '#5c7a46' : '#738a54')
    yield
  }
  for (const [i, b] of belt.slice(1).entries()) {
    terrain(k, () => hedge(k, [belt[i], b], 2.2, 1.5, i % 2 ? '#4a6b3a' : '#557842'))
    yield
  }
}

export default { paint } satisfies Place
