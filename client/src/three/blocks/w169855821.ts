import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { deck, flat, onSite, sash, type Opening } from '../regional/hillsVillas'
import { coat } from '../regional/homeFinish'
import { door, foot, row, side } from '../regional/pantonSouthParts'
import { pitched } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// St Paul's CofE VA Primary School, Coronation Street.
// Name and address: https://www.stpauls.cambs.sch.uk/contact-details/ and the
// inspection of 17 March 2026, https://reports.ofsted.gov.uk/provider/21/110839
// Ranges, ridges and the two small courts: Environment Agency 1 m lidar,
// December 2019. No photograph of the building was found. The brick, the roof
// finish, the doors and every window are estimated.
const brick = coat('gault:#a98a66').tint,
  roof = 'slate:#6d625c',
  trim = '#e4e1d8',
  frame = '#e8e6df',
  blue = '#31455c'

type Range = { l: number; r: number; back: number; front: number; eaves: number; ridge: number; turn?: boolean }
// In metres from the middle of the site, with X along Coronation Street and Z away from it.
const hall: Range = { l: -18.5, r: -5.5, back: -14.7, front: 9, eaves: 3.2, ridge: 6.25 },
  north: Range = { l: -5.5, r: 15.5, back: -13.75, front: -1.5, eaves: 2.75, ridge: 4.4 },
  south: Range = { l: -6.7, r: 12.6, back: 7.2, front: 20.2, eaves: 2.65, ridge: 4.35 },
  east: Range = { l: 15.5, r: 24.2, back: -17.9, front: 25.5, eaves: 2.5, ridge: 3.75, turn: true }

function cover(k: Kit, { l, r, back, front, eaves, ridge, turn }: Range) {
  const [w, d] = [(r - l) / 2, (front - back) / 2]
  k.at((l + r) / 2, 0, (back + front) / 2, turn ? Math.PI / 2 : 0, () =>
    pitched(k, {
      w: turn ? d : w,
      d: turn ? w : d,
      eaves,
      ridge,
      finish: roof,
      wall: brick,
      over: 0.35,
      verge: 0.12,
      trim,
    })
  )
}
const panes =
  (y: number, w: number, h: number, across: number) =>
  (x: number): Opening => ({
    ...sash(x, y, w, h, { sill: 'stone:#c9c0ad', frame }),
    cols: Array.from({ length: across - 1 }, (_, i) => (i + 1) / across),
    rows: [0.7],
    bar: 0.06,
  })
const wide = panes(0.85, 2.3, 1.45, 3),
  high = panes(2.2, 1.7, 0.75, 2)

