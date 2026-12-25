import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { face, grow, onSide } from '../judgeParts'
import { coat } from '../homeFinish'
import { gardenWall, hedge, pave, shrub, walls, type P3 } from '../placeParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import {
  bollards,
  cars,
  courtHigh,
  courtWall,
  gardenHedge,
  gates,
  hotel,
  hotelPiers,
  hotelWall,
  lawnHedges,
  phone,
  sports,
  sportsHedges,
  yards,
  yardWalls,
  ymca,
  ymcaHedges,
  ymcaWall,
} from './plans/fenners'

// What stands round the public buildings beside Fenner's: the old wall of the tennis courts in Gresham
// Road, the forecourts of the hotel, the YMCA and the sports centre, and the toilets on Parker's Piece.
//
// The YMCA has rooms where people live, so it has no entry in the search. Its street row draws the
// building and this file its entrance.
//
// Seen: geograph.org.uk photos 6003631 (August 2018) and 6544225 (February 2019) for the YMCA, 743861
// (2008) and 6544235 (2019) for the hotel, 5602305 (2017) for the sports centre and 744190 (2008),
// 3984121 (2014) and 7650663 (October 2023) for the toilets of 2003 and 2004 by Freeland Rees Roberts.
// The yard, the walls and the back gate of the hotel, the garden of Gresham House and its evergreens:
// the city's report of 2015 on the hotel's extension, with their heights, and 2777803 (January 2012).
// The register of Companies House gives the YMCA at Queen Anne House in 2025.
// Measured: the roof of the toilets, 3.3 m at the eaves and 4.4 m at the top, and the crowns of trees,
// from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: heights and gates of the other walls, hedges and piers, the lines of the yard walls within
// about a metre, the hedge beside the forecourt, the parked cars, the second way out of the hotel, the
// place of the telephone box, and the order of the coloured panels.
const gault = coat('gault:#8f8468').tint,
  pale = coat('gault:#a99b77').tint,
  redBrick = coat('brick:#8a5140').tint,
  tar = 'asphalt:#a5a19b',
  flags = 'flags:#cfc6b5',
  lawn = 'grass:#7d9c52',
  iron = 'metal:#2f3335',
  steel = 'metal:#9aa1a4',
  red = 'enamel:#b3221d'

/** Iron rail with posts along a low wall. */
function rail(k: Kit, line: Vec2[], from: number, high: number) {
  terrain(k, () =>
    line.slice(1).forEach((b, i) =>
      onSide(k, line[i], b, (w) => {
        const n = Math.round(w / 1.8)
        for (let j = 0; j <= n; j++) k.box((j / n) * w, (from + high) / 2, 0, 0.05, high - from, 0.05, iron)
        for (const y of [high, (from + high) / 2]) k.box(w / 2, y, 0, w, 0.04, 0.04, iron)
      })
    )
  )
}

function telephoneBox(k: Kit) {
  k.box(0, 0.05, 0, 0.92, 0.2, 0.92, 'stone:#7b7770')
  k.box(0, 1.15, 0, 0.78, 2, 0.78, 'plateGlass:#a9bcc0')
  for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) k.box(x, 1.17, z, 0.1, 2.05, 0.1, red)
  k.box(0, 2.24, 0, 0.92, 0.28, 0.92, red)
  k.cyl(0, 2.45, 0, 0.3, 0.6, 0.16, red, 4, 0, Math.PI / 4)
  for (let turn = 0; turn < 4; turn++)
    k.at(0, 0, 0, (turn * Math.PI) / 2, () => {
      k.box(0, 0.33, 0.41, 0.72, 0.36, 0.05, red)
      for (const x of [-0.22, 0.22]) k.box(x, 1.3, 0.4, 0.03, 1.6, 0.03, red)
      for (let i = 1; i < 8; i++) k.box(0, 0.5 + i * 0.2, 0.4, 0.72, 0.03, 0.03, red)
      k.sign(0, 2.25, 0.466, 0.62, 0.13, 'TELEPHONE', '#f2ede2', '#2a2220', 0, { height: 0.72, border: false })
    })
}

