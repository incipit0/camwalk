import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { terrain, type Kit } from '../../kit'
import { foliage, leafyShrub } from '../../plants'
import { length } from '../../streetPlan'
import { strip } from '../madingleyRoad'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, gardenWall, hedge, pave, pitched, sheet, shrub, type P3 } from '../placeParts'
import { deck, edge, pane, plane, ruled } from '../triangleFrames'
import plan, { bayAt, bins, cars, doorAt, gardens, plot, steak, terrace } from './plans/collegeTerrace'

// College Terrace, 101 to 123 Hills Road, twelve houses of 1863 to 1888, and the
// former coal yard office at No. 125. Both are Buildings of Local Interest: New
// Town and Glisson Road Conservation Area Appraisal, March 2012, pp. 61 and 62.
// Geograph photographs, CC BY-SA 2.0. Terrace: 1041372, Sebastian Ballard, 31
// July 2008, and 6729487, N Chadwick, 29 November 2019. No. 125: 6729481, the
// same day, and 3776170, 5 October 2013. Its restaurant was listed in June 2026.
// Ridges: Environment Agency laser survey, December 2019.
// Estimated: eaves, which gardens have walls, hedges or cars, the rear yards,
// and the back of No. 125. The real No. 125 stands a little south of its mapped
// outline, so the north strip of the outline is a planted bed here.

const white = '#efede5',
  sill = 'stone:#dcd2bd',
  slate = 'slate:#7d7c7e',
  black = '#2b2c2c',
  red = 'brick:#b8654a'
const eaves = 6.3,
  ridge = 9.5
const houses = 12
const doors = ['#e9e7df', '#a4522f', '#25324a', '#2c4a38', '#26282a', '#e9e7df', '#6b2b2b', '#25324a']
/** Soot has darkened every third front. No. 123, at the south end, is painted. */
const front = (i: number) =>
  i === houses - 1
    ? 'paintedStock:#e9dcb2'
    : ['stock:#fffbe2', 'stock:#f6efd4', 'stock:#cfc5ae'][(i * 2 + 1) % 3]

const step = (k: Kit, site: Feature, x: number) => k.ground(x, 0.4) - foundationLevel(site)

