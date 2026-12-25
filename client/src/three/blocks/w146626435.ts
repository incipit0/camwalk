import { castleStreetPaving } from '../regional/castleEndGround'
import { bronze, glazing, newBrick, oneOverOne, sill, stock } from '../regional/kettlesYard'
import { slope, surveyFrame } from '../regional/surveyFrame'
import { chimneyPot, masonry, opening, sheet } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Kettle’s Yard, the Castle Street wing. OpenStreetMap calls this outline
// “Kettle’s Yard House”, but Jim Ede’s House is w146626438 by the green.
// The Victorian terrace front was rebuilt over dark glazing and joined to a
// blank brick box when the galleries reopened in February 2018.
// https://jamiefobertarchitects.com/work/kettles-yard/
// https://architecturetoday.co.uk/remaking-kettles-yard/
// https://cambridge2000.com/cambridge2000/html/2018/P41814154m.html (18 April 2018)
// https://www.geograph.org.uk/photo/5905322 (24 August 2018)
// https://www.geograph.org.uk/photo/568133 (turnpike stones, September 2007)
const wall = stock,
  parapet = 9.4,
  terrace = 23.3,
  end = 26.86,
  back = 10.85,
  ridge = 11.25,
  crown = 5,
  rear = 8.3,
  box = 7.3
const slate = 'slate:#8f959a',
  coping = 'metal:#4a4a48',
  stone = 'portland:#efeadb',
  ink = '#3c372f'
const sides = [-1, 1]

