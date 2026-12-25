import type { Kit } from '../kit'
import { fronted } from '../regional/trumpingtonRowParts'
import { dark, even, like, part, ranks, type Side } from '../regional/unionRoadParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The former offices of the University's examinations syndicate at 1 Hills Road, from the 1960s: a tower
// of five storeys at the junction with Gonville Place and three-storey brick ranges round two courts,
// along Hills Road and Harvey Road. Cambridge Assessment left in 2018.
// Seen: both streets in geograph.org.uk/photo/8179671 and 8179673 of 25 October 2025, the tower in
// /photo/7199993 (24 December 2021) and 4007896 (20 April 2014).
// https://www.admin.cam.ac.uk/reporter/2025-26/weekly/6800/section6.shtml describes the empty site.
// The New Town and Glisson Road appraisal of 2012 dates the tower to 1964.
// Measured: every roof and the fronts, which stand 2.7 m behind the map outline, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
// Estimated: the number and rhythm of the windows, both courts and the side towards Drosier Road.
const brick = like('gault:#8a7566'),
  concrete = 'portland:#cfcabc',
  coping = 'portland:#a9a498',
  grey = 'matte:#aaa79f',
  glass = 'glass:#37434b'
const slim = { across: 1, bars: [0.72], frame: '#2f2c2a', glass, sill: concrete }
const floors: [number, number][] = [
  [0.75, 3.05],
  [3.95, 6.5],
  [7.3, 9.6],
]

/** Brick wall with slim windows in uneven pairs and two bands of white concrete. */
const bands =
  (k: Kit) =>
  (near = true, pitch = 4.3): Side =>
  (w) => {
    const n = Math.max(1, Math.round((w - 1.2) / pitch))
    const xs = even(0.6, w - 0.6, n)
    return {
      holes: xs.flatMap((x, i) => {
        const wide = Math.min(1.05, (w / n) * 0.3)
        return [
          ...ranks([x - wide * 0.75], 1.15, floors),
          ...(i % 3 === 1 ? [] : ranks([x + wide * 0.75], 0.8, floors)),
        ]
      }),
      look: slim,
      flat: !near,
      more() {
        for (const y of [3.5, 6.95]) k.box(w / 2, y, 0.05, w + 0.1, 0.42, 0.18, concrete)
      },
    }
  }

/** Ribbon windows between pale panels, with a frame of concrete posts. */
const ribbons = (k: Kit) => (w: number) => ({
  more() {
    const bays = Math.round(w / 4),
      step = w / bays
    for (let i = 0; i < 5; i++) {
      const y = 0.9 + i * 3.35
      panel(k, w / 2, y + 1, 0.02, w - 0.3, 2, glass, 0.85, 1)
      k.box(w / 2, y + 2.02, 0.05, w, 0.1, 0.1, concrete)
      k.box(w / 2, y - 0.04, 0.05, w, 0.1, 0.1, concrete)
      k.box(w / 2, y + 1.3, 0.04, w - 0.3, 0.06, 0.05, dark)
    }
    for (let i = 0; i <= bays * 3; i++) {
      const x = 0.12 + (i * (w - 0.24)) / (bays * 3)
      panel(k, x, 8.6, 0.045, 0.07, 15.4, dark)
    }
    for (let i = 0; i <= bays; i++)
      k.box(Math.min(w - 0.15, Math.max(0.15, i * step)), 8.5, 0.1, 0.3, 18, 0.2, concrete)
  },
})

const model: BuildingDetail = {
  id: 'w119881103',
  name: 'Former Syndicate Buildings, 1 Hills Road',
  aliases: ['1 Hills Road', 'Former Cambridge Assessment building'],
  view: [715, 584, 726, 578, 5],
  wall: brick,
  roof: 'matte:#6b6d6c',
  eaves: 10.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 18) return false
    fronted(k, site, 3, () => {
      const banded = bands(k)
      const range = { wall: brick, coping, foot: -0.8, top: 10.2 }
      part(k, {
        ...range,
        at: [0, 77.5, 2.7, 16],
        front: banded(),
        right: banded(),
        left: banded(),
        back: banded(false),
      })
      part(k, {
        ...range,
        at: [63.5, 77.5, 16, 54.5],
        front: false,
        right: banded(),
        back: banded(),
        left: banded(false),
      })
      part(k, {
        ...range,
        at: [28.5, 38, 16, 37],
        front: false,
        back: false,
        left: banded(false),
        right: banded(false),
      })
      part(k, { ...range, at: [-8.8, 22, 36.8, 45.4], top: 11.1, front: banded(false), back: banded(false, 5) })
      const low = ranks(even(1, 30.5, 8), 1.6, [floors[0], [3.95, 6]])
      part(k, {
        ...range,
        at: [22, 53.5, 37, 45.9],
        top: 8.2,
        left: false,
        front: () => ({ holes: low, look: slim, flat: true }),
        back: () => ({ holes: low, look: slim, flat: true }),
      })
      // Rooms with roof lights in the courts
      part(k, { ...range, at: [8, 28.5, 17, 36.8], top: 3.6 })
      part(k, { ...range, at: [38, 63.5, 16, 36.8], top: 4.6 })
      // Plant
      for (const [l, r, f, b, top] of [
        [31, 43, 5, 15, 12.4],
        [52.5, 62, 10.5, 15.5, 13],
        [66, 75.5, 37, 49.5, 13],
      ])
        part(k, { at: [l, r, f, b], foot: 10, top, wall: grey, coping: concrete })
      // Tower, with its top storey set back
      const tall = {
        wall: grey,
        coping: concrete,
        front: ribbons(k),
        right: ribbons(k),
        back: ribbons(k),
        left: ribbons(k),
      }
      part(k, { ...tall, at: [-12.8, 7.6, 13.4, 32], foot: -0.8, top: 17.4 })
      part(k, { at: [-9, 4.5, 16.2, 29.6], foot: 17.2, top: 19.8, wall: grey, coping: concrete })
      // Entrance beside the tower
      k.at(3.4, 0, -2.7, 0, () => {
        panel(k, 0, 1.45, 0.03, 3, 2.7, glass)
        for (const x of [-1.5, -0.5, 0.5, 1.5]) k.box(x, 1.45, 0.05, 0.08, 2.7, 0.08, dark)
        k.box(0, 3, 0.75, 4, 0.22, 1.5, concrete)
      })
    })
    return true
  },
}
export default model
