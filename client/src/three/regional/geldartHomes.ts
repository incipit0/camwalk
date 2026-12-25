import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  black,
  chimney,
  facade,
  gable,
  glass,
  joinery,
  leanTo,
  patch,
  red,
  slate,
  type Door,
  type Light,
} from './geldartParts'
import type { Place } from './placePainters'
import { pitched, sheet, threshold, walls, type P3 } from './placeParts'

// 135 to 157 Mill Road and the first ten houses of Cavendish Road. The sources
// stand in places/geldartTerrace.ts. Heights are above the floor of each building.
const white = 'paintedStock:#dddbd2',
  cream = 'paintedStock:#dccfa8',
  gault = 'stock:#fff1cf',
  brown = 'stock:#cfc3b0',
  sooty = 'stock:#c4bba8',
  render = 'matte:#d8cba8',
  modern = 'brick:#a59a9a',
  felt = 'matte:#6d6e6b',
  plinth = 'matte:#26272a'

type Face = Parameters<Parameters<typeof walls>[3]>[0]
/** Height of the ground outside a door, for the current wall. */
const ground = (k: Kit, site: Feature, face: Face) => (x: number) => threshold(k, site, face, x)

/** Slate roof with its ridge along one front, and whatever stands on it. */
function roof(
  k: Kit,
  site: Feature,
  front: number,
  spec: {
    eaves: number
    ridge: number
    wall: string
    finish?: string
    trim?: string
    verge?: number
    back?: number
  },
  extra?: () => void
) {
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => site.points[(front + i) % 4])
  const { back = 0, finish = slate, verge = 0, trim = '#d9d5ca' } = spec,
    yaw = yawOf(a, b)
  k.at(
    (a[0] + b[0] + c[0] + d[0]) / 4 - (Math.sin(yaw) * back) / 2,
    0,
    (a[1] + b[1] + c[1] + d[1]) / 4 - (Math.cos(yaw) * back) / 2,
    yaw,
    () => {
      pitched(k, {
        ...spec,
        w: length(a, b) / 2,
        d: (length(b, c) - back) / 2,
        finish,
        verge,
        trim,
        over: 0.16,
      })
      extra?.()
    }
  )
}
/** Stack on a party wall, with its long side across the ridge. */
const across = (k: Kit, x: number, ...rest: [Vec2, Vec2, string, number, string?, number?]) =>
  k.at(x, 0, 0, Math.PI / 2, () => chimney(k, 0, 0, ...rest))

const sash = (x: number, sill: number, w = 0.85, h = 1.45): Light => ({ x, sill, w, h })
/** Rear or side wall in one finish. */
function plain(k: Kit, w: number, base: number, top: number, finish: string, lights: Light[] = []) {
  facade(k, [-w / 2, w / 2], [base, top], finish, lights)
}
const downpipe = (k: Kit, x: number, top: number, foot = 0) =>
  k.box(x, (top + foot) / 2, 0.06, 0.08, top - foot, 0.08, black)

/** 135 and 137, cream over the whole front. */
function creamPair(k: Kit, site: Feature) {
  const eaves = 5.68
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face
    if (i === 0) return
    if (i !== 3) {
      const rear = i === 1 ? [-3.4, -1.2, 1.2, 3.4].map((x) => sash(x, 3.3, 0.8, 1.3)) : []
      return plain(k, w, base, eaves, sooty, rear)
    }
    const doors: Door[] = [
        { x: -3.85, w: 0.85, h: 2.2, paint: '#25282a', fan: true },
        { x: 0.75, w: 0.85, h: 2.2, paint: '#8fa3ad', fan: true },
      ],
      lights = [-2.1, 2.6].flatMap((x) => [sash(x, 0.95, 1, 1.5), sash(x + 0.25, 3.45), sash(x - 1.45, 3.45)])
    facade(k, [-w / 2, w / 2], [base, eaves], cream, lights, doors, ground(k, site, face))
    downpipe(k, 0, eaves)
  })
  roof(k, site, 3, { eaves, ridge: 7.28, wall: sooty }, () =>
    across(k, 0, [1.35, 0.85], [6.7, 8.7], 'stock:#a89c8a', 3, undefined, 2)
  )
}

