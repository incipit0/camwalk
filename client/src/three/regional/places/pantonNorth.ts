import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { rigid, type Kit } from '../../kit'
import {
  arcade,
  brown,
  dutchGable,
  foot,
  gauged,
  grid,
  like,
  rear,
  roof,
  side,
  stairs,
  yellow,
} from '../pantonNorthParts'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, pave, shrub } from '../placeParts'
import { band, black, chimney, downpipe, fronted, navy, pipe, railing, white } from '../trumpingtonRowParts'
import { doors, fronts, hotel, line, rails, terrace } from './plans/pantonNorth'

// Lensfield Road between Tennis Court Road and Panton Street.
//
// Downing Terrace, Nos 41 to 51: three pairs of 1819, Grade II.
// https://historicengland.org.uk/listing/the-list/list-entry/1100602
// Seen: geograph 5649760 of 29 August 2017, 6006917 of 29 August 2018, 6667964
// of 9 July 2019 and 7200018 of 24 December 2021. The forecourt of the hotel: 7856994 of
// 28 July 2023. The curved gables across the road: 1615901 of 19 February 2009
// and 6430641 of 26 October 2018.
// Measured: eaves and ridge from the Environment Agency 1 m height survey flown
// on 11 December 2019.
// Estimates: the rear wall, the sizes of the gables and the plants.
const [eaves, ridge, deep] = [6.8, 8.7, 7.9],
  lawn = 'grass:#7f9c5a',
  gravel = 'aggregate:#cbbd9f',
  blocks = 'herringbone:#b9a493'

function row(k: Kit, site: Feature) {
  fronted(k, site, 2, (ring, grade) => {
    const [, b, , r] = ring,
      a = ring[0],
      w = r[0]
    arcade(
      k,
      [0, w],
      eaves,
      brown,
      gauged,
      doors.flatMap((x, i) => [
        { x: x - 3.72, kind: 'window' as const, shutters: [white, undefined, black][i] },
        { x, kind: 'doors' as const, paint: [black, navy, black][i] },
        { x: x + 3.72, kind: 'window' as const, shutters: [black, black, white][i] },
      ])
    )
    side(
      k,
      b,
      [0, 0],
      [foot, eaves],
      brown,
      (n) =>
        grid([n * 0.3, n * 0.72], 1, [
          [1.95, 3.85],
          [4.9, 6.1],
        ]),
      { arch: gauged, high: 0.26 },
      (n) => {
        for (const x of [n * 0.3, n * 0.72])
          for (const s of [-1, 1]) k.box(x + s * 0.8, 2.9, 0.035, 0.52, 1.9, 0.05, white)
        band(k, [0, n], [foot, 0.95], 0.04, '#e9e4d6')
      }
    )
    rear(k, a, b, [foot, eaves], brown, 9, [
      [1.6, 1.6],
      [4.6, 1.4],
    ])
    side(k, r, a, [foot, eaves], brown)
    roof(k, [0, w, -deep, 0], [eaves, ridge], { hips: [3.6, 0], over: 0.42 })
    for (const x of doors)
      for (const u of [x - 3.3, x + 4.7])
        chimney(
          k,
          [Math.min(u, w - 0.8), -deep * 0.52],
          [1.35, 0.6],
          [7.8, 10.1],
          brown,
          ['#c9a566', '#b8694c', '#c9a566', '#b8694c'],
          0.5
        )
    for (const x of [12.42, 24.83]) downpipe(k, x, [0, eaves - 0.2])
    k.sign(0.62, 4.62, 0.02, 1.05, 0.2, 'DOWNING', '#efece4', '#2b2c2d', 0, { border: false, height: 0.8 })
    k.sign(0.62, 4.42, 0.02, 1.05, 0.2, 'TERRACE', '#efece4', '#2b2c2d', 0, { border: false, height: 0.8 })
    if (k.scope === 'district') for (const x of doors) stairs(k, x, 2.5, 1.12, grade(x, 1.6), pipe)
  })
}

const band4 = (at: (u: number, out: number) => Vec2, [l, r]: Vec2, [near, far]: Vec2): Vec2[] => [
  at(l, near),
  at(r, near),
  at(r, far),
  at(l, far),
]

