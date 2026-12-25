import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { furniture } from '../huntingdonFurniture'
import { footways, islands, markings, roadSurfaces } from '../huntingdonRoad'
import { along, gardenWall, pave, shrub } from '../placeParts'
import type { Place } from '../placePainters'
import { sapling, strip, thicket } from '../ruralParts'
import {
  beltFence,
  beltHedge,
  copperHedge,
  cornerHedge,
  darkFence,
  evergreens,
  exchangeHedge,
  frontHedge,
  greyFence,
  ivyWall,
  lowFence,
  northHedge,
  on,
  pathRailing,
  railing,
  secondWall,
  undergrowth,
  wall,
} from './plans/huntingdon'

// Huntingdon Road at Thornton Road, from the fork by the filling station to
// the drive before Eddington Avenue. Kerb lines come from the Environment
// Agency's 1 m terrain and boundaries, stops and the cycle track from
// OpenStreetMap, both read in December 2026. Lanes, paint, wands, walls and
// fences follow CycleStreets 227877 to 227879 (12 April 2026) and 107235 to
// 107238 (6 April 2019). The corner hedge follows Geograph 3536629 (29 June
// 2013) and the exchange opening 5151517 (3 June 2016). The refuge was last
// seen in 2019. Its position, the lamps, the wand spacing, the shed, the stop
// island and the hedges and fence of the south-west side are estimates.

const copper = ['#c0687a', '#a4566a', '#cc7a7c', '#925064'],
  copperCore = ['#96685c', '#895d54', '#a07264']
/** Sunlit faces of a clipped hedge are lighter than the core of a wild one. */
const clipped = ['#8aa65f', '#82a058', '#93ad66']
const railingPaint = 'metal:#1f2223'

/** Close-boarded fence. Raised boards break up each panel. */
function boards(k: Kit, line: Vec2[], height: number | ((panel: number) => number), tint: string, post = tint) {
  let panel = 0
  along(k, line, 1.83, (size, _i, last) => {
    const h = typeof height === 'number' ? height : height(panel)
    panel++
    k.box(0, h / 2 + 0.05, 0, size, h - 0.1, 0.028, 'matte:' + tint)
    for (let i = 0; i < 4; i++) {
      const lift = ((i * 7 + panel * 3) % 5) * 0.006
      k.box((i / 4 - 0.375) * size, h / 2 + 0.05 + lift, 0, size * 0.1, h - 0.1, 0.05, 'matte:' + tint)
    }
    k.box(0, 0.05, 0, size, 0.22, 0.045, 'stone:#a39d91')
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, h / 2 - 0.02, 0, 0.1, h + 0.2, 0.11, post.includes(':') ? post : 'matte:' + post)
  })
}

/** Black estate railing: five bars between flat posts. */
function estateRail(k: Kit, line: Vec2[]) {
  along(k, line, 1.6, (size, _i, last) => {
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, 0.52, 0, 0.05, 1.24, 0.014, railingPaint)
    for (const y of [0.2, 0.42, 0.64, 0.86, 1.08]) k.box(0, y, 0, size, 0.024, 0.012, railingPaint)
  })
}

function* boundaries(k: Kit) {
  thicket(k, northHedge, 1, 1.7, { rough: 0.1, size: 0.6, core: clipped })
  yield
  // Clipped ivy and privet at the corner, then looser laurel up the side road
  thicket(k, cornerHedge.slice(0, 5), 1.05, 2.1, {
    rough: 0.05,
    sprays: 9,
    size: 0.5,
    core: clipped,
  })
  thicket(k, cornerHedge.slice(4), 1.1, 2, {
    rough: 0.12,
    sprays: 7,
    size: 0.75,
    core: clipped,
    tints: ['#c9d79c', '#b3c886', '#dce3a5', '#9fb87a'],
  })
  yield
  boards(k, darkFence, (panel) => Math.min(1.8, 1.25 + panel * 0.14), '#4d3b31')
  boards(k, greyFence, 1.8, '#85836c')
  yield
  // Young beeches grown into one loose hedge
  thicket(k, copperHedge, 1, 2.1, { rough: 0.07, core: copperCore, tints: copper, sprays: 11, size: 0.45 })
  for (let i = 0; i < 6; i++)
    sapling(k, ...on(160.5 + i * 0.78, -10.75 - (i % 2) * 0.2), 2.5 + (i % 3) * 0.12, 1.5, copper)
  for (const [s, o, height, crown] of [
    [149, -12.6, 5, 4],
    [153, -12.4, 6.2, 4.8],
    [156.6, -11.4, 4.4, 2.6],
  ])
    sapling(k, ...on(s, o), height, crown, copper)
  terrain(k, () => {
    for (const [s, o, r] of evergreens) {
      const [x, z] = on(s, o)
      k.ball(x, 1.35, z, r, 1.05, r, 'grass:#4c6b3c')
      k.ball(x, 0.6, z, r * 0.8, 0.8, r * 0.8, 'grass:#456236')
    }
  })
  yield
  // Long brown wall with laurel and ivy over the top
  gardenWall(k, wall, 1.84, 'stock:#ae9478', 'stock:#9c8268', 0.24)
  gardenWall(k, secondWall, 1.84, 'stock:#b98566', 'stock:#a97656', 0.24)
  terrain(k, () => {
    // The stone plate at the drive stays blank.
    const [x, z] = on(201.6, -10.58)
    k.at(x, 1.35, z, Math.atan2(-15.7, 18.6), () => k.box(0, 0, 0.03, 0.5, 0.36, 0.03, '#33383a'))
  })
  thicket(k, [on(166, -11.7), on(182, -11.3), on(199.5, -11.5)], 1.1, 2.35, { rough: 0.13, sprays: 6 })
  yield
  // Yellow euonymus and white blossom beside the drive
  shrub(k, ...on(209.6, -11.5), 1.3, '#b3b04a')
  shrub(k, ...on(209.4, -12.8), 1.15, '#a5a64b')
  thicket(k, [on(211.8, -12), on(220, -12.2)], 1.3, 2.5, { rough: 0.2, sprays: 7 })
  blossom(k, 214.2, -11.9)
  yield
}

