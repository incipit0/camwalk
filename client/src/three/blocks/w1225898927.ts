import type { Vec2 } from '../../geo'
import { block, onSide, rect } from '../regional/judgeParts'
import { pitch } from '../regional/groveJudgeParts'
import type { Kit } from '../kit'
import { dark, felt, hallDoor, slate, volume, wing, type Light, type Skin } from '../regional/leysParts'
import type { P3 } from '../regional/placeParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Great Hall of the Leys School, by Bland, Brown and Cole, 2011 to 2013. Cambridge
// 2000 P92963095e (29 September 2013) and published project photographs show the
// timber-clad studio over a glazed foyer, its corner window behind dark blades,
// brick walls and dark hipped roofs. The 1 m survey gives the hall, the stage
// tower and the old ridge that carries on from the Thomson Building. The north and
// west sides are estimates.
// https://www.cambridge2000.com/cambridge2000/html/2013/P92963095e.html
// https://find-an-architect.architecture.com/bbc-architects-ltd/cambridge/the-leys-school-great-hall
const brick = 'stock:#e8bd98',
  boards = ['matte:#8a4f30', 'matte:#96583a', 'matte:#7d4529']
const skin: Skin = { wall: brick, dress: dark, bars: dark }
const pane = (y: number, h: number, at: number, w = 1.4): Light => ({ y, h, w, at, lights: 2, plain: true })

/** Horizontal boards of slightly different brown. */
function clad(k: Kit, x: number, X: number, y: number, Y: number, seed: number) {
  const n = Math.round((Y - y) / 0.27)
  for (let i = 0; i < n; i++) {
    const v = y + ((Y - y) * i) / n,
      cut = x + (X - x) * (0.25 + 0.5 * (((i * 7 + seed) % 10) / 10))
    rect(k, x, cut, v, v + (Y - y) / n, 0, boards[(i + seed) % 3])
    rect(k, cut, X, v, v + (Y - y) / n, 0, boards[(i * 2 + seed + 1) % 3])
  }
}
/** Corner window behind dark blades. */
function blades(k: Kit, x: number, X: number, y: number, Y: number) {
  rect(k, x, X, y, Y, 0.02, 'glass:#38444f')
  for (let i = 0; i <= 10; i++) {
    const v = y + ((Y - y) * i) / 10
    block(k, [x - 0.05, X + 0.05], [v - 0.05, v + 0.03], [0.05, 0.28], '#24272a', 'ftu')
  }
  for (const u of [x, (x + X) / 2, X]) rect(k, u - 0.04, u + 0.04, y, Y, 0.04, '#24272a')
}