function* gardens(k: Kit) {
  pave(k, band4(terrace, [0, 37], [0, line]), -0.05, lawn)
  yield
  for (const u of doors) pave(k, band4(terrace, [u - 1.45, u + 1.45], [0, line + 0.8]), -0.03, gravel)
  for (const [a, b] of fronts)
    pave(k, band4(terrace, [a - 0.05, b + 0.05], [line, line + 0.8]), -0.03, 'asphalt:#8b8984')
  yield
  for (const [i, [a, b]] of fronts.entries()) {
    gardenWall(k, [terrace(a, line), terrace(b, line)], 0.62, i % 3 ? brown : yellow)
    yield
    hedge(
      k,
      [terrace(a, line - 0.5), terrace(b, line - 0.5)],
      i % 2 ? 1.5 : 1.25,
      0.65,
      i % 2 ? '#4a6f38' : '#6d8a40'
    )
    yield
  }
  for (const u of [12.42, 24.83]) hedge(k, [terrace(u, 1), terrace(u, line - 0.9)], 1.25, 0.6)
  hedge(k, [terrace(37.1, 0.4), terrace(37.1, line - 0.2)], 1.3, 0.55)
  yield
  // White ironwork above the wall to Panton Street, with a hedge behind it
  gardenWall(k, [terrace(-0.1, 0.2), terrace(-0.1, line)], 0.55, brown)
  hedge(k, [terrace(0.45, 0.5), terrace(0.45, line - 0.9)], 1.35, 0.6, '#6d8a40')
  along(k, [terrace(-0.1, 0.2), terrace(-0.1, line)], 1.1, (size) => {
    for (const y of [0.7, 1.32]) k.box(0, y, 0, size, 0.05, 0.05, white)
    for (let i = 0; i < 6; i++) k.box(((i + 0.5) / 6 - 0.5) * size, 1.01, 0, 0.035, 0.6, 0.035, white)
  })
  yield
  for (const [u, out, size] of [
    [2.4, 1.1, 1],
    [9.9, 0.9, 1.2],
    [14.9, 1.2, 0.9],
    [22.4, 1, 1.3],
    [27.2, 1.1, 1],
    [34.6, 1, 1.1],
  ])
    shrub(k, ...terrace(u, out), size)
}

function* forecourt(k: Kit) {
  pave(k, band4(hotel, [0, 19.6], [0, line + 0.75]), -0.03, blocks)
  yield
  for (const [i, [a, b]] of rails.entries()) {
    gardenWall(k, [hotel(a, line), hotel(b, line)], 0.42, brown)
    along(k, [hotel(b, line), hotel(a, line)], b - a, (size) =>
      k.at(0, 0.42, 0, 0, () => railing(k, [-size / 2, size / 2], 0, 0.8))
    )
    shrub(k, ...hotel(i ? 7.6 : 1.4, line - 0.8), 0.9)
    yield
  }
  along(k, [hotel(9.15, 0.4), hotel(9.15, line)], line, (size) => railing(k, [-size / 2, size / 2], 0, 1.15))
  for (const [u, out] of [
    [2.9, 0.8],
    [6.2, 0.8],
    [8.5, 1.1],
  ])
    shrub(k, ...hotel(u, out), 0.8)
}

const red = like('brick:#94604c'),
  dressing = 'stone:#d9d0bd'
type Gable = [id: string, edge: number, left: boolean]
const plain: Gable[] = [
    ['w134800788', 0, true],
    ['w134800787', 0, false],
  ],
  paired: Gable[] = [
    ['w134800792', 3, true],
    ['w134800791', 0, false],
    ['w134800790', 0, true],
    ['w134800789', 0, false],
  ]
function* gables(k: Kit) {
  for (const [id, edge, left] of [...plain, ...paired]) {
    const site = region.buildings.find((b) => b.id === id)
    if (!site) continue
    rigid(k, foundationLevel(site), () =>
      fronted(k, site, edge, (ring) => {
        const w = ring[(edge + 1) % ring.length][0],
          at = (t: number) => (left ? t : 1 - t) * w
        if (plain.some(([other]) => other === id))
          dutchGable(
            k,
            { x: at(0.68), half: 1.82, low: 7.05, top: 10.4 },
            { brick: red, coping: like('brick:#84503f'), window: [1.05, 1.6, 7.45] }
          )
        else {
          dutchGable(
            k,
            { x: at(0.68), half: 1.85, low: 7.05, top: 10.5 },
            { brick: red, coping: dressing, window: [1.25, 1.2, 7.6], round: dressing }
          )
          dutchGable(
            k,
            { x: at(0.17), half: 1.2, low: 7.05, top: 9.8 },
            { brick: red, coping: dressing, window: [0.8, 1, 7.5], round: dressing }
          )
        }
      })
    )
    yield
  }
}

const place: Place = {
  *paint(k) {
    yield* gables(k)
    yield* gardens(k)
    yield* forecourt(k)
  },
  homes: { w159704087: row },
}
export default place