/** Canted bay on the ground floor with a slate lid. Its shape matches the guards in the plan. */
function bay(k: Kit, x: number, y: number, wall: string) {
  const outline: Vec2[] = [
    [-1.16, 0],
    [-0.72, 0.74],
    [0.72, 0.74],
    [1.16, 0],
  ]
  k.at(x, y, 0, 0, () => {
    outline.slice(1).forEach(([a, b], i) => {
      const [u, v] = outline[i],
        w = Math.hypot(a - u, b - v)
      k.at(u, 0, v, Math.atan2(v - b, a - u), () => {
        plane(k, 0, w, -0.5, 0.8, 0, wall)
        k.box(w / 2, 0.8, 0, w + 0.08, 0.1, 0.18, sill)
        plane(k, 0, w, 0.84, 2.5, -0.01, white)
        for (const [l, r] of i === 1
          ? [
              [0.08, w / 2 - 0.03],
              [w / 2 + 0.03, w - 0.08],
            ]
          : [[0.1, w - 0.1]])
          plane(k, l, r, 0.92, 2.42, 0.004, 'glass:#46525e')
        plane(k, 0.05, w - 0.05, 1.64, 1.7, 0.018, white)
        k.box(w / 2, 2.55, 0, w + 0.1, 0.16, 0.18, white)
      })
      const n = 1.08
      k.tri([u * n, 2.62, v * n], [a * n, 2.62, b * n], [0, 3.05, 0.01], slate, [
        [0, 0],
        [w, 0],
        [w / 2, 0.8],
      ])
    })
  })
}
/** Panelled door under a round fanlight, up two steps. */
function archedDoor(k: Kit, x: number, y: number, paint: string, brick: string) {
  k.at(x, y, 0, 0, () => {
    k.box(0, 0.06, 0.34, 1.25, 0.2, 0.7, sill)
    k.box(0, 0.22, 0.2, 1.15, 0.16, 0.42, sill)
    k.box(0, 1.34, 0.01, 1.02, 2.1, 0.05, white)
    k.box(0, 1.32, 0.03, 0.86, 2.04, 0.05, 'enamel:' + paint)
    for (const u of [-0.2, 0.2])
      for (const [v, V] of [
        [0.5, 1.1],
        [1.25, 2.15],
      ])
        plane(k, u - 0.13, u + 0.13, v, V, 0.058, 'enamel:' + paint)
    k.box(0.32, 1.25, 0.07, 0.05, 0.05, 0.05, 'metal:#c2b27a')
    const n = 6,
      at = (r: number, i: number): Vec2 => [
        -r * Math.cos((i / n) * Math.PI),
        2.36 + r * Math.sin((i / n) * Math.PI),
      ]
    for (let i = 0; i < n; i++) {
      const [a, b] = [at(0.5, i), at(0.5, i + 1)],
        [c, d] = [at(0.74, i), at(0.74, i + 1)]
      k.tri([0, 2.36, 0.02], [b[0], b[1], 0.02], [a[0], a[1], 0.02], 'glass:#6c7a80')
      k.tri([a[0], a[1], 0.03], [b[0], b[1], 0.03], [d[0], d[1], 0.03], brick)
      k.tri([a[0], a[1], 0.03], [d[0], d[1], 0.03], [c[0], c[1], 0.03], brick)
    }
    plane(k, -0.51, 0.51, 2.33, 2.4, 0.04, white)
  })
}
/** Sash with a stone sill and a flat brick arch. The sill height is y. */
function window(k: Kit, x: number, y: number, w: number, h: number, arch: string, lights = 2, rows = 2) {
  pane(k, x, y, w, h, { frame: white, lights, rows, z: -0.02 })
  k.box(x, y - 0.05, 0.05, w + 0.16, 0.1, 0.16, sill)
  if (arch) plane(k, x - w / 2 - 0.12, x + w / 2 + 0.12, y + h, y + h + 0.26, 0.014, arch)
}
/** Large stack across the ridge, shared by two houses, with two rows of pots. */
function sharedStack(k: Kit, x: number, z: number, seed: number) {
  const brick = seed % 2 ? 'stock:#efe6cc' : 'stock:#d2c8b0',
    top = ridge + 1.9
  k.box(x, (8.4 + top) / 2, z, 0.9, top - 8.4, 1.65, brick)
  for (const [y, w] of [
    [top - 0.5, 0.1],
    [top - 0.08, 0.16],
  ])
    k.box(x, y, z, 0.9 + w, 0.16, 1.65 + w, brick)
  for (let i = 0; i < 8; i++) {
    if ((i * 3 + seed) % 7 === 6) continue
    const tall = i % 3 ? 0.45 : 0.62
    k.cyl(
      x + (i % 2 ? 0.21 : -0.21),
      top + tall / 2,
      z + (Math.floor(i / 2) - 1.5) * 0.38,
      0.1,
      0.13,
      tall,
      (i + seed) % 3 ? '#dcc596' : '#b0654a',
      6
    )
  }
}