/** 139. A flat-roofed shop fills the front, two metres before the cottage. */
function sushiBox(k: Kit, site: Feature) {
  const eaves = 5.72,
    deep = 2.01,
    top = 3.12
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face
    if (i === 1) return plain(k, w, base, eaves, sooty, [sash(0.6, 3.3, 0.9, 1.3)])
    if (i !== 3) {
      // Return of the shop, at the end of each party wall that meets the street
      const x = (i ? 1 : -1) * (w / 2 - deep / 2)
      patch(k, [x - deep / 2, x + deep / 2], [base, top], render)
      k.box(x, 0.28, 0.012, deep, 0.5, 0.04, plinth)
      k.box(x, top + 0.03, -0.06, deep + 0.1, 0.1, 0.24, black)
      return
    }
    const l = -w / 2,
      r = w / 2,
      door = l + 0.72,
      window = 0.72
    facade(
      k,
      [l, r],
      [base, top],
      render,
      [{ x: window, sill: 0.9, w: 1.8, h: 1.75, head: '', casement: '#2b2e30', lights: 1 }],
      [{ x: door, w: 0.85, h: 2.35, paint: '#1d1f21', glazed: true, head: '' }],
      ground(k, site, face)
    )
    k.box((door + 0.45 + r) / 2, 0.3, 0.012, r - door - 0.45, 0.52, 0.04, plinth)
    k.box(0, top + 0.03, -0.06, w + 0.1, 0.1, 0.24, black)
    k.box(window, 2.44, -0.03, 1.66, 0.36, 0.02, '#d9762c')
    k.sign(window, 2.44, -0.018, 1.6, 0.3, 'OHAYO SUSHI', '#d9762c', '#fbf3e4', 0, {
      font: 'Arial,sans-serif',
      height: 0.62,
      border: false,
    })
    sheet(
      k,
      [
        [l, top, 0],
        [r, top, 0],
        [r, top, -deep],
        [l, top, -deep],
      ],
      felt
    )
    k.at(0, 0, -deep, 0, () => plain(k, w, top, eaves, white, [sash(-1.1, 3.7), sash(1.1, 3.7)]))
  })
  roof(k, site, 3, { eaves, ridge: 7.32, wall: white, back: deep, trim: joinery })
}

/** 141 with its slate porch, and 143. */
function porchPair(k: Kit, site: Feature) {
  const eaves = 5.6
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face
    if (i === 2) return
    if (i !== 3) {
      const rear = i === 1 ? [-3.4, -1.3, 1.3, 3.4].map((x) => sash(x, 3.2, 0.8, 1.3)) : []
      return plain(k, w, base, eaves, i ? sooty : gault, rear)
    }
    const l = -w / 2,
      r = w / 2,
      step = ground(k, site, face)
    const upper = (x: number): Light => ({ x, sill: 3.55, w: 1, h: 1.35, head: '', casement: joinery })
    facade(k, [l, 0], [base, eaves], 'matte:#dddbd2', [
      { x: l + 1.05, sill: 0.95, w: 1.2, h: 1.25, head: '', casement: joinery },
      upper(l + 1.25),
      upper(l + 3.45),
    ])
    facade(k, [0, r], [2.95, eaves], cream, [sash(1.35, 3.4), sash(3.55, 3.4)])
    facade(
      k,
      [0, r],
      [base, 2.95],
      white,
      [sash(3.2, 0.9, 1.2, 1.4)],
      [{ x: 1.15, w: 0.88, h: 2.2, paint: '#5f8f8c', fan: true }],
      step
    )
    // Lean-to: an open side, then a small lobby with the door
    leanTo(k, [l + 0.02, l + 3.35], [0, 1.2], [3.15, 2.45], slate)
    k.box(l + 0.1, (base + 2.4) / 2, 1.08, 0.1, 2.4 - base, 0.1, joinery)
    k.at(l + 2.65, 0, 1.05, 0, () =>
      facade(
        k,
        [-0.66, 0.66],
        [base, 2.42],
        white,
        [],
        [{ x: 0, w: 0.86, h: 2.05, paint: '#e9e7df', glazed: true, head: '' }],
        () => step(l + 2.65)
      )
    )
    for (const [x, turn] of [
      [l + 1.99, -Math.PI / 2],
      [l + 3.31, Math.PI / 2],
    ])
      k.at(x, 0, 0.525, turn, () => {
        // The top follows the slates down towards the street.
        const finish = turn > 0 ? 'stock:#e9cfb4' : white,
          [left, right] = turn > 0 ? [2.48, 3.08] : [3.08, 2.48]
        k.tri([-0.525, base, 0], [0.525, base, 0], [0.525, right, 0], finish)
        k.tri([-0.525, base, 0], [0.525, right, 0], [-0.525, left, 0], finish)
      })
    downpipe(k, 0, eaves)
  })
  roof(k, site, 3, { eaves, ridge: 7.2, wall: sooty }, () =>
    across(k, 0, [1.4, 0.85], [6.6, 8.8], 'stock:#b3a793', 3, undefined, 2)
  )
}