const model: BuildingDetail = {
  id: 'w169855821',
  name: "St Paul's CofE Primary School",
  view: [643, 804.3, 645.6, 818.4, 2],
  wall: brick,
  roof,
  eaves: 3.2,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 24) return false
    const base = foot(k)
    const at = (r: Range, which: 'n' | 's' | 'w' | 'e'): [Vec2, Vec2] =>
      ({
        n: [
          [r.r, r.back],
          [r.l, r.back],
        ] as [Vec2, Vec2],
        s: [
          [r.l, r.front],
          [r.r, r.front],
        ] as [Vec2, Vec2],
        w: [
          [r.l, r.back],
          [r.l, r.front],
        ] as [Vec2, Vec2],
        e: [
          [r.r, r.front],
          [r.r, r.back],
        ] as [Vec2, Vec2],
      })[which]
    const face = (r: Range, which: 'n' | 's' | 'w' | 'e', openings?: (w: number) => Opening[], from = base) =>
      side(k, ...at(r, which), [from, r.eaves], brick, { openings })
    // Edge 4 to 5 is the long south wall. It gives the site its axes.
    onSite(k, p[4], p[5], () =>
      k.at(6.7, 0, -20.2, 0, () => {
        for (const r of [hall, north, south, east]) cover(k, r)

        // Coronation Street
        face(hall, 'n', (w) => row(w, 4, 0.7, panes(0.95, 2, 1.5, 3)))
        face(north, 'n', () => [1.95, 10.4, 13.9, 17.4].map(wide))
        face(east, 'n', () => [2.6, 6.6].map(wide))
        side(k, [east.l, -13.75], [east.l, east.back], [base, east.eaves], brick)
        entrance(k)
        lobby(k, base)

        face(hall, 'w', (w) => [4, 8.4, 20.6].filter((x) => x < w).map(high))
        face(hall, 's', (w) => row(w, 4, 0.7, panes(0.95, 2, 1.5, 3)))
        face(hall, 'e', undefined)
        face(north, 's', (w) => row(w, 5, 0.6, wide))
        face(south, 'n', (w) => row(w, 5, 0.6, wide))
        face(south, 's', (w) => row(w, 6, 0.5, wide))
        face(south, 'w', (w) => row(w, 3, 0.8, wide))
        face(east, 'w', (w) => [w - 3].map(wide))
        face(east, 's', (w) => row(w, 3, 0.5, wide))
        face(east, 'e', (w) => row(w, 11, 0.8, wide))

        // Flat rooms west of the hall, and the link between the courts
        const [l, r, back, front] = [-25.6, -18.5, -0.8, 13.9]
        side(k, [r, back], [l, back], [base, 3.6], brick, { openings: () => [2, 5].map(high) })
        side(k, [l, back], [l, front], [base, 3.6], brick, { openings: (w) => row(w, 4, 0.6, wide) })
        side(k, [l, front], [r, front], [base, 3.6], brick, { openings: (w) => row(w, 2, 0.5, wide) })
        side(k, [r, front], [r, hall.front], [base, 3.6], brick)
        box(k, [l, r, back, front], 3.6)
        for (const [a, b] of [
          [
            [4, -1.5],
            [4, 7.2],
          ],
          [
            [8, 7.2],
            [8, -1.5],
          ],
        ] as [Vec2, Vec2][])
          side(k, a, b, [base, 2.7], brick, { openings: (w) => row(w, 2, 0.8, wide) })
        box(k, [4, 8, -1.5, 7.2], 2.7)
        // Lower room between the south and east ranges
        side(k, [12.6, 18.4], [15.5, 18.4], [base, 2.6], brick)
        side(k, [15.5, 7.2], [12.6, 7.2], [base, 2.6], brick)
        side(k, [12.6, 20.2], [12.6, 18.4], [base, 2.65], brick)
        box(k, [12.6, 15.5, 7.2, 18.4], 2.6)
      })
    )
    return true
  },
}
export default model

/** Flat roof with a white edge. */
function box(k: Kit, [l, r, back, front]: [number, number, number, number], y: number) {
  deck(
    k,
    [
      [l, front],
      [r, front],
      [r, back],
      [l, back],
    ],
    y,
    'matte:#5d5f60'
  )
  for (const x of [l, r]) k.box(x, y - 0.06, (back + front) / 2, 0.12, 0.24, front - back + 0.12, trim)
  for (const z of [back, front]) k.box((l + r) / 2, y - 0.06, z, r - l, 0.24, 0.12, trim)
}

/** Glazed doors under a flat canopy, in the street wall. */
function entrance(k: Kit) {
  k.at(8.8, 0, north.back, Math.PI, () => {
    k.box(0, 1.2, 0.03, 2.5, 2.4, 0.08, blue)
    for (const x of [-0.6, 0.6]) {
      flat(k, x - 0.48, x + 0.48, 0.3, 2.05, 0.08, 'glass:#4c5c66')
      k.box(x * 0.25, 1.05, 0.11, 0.03, 0.5, 0.05, 'metal:#b9b4a6')
    }
    k.box(0, 2.52, 0.65, 3.4, 0.16, 1.3, trim)
    for (const x of [-1.6, 1.6]) k.cyl(x, 1.2, 1.2, 0.045, 0.045, 2.5, 'metal:#8d9292', 8)
    k.box(-2.75, 1.6, 0.03, 1.3, 0.75, 0.05, 'enamel:' + blue)
    k.sign(-2.75, 1.72, 0.058, 1.2, 0.26, "ST PAUL'S", blue, '#f0eee8', 0, { height: 0.72, border: false })
    k.sign(-2.75, 1.44, 0.058, 1.2, 0.2, 'CofE PRIMARY SCHOOL', blue, '#f0eee8', 0, {
      height: 0.62,
      border: false,
    })
  })
}

/** Low store at the north-east corner. */
function lobby(k: Kit, base: number) {
  const [l, r, back, front, h] = [24.2, 28.2, -18, -14.7, 2.35]
  side(k, [r, back], [l, back], [base, h], brick)
  side(k, [r, front], [r, back], [base, h], brick)
  k.at(r, 0, (back + front) / 2, Math.PI / 2, () => door(k, 0, 0.02, [1.6, 2.05], blue, trim, false))
  side(k, [l, front], [r, front], [base, h], brick)
  box(k, [l, r, back, front], h)
}
