import type { Vec2 } from '../../../geo'
import { rigid, type Kit } from '../../kit'
import { foliage, leafyShrub } from '../../plants'
import type { Place } from '../placePainters'
import { hedge, pave, sheet, type P3 } from '../placeParts'
import plan, { angle, point, plinth, memorials, type Memorial } from './plans/ascensionGround'

// Ascension Parish Burial Ground, north of the chapel entrance. The council
// records an enclosed, wooded burial ground in the Storey's Way appraisal
// adopted 8 April 2008. The 8 April 2000 view shows the chapel among trees,
// crosses and headstones. The parish describes lime, Irish yew and beech,
// clipped privet at the lodge and islands of long grass between mown paths.
// https://www.cambridge.gov.uk/media/5789/storeys-way-conservation-area-appraisal.pdf
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080657.html
// https://www.churchatcastle.org/wp-content/uploads/2021/10/Ascension-Burial-Ground-conservation-management-plan.pdf
// All positions and dimensions within the mapped paths are estimates.
// Keep the stones anonymous. The changes of material and profile are
// examples of period work, with no inscription or portrait.

const limestone = 'stone:#c6bea8',
  sand = 'stone:#aa9c82',
  grey = 'stone:#969692',
  pale = 'stone:#ded7c3'
const colours = [limestone, grey, pale, sand, 'stone:#968f80', 'stone:#bcb3a0', 'stone:#8a8880']

/** Convex arched or pitched headstone, including the narrow returns. */
function tablet(k: Kit, shape: 'round' | 'gable' | 'flat', h: number, tint: string) {
  const r = shape === 'flat' ? 0.335 : 0.31,
    d = 0.093
  const profile: Vec2[] = [
    [-r, 0.126],
    [r, 0.126],
  ]
  if (shape === 'round') {
    for (let i = 0; i <= 10; i++) {
      const a = (Math.PI * i) / 10
      profile.push([r * Math.cos(a), h - 0.225 + 0.225 * Math.sin(a)])
    }
  } else {
    const slope = shape === 'gable' ? 0.243 : 0.058
    profile.push([r, h - slope], [0, h], [-r, h - slope])
  }
  const front = profile.map(([x, y]): P3 => [x, y, d])
  const back = profile.map(([x, y]): P3 => [x, y, -d])
  sheet(k, front, tint)
  sheet(k, back.slice().reverse(), tint)
  for (let i = 1; i < front.length; i++) {
    const j = (i + 1) % front.length
    sheet(k, [front[i], back[i], back[j], front[j]], tint)
  }
  k.box(0, 0.212, 0, 2 * r + 0.06, 0.061, 0.248, tint)
}

/** A cut-stone taper and low pyramidal cap on a stepped base. */
function obelisk(k: Kit, h: number, tint: string) {
  k.box(0, 0.299, 0, 0.642, 0.295, 0.642, tint)
  k.box(0, 0.486, 0, 0.698, 0.088, 0.698, limestone)
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      sheet(
        k,
        [
          [-0.225, 0.529, 0.225],
          [0.225, 0.529, 0.225],
          [0.134, h - 0.135, 0.134],
          [-0.134, h - 0.135, 0.134],
        ],
        tint
      )
      sheet(
        k,
        [
          [-0.134, h - 0.135, 0.134],
          [0.134, h - 0.135, 0.134],
          [0, h, 0],
        ],
        tint
      )
    })
}

function marker(k: Kit, [u, v, shape, h]: Memorial, i: number) {
  const [x, z] = point(u, v),
    [w, d] = plinth(shape),
    tint = colours[i % colours.length]
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, angle, () => {
      // Sink the lower courses into the local slope.
      k.box(0, 0.019, 0, w, 0.284, d, i % 3 === 1 ? sand : tint)
      if (shape === 'cross') {
        k.box(0, 0.236, 0, 0.562, 0.164, 0.495, tint)
        k.box(0, 0.36, 0, 0.39, 0.101, 0.345, tint)
        k.box(0, (h + 0.38) / 2, 0, 0.147, h - 0.38, 0.153, tint)
        k.box(0, h - 0.31, 0, 0.696, 0.148, 0.16, tint)
      } else if (shape === 'obelisk') obelisk(k, h, tint)
      else if (shape === 'chest') {
        k.box(0, h / 2, 0, 0.873, h - 0.212, 1.736, tint)
        for (const a of [-0.408, 0.408])
          for (const b of [-0.83, 0.83]) k.box(a, h / 2, b, 0.11, h - 0.21, 0.134, limestone)
        k.box(0, h - 0.062, 0, 1.02, 0.124, 1.89, tint)
      } else tablet(k, shape, h, tint)
      // Low clumps of ivy at the foot, below the line of the face.
      if (i % 4 === 2 || shape === 'chest')
        leafyShrub(k, [w * 0.23, 0.066, d * 0.41], 0.54, 0.281, foliage('#547144'), { seed: i + 1, cards: 17 })
    })
  )
}

function* paint(k: Kit) {
  for (const [id, line, depth, h] of plan.walls) {
    hedge(k, line, h, depth, id.includes('privet') ? '#4b6b3e' : '#61814c')
    yield
  }

  // Short patches of shaded grass, set well back from both paths.
  const shade: Vec2[][] = [
    [
      [-14.6, 11.95],
      [-9.94, 11.95],
      [-10.18, 19.25],
      [-12.53, 18.91],
    ],
    [
      [-18.72, 0.38],
      [-12.14, 0.84],
      [-11.28, 4.62],
      [-15.91, 4.85],
      [-18.12, 3.59],
    ],
    [
      [2.42, 6.63],
      [6.76, 7.02],
      [6.28, 12.6],
      [3.26, 13.42],
    ],
    [
      [12.26, 2.42],
      [17.06, 2.1],
      [17.95, 5.69],
      [14.76, 7.3],
      [12.12, 6.84],
    ],
    [
      [-17.91, -19.1],
      [-9.64, -19.33],
      [-9.97, -14.84],
      [-16.67, -15.29],
    ],
  ]
  for (const bed of shade)
    pave(
      k,
      bed.map(([u, v]) => point(u, v)),
      -0.013,
      'grass:#68854e'
    )
  yield
  for (const [i, m] of memorials.entries()) {
    marker(k, m, i)
    if (i % 8 === 7) yield
  }
  for (const [i, [x, z]] of plan.trees.entries()) {
    const tint = foliage(i % 2 ? '#586d38' : '#48623a')
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0, z, angle, () => {
        leafyShrub(k, [-0.44, 0, -0.12], 1.41, 0.59, tint, { seed: 23 + i, cards: 46 })
        leafyShrub(k, [0.46, 0, 0.2], 1.06, 0.406, tint, { seed: 8 + i, cards: 29 })
      })
    )
    yield
  }
}
export default { paint } satisfies Place
