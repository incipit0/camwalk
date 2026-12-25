import type { Feature } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { atFront, box, deck, roof, sash, shell, side, soffit, wall } from '../bartonCloseParts'
import type { Place } from '../placePainters'
import { along, gardenWall, glazed, hedge, houseDoor, shrub, stack } from '../placeParts'
import { cornerWall, hedges, paling } from './plans/bartonClose'

// Four listed or unusual houses beside Barton Road, with the trees and walls around them.
//
// 2 and 2A Grantchester Road. Colin St John Wilson, 1961 to 1964, listed grade II
// (entry 1392069): pale concrete blocks and beams, square pillars at uneven
// spaces, dark timber, glass bricks, https://britishlistedbuildings.co.uk/101392069-2-and-2a-grantchester-road-cambridge-newnham-ward
// Seen: both street fronts, https://www.modernism-in-metroland.co.uk/grantchester-road.html
// (undated), and the front, the garden side and the roofs of 2A in sales pictures,
// https://www.rightmove.co.uk/properties/168223925 (about autumn 2025).
//
// 49 to 53 Barton Road and the flats of Archway Court. A house of the early 19th
// century in white painted brick, with an arch of the 1970s to the flats behind:
// Cambridge Suburbs and Approaches, Barton Road, March 2009. Seen: the front of 51, the
// range beside it and the arch in undated sales pictures,
// https://www.bidwells.co.uk/properties/barton-road-cambridge-cambridgeshire4/rps_bid-CAM200538/
//
// Measured: outlines from the map, heights from the Environment Agency survey of
// December 2019. Estimated: the garden side of 2, the east front of 49, the west wing
// and the flats, which no picture shows, and every hedge.
const block = 'concrete:#8f8779',
  beam = 'concrete:#a29a8b',
  boards = '#2c2724',
  frame = '#2b2724',
  glassBrick = 'glass:#93a59d',
  gravel = 'matte:#85827b'
const white = 'paintedStock:#efece3',
  slate = 'slate:#7c8188',
  blue = '#93bcc4',
  brown = 'brick:#7d6150',
  gault = 'stock:#ded4bb',
  course = 'brick:#8c5b49',
  cap = '#e6e2d8'
const low = -0.45

/** Dark window of the two concrete houses. */
const opening = (k: Kit, x: number, y: number, w: number, h: number, lights = 1) =>
  glazed(k, x, y, w, h, { lights, transom: 0.5, frame, sill: '' })
function pillars(k: Kit, places: number[], top: number) {
  for (const x of places) k.box(x, (top + low) / 2, -0.16, 0.32, top - low, 0.32, beam)
}
/** Timber doors in upright boards, set back between the pillars. */
function boarded(k: Kit, l: number, r: number, top: number, pale = false) {
  k.box((l + r) / 2, top / 2, -0.32, r - l, top, 0.06, boards)
  const n = Math.max(2, Math.round((r - l) / 0.7))
  for (let i = 1; i < n; i++) k.box(l + ((r - l) * i) / n, top / 2, -0.285, 0.03, top, 0.02, '#1b1816')
  if (pale) for (const y of [1.15, 2.08]) k.box((l + r) / 2, y, -0.28, r - l - 0.1, 0.2, 0.03, '#b9c0c0')
}
function bricksOfGlass(k: Kit, l: number, r: number, top: number) {
  k.box((l + r) / 2, top / 2, -1, r - l, top, 0.08, glassBrick)
  for (let i = 1; i < 5; i++) k.box(l + ((r - l) * i) / 5, top / 2, -0.955, 0.025, top, 0.02, beam)
  for (let i = 1; i < 8; i++) k.box((l + r) / 2, (top * i) / 8, -0.955, r - l, 0.025, 0.02, beam)
}
/** Flat roof just below the top of its walls, with a pale edge. */
function flat(k: Kit, [l, r, f, b]: number[], top: number, edge = beam) {
  deck(k, box(l, r, f, b), top - 0.05, gravel)
  for (const v of [f + 0.13, b - 0.13]) k.box((l + r) / 2, top, -v, r - l + 0.04, 0.12, 0.3, edge)
  for (const u of [l + 0.13, r - 0.13]) k.box(u, top, -(f + b) / 2, 0.3, 0.12, b - f - 0.5, edge)
}
const storey = 2.3