/** Curved dark canopy over the round steps of the YMCA. */
function entrance(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 4) return
  rigid(k, foundationLevel(site), () =>
    onSide(k, p[2], p[3], () => {
      const c = 7.1,
        half = 2.9,
        n = 10
      const rim = Array.from({ length: n + 1 }, (_, i): Vec2 => {
        const t = Math.PI * (i / n)
        return [c - half * Math.cos(t), 0.4 + 2.1 * Math.sin(t)]
      })
      for (const [y, finish, up] of [
        [3.45, 'metal:#4b4644', true],
        [2.85, 'render:#d8d2c2', false],
      ] as const) {
        const top = rim.map(([x, z]): P3 => [x, y, z])
        face(k, [...(up ? top : [...top].reverse())], finish)
      }
      for (let i = 1; i <= n; i++) {
        const [[x, z], [X, Z]] = [rim[i - 1], rim[i]]
        face(
          k,
          [
            [x, 2.85, z],
            [X, 2.85, Z],
            [X, 3.45, Z],
            [x, 3.45, z],
          ] as P3[],
          'metal:#3b322d'
        )
      }
      for (const s of [-1, 1]) {
        k.box(c + s * half, 3.15, 0.2, 0.06, 0.6, 0.4, 'metal:#3b322d')
        k.cyl(c + s * 1.9, 1.4, 1.55, 0.07, 0.07, 2.9, steel, 8)
      }
      k.sign(c, 3.15, 2.53, 1.7, 0.46, 'YMCA', 'transparent', '#f2f0ea', 0, {
        font: 'Arial,sans-serif',
        height: 0.9,
        border: false,
      })
      // Stair at the left end, with a tall strip of glass.
      k.box(1.6, 6.1, 0.03, 1.1, 10.6, 0.06, 'glass:#55666d')
      for (let i = 0; i <= 8; i++) k.box(1.6, 0.8 + i * 1.32, 0.05, 1.2, 0.08, 0.1, '#3b322d')
    })
  )
}

const tints = ['#b8412f', '#d9772c', '#e0ad3a', '#c9553a']
/** Eight sides of coloured panels and glass under a low roof of green copper. */
function toilets(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 8) return
  const eaves = grow(p, 0.75),
    c = p.reduce<Vec2>((t, [x, z]) => [t[0] + x / 8, t[1] + z / 8], [0, 0])
  walls(k, site, 3.3, ({ w }, base, i) => {
    k.box(0, (3.3 + base) / 2, -0.1, w, 3.3 - base, 0.2, 'metal:#aab0b0')
    k.box(0, 0.12, 0.02, w, 0.3, 0.06, 'stone:#8d8a83')
    const n = Math.max(2, Math.round(w / 1.05)),
      bay = w / n
    for (let j = 0; j < n; j++) {
      const x = -w / 2 + (j + 0.5) * bay
      const door = i % 2 === 1 && j === Math.floor(n / 2)
      if (door) {
        k.box(x, 1.18, 0.04, bay - 0.1, 2.2, 0.08, 'metal:#767e81')
        k.cyl(x, 1.62, 0.09, 0.14, 0.14, 0.02, 'glass:#3b4a50', 12, Math.PI / 2)
      } else k.box(x, 1.28, 0.03, bay - 0.08, 2, 0.06, 'enamel:' + tints[(i * 2 + j) % 4])
      k.box(x, 2.76, 0.03, bay - 0.08, 0.72, 0.06, 'glass:#8fb0a4')
    }
  })
  for (let i = 0; i < 8; i++) {
    const [[x, z], [X, Z]] = [eaves[i], eaves[(i + 1) % 8]]
    face(
      k,
      [
        [x, 3.32, z],
        [X, 3.32, Z],
        [c[0], 4.4, c[1]],
      ] as P3[],
      'metal:#9dbcaa'
    )
    face(
      k,
      [
        [X, 3.2, Z],
        [x, 3.2, z],
        [c[0], 3.2, c[1]],
      ] as P3[],
      'render:#d6d6cf'
    )
    face(
      k,
      [
        [x, 3.2, z],
        [X, 3.2, Z],
        [X, 3.32, Z],
        [x, 3.32, z],
      ] as P3[],
      'metal:#7f9c8b'
    )
    const [u, v] = grow(p, 0.6)[i]
    k.cyl(u, 1.5, v, 0.045, 0.045, 3.4, steel, 8)
  }
}