const homes: Place['homes'] = {
  w105301818(k, site) {
    const back = (x: number) => -9.33 + 0.0277 * x,
      wide = 63.24
    edge(k, site, 5, (_, base) => {
      for (let i = 0; i < houses; i++) {
        const wall = front(i),
          [x, X] = [i * plot, (i + 1) * plot],
          sooty = i % 3 === 2 ? 'stock:#eee6cf' : 'stock:#fffdf0'
        plane(k, x, X, base, eaves, 0, wall)
        const [u, d] = [bayAt(i), doorAt(i)]
        bay(k, u, step(k, site, u), wall)
        archedDoor(k, d, step(k, site, d), doors[(i * 3) % doors.length], sooty)
        // A few houses have casements in place of their sashes.
        const modern = i % 5 === 3
        window(k, u, 3.75, 1, 1.7, i === 11 ? '' : sooty, 2, modern ? 1 : 2)
        window(k, d, 3.75, 0.8, 1.7, i === 11 ? '' : sooty, modern ? 1 : 2, modern ? 1 : 2)
        if (i % 2) k.cyl(x + 0.02, eaves / 2 - 0.1, 0.08, 0.045, 0.045, eaves - 0.3, black, 6)
      }
      // Dentil course and gutter
      k.box(wide / 2, 5.98, 0.03, wide, 0.07, 0.08, red)
      k.box(wide / 2, 6.14, 0.05, wide, 0.09, 0.14, red)
      k.box(wide / 2 - 0.05, 6.16, 0.3, wide + 0.3, 0.1, 0.12, black)

      const over = 0.25,
        fall = 0.17,
        hip = 4.3
      const mid = (x: number) => back(x) / 2
      const end = wide + 0.12
      const roof: [P3, P3, P3, P3] = [
        [-over, eaves - fall, over],
        [end, eaves - fall, over],
        [end, ridge, mid(end)],
        [hip, ridge, mid(hip)],
      ]
      sheet(k, roof, slate)
      sheet(
        k,
        [
          [end, eaves - fall, back(end) - over],
          [-over - 0.44, eaves - fall, back(0) - over],
          [hip, ridge, mid(hip)],
          [end, ridge, mid(end)],
        ],
        slate
      )
      sheet(
        k,
        [
          [-over - 0.44, eaves - fall, back(0) - over],
          [-over, eaves - fall, over],
          [hip, ridge, mid(hip)],
        ],
        slate
      )
      k.rod(hip, ridge + 0.02, mid(hip), end, ridge + 0.02, mid(end), 0.09, 'slate:#5e5d5f', 6)
      for (let i = 1; i < houses; i += 2) sharedStack(k, i * plot, mid(i * plot), i)

      // Two-storey return behind the south end, ridge towards the lane
      const [l, r, m] = [57.52, 63.38, 60.45],
        far = -15,
        [low, high] = [4.75, 6.9]
      sheet(
        k,
        [
          [l - 0.2, low, far],
          [l - 0.2, low, -7.6],
          [m, high, -6.6],
          [m, high, far],
        ],
        slate
      )
      sheet(
        k,
        [
          [r + 0.15, low, -7.6],
          [r + 0.15, low, far],
          [m, high, far],
          [m, high, -6.6],
        ],
        slate
      )
      k.box(l - 0.22, low, (far - 7.7) / 2, 0.1, 0.1, 7.2, black)
    })
    // Rear of the main range, a window or two to each house
    edge(k, site, 3, (w, base) => {
      plane(k, 0, w, base, eaves, 0, 'stock:#f4ecd0')
      k.box(w / 2, 6.16, 0.3, w + 0.2, 0.1, 0.12, black)
      for (let i = 0; i < 11; i++) {
        const x = w - (i + 0.5) * plot
        pane(k, x + 0.9, 3.7, 1, 1.6, { frame: white, lights: 2, rows: 2 })
        pane(k, x - 1.3, 3.9, 0.55, 0.9, { frame: white })
        pane(k, x + 0.9, 0.9, 1.1, 1.3, { frame: white, lights: 2 })
        k.box(x - 1.3, step(k, site, x - 1.3) + 1.02, 0.02, 0.86, 2.02, 0.06, 'enamel:' + doors[(i + 2) % 8])
        if (i % 2) k.cyl(x - 2.5, eaves / 2 - 0.1, 0.08, 0.045, 0.045, eaves - 0.3, black, 6)
      }
    })
    edge(k, site, 4, (w, base) => {
      plane(k, 0, w, base, eaves, 0, 'stock:#f4ecd0')
      window(k, w * 0.7, 3.75, 0.8, 1.6, '')
    })
    edge(k, site, 0, (w, base) => {
      const cream = front(11),
        main = 7.75
      plane(k, 0, main, base, eaves, 0, cream)
      k.tri([0, eaves, 0], [main, eaves, 0], [main / 2, ridge - 0.05, 0], cream)
      plane(k, main, w, base, low, 0, 'stock:#f4ecd0')
      window(k, 11.6, 3, 0.9, 1.4, '')
      window(k, 11.6, 0.9, 1, 1.4, '')
      k.box((main + w) / 2, low, 0.15, w - main, 0.1, 0.1, black)
    })
    edge(k, site, 1, (w, base) => {
      plane(k, 0, w, base, low, 0, 'stock:#f4ecd0')
      k.tri([0, low, 0], [w, low, 0], [w / 2, 6.85, 0], 'stock:#f4ecd0')
      window(k, w / 2, 3, 1, 1.4, '')
      k.box(w * 0.3, step(k, site, w * 0.3) + 1.02, 0.02, 0.9, 2.05, 0.06, 'enamel:#2c4a38')
    })
    edge(k, site, 2, (w, base) => {
      plane(k, 0, w, base, low, 0, 'stock:#f4ecd0')
      window(k, w * 0.5, 0.9, 1.1, 1.3, '')
    })
  },

  /** La Maison du Steak. */
  w207224825(k, site) {
    const brick = 'stock:#fffbe2',
      cloth = 'matte:#6e1c23'
    const [x0, x1, deep] = [3.2, 14.4, 6],
      middle = 8.65
    edge(k, site, 3, (_, base) => {
      // Two-storey house with a hipped roof
      plane(k, x0, x1, base, 5.8, 0, brick)
      k.at(x0, 0, -deep, -Math.PI / 2, () => plane(k, 0, deep, base, 5.8, 0, brick))
      k.at(x1, 0, 0, Math.PI / 2, () => plane(k, 0, deep, base, 5.8, 0, brick))
      k.at(x1, 0, -deep, Math.PI, () => {
        plane(k, 0, x1 - x0, 2.8, 5.8, 0, brick)
        for (const x of [2.4, 8.6]) window(k, x, 3.7, 0.95, 1.45, red, 3, 4)
      })
      k.at((x0 + x1) / 2, 0, -deep / 2, 0, () =>
        pitched(k, {
          w: (x1 - x0) / 2,
          d: deep / 2,
          eaves: 5.8,
          ridge: 7.55,
          finish: slate,
          wall: brick,
          hips: [3.2, 3.2],
          over: 0.5,
          trim: '#c8c1b0',
        })
      )
      for (const x of [x0 + 1, x1 - 1]) {
        k.box(x, 7.3, -3, 0.85, 3.1, 0.75, brick)
        for (const [y, w] of [
          [8.3, 0.1],
          [8.8, 0.18],
        ])
          k.box(x, y, -3, 0.85 + w, 0.14, 0.75 + w, brick)
        for (const u of [-0.18, 0.18]) k.cyl(x + u, 9.05, -3, 0.1, 0.12, 0.4, '#cfae7c', 8)
      }
      for (const x of [5.4, middle, 11.9]) window(k, x, 3.65, 1, 1.6, red, 3, 4)
      const y = step(k, site, middle)
      for (const x of [5.4, 11.9]) {
        // White shop window of many panes, a little proud of the wall
        k.box(x, y + 1.35, 0.1, 2.5, 2.05, 0.28, white)
        for (const [u, w] of [
          [-0.98, 0.42],
          [0, 1.3],
          [0.98, 0.42],
        ]) {
          plane(k, x + u - w / 2, x + u + w / 2, y + 0.5, y + 2.25, 0.25, 'glass:#3f474c')
          for (const v of [0.94, 1.38, 1.82])
            plane(k, x + u - w / 2, x + u + w / 2, y + v - 0.02, y + v + 0.02, 0.262, white)
          if (w > 1)
            for (const s of [-0.22, 0.22]) plane(k, x + s - 0.02, x + s + 0.02, y + 0.5, y + 2.25, 0.262, white)
        }
        // Shallow awning, with the name on its valance
        const [a, b] = [x - 2.15, x + 2.15]
        sheet(
          k,
          [
            [a, y + 2.62, 0.85],
            [b, y + 2.62, 0.85],
            [b, y + 3.1, 0.05],
            [a, y + 3.1, 0.05],
          ],
          cloth
        )
        for (const [u, s] of [
          [a, -1],
          [b, 1],
        ])
          k.tri(
            [u, y + 2.62, s < 0 ? 0.05 : 0.85],
            [u, y + 2.62, s < 0 ? 0.85 : 0.05],
            [u, y + 3.1, 0.05],
            cloth
          )
        k.box(x, y + 2.5, 0.85, 4.3, 0.26, 0.03, '#232425')
        k.sign(x, y + 2.5, 0.87, 4.2, 0.24, 'LA MAISON DU STEAK', '#232425', '#eee9dc', 0, {
          font: 'Georgia,serif',
          weight: 600,
          height: 0.62,
          tracking: 0.08,
        })
      }
      // Panelled door, slate hood and lanterns
      k.box(middle, y + 0.05, 0.25, 1.3, 0.16, 0.5, sill)
      k.box(middle, y + 1.2, 0.02, 1.2, 2.3, 0.08, '#33201c')
      k.box(middle, y + 1.15, 0.05, 1, 2.1, 0.06, 'enamel:#5d1f1c')
      for (const u of [-0.22, 0.22])
        for (const [v, V] of [
          [0.35, 0.95],
          [1.15, 2],
        ])
          plane(
            k,
            middle + u - 0.16,
            middle + u + 0.16,
            y + v,
            y + V,
            0.086,
            v > 1 ? 'glass:#51433c' : 'enamel:#6d2a25'
          )
      sheet(
        k,
        [
          [middle - 0.95, y + 2.55, 0.75],
          [middle + 0.95, y + 2.55, 0.75],
          [middle + 0.35, y + 3.05, 0.02],
          [middle - 0.35, y + 3.05, 0.02],
        ],
        slate
      )
      for (const s of [-1, 1]) {
        k.tri(
          [middle + s * 0.95, y + 2.55, s < 0 ? 0.02 : 0.75],
          [middle + s * 0.95, y + 2.55, s < 0 ? 0.75 : 0.02],
          [middle + s * 0.35, y + 3.05, 0.02],
          slate
        )
        k.rod(middle + s * 0.8, y + 2.05, 0.03, middle + s * 0.8, y + 2.52, 0.65, 0.03, '#3a3a38', 5)
        k.box(middle + s * 0.85, y + 1.85, 0.12, 0.14, 0.26, 0.16, black)
      }
      k.cyl(7.2, y + 1.75, 0.04, 0.36, 0.36, 0.05, black, 18, Math.PI / 2)
      for (const x of [x0 + 0.12, x1 - 0.12]) k.cyl(x, 2.8, 0.08, 0.045, 0.045, 5.6, black, 6)
      // Painted board on the north side, towards the traffic lights
      k.at(x0, 0, -3, -Math.PI / 2, () => {
        k.box(0, 4.2, 0.03, 1.5, 1.9, 0.04, black)
        k.sign(0, 4.65, 0.06, 1.4, 0.34, 'La Maison', '#2b2c2c', '#e8e2d4', 0, {
          font: 'Georgia,serif',
          height: 0.8,
          border: false,
        })
        k.sign(0, 4.28, 0.06, 1.4, 0.34, 'du Steak', '#2b2c2c', '#e8e2d4', 0, {
          font: 'Georgia,serif',
          height: 0.8,
          border: false,
        })
      })

      // Single storey behind, glazed on the north
      const [n, s, z, Z, top] = [0.12, 14.42, -deep, -13.12, 2.95]
      const grey = 'metal:#4a4e52'
      const glazed = (w: number, bays: number) => {
        plane(k, 0, w, base, top, 0, grey)
        for (let i = 0; i < bays; i++)
          plane(k, (i * w) / bays + 0.09, ((i + 1) * w) / bays - 0.09, 0.45, 2.5, 0.012, 'glass:#566268')
        for (let i = 0; i <= bays; i++)
          k.box(Math.min(w - 0.05, Math.max(0.05, (i * w) / bays)), 1.45, 0.02, 0.1, 2.2, 0.08, 'matte:#9a7450')
        k.box(w / 2, top - 0.1, 0.01, w, 0.26, 0.06, grey)
      }
      k.at(n, 0, Z, -Math.PI / 2, () => glazed(z - Z, 6))
      k.at(n, 0, z, 0, () => glazed(x0 - n, 2))
      k.at(s, 0, z, Math.PI / 2, () => plane(k, 0, z - Z, base, top, 0, brick))
      k.at(s, 0, Z, Math.PI, () => {
        plane(k, 0, s - n, base, top, 0, brick)
        k.box(4, 1.2, 0.02, 1, 2.1, 0.06, grey)
        for (const x of [8, 11]) pane(k, x, 1, 1.4, 1.1, { frame: '#4a4e52', lights: 2 })
      })
      deck(
        k,
        [
          [n, z],
          [s, z],
          [s, Z],
          [n, Z],
        ],
        top,
        'matte:#75787a'
      )
      k.box(9.5, top + 0.35, -10, 1.6, 0.7, 1.1, 'metal:#8f9494')

      // Raised bed in the rest of the outline
      k.at(n, 0, z, -Math.PI / 2, () => {
        plane(k, 0, deep - 0.12, base, 0.7, 0, brick)
        k.box((deep - 0.12) / 2, 0.72, -0.1, deep - 0.12, 0.07, 0.24, sill)
      })
      plane(k, n, x0, base, 0.7, -0.12, brick)
      k.box((n + x0) / 2, 0.72, -0.22, x0 - n, 0.07, 0.24, sill)
      deck(
        k,
        [
          [n, -0.2],
          [x0, -0.2],
          [x0, z],
          [n, z],
        ],
        0.62,
        'matte:#5d4d3f'
      )
      for (let i = 0; i < 9; i++)
        leafyShrub(
          k,
          [0.95 + (i % 2) * 1.2, 0.56, -0.8 - i * 0.55],
          0.95,
          0.55 + (i % 3) * 0.1,
          foliage(['#5d7f45', '#6f7f4c', '#466b3b'][i % 3]),
          { seed: i }
        )
    })
  },
}
// Eaves of the return behind No. 123
const low = 4.75