export default {
  id: 'w1225898927',
  name: 'Great Hall, The Leys School',
  aliases: ['The Leys Great Hall', 'Leys School theatre'],
  view: [165.7, 852.6, 155.8, 852.4, 4.5],
  wall: brick,
  eaves: 8.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 16 || !near(p[4], 155.6, 858.4)) return false
    // Studio over the foyer
    const top = 8.5,
      under = 3.25
    onSide(k, p[4], p[5], (w) => {
      clad(k, 0, w, under, top, 0)
      blades(k, 0.1, 3.4, 3.9, 7.7)
      rect(k, 0.3, 6.6, 0, under - 0.1, -0.5, 'glass:#4b5864')
      for (const x of [0.3, 2.4, 4.5, 6.6]) k.box(x, under / 2, -0.46, 0.1, under, 0.1, dark)
      rect(k, 6.6, w, -0.4, under, -0.45, brick)
      rect(k, 0, w, -0.4, 0, -0.46, dark)
    })
    onSide(k, p[3], p[4], (w) => {
      clad(k, 0, w, under, top, 4)
      blades(k, w - 2.6, w - 0.1, 3.9, 7.7)
      rect(k, 0.3, w - 0.3, 0, under - 0.1, -0.5, 'glass:#4b5864')
      for (let i = 0; i <= 5; i++) k.box(0.3 + ((w - 0.6) * i) / 5, under / 2, -0.46, 0.1, under, 0.1, dark)
      rect(k, 0, w, -0.4, 0, -0.46, dark)
      k.at(2.2, 0, -0.5, 0, () => hallDoor(k, 0, 0.05, 1.9, 2.5, dark))
    })
    onSide(k, p[5], p[6], (w) => {
      clad(k, 0, w, under, top, 7)
      rect(k, 0, w, -0.4, under, -0.3, brick)
    })
    const foyer: Vec2[] = [p[3], p[4], p[5], p[6]]
    pitch(
      k,
      foyer.map(([x, z]): P3 => [x, top, z]),
      felt
    )
    foyer.forEach((a, i) => {
      if (i < 3)
        onSide(k, a, foyer[i + 1], (w) => block(k, [0, w], [top, top + 0.12], [-0.3, 0.05], dark, 'ftb'))
    })
    // The underside of the overhang
    const [a, b, c, d] = foyer.map(([x, z]): P3 => [x, under, z])
    k.tri(a, c, b, dark)
    k.tri(a, d, c, dark)

    // Hall below a hipped roof with a flat top
    const eaves = 8.2,
      body: Vec2[] = [p[15], [144, 858.6], [144.3, 843.4], p[14]],
      crown: Vec2[] = [
        [129, 852.4],
        [137.4, 852.6],
        [137.6, 843.4],
        [129.2, 843.2],
      ]
    volume(
      k,
      site,
      [p[15], p[0], p[1], p[2], p[3], [144.3, 843.4], [123.3, 843.1], p[14]],
      eaves,
      [
        { rows: [pane(1, 1.8, 2)] },
        {},
        {
          rows: [{ y: 1, h: 6.2, w: 1.1, at: [2, 16.6], lights: 1, rails: [0.3, 0.6], plain: true }],
          paint: (w) => rect(k, w / 2 - 1.4, w / 2 + 1.4, 0, 2.6, 0.03, boards[0]),
        },
        {},
        null,
        null,
        {},
        { rows: [pane(1, 1.6, 3), pane(4.8, 1.6, 3)] },
      ],
      skin,
      { parapet: 0 }
    )
    body.forEach((q, i) => {
      if (i === 2) return
      const r = body[(i + 1) % 4],
        s = crown[(i + 1) % 4],
        t = crown[i]
      const out = (v: Vec2, towards: Vec2): Vec2 => [
        v[0] + (v[0] - towards[0]) * 0.05,
        v[1] + (v[1] - towards[1]) * 0.05,
      ]
      const [e, f] = [out(q, t), out(r, s)]
      pitch(
        k,
        [
          [e[0], eaves + 0.15, e[1]],
          [f[0], eaves + 0.15, f[1]],
          [s[0], 12, s[1]],
          [t[0], 12, t[1]],
        ],
        slate
      )
    })
    pitch(
      k,
      crown.map(([x, z]): P3 => [x, 12, z]),
      felt
    )
    // Old range whose ridge runs on into the Thomson Building
    wing(k, site, {
      at: [
        [123.3, 843.1],
        [147, 843.4],
        [147.2, 833.4],
        [123.5, 833.2],
      ],
      eaves: 11.6,
      ridge: 15.2,
      skin,
      sides: [7.5, 7.5, 7.5, { rows: [pane(1, 1.6, 2), pane(4.8, 1.6, 2)] }],
      roof: { finish: slate, cope: 'stone:#d9c4a4', over: 0.1 },
    })
    // Stage tower and the rooms beside it
    volume(
      k,
      site,
      [[126.2, 833.2], [137.3, 833.3], p[9], p[10]],
      13.9,
      [11.3, 10, { rows: [pane(1.1, 1.6, 3), pane(4.8, 1.6, 3)] }, { rows: [pane(4.8, 1.6, 4)] }],
      skin
    )
    volume(
      k,
      site,
      [[137.3, 833.3], [147.2, 833.4], p[7], p[8]],
      11,
      [
        null,
        { rows: [pane(1.1, 1.6, 4), pane(4.6, 1.6, 4), pane(8, 1.4, 4)] },
        {
          rows: [{ ...pane(1.1, 1.6, 3), at: [4.95, 7.9] }, pane(4.6, 1.6, 3), pane(8, 1.4, 3)],
          paint: () => hallDoor(k, 1.98, 0.1, 1.8, 2.3, dark),
        },
        null,
      ],
      skin
    )
    volume(
      k,
      site,
      [[123.5, 833.2], [126.2, 833.2], p[11], p[12]],
      6,
      [null, null, {}, { rows: [pane(1.1, 1.6, 3)] }],
      skin
    )
    return true
  },
} satisfies BuildingDetail