const geldart: { wall: string; door: string }[] = [
  { wall: cream, door: '#22305c' },
  { wall: gault, door: '#e6e4dc' },
  { wall: white, door: '#9c2f2c' },
  { wall: gault, door: '#25282a' },
  { wall: gault, door: '#a9ab8e' },
  { wall: brown, door: '#5a3c2a' },
]
/** Six houses with white bays under one slate roof across all the doors. */
function geldartTerrace(k: Kit, site: Feature) {
  const eaves = 5.95,
    ridge = 7.55
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face
    if (i === 0) {
      // The blank gable behind the Romsey R
      patch(k, [-w / 2, w / 2], [base, eaves], gault)
      k.at(0, 0, 0.012, 0, () => gable(k, w / 2, eaves, ridge, gault))
      k.box(-w / 2 + 0.03, eaves / 2, 0.02, 0.1, eaves, 0.1, black)
      return
    }
    if (i === 2) return plain(k, w, base, eaves, sooty)
    const pitch = w / 6
    if (i === 1) {
      const lights = geldart.map((_, j) => sash((j - 2.5) * pitch + (j % 2 ? 1 : -1), 3.4, 0.85, 1.35))
      plain(k, w, base, eaves, sooty, lights)
      // Two rear wings show over the old wall. X runs from the gable here.
      for (const j of [0, 2]) {
        const l = (j - 3) * pitch + 1.9,
          r = l + 2.9,
          d = 4.1
        for (const [x, z, turn, wide] of [
          [l, d / 2, -Math.PI / 2, d],
          [r, d / 2, Math.PI / 2, d],
          [(l + r) / 2, d, 0, r - l],
        ])
          k.at(x, 0, z, turn, () =>
            plain(
              k,
              wide,
              base,
              4.5,
              sooty,
              turn > 0 ? [] : [sash(0.5, 2.9, 0.8, 1.2), sash(-0.4, 0.9, 1, 1.2)]
            )
          )
        k.at((l + r) / 2, 0, d / 2, Math.PI / 2, () =>
          pitched(k, {
            w: d / 2,
            d: (r - l) / 2,
            eaves: 4.5,
            ridge: 5.3,
            finish: slate,
            wall: sooty,
            over: 0.1,
            verge: 0.03,
            trim: '#d9d5ca',
          })
        )
      }
      return
    }
    const step = ground(k, site, face)
    geldart.forEach(({ wall, door }, j) => {
      const c = (j - 2.5) * pitch,
        s = j % 2 ? 1 : -1,
        bay = c + s * 1.2
      facade(
        k,
        [c - pitch / 2, c + pitch / 2],
        [base, eaves],
        wall,
        [sash(c - 0.95, 3.8, 0.76), sash(c + 0.95, 3.8, 0.76)],
        [{ x: c - s * 1.25, w: 0.88, h: 2.25, paint: door, fan: true, head: '' }],
        step
      )
      // Square bay: three tall lights between white posts
      const foot = step(bay) - 0.06
      k.box(bay, (foot + 0.72) / 2, 0.37, 1.9, 0.72 - foot, 0.74, white)
      k.box(bay, 0.75, 0.38, 2, 0.07, 0.82, joinery)
      k.box(bay, 1.72, 0.36, 1.78, 1.88, 0.66, glass)
      for (const u of [-0.9, -0.32, 0.32, 0.9]) k.box(bay + u, 1.72, 0.69, 0.13, 1.9, 0.1, joinery)
      for (const u of [-1, 1]) k.box(bay + u * 0.9, 1.72, 0.06, 0.1, 1.9, 0.12, joinery)
      k.box(bay, 2.3, 0.7, 1.9, 0.07, 0.07, joinery)
      k.box(bay, 2.76, 0.37, 1.94, 0.24, 0.76, joinery)
      if (j) downpipe(k, c - pitch / 2, eaves, 3.4)
    })
    leanTo(k, [-w / 2, w / 2], [0, 0.98], [3.46, 2.94], slate)
    for (let j = 0; j <= 6; j++)
      k.box((j - 3) * pitch, 3.22, 0.49, 0.07, 0.09, 1.1, '#8d8f92', Math.atan2(0.52, 0.98))
  })
  roof(k, site, 3, { eaves, ridge, wall: gault, trim: '#3a3a3a' }, () => {
    const half = length(site.points[3], site.points[0]) / 2
    across(k, half / 3, [1.15, 0.7], [7, 8.85], 'stock:#b9ad97', 2)
    across(k, -half / 3, [1.15, 0.7], [7, 8.75], 'stock:#a89c8a', 3)
    across(k, half - 0.35, [2, 0.65], [6.6, 9.35], 'stock:#d8c8a4', 4, red)
  })
}