function* paint(k: Kit) {
  // Front gardens: half are paved for cars, the rest gravel with a path to each door
  for (let i = 0; i < houses; i++) {
    const [x, X] = [i * plot, (i + 1) * plot],
      paved = gardens[i] === 'cars',
      d = doorAt(i)
    const area = (a: number, b: number, z: number, Z: number, y: number, finish: string) =>
      pave(k, [terrace(a, z), terrace(b, z), terrace(b, Z), terrace(a, Z)], y, finish)
    // The footway bends away from the terrace towards its north end. This strip runs in under its edge.
    area(x, X, 3.75, 5 + (1 - i / 11) * 1.3, -0.032, 'flags:#cfc3ab')
    if (paved) area(x, X, 0, 3.75, -0.02, ['pavers:#a59a92', 'asphalt:#a5a29d'][i % 2])
    else {
      const [l, r] = i % 2 ? [d + 0.6, X] : [x, d - 0.6]
      area(l, r, 0, 3.75, -0.02, i % 3 ? 'aggregate:#b3a184' : 'grass:#7d9c52')
      area(...((i % 2 ? [x, d + 0.6] : [d - 0.6, X]) as Vec2), 0, 3.75, -0.02, 'flags:#cfc3ab')
      for (const u of [0.3, 0.75])
        shrub(k, ...terrace(l + (r - l) * u, 2.6), 0.6 + (i % 3) * 0.15, ['#5d7f45', '#6b7f4a'][i % 2])
    }
    if (i % 3 === 2) yield
  }
  yield
  for (const [name, line, depth, height] of plan.walls) {
    const kind = name.split('-')[0]
    if (kind === 'hedge') hedge(k, line, height, depth, '#44632f')
    else if (kind === 'wall') gardenWall(k, line, height - 0.06, 'stock:#e4dbc0', 'stone:#c9c0b0')
    else if (kind === 'steak' && name !== 'steak-gate')
      gardenWall(k, line, height - 0.06, 'stock:#f4ecd4', 'stock:#e0d6bb')
    else if (name === 'steak-gate') boardFence(k, line, height, '#8a6446')
    else if (kind === 'rail')
      along(k, line, 3, (w) => {
        k.box(0, 0.08, 0, w, 0.36, 0.2, 'stock:#e4dbc0')
        k.box(0, 0.84, 0, w, 0.035, 0.035, black)
        for (let x = 0.07 - w / 2; x < w / 2; x += 0.14) k.box(x, 0.6, 0, 0.018, 0.74, 0.018, black)
      })
    else gardenWall(k, line, height - 0.06, 'stock:#dcd2b8', 'stock:#c4b99e')
    yield
  }
  // Board gates in the yard wall
  const [a, b] = plan.walls.find(([name]) => name === 'yard')![1]
  for (const t of [0.2, 0.52, 0.84]) {
    const at = (s: number): Vec2 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s],
      half = 0.55 / length(a, b)
    along(k, [at(t - half), at(t + half)], 2, (w) => {
      k.box(0, 0.98, 0, w, 1.94, 0.3, 'enamel:#3b5546')
      for (const y of [0.4, 1.6]) k.box(0, y, 0, w - 0.1, 0.1, 0.34, 'enamel:#334a3d')
    })
  }
  // Lattice above the wall beside the lane
  along(k, plan.walls.find(([name]) => name === 'lane')![1], 2.4, (w) => {
    ruled(k, [-w / 2, w / 2, 1.5, 1.9, 0], 'perforated:#8a6c4e', w / 0.16, 0.1, true)
    k.box(0, 1.92, 0, w, 0.05, 0.05, 'matte:#6f553c')
    k.box(-w / 2, 1.6, 0, 0.07, 0.7, 0.07, 'matte:#6f553c')
  })
  yield
  for (const [centre, paint] of cars) {
    parkedCar(k, { way: 'w1541012997', segment: 0, centre, yaw: 0.456, paint, scale: 0.94, height: 1 })
    yield
  }
  terrain(k, () => {
    for (const [x, lid] of bins) k.at(...flat(terrace(x, 3.15)), 0.456 - Math.PI / 2, () => bin(k, lid))
    for (const u of [15.1, 15.85]) k.at(...flat(steak(u, -0.2)), 0.46 - Math.PI / 2, () => largeBin(k))
  })
  yield
  // The pavement runs from the kerb to the walls here, behind the mapped footway too.
  pave(
    k,
    [
      [1091.7, 1245],
      [1099.8, 1260.5],
      [1106.6, 1256.9],
      [1104.5, 1256.1],
      [1098.1, 1243.2],
    ],
    -0.033,
    'flags:#cfc3ab'
  )
  terrain(k, () =>
    strip(
      k,
      [
        [1089.6, 1253.2],
        [1092.4, 1258.6],
      ],
      -6.46,
      -5.84,
      -0.028,
      0.064,
      'flags:#cfc3ab'
    )
  )
  // North of the lane the mapped path leaves the raised pavement in a long wedge.
  terrain(k, () => {
    const at = (t: number, x: number, z: number, y: number): P3 => [
      1078.5 + (x - 1078.5) * t,
      0.05 + (y - 0.05) * t,
      1217.6 + (z - 1217.6) * t,
    ]
    for (let i = 0; i < 6; i++) {
      const [a, b] = [i / 6, (i + 1) / 6]
      sheet(
        k,
        [
          at(a, 1091.2, 1243.8, 0.058),
          at(b, 1091.2, 1243.8, 0.058),
          at(b, 1092.5, 1243.3, -0.024),
          at(a, 1092.5, 1243.3, -0.024),
        ],
        'flags:#cfc3ab'
      )
    }
  })
  pave(k, [steak(-0.5, 0), steak(0.1, 0), steak(0.1, -13.1), steak(-0.5, -13.1)], -0.03, 'setts:#a08a72')
  // Forecourt of No. 125 and the planted corner between the walls and the lane
  pave(k, [steak(3.2, 0), steak(14.4, 0), steak(14.4, 1.2), steak(3.2, 1.2)], -0.014, 'flags:#cfc3ab')
  pave(
    k,
    [steak(0, 0), steak(3.2, 0), steak(3.2, 1.2), steak(16.6, 1.2), steak(16.6, 2.25), steak(0, 3.35)],
    -0.016,
    'setts:#a08a72'
  )
  for (const [x, z, size] of [
    [1106.9, 1209.6, 1.1],
    [1108.6, 1214.4, 1.4],
    [1111, 1218.6, 1.2],
    [1110.2, 1224.4, 1.5],
    [1097.4, 1187.6, 1.3],
    [1101.5, 1199.4, 1.5],
    [1091.2, 1181.5, 1.2],
  ])
    shrub(k, x, z, size, ['#5d7f45', '#4c6b38', '#6b7f4a'][Math.round(x) % 3])
}
const flat = ([x, z]: Vec2): [number, number, number] => [x, 0, z]
/** Wheelie bin, facing local +Z. */
function bin(k: Kit, tint: string) {
  k.box(0, 0.5, 0, 0.5, 0.92, 0.54, 'enamel:' + tint)
  k.box(0, 1, 0.02, 0.56, 0.08, 0.64, 'enamel:' + tint, -0.06)
  for (const s of [-1, 1]) k.cyl(s * 0.24, 0.09, -0.24, 0.1, 0.1, 0.06, black, 8, 0, 0, Math.PI / 2)
}
function largeBin(k: Kit) {
  k.box(0, 0.6, 0, 0.62, 0.92, 0.72, 'enamel:#d5a81d')
  k.box(0, 1.12, 0, 0.68, 0.16, 0.8, 'enamel:#2f4f86')
  for (const s of [-1, 1])
    for (const v of [-0.28, 0.28]) k.cyl(s * 0.25, 0.08, v, 0.08, 0.08, 0.05, black, 8, 0, 0, Math.PI / 2)
}

const place: Place = { homes, paint }
export default place