/** 2 Grantchester Road, round a patio behind an open row of pillars. */
function number2(k: Kit, site: Feature) {
  atFront(k, site, 6, () => {
    // Upper floor over the pillars.
    shell(k, box(0, 15.1, 0, 4.1), storey, 5.3, block)
    soffit(k, box(0, 15.1, 0, 4.1), storey, beam)
    flat(k, [0, 15.1, 0, 4.1], 5.3)
    k.box(7.55, storey + 0.12, 0.01, 15.1, 0.26, 0.04, beam)
    pillars(k, [0.2, 1.9, 3.35, 4.85, 8.2, 9.75, 11.45, 14.9], storey)
    for (const [x, w] of [
      [2.5, 0.95],
      [5.6, 0.95],
      [12.4, 1.1],
    ])
      opening(k, x, 3.4, w, 1.15)
    boarded(k, 3.5, 4.7, storey)
    boarded(k, 11.6, 14.75, storey)
    for (const [l, r] of [
      [8.36, 9.6],
      [9.9, 11.3],
    ])
      k.at(0, 0, -0.34, 0, () => opening(k, (l + r) / 2, 0.05, r - l, storey - 0.1, 2))
    // The entrance between the pillars runs through to the patio.
    side(k, [8.2, 0.3], [8.2, 4.1], (w) => wall(k, w, low, storey, block))
    side(k, [0, 4.1], [0, 0.3], (w) => wall(k, w, low, storey, block))
    // Rooms behind the garage and round the patio.
    shell(k, box(7.5, 11.8, 4.1, 8.3), low, 5.3, block, [0, 2])
    flat(k, [7.5, 11.8, 4.1, 8.3], 5.3)
    shell(k, box(11.8, 15, 4.1, 6.4), low, 2.75, block, [0, 3])
    flat(k, [11.8, 15, 4.1, 6.4], 2.75)
    shell(k, box(-0.7, 11.8, 8.3, 15.1), low, 5.3, block)
    flat(k, [-0.7, 11.8, 8.3, 15.1], 5.3)
    side(k, [-0.7, 8.3], [7.5, 8.3], (w) => {
      for (const x of [1.6, 3.9, 6.2]) {
        opening(k, x, 0.1, 1.5, 2.1, 2)
        opening(k, x, 3.3, 1.1, 1.3)
      }
      k.box(w / 2, 2.5, 0.02, w, 0.28, 0.05, beam)
    })
    // The high living room towards the garden, and the lantern over the stair.
    shell(k, box(5.8, 11.8, 15.1, 22.3), low, 5.3, block, [0])
    flat(k, [5.8, 11.8, 15.1, 22.3], 5.3)
    side(k, [11.8, 22.3], [5.8, 22.3], () => {
      for (const x of [1.2, 3, 4.8]) opening(k, x, 0.1, 1.4, 4.6, 2)
    })
    shell(k, box(4.1, 7.1, 10, 13.4), 5.3, 7.1, 'glass:#6f8084')
    for (const u of [4.1, 5.6, 7.1]) for (const v of [10, 13.4]) k.box(u, 6.2, -v, 0.12, 1.85, 0.12, beam)
    k.box(5.6, 7.17, -11.7, 3.4, 0.2, 3.8, beam)
  })
}