/** 157, a small brick block of about 1990 with its corner cut away for the door. */
function hairdresser(k: Kit, site: Feature) {
  const eaves = 4.75,
    cut = 1.35,
    head = 2.35,
    trim = '#3b322c'
  const slim = (x: number, sill: number, w: number, h: number, lights = 2): Light => ({
    x,
    sill,
    w,
    h,
    lights,
    head: '',
    casement: trim,
  })
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face,
      [l, r] = [-w / 2, w / 2]
    if (i === 1 || i === 2) return plain(k, w, base, eaves, modern, i === 2 ? [slim(1.5, 3.1, 1.1, 1)] : [])
    // The entrance takes the south-east corner of both fronts.
    const [a, b] = i ? [l, r - cut] : [l + cut, r]
    facade(
      k,
      [a, b],
      [base, head],
      modern,
      i ? [slim(-1.2, 0.75, 1, 1.35, 3)] : [-2.6, -0.4, 1.8, 3.6].map((x) => slim(x, 0.7, 0.62, 1.5, 1))
    )
    facade(k, [l, r], [head, eaves], modern, i ? [] : [-3.2, 0.2, 3.4].map((x) => slim(x, 3.05, 1.1, 1.05)))
    const pier = i ? r - 0.18 : l + 0.18
    k.box(pier, (base + head) / 2, -0.18, 0.36, head - base, 0.36, modern)
    if (!i) return
    k.box(-0.15, 3.35, 0.03, 1.35, 1.2, 0.06, '#17181a')
    k.box(0.75, 2.62, 0.02, 1.1, 0.16, 0.03, '#efece2')
    k.sign(0.75, 2.62, 0.037, 1.06, 0.13, '157 MILL ROAD', '#efece2', '#23262a', 0, {
      font: 'Arial,sans-serif',
      height: 0.66,
      border: false,
    })
    k.at(r - cut / 2, 0, -cut, 0, () => {
      patch(k, [-cut / 2, cut / 2], [base, head], modern)
      k.box(0, base + 1.2, 0.04, 0.96, 2.3, 0.06, trim)
      k.box(0, base + 1.3, 0.075, 0.74, 1.9, 0.02, glass)
      sheet(
        k,
        [
          [-cut / 2, head, 0],
          [cut / 2, head, 0],
          [cut / 2, head, cut],
          [-cut / 2, head, cut],
        ],
        joinery
      )
      sheet(
        k,
        [
          [-cut / 2, base + 0.1, cut],
          [cut / 2, base + 0.1, cut],
          [cut / 2, base + 0.1, 0],
          [-cut / 2, base + 0.1, 0],
        ],
        'flags:#cfc8ba'
      )
    })
    k.at(r - cut, 0, -cut / 2, Math.PI / 2, () => patch(k, [-cut / 2, cut / 2], [base, head], modern))
  })
  roof(k, site, 0, { eaves, ridge: 5.85, wall: modern, finish: 'slate:#8c7a70', trim, verge: 0.12 })
}