/** White blossom on the shrub that leans over the second wall. */
function blossom(k: Kit, s: number, o: number) {
  terrain(k, () => {
    for (let i = 0; i < 100; i++) {
      const a = i * 2.4,
        r = Math.sqrt((i + 0.5) / 100)
      const [x, z] = on(s + 1.5 * r * Math.sin(a), o + r * Math.cos(a))
      const y = 2.75 - r * r * 0.75 + 0.05 * (i % 4),
        size = 0.05 + 0.012 * ((i * 5) % 4)
      // A folded pair of petals catches light from the road and from above.
      k.box(x, y, z, size * 1.6, size * 0.5, size, '#edece3', 0.5, a, 0.3)
    }
  })
}

function* southSide(k: Kit) {
  const concrete = 'stone:#a7a196'
  // Run these hedges north-west, so that their leafy side faces the road.
  boards(k, beltFence, 1.7, '#7d7160', concrete)
  thicket(k, [...undergrowth].reverse(), 2.2, 3.4, { rough: 0.3, sprays: 2.4, size: 1.5 })
  yield
  thicket(k, [...beltHedge].reverse(), 1.3, 1.8, { rough: 0.24 })
  yield
  thicket(k, exchangeHedge, 1.05, 1.9, { rough: 0.12, size: 0.75, core: clipped })
  thicket(k, [...frontHedge].reverse(), 1.05, 1.8, { rough: 0.1, size: 0.7, core: clipped })
  yield
  boards(k, lowFence, 1.45, '#8d8468', concrete)
  terrain(k, () => {
    // Buff brick piers at the ends of the ivy-covered wall
    for (const s of [191.9, 203.3]) {
      const [x, z] = on(s, 6.35)
      k.at(x, 0, z, Math.atan2(-15.7, 18.6), () => {
        k.box(0, 0.85, 0, 0.46, 1.8, 0.46, 'stock:#c9b083')
        k.box(0, 1.79, 0, 0.56, 0.1, 0.56, 'stone:#c4b89f')
      })
    }
  })
  thicket(k, [...ivyWall].reverse(), 0.7, 1.75, {
    rough: 0.12,
    sprays: 5,
    size: 0.5,
    tints: ['#a3b987', '#8fa878', '#b2c390'],
  })
  for (const [s, o, height, crown] of [
    [179, 8, 6.4, 5],
    [188, 8.2, 6.8, 5.4],
    [197, 8.4, 6.6, 5],
  ])
    sapling(k, ...on(s, o), height, crown, copper)
  yield
  // Shared path to Eddington, opening from the footway
  pave(k, [on(204.5, 5.7), on(221.5, 5.7), on(226, 6), ...[...railing].reverse()], -0.03, 'asphalt:#aaa197')
  estateRail(k, railing)
  estateRail(k, pathRailing)
  // The young hedge stands behind the railing.
  thicket(k, [on(218.6, 11.9), on(214.6, 10.2), on(209.8, 8.2), on(204.6, 7.2)], 0.7, 1.35, {
    rough: 0.18,
    sprays: 6,
    size: 0.6,
    tints: ['#d3e08f', '#bfd27c', '#e0e6a0'],
  })
  yield
}

/**
 * Three mapped side roads end on the axis of this one. A few millimetres of
 * lift keep its surfaces above theirs.
 */
function* lifted(k: Kit, parts: Generator<void>) {
  for (let done = false; !done; ) {
    k.at(0, 0.006, 0, 0, () => {
      done = !!parts.next().done
    })
    yield
  }
}

const place: Place = {
  at: on(118, 0),
  reach: 135,
  *paint(k) {
    for (const parts of [roadSurfaces, footways, islands, markings]) yield* lifted(k, parts(k))
    yield* boundaries(k)
    yield* southSide(k)
    yield* furniture(k)
  },
  ribbon(k, f, _, section) {
    if (f.id === 'w204826651') {
      // Worn asphalt drive with a gravel edge
      const start = 6 / section.d
      strip(k, section, -2.3, 2.3, 'aggregate:#b3a184', -0.036, start)
      strip(k, section, -1.7, 1.7, 'asphalt:#b1aba1', -0.022, start)
    }
    if (f.id === 'w747028910') strip(k, section, -1.45, 1.45, 'asphalt:#aaa197', -0.017)
  },
}
export default place