/** 2A Grantchester Road. */
function number2a(k: Kit, site: Feature) {
  atFront(k, site, 2, () => {
    shell(k, box(0, 13.4, 0, 5.7), storey, 5.2, block)
    shell(k, box(0, 13.4, 0.3, 5.7), low, storey, block, [0])
    soffit(k, box(0, 13.4, 0, 1.1), storey, beam)
    flat(k, [0, 13.4, 0, 5.7], 5.2)
    k.box(6.7, storey + 0.12, 0.01, 13.4, 0.26, 0.04, beam)
    pillars(k, [0.17, 1.85, 3.5, 5.05, 6.6, 8.15, 10.3, 13.23], storey)
    boarded(k, 0.33, 1.69, storey, true)
    boarded(k, 2.01, 3.34, storey, true)
    // Glass bricks on both sides of the entrance.
    bricksOfGlass(k, 3.6, 5, storey)
    bricksOfGlass(k, 5.1, 6.5, storey)
    bricksOfGlass(k, 8.25, 10.2, storey)
    k.box(7.4, storey / 2, -1, 1.3, storey, 0.08, boards)
    k.box(7.55, 1.05, -0.955, 0.26, 0.07, 0.02, 'metal:#b9b4a6')
    boarded(k, 10.46, 13.07, storey)
    for (const u of [3.42, 10.38])
      side(k, [u, u < 5 ? 0.3 : 1], [u, u < 5 ? 1 : 0.3], (w) => wall(k, w, low, storey, block))
    for (const [x, w] of [
      [2.7, 0.95],
      [4.25, 1.15],
    ])
      opening(k, x, 3.4, w, 1.15)
    opening(k, 11.3, 3.25, 1.7, 1.45, 2)
    // Drum and box of the roof lights.
    k.cyl(6, 5.65, -2.5, 0.55, 0.55, 1, block, 12)
    k.box(8.5, 5.65, -4.4, 1.5, 0.95, 1.5, block)
    // Three tall bays towards the garden.
    shell(k, box(6.1, 11.2, 5.7, 11), low, 5.2, block, [0])
    flat(k, [6.1, 11.2, 5.7, 11], 5.2)
    side(k, [11.2, 11], [6.1, 11], () => {
      for (const x of [0.95, 2.55, 4.15]) {
        k.box(x, 2.75, 0.02, 1.2, 0.55, 0.04, boards)
        opening(k, x, 3.05, 1.2, 1.85)
        opening(k, x, 0.75, 1.2, 1.35)
      }
    })
  })
}

