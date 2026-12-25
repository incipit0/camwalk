import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { cap, chimney, deck, face, grid, rect, seen } from '../regional/cranmerParts'
import { coping, fan, panel, sash } from '../regional/hughesHall'
import { pave, sheet, shrub, threshold } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Bahrain House, 7 Cranmer Road, built about 1890. It belongs to the Lauterpacht
// Centre for International Law and has been joined to No. 5 since 2017.
// https://www.lcil.cam.ac.uk/about-centre/history
// Street front: Cambridge 2000, photograph of 27 June 2000.
// http://www.cambridge2000.com/cambridge2000/html/0006/P6271546.html
// Ridge and flat crown at 9.5 m, eaves at 7.2 m and the low link at 2.8 m:
// Environment Agency lidar, December 2019.
// Estimated: the west side and the rear, and the front of the link of 2017.
const brick = seen('brick:#a97355'),
  course = seen('brick:#b98568'),
  gauged = seen('brick:#b06a4c'),
  tile = seen('plain:#54443d'),
  crest = seen('plain:#8a4e3a'),
  stone = 'stone:#d3c6ab',
  blue = '#2f4f93',
  pipe = 'metal:#2b4a94',
  white = '#efede5'
const [eaves, ridge] = [7.2, 9.5]

/** Shaped gable: half its width at each height, from the eaves to the crown. */
type Profile = [y: number, half: number][]
function shaped(k: Kit, x: number, profile: Profile, depth: number) {
  profile.slice(1).forEach(([Y, H], i) => {
    const [y, h] = profile[i]
    for (const s of [1, -1]) {
      const p: Vec2[] = [
        [x - s * h, y],
        [x + s * h, y],
        [x + s * H, Y],
        [x - s * H, Y],
      ]
      if (H < 0.01) p.pop()
      if (s > 0) fan(k, p, 0.02, brick)
      else
        fan(
          k,
          p.map(([a, b]): Vec2 => [a, b]),
          0.02 - depth,
          brick
        )
    }
  })
  const line: Vec2[] = [
    ...profile.map(([y, h]): Vec2 => [x + h, y]),
    ...profile
      .slice(0, -1)
      .reverse()
      .map(([y, h]): Vec2 => [x - h, y]),
  ]
  coping(k, line, depth, course, 0.16, true)
}
const curve = (y: number, r: number, n = 6): Profile =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * (Math.PI / 2)
    return [y + r * Math.sin(t), i === n ? 0 : r * Math.cos(t)]
  })