const cavendish: { wall: string; door: string; two?: boolean }[] = [
  { wall: 'paintedStock:#dfd3b2', door: '#22305c', two: true },
  { wall: 'paintedStock:#dfb99c', door: '#e6e4dc' },
  { wall: 'paintedStock:#b7c0d6', door: '#8fa3ad', two: true },
  { wall: 'paintedStock:#dccfa8', door: '#25282a' },
  { wall: gault, door: '#9c2f2c', two: true },
  { wall: brown, door: '#5f8f8c' },
  { wall: gault, door: '#25282a', two: true },
  { wall: brown, door: '#e6e4dc' },
  { wall: gault, door: '#22305c' },
  { wall: brown, door: '#a9ab8e', two: true },
]
/** Half round head of a door in white, with a glass fan. */
function roundHead(k: Kit, x: number, y: number) {
  for (const [r, z, finish] of [
    [0.58, 0.02, joinery],
    [0.4, 0.032, glass],
  ] as const)
    for (let i = 0; i < 6; i++) {
      const at = (j: number): P3 => [
        x + r * Math.cos((j * Math.PI) / 6),
        y + r * Math.sin((j * Math.PI) / 6),
        z,
      ]
      k.tri([x, y, z], at(i), at(i + 1), finish)
    }
}
/** Ten houses on the footway. The rear slopes run on down over the kitchens. */
function cavendishTerrace(k: Kit, site: Feature) {
  const eaves = 5.55,
    rear = 4.35,
    crest = 3.3
  const n = cavendish.length,
    // The survey shows a higher ridge over the northern half.
    ridges: Vec2 = [7, 7.5]
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face
    if (i === 2) return plain(k, w, base, rear, sooty)
    if (i) {
      const s = i === 3 ? 1 : -1,
        finish = i === 3 ? 'matte:#e3dcc6' : sooty,
        front = (s * w) / 2,
        top = ridges[i === 3 ? 0 : 1]
      // Profile from the rear eaves over the ridge to the front
      const [a, b, c]: P3[] = [
        [-front, rear, 0],
        [front, eaves, 0],
        [front - s * crest, top, 0],
      ]
      patch(k, [-w / 2, w / 2], [base, rear], finish)
      const corner: P3 = [front, rear, 0]
      if (s > 0) {
        k.tri(a, corner, b, finish)
        k.tri(a, b, c, finish)
        k.box(-0.6, 4.9, 0.01, 0.6, 0.8, 0.05, joinery)
        k.box(-0.6, 4.9, 0.03, 0.46, 0.66, 0.03, glass)
      } else {
        k.tri(corner, a, b, finish)
        k.tri(b, a, c, finish)
      }
      return
    }
    const pitch = w / n,
      step = ground(k, site, face)
    cavendish.forEach(({ wall, door, two }, j) => {
      const c = (j + 0.5) * pitch - w / 2,
        s = j % 2 ? -1 : 1,
        arched = j > 4
      const lights = [sash(c - s * 0.75, 0.9, 1, 1.55), sash(c - s * (two ? 1.1 : 0.75), 3.55, 0.85, 1.4)]
      if (two) lights.push(sash(c + s * 1.1, 3.55, 0.85, 1.4))
      facade(
        k,
        [c - pitch / 2, c + pitch / 2],
        [base, eaves],
        wall,
        lights,
        [{ x: c + s * 1.6, w: 0.85, h: 2.25, paint: door, fan: !arched, head: arched ? '' : undefined }],
        step
      )
      if (arched) roundHead(k, c + s * 1.6, step(c + s * 1.6) + 2.34)
      if (j % 2) downpipe(k, c - pitch / 2, eaves)
    })
    // Roof in two lengths, then the stacks
    const half = w / 2,
      depth = length(site.points[1], site.points[2]),
      out = 0.16
    for (const [l, r, top] of [
      [-half, 0, ridges[0]],
      [0, half, ridges[1]],
    ]) {
      const fall = (top - eaves) / crest,
        away = (top - rear) / (depth - crest)
      sheet(
        k,
        [
          [l, eaves - fall * out, out],
          [r, eaves - fall * out, out],
          [r, top, -crest],
          [l, top, -crest],
        ],
        slate
      )
      sheet(
        k,
        [
          [r, rear - away * out, -depth - out],
          [l, rear - away * out, -depth - out],
          [l, top, -crest],
          [r, top, -crest],
        ],
        slate
      )
      k.rod(l, top + 0.02, -crest, r, top + 0.02, -crest, 0.085, slate, 5)
    }
    k.tri([0, eaves, 0], [0, ridges[1], -crest], [0, rear, -depth], sooty, [
      [0, eaves],
      [-crest, ridges[1]],
      [-depth, rear],
    ])
    k.box(0, eaves - 0.09, 0.17, w, 0.12, 0.12, black)
    k.box(0, eaves - 0.12, 0.05, w, 0.16, 0.14, '#d9d5ca')
    k.box(0, rear - 0.11, -depth - 0.17, w, 0.12, 0.12, black)
    for (let j = 0; j <= n; j += 2) {
      const x = Math.max(-half + 0.31, Math.min(half - 0.31, j * pitch - half)),
        top = ridges[j > n / 2 ? 1 : 0]
      k.at(x, 0, -crest, Math.PI / 2, () =>
        chimney(k, 0, 0, [1.4, 0.62], [top - 0.7, top + 1.4], 'stock:#b3a68e', 4, j % 4 ? undefined : red)
      )
    }
  })
}

export const geldartHomes: NonNullable<Place['homes']> = {
  w133964148: creamPair,
  w133964147: sushiBox,
  w133964151: porchPair,
  w133964153: geldartTerrace,
  w133494119: hairdresser,
  w133495054: cavendishTerrace,
}