/** 49 and 51 with the range over the arch. */
function archway(k: Kit, site: Feature) {
  atFront(k, site, 6, () => {
    // The oldest range stands with its blind gable to the road.
    shell(k, box(-7.4, 0, -7, 10.8), low, 8.3, white, [2])
    const old = { eaves: 8.3, finish: slate, wall: white, over: 0.32, trim: cap }
    roof(k, [-7.4, 0, -7, 10.8], { ...old, ridge: 9.4 }, true)
    for (const [a, b] of [
      [
        [-7.4, -7],
        [0, -7],
      ],
      [
        [0, -7],
        [0, 0],
      ],
      [
        [-7.4, 10.8],
        [-7.4, -7],
      ],
    ] as [[number, number], [number, number]][])
      side(k, a, b, (w) => k.box(w / 2, 3.12, 0.03, w + 0.06, 0.14, 0.07, white))
    side(k, [0, -7], [0, 0], () => {
      sash(k, 2.5, 0.95, 0.9, 1.6)
      houseDoor(k, 5.1, 0.02, blue)
      // Small gable on brackets over the door.
      k.box(5.1, 2.42, 0.3, 1.5, 0.14, 0.6, cap)
      for (const s of [-1, 1]) {
        k.box(5.1 + s * 0.6, 2.18, 0.2, 0.12, 0.36, 0.36, cap)
        k.box(5.1 + s * 0.38, 2.66, 0.32, 0.86, 0.06, 0.66, slate, 0, 0, -s * 0.5)
      }
      for (const x of [2.5, 5.1]) sash(k, x, 3.75, 1, 1.7, blue)
    })
    side(k, [-7.4, 10.8], [-7.4, -7], () => {
      for (const x of [2.2, 5.4, 12.2, 15.4]) sash(k, x, 0.95, 1.05, 1.7, blue)
      for (const x of [2.2, 5.4, 8.8, 12.2, 15.4]) {
        sash(k, x, 3.8, 1.05, 1.65, blue)
        glazed(k, x, 6.7, 0.95, 1, { lights: 3, frame: '#efede6', sill: '' })
      }
      houseDoor(k, 8.8, 0.02, blue)
      for (const s of [-1, 1]) k.box(8.8 + s * 0.72, 1.2, 0.08, 0.2, 2.5, 0.16, cap)
      k.box(8.8, 2.55, 0.14, 1.9, 0.24, 0.34, cap)
    })
    k.at(-3.7, 0, -1.5, Math.PI / 2, () => stack(k, 0, 0, 9, 10.7, brown, 3))

    // 51, three floors under a shallow roof.
    side(k, [0, 0], [4.5, 0], (w) => {
      wall(k, w, low, 8.7, white)
      k.box(w / 2, 3.12, 0.04, w, 0.16, 0.09, white)
      sash(k, 1.2, 0.95, 0.9, 1.5)
      houseDoor(k, 3.05, 0.02, blue, '#efede6', false)
      for (const s of [-1, 1]) k.box(3.05 + s * 0.2, 1.52, 0.075, 0.22, 0.72, 0.012, 'glass:#5b666c')
      sash(k, 1.2, 3.55, 0.95, 1.7)
      sash(k, 3.05, 3.55, 1, 1.6, blue)
      for (const x of [1.2, 3.05]) sash(k, x, 6.55, 0.95, 1.15)
      k.box(4.32, 4.2, 0.07, 0.08, 8.6, 0.09, '#e6e3da')
    })
    side(k, [4.5, 0], [4.5, 4.6], (w) => wall(k, w, 6.3, 8.7, white))
    roof(k, [0, 4.5, 0, 4.6], { ...old, eaves: 8.7, ridge: 9.35, over: 0.22, verge: 0.06 })
    stack(k, 4, -2.3, 8.8, 10.3, brown, 2)
    shell(k, box(0, 4.9, 4.6, 10.8), low, 8.4, white, [0, 3])
    flat(k, [0, 4.9, 4.6, 10.8], 8.4, cap)

    // Two floors under slate. The west end crosses the road on a brown brick pier.
    const [arch, end, head] = [14.3, 21.2, 2.9]
    side(k, [4.5, 0], [end, 0], (w) => {
      wall(k, arch - 4.5, low, 6.4, white)
      wall(k, w, head, 6.4, white, arch - 4.5)
      for (const x of [2.7, 7.4]) for (const y of [0.95, 3.8]) sash(k, x, y, 1.05, 1.55, blue)
      k.rod(9.75, -0.1, 0.07, 9.75, 6.2, 0.07, 0.045, '#1d1e1f', 6)
      k.box((arch - 4.5 + w) / 2, head - 0.16, -0.05, w - arch + 4.5, 0.36, 0.2, brown)
    })
    side(k, [end, 5.1], [4.9, 5.1], (w) => {
      wall(k, end - arch, head, 6.4, white)
      wall(k, w, low, 6.4, white, end - arch)
      for (const x of [9.4, 13]) for (const y of [0.95, 3.8]) sash(k, x, y, 1.05, 1.4)
    })
    side(k, [arch, 0], [arch, 5.1], (w) => wall(k, w, low, head, white))
    side(k, [end, 5.1], [end, 0], (w) => wall(k, w, low, head, white))
    soffit(k, box(arch, end, 0, 5.1), head, '#dedad0')
    for (const v of [0.24, 4.86]) k.box(15.95, (head + low) / 2, -v, 0.46, head - low, 0.46, brown)
    roof(k, [4.5, 21.6, 0, 5.1], { ...old, eaves: 6.4, ridge: 7.85, verge: 0.02 })

    // West wing, with its corner cut off beside the road.
    const ring = [
      [end, -1.7],
      [23.5, -4],
      [27.3, -4],
      [27.3, 6.5],
      [end, 6.5],
    ] as [number, number][]
    shell(k, ring, low, 5.9, white)
    soffit(
      k,
      [
        [end, -4],
        [23.5, -4],
        [end, -1.7],
      ],
      5.72,
      cap
    )
    roof(k, [end, 27.3, -4, 6.5], { ...old, eaves: 5.9, ridge: 7.1 }, true)
    side(k, [23.5, -4], [27.3, -4], (w) => {
      for (const y of [0.95, 3.65]) sash(k, w / 2, y, 1.05, 1.45, blue)
    })
    side(k, [27.3, -4], [27.3, 6.5], () => {
      for (const x of [2.4, 8]) for (const y of [0.95, 3.65]) sash(k, x, y, 1.05, 1.4)
    })
  })
}