// Local X in the wall of the street front from metres along the edge.
const model: BuildingDetail = {
  id: 'w146626435',
  name: 'Kettle’s Yard',
  aliases: ['Kettles Yard', 'Kettle’s Yard Gallery', 'Kettle’s Yard Castle Street'],
  view: [-178.6, -772.6, -196.4, -773.6, 5.2],
  wall,
  roofRise: 0,
  mass(k, site) {
    surveyFrame(k, site, 4, (put, ground) => {
      put([0, 0], [terrace, 0], (w, base) => {
        const u = (x: number) => x - w / 2
        const bays = [2.2, 5.1, 8, 11.65, 15.2, 18.2, 21.2].map(u)
        const upper = bays.flatMap((x) => [
          opening(x, 0.94, 6.7, 8.25, 0.13),
          opening(x, 0.94, 3.72, 5.37, 0.13),
        ])
        // The two glazed runs and the passage step with the pavement.
        const runs = [
          { from: 0.35, to: 9.45, cuts: [1.75, 3.35, 5.1, 7.2] },
          { from: 13.95, to: 22.85, cuts: [15.75, 17.6, 19.2, 21] },
        ].map((r) => {
          const low = Math.max(ground(r.from, -0.4), ground(r.to, -0.4)) + 0.08
          return { ...r, low, x: u((r.from + r.to) / 2), w: r.to - r.from }
        })
        const door = opening(u(11.65), 1.5, base, 2.42, 0.42)
        masonry(
          k,
          w,
          base,
          parapet,
          wall,
          [...upper, ...runs.map((r) => opening(r.x, r.w, r.low, 2.86, 0.72)), door],
          '#a89f8b'
        )
        for (const o of upper) oneOverOne(k, o)
        for (const r of runs) {
          k.at(r.x, 0, 0, 0, () =>
            glazing(
              k,
              r.w,
              r.low,
              2.86,
              r.cuts.map((c) => c - (r.from + r.to) / 2),
              0.7,
              '#2f3634',
              // The street panes are dark and mirror the churchyard trees.
              'glass:#53625e'
            )
          )
          // A concrete kerb takes up the fall of the pavement.
          k.box(r.x, (base + r.low) / 2, 0.03, r.w + 0.1, r.low - base, 0.16, '#a7a196')
          k.box(r.x, 2.93, 0.03, r.w + 0.2, 0.13, 0.12, bronze)
        }
        // Boarded gate of the old passage under a shallow brick arch.
        const step = ground(11.65, -0.3)
        k.box(door.x, (base + 2.42) / 2, -0.4, 1.5, 2.42 - base, 0.06, '#1c1c1d')
        for (let i = -3; i <= 3; i++)
          k.box(door.x + i * 0.2, (step + 2.42) / 2, -0.36, 0.016, 2.42 - step, 0.02, '#303032')
        k.box(door.x, (base + step + 0.05) / 2, -0.15, 1.5, step + 0.05 - base, 0.5, sill)
        for (let i = 0; i < 9; i++) {
          const t = ((i + 0.5) / 9 - 0.5) * 1.2
          k.box(
            door.x + 1.28 * Math.sin(t),
            1.42 + 1.12 * Math.cos(t) + 0.02,
            0.012,
            0.165,
            0.3,
            0.05,
            'stock:#c0b49a',
            0,
            0,
            -t
          )
        }
        // Projecting headers form the cogged band under the parapet.
        for (let x = -w / 2 + 0.2; x < w / 2 - 0.1; x += 0.27)
          k.box(x, 8.62, 0.035, 0.125, 0.12, 0.13, 'stock:#efe6d0')
        k.box(0, 8.73, 0.04, w, 0.08, 0.12, wall)
        k.box(0, parapet + 0.03, -0.12, w + 0.05, 0.07, 0.38, coping)
        for (const x of [10.15, 13.35].map(u))
          k.cyl(x, (8.5 + base) / 2 + 0.1, 0.07, 0.05, 0.05, 8.3 - base, bronze, 8)
        // Blade sign on two brackets at the joint with the new box.
        const x = u(22.95)
        k.box(x, 5.62, 0.5, 0.09, 4.2, 0.52, '#232324')
        for (const y of [4.1, 7.1]) k.box(x, y, 0.13, 0.05, 0.07, 0.28, bronze)
        for (const s of sides)
          k.sign(
            x + s * 0.047,
            5.62,
            0.5,
            4.1,
            0.48,
            'KETTLE’S YARD',
            '#232324',
            '#f2f1ec',
            (s * Math.PI) / 2,
            {
              font: 'Arial,Helvetica,sans-serif',
              weight: 500,
              height: 0.62,
              tracking: 0.12,
              border: false,
              vertical: true,
            }
          )
      })

      // Flank above the box: parapet, raking gable and the end stacks.
      put(
        [terrace, 0],
        [terrace, back],
        (w) => {
          const x = (d: number) => d - w / 2
          sheet(k, [x(0), 5, 0], [x(back), 5, 0], [x(back), rear, 0], [x(0), rear, 0], wall)
          k.tri([x(0), rear, 0], [x(back), rear, 0], [x(crown), ridge + 0.12, 0], wall)
          k.tri([x(0), rear, 0], [x(crown), ridge + 0.12, 0], [x(0), parapet, 0], wall)
          k.tri([x(0), parapet, 0], [x(crown), ridge + 0.12, 0], [x(1.1), parapet, 0], wall)
          for (const [d, y, D, Y] of [
            [1.1, parapet, crown, ridge + 0.12],
            [crown, ridge + 0.12, back, rear + 0.05],
          ])
            k.box(
              x((d + D) / 2),
              (y + Y) / 2 + 0.03,
              -0.1,
              Math.hypot(D - d, Y - y),
              0.09,
              0.32,
              coping,
              0,
              0,
              Math.atan2(Y - y, D - d)
            )
          k.box(x(0.35), 9.05, 0.12, 0.34, 0.32, 0.24, bronze)
          k.cyl(x(0.35), 8.1, 0.1, 0.05, 0.05, 1.7, bronze, 8)
        },
        5
      )
      put([0, back], [0, 0], (w, base) => {
        const x = (d: number) => w / 2 - d
        sheet(k, [x(back), base, 0], [x(0), base, 0], [x(0), rear, 0], [x(back), rear, 0], wall)
        k.tri([x(back), rear, 0], [x(0), rear, 0], [x(crown), ridge + 0.12, 0], wall)
        k.tri([x(0), rear, 0], [x(0), parapet, 0], [x(crown), ridge + 0.12, 0], wall)
      })
      // Rear openings are not visible in any photograph found. Plain sashes
      // keep the domestic rhythm above the roofs of the galleries.
      put([terrace, back], [0, back], (w, base) => {
        const holes = [-9, -5.4, -1.8, 1.8, 5.4, 9].map((x) => opening(x, 0.9, 5.9, 7.3, 0.12))
        masonry(k, w, base, rear, wall, holes, '#a89f8b')
        for (const o of holes) oneOverOne(k, o)
        k.box(0, rear - 0.06, 0.16, w, 0.12, 0.15, bronze)
      })
      slope(k, 0.1, terrace - 0.1, [-0.25, parapet - 0.45], [-crown, ridge], slate)
      slope(k, 0.1, terrace - 0.1, [-back - 0.2, rear - 0.06], [-crown, ridge], slate)
      k.box(terrace / 2, ridge + 0.02, -crown, terrace - 0.2, 0.12, 0.24, 'slate:#77736e')
      // Party-wall stacks. Only the four on the street slope are visible.
      for (const u of [5.8, 11.6, 17.4, 22.85]) {
        const y = 9.6
        k.box(u, y + 1.12, -2.55, 0.72, 2.6, 1.5, wall)
        for (const [d, h, o] of [
          [2.2, 0.09, 0.08],
          [2.32, 0.09, 0.16],
          [2.44, 0.12, 0.08],
        ])
          k.box(u, y + d, -2.55, 0.72 + o, h, 1.5 + o, 'stock:#c4b99f')
        for (const d of [2.05, 2.55, 3.05]) k.cyl(u, y + 2.78, -d, 0.12, 0.15, 0.55, '#cdbb96', 10)
      }
      k.box(terrace - 0.42, 9.9, -8.6, 0.7, 1.9, 1.1, wall)
      k.box(terrace - 0.42, 10.86, -8.6, 0.84, 0.13, 1.24, 'stock:#c4b99f')
      for (const d of [8.3, 8.9]) chimneyPot(k, terrace - 0.42, 10.9, -d)

      // The windowless box: two storeys of new brick with one tall slot.
      put([terrace, 0], [end, 0], (w, base) => {
        const low = ground(terrace + 1, -0.4) + 0.04
        const slot = opening(-w / 2 + 1.12, 1.62, low, 4.75, 0.42)
        masonry(k, w, base, box, newBrick, [slot], '#a89d86')
        const h = slot.head - slot.sill,
          y = (slot.head + slot.sill) / 2
        k.box(slot.x, y, -0.34, 1.62, h, 0.012, 'glass:#5b6f6c')
        k.box(slot.x + 0.2, y, -0.36, 0.78, h - 0.2, 0.02, '#8ba49a')
        for (const x of [-0.77, -0.26, 0.62, 0.77]) k.box(slot.x + x, y, -0.24, 0.07, h, 0.26, bronze)
        for (const v of [slot.head - 0.06, slot.sill + 0.04]) k.box(slot.x, v, -0.24, 1.62, 0.12, 0.26, bronze)
        // Corbelled courses step out over the head and die into the wall.
        for (let i = 0; i < 5; i++)
          k.box(
            slot.x + 1.32 - i * 0.05,
            4.32 + i * 0.105,
            0.02,
            1 - i * 0.12,
            0.055,
            0.045 + i * 0.012,
            newBrick
          )
        // Reset stones from the end of the Godmanchester turnpike.
        const x = w / 2 - 0.72
        k.box(x, 2.02, 0.012, 0.98, 0.42, 0.05, 'stone:#ead9a4')
        k.box(x, 1.57, 0.012, 0.98, 0.46, 0.05, stone)
        const cut = (y: number, w: number, h: number, text: string) =>
          k.sign(x, y, 0.041, w, h, text, 'transparent', ink, 0, {
            height: 0.9,
            weight: 500,
            border: false,
            pixelsPerMetre: 420,
          })
        cut(2.13, 0.9, 0.09, 'GODMANCHESTER')
        cut(2.02, 0.9, 0.09, 'TURNPIKE ROAD ENDS')
        cut(1.91, 0.3, 0.09, 'HERE')
        cut(1.68, 0.86, 0.09, 'To the Horse-shoe Corner')
        cut(1.57, 0.8, 0.1, 'GODMANCHESTER')
        cut(1.45, 0.86, 0.12, '14 Miles 4 Furlongs')
        k.box(0, box + 0.03, -0.14, w + 0.04, 0.06, 0.36, coping)
      })
      const corner: [number, number] = [27.14, 5.33]
      put([end, 0], corner, (w, base) => {
        masonry(k, w, base, box, newBrick, [], '#a89d86')
        k.box(0, box + 0.03, -0.14, w + 0.04, 0.06, 0.36, coping)
        // Two framed notices and the footpath plate near the street.
        for (const x of [-0.5, 0.5]) {
          k.box(x, 2, 0.03, 0.66, 0.92, 0.06, '#1f1f20')
          k.box(x, 2, 0.062, 0.54, 0.8, 0.01, '#dedcd2')
          for (let i = 0; i < 4; i++)
            k.box(x, 2.25 - i * 0.13, 0.068, 0.36 - (i % 2) * 0.1, 0.022, 0.004, '#77756f')
        }
      })
      const step = 11
      put(corner, [27.15, step], (w, base) => {
        masonry(k, w, base, box, newBrick, [], '#a89d86')
        k.box(0, box + 0.03, -0.14, w + 0.04, 0.06, 0.36, coping)
      })
      put([27.15, step], [terrace, step], (w, base) => {
        masonry(k, w, base, box, newBrick, [], '#a89d86')
        k.box(0, box + 0.03, -0.14, w + 0.04, 0.06, 0.36, coping)
      })
      // Its flat roof lies below the parapet, as the laser survey shows.
      // The churchyard flank is out of square, so keep the slab inside it.
      const flat: [number, number][] = [
        [terrace, 0.05],
        [end - 0.06, 0.05],
        [corner[0] - 0.06, corner[1]],
        [27.09, step - 0.05],
        [terrace, step - 0.05],
      ]
      for (let i = 2; i < flat.length; i++) {
        const [a, b, c] = [flat[0], flat[i - 1], flat[i]].map(([u, d]): [number, number, number] => [u, 6, -d])
        k.tri(a, b, c, 'metal:#85888a')
      }
      // Low rooms run back to the visitor yard behind a plain brick wall.
      const low = 3.42
      put([27.15, step], [27.16, 14.76], (w, base) => {
        masonry(k, w, base, low, newBrick, [], '#a89d86')
        k.box(0, low + 0.03, -0.14, w + 0.04, 0.06, 0.36, coping)
      })
      put([27.16, 14.76], [22.54, 16.01], (w, base) => {
        const o = opening(0.95, 1.9, ground(24, 16) + 0.05, 2.75, 0.3)
        masonry(k, w, base, low, newBrick, [o], '#a89d86')
        k.at(o.x, 0, 0, 0, () => glazing(k, o.w, o.sill, o.head, [0], 0.5))
        k.box(0, low + 0.03, -0.14, w + 0.04, 0.06, 0.36, coping)
      })
      put([22.54, 16.01], [23.9, 14.69], (w, base) => masonry(k, w, base, low, newBrick, [], '#a89d86'))
      put([23.9, 14.69], [23.66, 10.91], (w, base) => masonry(k, w, base, low, newBrick, [], '#a89d86'))
      for (const p of [
        [
          [27.1, 11],
          [23.7, 11],
          [23.9, 14.7],
          [27.1, 14.7],
        ],
        [
          [27.1, 14.7],
          [23.9, 14.7],
          [22.6, 15.95],
        ],
      ])
        for (let i = 2; i < p.length; i++)
          k.tri(
            [p[0][0], low - 0.04, -p[0][1]],
            [p[i][0], low - 0.04, -p[i][1]],
            [p[i - 1][0], low - 0.04, -p[i - 1][1]],
            'metal:#85888a'
          )
    })
    if (k.scope !== 'building') castleStreetPaving(k)
    return true
  },
}
export default model