const place: Place = {
  *paint(k) {
    // Forecourts lie just under the mapped lanes that cross them.
    const floor = -0.028
    pave(k, [hotel(-3, 0), hotel(43, 0), hotel(44, 16), hotel(-3, 16.4)], floor, tar)
    pave(k, [hotel(28, 16.1), hotel(32.6, 16.1), hotel(32.6, 17.9), hotel(28, 18.1)], floor, tar)
    for (const line of yards) pave(k, line, floor - 0.004, tar)
    for (const [u, v] of [
      [22.4, 11.1],
      [35.5, 14],
    ])
      pave(
        k,
        [hotel(u - 2.6, v - 1.7), hotel(u + 2.6, v - 1.7), hotel(u + 2.6, v + 1.7), hotel(u - 2.6, v + 1.7)],
        -0.01,
        lawn
      )
    pave(k, [sports(-1.5, 0), sports(40, 0), sports(40, 4.6), sports(-1.5, 4.6)], floor, flags)
    pave(
      k,
      [
        ymca(0, 0),
        ymca(10.8, 0),
        ymca(10.8, 3),
        ymca(8.7, 4.6),
        ymca(8.7, 14.8),
        ymca(5.4, 14.8),
        ymca(5.4, 3),
        ymca(0, 3),
      ],
      floor,
      flags
    )
    yield
    for (const line of courtWall) {
      gardenWall(k, line, courtHigh, gault, 'stone:#a39a88', 0.32)
      yield
    }
    // Thicker piers at the two ways through the wall.
    for (const at of [courtWall[0][1], courtWall[1][0], courtWall[1][3], courtWall[2][0]])
      terrain(k, () =>
        k.at(at[0], 0, at[1], 0.75, () => {
          k.box(0, 1.2, 0, 0.5, 2.8, 0.5, gault)
          k.box(0, 2.66, 0, 0.6, 0.12, 0.6, 'stone:#a39a88')
        })
      )
    for (const line of hotelWall) {
      gardenWall(k, line, 0.6, pale, redBrick, 0.28)
      rail(k, line, 0.6, 1.05)
    }
    yield
    for (const { line, high } of yardWalls) {
      gardenWall(k, line, high, gault, 'stone:#a39a88', 0.32)
      yield
    }
    // Boarded gates between brick piers
    for (const [a, b] of gates)
      terrain(k, () =>
        onSide(k, a, b, (w) => {
          for (const s of [0, 1]) k.box(s * w, 1.05, 0, 0.5, 2.5, 0.5, gault)
          for (const s of [0.27, 0.73]) k.box(s * w, 1, 0, w * 0.4, 1.75, 0.07, 'matte:#2f4038')
          for (const y of [0.45, 1.55]) k.box(w / 2, y, 0, w - 0.5, 0.12, 0.12, 'matte:#2f4038')
        })
      )
    hedge(k, gardenHedge, 1.9, 0.9)
    yield
    for (const [x, z, size] of [
      [787.6, 405.6, 3.1],
      [796.6, 414.4, 3.4],
      [802, 419.6, 3],
      [779.2, 411.2, 2.8],
      [773.4, 418.6, 2.6],
      [813, 437.6, 1.6],
      [825.4, 450.4, 2.4],
      [833.4, 460.6, 2.8],
    ]) {
      shrub(k, x, z, size, '#48604f')
      yield
    }
    for (const { at, to, paint } of cars) {
      const yaw = Math.atan2(to[0] - at[0], to[1] - at[1])
      parkedCar(k, { centre: at, yaw, scale: 1, height: 1, paint })
      yield
    }
    for (const [x, z] of hotelPiers)
      terrain(k, () =>
        k.at(x, 0, z, -0.765, () => {
          k.box(0, 0.65, 0, 0.5, 1.5, 0.5, pale)
          k.box(0, 1.45, 0, 0.62, 0.12, 0.62, redBrick)
          k.cyl(0, 1.62, 0, 0.03, 0.03, 0.3, iron, 6)
          k.ball(0, 1.9, 0, 0.16, 0.18, 0.16, 'enamel:#eceade')
        })
      )
    yield
    gardenWall(k, ymcaWall, 0.55, redBrick, 'stone:#b7ac98', 0.24)
    rail(k, ymcaWall, 0.55, 1.05)
    for (const line of ymcaHedges) hedge(k, line, 1.2, 0.7)
    yield
    for (const line of sportsHedges) hedge(k, line, 1.1, 0.8, '#5a7440')
    for (const line of lawnHedges) hedge(k, line, 1, 0.6, '#7a5a38')
    yield
    for (const [u, v] of [
      [9.6, 9.9],
      [13.4, 10.2],
      [22.8, 9.8],
      [27.4, 10.1],
    ])
      shrub(k, ...sports(u, v), 0.8)
    for (const [x, z] of bollards) terrain(k, () => k.cyl(x, 0.45, z, 0.06, 0.08, 1, iron, 8))
    rigid(k, k.ground(...phone), () => k.at(phone[0], 0, phone[1], -2.12, () => telephoneBox(k)))
    yield
    const site = region.buildings.find((b) => b.id === 'w137147883')
    if (site) entrance(k, site)
  },
  homes: { w137151168: toilets },
}
export default place