/** The garden end of 49 and the first flats of the court. */
function court(k: Kit, site: Feature) {
  const next = site.points[9]
  // The same axes as the front, which lies 4.8 m before the shared wall.
  k.at(next[0], 0, next[1], Math.atan2(3.9, -20.6), () =>
    k.at(7.4, 0, 4.8, 0, () => {
      shell(k, box(-7.4, -1.8, 10.8, 15.5), low, 8, white, [0])
      roof(k, [-7.4, -1.8, 10.8, 15.5], { eaves: 8, ridge: 9, finish: slate, wall: white, trim: cap }, true)
      side(k, [-1.8, 15.5], [-7.4, 15.5], (w) => {
        for (const y of [0.95, 3.8]) sash(k, w / 2, y, 1.6, 1.7)
      })
      shell(k, box(4, 12.3, 10.9, 21.7), low, 5.6, brown)
      flat(k, [4, 12.3, 10.9, 21.7], 5.6, '#d9d5ca')
      for (const [a, b] of [
        [
          [12.3, 10.9],
          [12.3, 21.7],
        ],
        [
          [4, 21.7],
          [4, 10.9],
        ],
      ] as [[number, number], [number, number]][])
        side(k, a, b, () => {
          for (const x of [2, 5.4, 8.8])
            for (const y of [0.9, 3.5]) glazed(k, x, y, 1.7, 1.3, { lights: 2, frame: '#e9e7e0', sill: '' })
        })
    })
  )
}

function* paint(k: Kit) {
  if (k.scope !== 'district') return
  for (const line of cornerWall) {
    // Pale bricks with a red course under the top and a pier at each end.
    gardenWall(k, line, 1.1, gault, course, 0.24)
    yield
    for (const [x, z] of [line[0], line.at(-1)!])
      terrain(k, () => {
        k.box(x, 0.5, z, 0.46, 1.5, 0.46, gault)
        k.box(x, 1.29, z, 0.54, 0.08, 0.54, course)
      })
    yield
  }
  for (const line of hedges) {
    hedge(k, line, 1.5, 0.8, '#86a35f')
    yield
  }
  along(k, paling, 0.16, () => k.box(0, 0.6, 0, 0.07, 1.35, 0.025, '#2a8790'))
  along(k, paling, 4, (size) => {
    for (const y of [0.35, 1]) k.box(0, y, -0.03, size, 0.08, 0.04, '#2a8790')
  })
  yield
  // Bushes under the spruce, before 51 and the arch.
  for (const [x, z, size, tint] of [
    [-990.6, 790.4, 1.5, '#4d6b3b'],
    [-992.2, 793.3, 1.3, '#486737'],
    [-996.4, 791.6, 1.4, '#5a7a3f'],
    [-998.4, 790, 0.9, '#93a354'],
    [-999.8, 791.6, 1.2, '#66803f'],
    [-994, 787.2, 0.9, '#8f9f50'],
    [-997, 787.8, 0.8, '#97a65a'],
    [-1160.4, 738.6, 1.2, '#5e8142'],
    [-1158.4, 742.8, 1.1, '#6d8f45'],
  ] as const) {
    shrub(k, x, z, size, tint)
    yield
  }
}

export default {
  paint,
  homes: {
    w176009012: number2,
    w176008987: number2a,
    w192932272: archway,
    w192932271: court,
  },
} satisfies Place
