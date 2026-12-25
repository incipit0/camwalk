import type { Vec2 } from '../../geo'
import { block, onSide, rect } from '../regional/judgeParts'
import {
  archDoor,
  bays,
  buttress,
  canted,
  chimney,
  crossGable,
  dormer,
  elevation,
  merlons,
  polygon,
  prism,
  spire,
  step,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// South range of Old Court, Peterhouse: the medieval Hall and parlour, and the old
// library of about 1590. The Royal Commission's survey of 1959 describes both
// sides and dates the ashlar, oriel and buttresses towards the court to George
// Gilbert Scott's restoration of 1870. Cambridge 2000 PA172709 (17 October 2000)
// shows the Hall from the court with its oriel, buttresses, timber lantern and
// carved stacks. Geograph 2704473 (16 November 2011) shows the timber dormers and
// red stacks further east, and a photograph of August 2004 on Wikimedia Commons
// the garden side of the Hall. The survey of 2019 gives the roofs. The windows
// east of the Hall are estimates. The Perne Library at the street end has a model
// of its own.
// https://www.british-history.ac.uk/rchme/cambs/pp156-167
// https://www.cambridge2000.com/cambridge2000/html/0010/PA172709.html
// https://www.geograph.org.uk/photo/2704473
// https://commons.wikimedia.org/wiki/File:Cambridge_Peterhouse_Hall.JPG
const ashlar = 'portland:#dccfae',
  stone = 'portland:#e6dcc4',
  rubble = 'rubble:#e6d8b8',
  roof = 'slate:#8d7467',
  oak = '#4a3a30',
  brick = 'brick:#b08d80'
const court: Skin = { wall: ashlar, dress: stone, bars: stone },
  garden: Skin = { wall: rubble, dress: stone, bars: stone }
const hall = 21.6,
  parlour = 41

export default {
  id: 'w157556168',
  name: 'Peterhouse Hall',
  aliases: ['Peterhouse Old Court', 'Peterhouse dining hall'],
  view: [57.4, 379.5, 53.2, 370.4, 5],
  wall: ashlar,
  eaves: 7.6,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 18 || !near(p[0], 42.9, 375.2) || !near(p[10], 103.4, 337.1)) return false
    // North and south points at a distance from the west end.
    const north = (s: number) => step(p[17], p[10], s),
      south = (s: number) => step(p[0], p[9], s)
    const part = (s: number, S: number): [Vec2, Vec2, Vec2, Vec2] => [south(s), south(S), north(S), north(s)]
    const top = 8.1

    // The Hall, from its south side. Its north front is painted below.
    wing(k, site, {
      at: part(0, hall),
      eaves: 7.8,
      ridge: 12.3,
      skin: garden,
      sides: [null, 6.4, null, 6.4],
      roof: { finish: roof, over: 0, cope: stone, gutter: false },
    })
    onSide(k, south(0), south(hall), (w) => {
      elevation(
        k,
        [0, w],
        [-0.4, top],
        [{ y: 3.1, h: 2.4, w: 1.9, at: [6.4, 11.4, 14.9, 18.4], lights: 3, rails: [0.6] }],
        garden
      )
      archDoor(k, 9, 0, 1.3, 2.4, '#3d332b', stone)
      for (const x of [8, 13.2, 16.7]) buttress(k, x, 0.75, 0.7, [-0.4, 5.6], rubble, stone)
      merlons(k, [0, w], top, { wall: ashlar, cap: stone, pitch: 1.6 })
      dormer(k, 4.5, [1.3, 1.3], { eaves: 7.8, slope: 0.95, back: 0.9, finish: roof, paint: oak, rise: 0.9 })
      for (const x of [0.6, w - 0.6]) stack(x, -4.7)
      // Lantern over the hearth, in lead and black timber
      const ring = polygon(5.9, -4.7, 0.95)
      prism(k, ring, [11.6, 12.9], 'metal:#8f979c')
      const light = polygon(5.9, -4.7, 0.72)
      prism(k, light, [12.9, 14.9], 'glass:#4b5864')
      light.forEach(([x, z]) => k.box(x, 13.9, z, 0.13, 2.1, 0.13, '#33383c'))
      const cap = polygon(5.9, -4.7, 1)
      prism(k, cap, [14.9, 15.1], '#33383c')
      spire(k, polygon(5.9, -4.7, 0.95), [5.9, -4.7], 15.1, 16.5, 'metal:#8f979c')
      k.rod(5.9, 16.4, -4.7, 5.9, 17.6, -4.7, 0.03, '#33383c', 5)
    })
    // Pairs of octagonal shafts with carved heads
    function stack(x: number, z: number) {
      k.box(x, 11.9, z, 0.9, 2.2, 1.5, brick)
      for (const s of [-0.36, 0.36]) {
        prism(k, polygon(x, z + s, 0.3), [13, 15], stone)
        prism(k, polygon(x, z + s, 0.4), [15, 15.3], stone, stone)
      }
    }

    // Court side of the Hall. The oriel stands at its left end.
    onSide(k, north(hall), north(0), (w) => {
      const tall: Light = { y: 2.5, h: 3.3, w: 2, at: [6.5, 10.4], lights: 3, rise: 0.75, rails: [0.42] }
      elevation(k, [0, 12.3], [-0.4, top], [tall], court)
      elevation(
        k,
        [12.3, w],
        [-0.4, top],
        [
          { y: 1.7, h: 1.6, w: 1.4, at: [18.3], lights: 2, rise: 0.5 },
          { y: 4.6, h: 1.5, w: 1.4, at: [18.3], lights: 2, rise: 0.5 },
        ],
        court
      )
      archDoor(k, 14.4, 0, 1.6, 2.9, '#3d332b', stone)
      for (const x of [4.5, 8.45, 12.4, 16.4, 20.6]) buttress(k, x, 0.7, 0.85, [-0.4, 6], ashlar, stone)
      canted(
        k,
        1.9,
        [-0.4, top],
        {
          front: 1.7,
          deep: 1.45,
          cant: 0.8,
          rows: [
            {
              y: 1.7,
              h: 4.6,
              w: 1.4,
              at: 1,
              lights: 3,
              rise: 0.6,
              rails: [0.35, 0.68],
              plain: true,
              depth: 0.12,
            },
          ],
          sides: { w: 0.95, lights: 2 },
        },
        {
          ...court,
          bands: [
            [0.9, 0.16],
            [6.7, 0.16],
          ],
        }
      )
      merlons(k, [3.7, w], top, { wall: ashlar, cap: stone, pitch: 1.6 })
      const bay: Vec2[] = [
        [0.25, 0],
        [1.05, 1.45],
        [2.75, 1.45],
        [3.55, 0],
      ]
      for (let i = 0; i < 3; i++)
        onSide(k, bay[i], bay[i + 1], (s) => merlons(k, [0, s], top, { wall: ashlar, cap: stone, pitch: 0.9 }))
      dormer(k, 16.6, [1.4, 1.4], { eaves: 7.8, slope: 0.95, back: 1, finish: roof, paint: oak, rise: 1 })
    })

    // Parlour and library. Dormers and red stacks repeat along the roof.
    for (const [s, S, eaves, ridge] of [
      [hall, parlour, 6.5, 10.4],
      [parlour, 60.2, 6.8, 11.1],
    ]) {
      const long = S - s,
        slope = (ridge - eaves) / 4.75,
        n = Math.round(long / 3.3)
      wing(k, site, {
        at: part(s, S),
        eaves,
        ridge,
        skin: garden,
        sides: [null, null, null, null],
        roof: { finish: roof, over: 0, cope: false, gutter: false },
      })
      const at = bays(0.4, long - 0.4, n)
      const rows = (list: number[], rise: number): Light[] => [
        { y: 1, h: 1.6, w: 1.35, at: list, lights: 2, rise },
        { y: 3.95, h: 1.55, w: 1.5, at: list, lights: 2 },
      ]
      onSide(k, south(s), south(S), (w) => {
        elevation(k, [0, w], [-0.4, eaves + 0.15], rows(at, 0), garden)
        merlons(k, [0, w], eaves + 0.15, { wall: ashlar, cap: stone, pitch: 1.6 })
        at.forEach((x, i) => {
          if (i % 2 === 0)
            dormer(k, x, [1.35, 1.25], { eaves, slope, back: 0.8, finish: roof, paint: oak, rise: 0.9 })
        })
        for (const x of [w * 0.3, w * 0.78]) chimney(k, x, -4.75, [ridge - 0.6, 13.6], brick, 3, 0.8)
        const x = w * 0.55
        k.box(x, 3.4, 0.35, 1.7, 7.8, 0.7, rubble)
        k.box(x, 9.6, 0.35, 1.2, 4.8, 0.7, brick)
      })
      onSide(k, north(S), north(s), (w) => {
        // The covered way from the Chapel meets this side.
        const clear = at.map((x) => w - x).filter((x) => S - x < 38.6 || S - x > 45.4)
        elevation(
          k,
          [0, w],
          [-0.4, eaves + 0.15],
          rows(
            clear.sort((a, b) => a - b),
            0.45
          ),
          {
            ...court,
            bands: [[3.2, 0.16]],
          }
        )
        merlons(k, [0, w], eaves + 0.15, { wall: ashlar, cap: stone, pitch: 1.6 })
        for (const x of at) {
          // Jettied timber gables above the parapet
          crossGable(k, {
            x,
            w: 1.9,
            y: eaves + 1.95,
            apex: eaves + 3,
            eaves,
            slope,
            back: 0.45,
            finish: roof,
            wall: oak,
            cope: false,
          })
          rect(k, x - 0.95, x + 0.95, eaves + 0.36, eaves + 1.95, -0.45, oak)
          for (const u of [-0.42, 0, 0.42])
            rect(k, x + u - 0.17, x + u + 0.17, eaves + 0.95, eaves + 1.75, -0.436, 'glass:#4b5864')
        }
      })
    }
    // Brick stair turret beside the Hall
    const [x, z] = [(p[3][0] + p[7][0]) / 2, (p[3][1] + p[7][1]) / 2],
      turret = polygon(x, z, 1.5)
    prism(k, turret, [-0.4, 0.9], rubble)
    prism(k, turret, [0.9, 10.4], brick, 'metal:#8f979c')
    turret.forEach((a, i) =>
      onSide(k, a, turret[(i + 1) % 8], (w) => {
        for (const y of [6.7, 9.6]) block(k, [-0.02, w + 0.02], [y, y + 0.18], [0, 0.06], stone, 'ftu')
        rect(k, w / 2 - 0.26, w / 2 + 0.26, 8, 9.2, 0.02, stone)
        rect(k, w / 2 - 0.15, w / 2 + 0.15, 8.12, 9.08, 0.034, 'glass:#3c4752')
        merlons(k, [0, w], 10.4, { wall: brick, cap: stone, pitch: 1.2, deep: 0.25 })
      })
    )
    return true
  },
} satisfies BuildingDetail
