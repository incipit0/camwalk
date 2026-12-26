import { glazedEntrance } from '../../blocks/shopDisplays'
import { range } from '../histonParts'
import { glazed, pave, pitched, shrub, threshold } from '../placeParts'
import type { Place } from '../placePainters'

// Akeman House, 190–192 Histon Road. The 27 June 2012 report §§8.5–8.7
// gives a set-back third floor and glazed acoustic screen on the splay,
// and a lower pitched return along Akeman Street, blank at the east end.
// The western entrance aligns with the end of the mapped approach.
// https://democracy.cambridge.gov.uk/documents/s12502/12-0321-FUL%20190%20Histon%20Rd.pdf#page=10
// https://democracy.cambridge.gov.uk/documents/g2776/Public%20reports%20pack%2005th-Aug-2015%2010.00%20Planning.pdf?T=10#page=164
// EA 2022 regional composite and OSM plan. Screen divisions, window bays,
// upper step, panel count, beds and paving joints are estimates.
const brick = 'stock:#c8ad84',
  zinc = 'metal:#454c52',
  ash = 'metal:#8a9092'
const pale = 'stone:#d3cdbf',
  glass = 'plateGlass:#92acb2'

export default {
  homes: {
    w236093531(k, site) {
      const p = site.points
      range(k, site, p, 0, 5.63, brick, 'metal:#676767', (face, i) => {
        const { w } = face
        const n = [2, 1, 0, 3, 0, 5, 2, 3, 2][i]
        k.box(0, 5.595, 0.027, w + 0.04, 0.118, 0.191, zinc)
        for (let j = 0; j < n; j++) {
          const x = ((j + 0.5) / n - 0.5) * w
          const door = i === 7 && j === 0
          const tall = i === 6 || i === 7 || i === 3
          const wide = tall ? 2.29 : 1.78
          if (door) {
            const y = threshold(k, site, face, x)
            k.at(x, y, 0, 0, () => glazedEntrance(k, 2.06, 2.46 - y, zinc, true))
            k.box(x, 2.56, 0.47, 2.95, 0.146, 1.132, zinc)
            k.box(x - 1.19, 1.46, 0.097, 0.184, 0.57, 0.11, ash)
          } else {
            glazed(k, x, tall ? 0.16 : 0.72, wide, tall ? 2.17 : 1.57, {
              lights: tall ? 3 : 2,
              frame: zinc,
              sill: pale,
            })
          }
          glazed(k, x, tall ? 3.01 : 3.49, wide, tall ? 2.13 : 1.62, {
            lights: tall ? 3 : 2,
            frame: zinc,
            sill: pale,
          })
          if (tall) {
            k.box(x, 3.56, 0.168, wide + 0.055, 0.949, 0.046, glass)
            k.box(x, 4.04, 0.164, wide + 0.1, 0.051, 0.069, ash)
            for (const s of [-1, 1]) k.box(x + (s * wide) / 2, 3.56, 0.091, 0.054, 1.02, 0.184, zinc)
          }
        }
        if (i === 5) {
          // East wing, ridge parallel to Akeman Street. The PV panels
          // follow the slope on the garden side.
          k.at(6.17 - w / 2, 0, -5.06, 0, () => {
            pitched(k, {
              w: 6.17,
              d: 5.09,
              eaves: 5.65,
              ridge: 7.1,
              wall: brick,
              finish: 'slate:#615c5a',
              over: 0.19,
              verge: 0.09,
              trim: zinc,
            })
            for (let j = 0; j < 7; j++) {
              const x = (j - 3) * 1.31
              k.box(x, 6.515, -2.37, 1.276, 0.083, 2.69, 'metal:#374c5c', -Math.atan(1.45 / 5.09))
              k.box(x, 6.564, -2.37, 1.238, 0.028, 0.034, ash)
            }
          })
        }
        if (i === 6 || i === 7) {
          // The upper terrace screen rises 650 mm above the parapet.
          k.box(0, 6.19, -0.095, w, 0.99, 0.204, brick)
          k.box(0, 6.71, -0.092, w, 0.078, 0.27, pale)
          k.box(0, 7.07, -0.09, w, 0.658, 0.039, glass)
          k.box(0, 7.415, -0.09, w, 0.046, 0.054, ash)
          for (let j = 0; j < 2 * n; j++) k.box((j / (2 * n) - 0.5) * w, 7.07, -0.09, 0.044, 0.71, 0.057, ash)
        }
        if (w > 6) k.cyl(0.147 - w / 2, 2.77, 0.094, 0.053, 0.053, 5.67, zinc, 6)
      })
      range(
        k,
        site,
        [
          [-371.5, -1750.2],
          [-377.1, -1750.3],
          [-383.7, -1744.7],
          [-386.1, -1733.7],
          [-379.2, -1732.4],
          [-378, -1738.6],
          [-373.8, -1737.8],
          [-373.5, -1740.3],
        ],
        5.6,
        8.44,
        zinc,
        'metal:#61615c',
        ({ w }, i) => {
          k.box(0, 8.41, 0.016, w + 0.074, 0.093, 0.248, ash)
          const n = [1, 2, 3, 2, 1, 1, 0, 0][i]
          for (let j = 0; j < n; j++) {
            const x = ((j + 0.5) / n - 0.5) * w
            glazed(k, x, 6.12, 2.03, 1.91, { lights: 2, frame: '#c4c4bd', sill: ash })
          }
          if (i < 3) for (let j = 1; j < n; j++) k.box((j / n - 0.5) * w, 7.05, 0.026, 0.055, 2.63, 0.084, ash)
        }
      )
    },
  },
  *paint(k) {
    // Small paved forecourt and the low beds either side of the mapped
    // walk from Histon Road. The north path continues to the public corner.
    pave(
      k,
      [
        [-387.6, -1733.1],
        [-385.1, -1745.6],
        [-378.6, -1751.8],
        [-359.3, -1748.2],
        [-358.9, -1750.21],
        [-379.2, -1754.1],
        [-387.4, -1746.7],
        [-390.2, -1733.6],
      ],
      -0.029,
      'flags:#cdbfae'
    )
    pave(
      k,
      [
        [-386.23, -1749.1],
        [-384.09, -1751.06],
        [-389.75, -1754.06],
        [-390.34, -1752.14],
      ],
      -0.027,
      'aggregate:#c1b6a2'
    )
    for (const [x, z] of [
      [-388.29, -1735.68],
      [-388.07, -1736.42],
      [-387.9, -1737.22],
      [-380.42, -1751.64],
      [-368.25, -1750.81],
      [-367.32, -1750.65],
      [-366.4, -1750.47],
    ]) {
      shrub(k, x, z, 0.62, '#566945')
    }
    yield
  },
} satisfies Place