const model: BuildingDetail = {
  id: 'w148617078',
  name: 'Bahrain House',
  view: [-967.5, 211, -965, 225.6, 4],
  wall: brick,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 14) return false
    grid(k, [-978, 224.3], 10, () => {
      const window = (x: number, y: number, w: number, h: number) => {
        sash(k, x, y, w, h, { rise: 0.1, head: gauged, sill: stone, frame: white })
        // A net curtain hangs in most of the lower sashes.
        k.box(x, y + h * 0.28, 0.021, w - 0.16, h * 0.4, 0.004, 'matte:#aab0b2')
      }
      const band = (w: number) => {
        k.box(w / 2, 3.72, 0.03, w + 0.06, 0.09, 0.07, course)
        k.box(w / 2, 3.95, 0.02, w + 0.04, 0.07, 0.05, course)
      }
      const wall = (a: Vec2, b: Vec2, top: number, paint?: (w: number) => void) =>
        face(k, a, b, (w) => {
          panel(k, 0, w, -0.45, top, 0, brick)
          paint?.(w)
        })
      // Gabled end of the street front.
      wall([14.65, -1.05], [8.24, -1.05], eaves, (w) => {
        band(w)
        for (const x of [2.15, 3.95]) {
          window(x, 1.05, 1.02, 2)
          window(x, 4.7, 1.02, 1.95)
          for (const s of [-0.5, 0.5]) k.box(x + s, 4.45, 0.05, 0.14, 0.24, 0.1, course)
        }
        const c = w / 2
        shaped(
          k,
          c,
          [
            [eaves, 3.28],
            [7.55, 3.28],
            [7.6, 2.95],
            [8.5, 1.95],
            [9.35, 1.16],
            [9.42, 0.92],
            ...curve(9.45, 0.92),
          ],
          0.36
        )
        window(c, 7.75, 0.86, 1.25)
        k.box(c, 7.62, 0.05, 1.5, 0.12, 0.12, course)
        k.box(c, 9.18, 0.05, 1.5, 0.1, 0.12, course)
        for (const s of [-0.66, 0.66]) k.box(c + s, 8.4, 0.03, 0.16, 1.5, 0.06, gauged)
        // Moulded kneelers of stone at the foot of the gable.
        for (const x of [0.12, w - 0.12]) k.box(x, eaves + 0.1, 0.06, 0.4, 0.42, 0.3, stone)
      })
      wall([8.24, -1.05], [8.24, 0.1], eaves)
      // Set back beside it: the door, and a blind window at the west end.
      wall([8.24, 0.1], [0, 0], eaves, (w) => {
        band(w)
        const step = threshold(
          k,
          site,
          {
            a: [-969.9, 225.9],
            b: [-978, 224.3],
            w,
            h: eaves,
            x: -973.95,
            z: 225.1,
            yaw: yawOf([-969.9, 225.9], [-978, 224.3]),
          },
          -w / 2 + 2.1
        )
        window(0.72, 4.7, 0.8, 1.95)
        window(3.1, 4.7, 1.1, 1.95)
        window(5.35, 4.7, 1.15, 1.95)
        window(5.45, 1.05, 1.15, 2)
        window(3.25, 1.25, 0.62, 1.25)
        window(0.72, 1.25, 0.5, 1.25)
        k.box(7.45, 5.7, 0.012, 1, 1.85, 0.02, seen('brick:#93583f'))
        k.box(7.45, 6.72, 0.02, 1.2, 0.2, 0.05, gauged)
        k.box(7.45, 2.05, 0.012, 1, 1.85, 0.02, seen('brick:#93583f'))
        // Door below a lead canopy on brackets.
        k.box(2.1, step + 1.25, 0.03, 1.14, 2.6, 0.08, white)
        k.box(2.1, step + 1.05, 0.07, 0.94, 2.05, 0.05, blue)
        for (const y of [0.55, 1.5])
          for (const x of [-0.22, 0.22]) k.box(2.1 + x, step + y, 0.1, 0.32, 0.7, 0.02, '#2f50a0')
        k.box(2.1, step + 2.32, 0.075, 0.9, 0.3, 0.02, 'glass:#59666c')
        k.box(2.42, step + 1.05, 0.12, 0.05, 0.1, 0.05, 'metal:#c6b169')
        k.box(2.1, step - 0.06, 0.35, 1.5, 0.16, 0.7, stone)
        const [l, r, low, high, out] = [0.05, 4.05, 2.85, 3.5, 1.25]
        const lead = 'metal:#9aa1a6'
        sheet(
          k,
          [
            [l, low, out],
            [r, low, out],
            [r - 0.7, high, 0.05],
            [l, high, 0.05],
          ],
          lead
        )
        sheet(
          k,
          [
            [r, low, out],
            [r, low, 0],
            [r - 0.7, high, 0.05],
          ],
          lead
        )
        sheet(
          k,
          [
            [l, low - 0.03, 0],
            [r, low - 0.03, 0],
            [r, low - 0.03, out],
            [l, low - 0.03, out],
          ],
          '#e4e1d8'
        )
        k.box((l + r) / 2, low - 0.04, out, r - l, 0.12, 0.05, white)
        for (const x of [r - 0.08]) k.rod(x, 2.1, 0.05, x, low - 0.05, out - 0.15, 0.04, white, 6)
        for (const x of [4.25, 6.35]) {
          k.rod(x, 0.1, 0.09, x, eaves - 0.1, 0.09, 0.045, pipe, 8)
          k.box(x, eaves - 0.25, 0.12, 0.2, 0.22, 0.16, pipe)
        }
      })
      k.rod(8.12, 0.1, -0.02, 8.12, eaves - 0.1, -0.02, 0.045, pipe, 8)
      // West end below its gable, with a small bay of white glass.
      wall([0, 0], [0, 11.7], eaves, (w) => {
        band(w)
        for (const x of [3.2, 8.6]) window(x, 4.7, 1, 1.85)
        window(8.6, 1.05, 1.1, 2)
        k.box(3.2, 1.35, 0.3, 2.6, 2.9, 0.6, white)
        for (let i = 0; i < 3; i++) k.box(3.2 + (i - 1) * 0.82, 1.85, 0.605, 0.7, 1.5, 0.02, 'glass:#4d5960')
        k.box(3.2, 2.88, 0.32, 2.8, 0.16, 0.72, 'metal:#9aa1a6')
      })
      wall([0, 11.7], [14.65, 11.7], eaves, (w) => {
        band(w)
        for (const x of [2.2, 7, 12.2]) window(x, 4.7, 1.1, 1.85)
        window(2.2, 1.05, 1.1, 2)
        window(12.2, 1.05, 1.1, 2)
      })
      wall([14.65, 11.7], [14.65, -1.05], eaves, (w) => {
        band(w)
        for (const x of [2.4, 6.4]) window(x, 4.7, 1, 1.85)
      })
      // Roof with a flat crown behind its crested ridges.
      const [f, b] = [3.4, 8.3],
        o = 0.3,
        drop = eaves - (o * (ridge - eaves)) / f
      sheet(
        k,
        [
          [8.4, drop, -o],
          [-0.12, drop, -o],
          [-0.12, ridge, f],
          [8.4, ridge, f],
        ],
        tile
      )
      sheet(
        k,
        [
          [-0.12, drop, 11.7 + o],
          [14.77, drop, 11.7 + o],
          [14.77, ridge, b],
          [-0.12, ridge, b],
        ],
        tile
      )
      sheet(
        k,
        [
          [14.77, drop, -o],
          [11.4, drop, -o],
          [11.4, ridge, f],
          [14.77, ridge, f],
        ],
        tile
      )
      deck(k, rect(-0.12, 14.77, f, b), ridge, 'metal:#7d8386')
      for (const [x, s] of [
        [0, -1],
        [14.65, 1],
      ])
        face(k, s < 0 ? [x, 0] : [x, 11.7], s < 0 ? [x, 11.7] : [x, 0], () =>
          fan(
            k,
            s < 0
              ? [
                  [0, eaves],
                  [11.7, eaves],
                  [b, ridge],
                  [f, ridge],
                ]
              : [
                  [0, eaves],
                  [11.7, eaves],
                  [11.7 - f, ridge],
                  [11.7 - b, ridge],
                ],
            0,
            brick
          )
        )
      for (const z of [f, b]) k.box(7.3, ridge + 0.07, z, 14.9, 0.2, 0.16, crest)
      cap(k, [8.24, 14.65, -0.9, 6], 'z', {
        eaves,
        ridge: 9.52,
        finish: tile,
        wall: brick,
        over: 0.12,
        verge: 0.01,
        trim: white,
      })
      for (const [x, X, z, s] of [
        [-0.12, 8.2, -o, -1],
        [-0.12, 14.77, 11.7 + o, 1],
      ])
        k.box((x + X) / 2, drop, z + s * 0.05, X - x, 0.13, 0.12, white)
      // Small shaped gable over the eaves, with its own roof.
      face(k, [8.24, -0.02], [0, -0.02], () => {
        const c = 3.1
        k.box(c, eaves + 0.42, -0.14, 1.72, 0.9, 0.3, brick)
        shaped(k, c, [[eaves + 0.85, 0.86], [8.15, 0.86], [8.2, 0.66], [8.62, 0.44], ...curve(8.68, 0.42)], 0.3)
        window(c, 7.2, 0.72, 0.95)
        k.at(c, 0, -1.4, 0, () => {
          for (const s of [-1, 1])
            sheet(
              k,
              s > 0
                ? [
                    [0.86, 7.95, 1.15],
                    [0.86, 7.95, -1.7],
                    [0, 8.75, -1.7],
                    [0, 8.75, 1.15],
                  ]
                : [
                    [-0.86, 7.95, -1.7],
                    [-0.86, 7.95, 1.15],
                    [0, 8.75, 1.15],
                    [0, 8.75, -1.7],
                  ],
              tile
            )
          for (const s of [-1, 1]) k.box(s * 0.82, 7.6, 0, 0.08, 0.8, 2.6, tile)
        })
        // Roof light.
        k.at(1.35, 8.35, -1.72, 0, () =>
          k.box(0, 0, 0, 0.8, 0.06, 1, 'glass:#55636b', -Math.atan((ridge - eaves) / f))
        )
      })
      chimney(k, [8.3, 3.3], [0.75, 1.3], [7.4, 12.1], seen('brick:#7f5a49'), 3)
      chimney(k, [2.9, 5.6], [0.7, 1.2], [9.3, 11.3], seen('brick:#7f5a49'), 4)
      chimney(k, [13.2, 9.3], [1.3, 0.7], [8.6, 11.2], seen('brick:#7f5a49'), 4)
      // Low rooms at the rear, and the flat-roofed link to No. 5.
      const rear = rect(4.5, 9.65, 11.7, 13.8)
      rear
        .slice(0, 2)
        .concat([rear[3]])
        .forEach((_, i) => {
          const [a, c] = i === 2 ? [rear[3], rear[0]] : [rear[i], rear[i + 1]]
          wall(a, c, 2.6, (w) => {
            if (i === 0) for (const x of [1.3, 3.8]) window(x, 0.95, 1, 1.4)
            if (i)
              fan(
                k,
                i === 1
                  ? [
                      [0, 2.6],
                      [w, 2.6],
                      [w, 3.4],
                    ]
                  : [
                      [0, 2.6],
                      [w, 2.6],
                      [0, 3.4],
                    ],
                0,
                brick
              )
          })
        })
      sheet(
        k,
        [
          [4.35, 2.5, 14.05],
          [9.8, 2.5, 14.05],
          [9.8, 3.42, 11.7],
          [4.35, 3.42, 11.7],
        ],
        tile
      )
      const link: Vec2[] = [
        [14.65, 8.18],
        [16.25, 8.18],
        [16.25, 9.4],
        [20.03, 9.4],
        [20.03, -1.05],
        [14.65, -1.05],
      ]
      link.slice(0, 5).forEach((a, i) =>
        wall(a, link[i + 1], 2.95, (w) => {
          k.box(w / 2, 2.98, 0.03, w + 0.1, 0.12, 0.34, stone)
          if (i !== 4) return
          k.box(1.5, 1.2, 0.03, 1.7, 2.2, 0.05, 'glass:#4d5960')
          for (const x of [-0.87, 0, 0.87]) k.box(1.5 + x, 1.2, 0.06, 0.07, 2.26, 0.07, white)
          k.box(3.9, 1.05, 0.05, 0.95, 2.1, 0.06, blue)
          k.box(3.9, 2.32, 0.5, 1.7, 0.1, 1, white)
        })
      )
      deck(k, link, 2.86, 'matte:#75777a')
    })
    if (k.scope !== 'district') return true
    // Gravel before the house, with roses and shrubs below the windows.
    const [c, s] = [Math.cos(Math.PI / 18), Math.sin(Math.PI / 18)]
    const at = (x: number, z: number): Vec2 => [-978 + x * c - z * s, 224.3 + x * s + z * c]
    pave(
      k,
      [at(0, -5.4), at(20, -5.4), at(20, -1.05), at(8.24, -1.05), at(8.24, 0.1), at(0, 0)],
      -0.012,
      'aggregate:#cdb892'
    )
    for (const [x, size, tint] of [
      [1.1, 1.3, '#6f8a4c'],
      [2.6, 0.9, '#55733d'],
      [4, 1.1, '#6f8a4c'],
      [9.4, 1, '#55733d'],
      [11.4, 0.7, '#6f8a4c'],
      [13.4, 0.9, '#55733d'],
    ] as [number, number, string][])
      shrub(k, ...at(x, x < 8 ? -0.75 : -1.8), size, tint)
    return true
  },
}
export default model
