import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { rigid, terrain, type Kit } from '../kit'
import { coat, dim } from './homeFinish'
import { paintWall } from './homeFronts'
import { homePlans, type HomePlan } from './homePlan'
import { frontRails, garage16, terracePiers } from './millVineryEdges'
import { climber } from './newnhamPlanting'
import { openings } from './suburbanHome'
import { brickPier } from './vineryRoadside'
import { alongEdge, box, hole, panel, shaded, sheet, sheetOf } from './vineryWork'

// Details of single homes near Mill Road which the street files cannot say.
// Everything is drawn in the frame of its home: X is U and Z is minus V.

const buff = coat('gault:#c4b08a'),
  stone = '#dcd5c5'

const planOf = (id: string, i = 0) => homePlans.get(id)![i]
function inHome(k: Kit, { frame }: HomePlan, paint: () => void) {
  k.at(frame.x, 0, frame.z, Math.atan2(-frame.dz, frame.dx), paint)
}
/** On the walls of a home, over its own floor level. */
function onWalls(k: Kit, plan: HomePlan, paint: () => void) {
  rigid(k, plan.datum || foundationLevel(plan.site), () => inHome(k, plan, paint))
}

// 18 to 34. A buff dwarf wall with a pale coping under the railings and a
// capped pier at every opening.
// https://www.geograph.org.uk/photo/7278213 (9 September 2022)
// https://www.geograph.org.uk/photo/7086714 (3 February 2022)
function terraceFronts(k: Kit) {
  const plans = new Set(terracePiers.map((p) => p.plan))
  for (const plan of plans)
    terrain(k, () =>
      inHome(k, plan, () => {
        for (const { a, b } of frontRails(plan)) {
          const long = b[0] - a[0],
            yaw = Math.atan2(b[1] - a[1], long)
          k.at((a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2, yaw, () =>
            rigid(k, k.ground(0, 0), () => {
              for (const turn of [0, Math.PI])
                k.at(0, 0, 0, turn, () => panel(k, -long / 2, long / 2, -0.12, 0.44, 0.11, buff))
              k.box(0, 0.465, 0, long, 0.06, 0.3, stone)
            })
          )
        }
      })
    )
  for (const { plan, at } of terracePiers)
    terrain(k, () =>
      inHome(k, plan, () =>
        k.at(at[0], 0, -at[1], 0, () =>
          rigid(k, k.ground(0, 0), () =>
            brickPier(k, 0.34, 1.22, buff, { tint: stone, out: 0.06, point: 0.12 })
          )
        )
      )
    )
}

// Garage of 16. Red brick with a shaped parapet, a soldier course over a dark
// beam and three timber leaves, two with small panes.
// https://www.geograph.org.uk/photo/6972880 (25 September 2021)
// https://www.geograph.org.uk/photo/6793201 (1 April 2021)
function garage(k: Kit) {
  const plan = planOf('w430553237')
  const red = coat('brick:#93543f'),
    dark = 'brick:#6e4a3d'
  const left = garage16.jambs[0].u[0],
    [d0, d1] = garage16.doors.u,
    head = garage16.doors.high
  const front = garage16.jambs[0].v[0]
  // The paving of the drive runs on to these doors.
  terrain(k, () =>
    inHome(k, plan, () =>
      k.convexGround(
        box([left + 0.05, 0.02], [-7.85, front]).map(([u, v]): Vec2 => [u, -v]),
        -0.015,
        'herringbone:#b9a493'
      )
    )
  )
  onWalls(k, plan, () => {
    const wide = -left
    const top: Vec2[] = [
      [0, 2.92],
      [0.18, 2.92],
      [0.42, 2.8],
      [wide - 0.55, 2.8],
      [wide - 0.28, 2.95],
      [wide, 2.95],
    ]
    alongEdge(k, [left, front], [0, front], (w) => {
      const x = (d0 + d1) / 2 - left,
        open = d1 - d0
      paintWall(k, {
        w,
        base: -0.25,
        tops: top,
        holes: [hole(x, open, -0.25, head, 0.12)],
        paint: () => red,
        phase: 0,
      })
      // Soldier course, one brick each, between the beam and the parapet.
      const count = Math.round(w / 0.0755)
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * (w / count)
        k.box(
          u,
          head + 0.265,
          0.004,
          w / count - 0.012,
          0.215,
          0.03,
          ['#9a5743', '#8c4c3a', '#a3604a'][(i * 5) % 3]
        )
      }
      k.box(w / 2, head + 0.075, 0.02, w - 0.06, 0.16, 0.07, '#2c2927')
      // Brick on edge along the parapet, dark with age.
      for (let i = 1; i < top.length; i++) {
        const [a, b] = [top[i - 1], top[i]]
        k.box(
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2 + 0.03,
          -0.11,
          Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02,
          0.1,
          0.27,
          dark,
          0,
          0,
          Math.atan2(b[1] - a[1], b[0] - a[0])
        )
      }
      const back = top.map(([x, y]): Vec2 => [x, y]).reverse()
      sheetOf(k, [[0, 2.3], [w, 2.3], ...back], -0.22, shaded(red, 0.8), 0, true)
      // Doors. The leaf beside the house is plain boarding.
      const leaf = open / 3,
        z = -0.12
      const brown = '#77513a'
      for (let i = 0; i < 3; i++) {
        const c = x - open / 2 + (i + 0.5) * leaf
        const tone = i === 2 ? '#6a432f' : brown
        k.box(c, head / 2 - 0.02, z - 0.02, leaf - 0.012, head - 0.03, 0.05, tone)
        const boards = 6
        for (let j = 1; j < boards; j++) {
          const u = c - leaf / 2 + (j * leaf) / boards
          sheet(k, u - 0.004, u + 0.004, 0.05, i === 2 ? head - 0.1 : 1.2, z + 0.007, dim(tone, 0.6))
        }
        if (i === 2) {
          for (const y of [0.3, 1.75]) k.box(c, y, z + 0.012, leaf - 0.06, 0.035, 0.012, '#2b2725')
          continue
        }
        for (const y of [1.25, head - 0.1]) k.box(c, y, z + 0.014, leaf - 0.02, 0.1, 0.02, dim(tone, 0.92))
        for (const s of [-1, 1])
          k.box(c + s * (leaf / 2 - 0.05), head / 2, z + 0.014, 0.08, head - 0.1, 0.02, dim(tone, 1.05))
        const [low, high] = [1.33, head - 0.17]
        sheet(k, c - leaf / 2 + 0.09, c + leaf / 2 - 0.09, low, high, z + 0.012, 'glass:#59646a')
        for (const s of [-1, 1])
          k.box(c + (s * (leaf - 0.18)) / 6, (low + high) / 2, z + 0.02, 0.022, high - low, 0.016, tone)
        k.box(c, (low + high) / 2, z + 0.02, leaf - 0.18, 0.022, 0.016, tone)
      }
    })
    alongEdge(k, [left, 0.8], [left, front], (w) => panel(k, 0, w, -0.25, 2.92, 0, red))
  })
}

// Ivy over No. 4 and the near end of No. 2 as far as the first windows.
// https://www.geograph.org.uk/photo/6944679 (26 August 2021)
function ivy(k: Kit) {
  const tints = ['#7f9f62', '#6d8d54', '#8fae6d', '#5f7e4b']
  for (const [id, seed, to] of [
    ['w430553370', 41, 5.12],
    ['w134016455', 43, 2.3],
  ] as const) {
    const plan = planOf(id)
    const edge = plan.main.edges.find((e) => e.face === 'front')!
    const holes = openings(plan, plan.main, edge).map(
      ({ x, w, low, top }): [number, number, number, number] => [
        x - w / 2 - 0.1,
        x + w / 2 + 0.1,
        low - 0.14,
        top + (low < 0.5 ? 0.12 : 0.2),
      ]
    )
    onWalls(k, plan, () =>
      climber(
        k,
        seed,
        [0.02, to],
        (x) => (id === 'w430553370' ? 5.85 : 5.8 - 1.1 * (x / to) ** 2) + 0.12 * Math.sin(x * 4.1 + seed),
        holes,
        tints,
        { density: 72, size: 0.5, foot: 0.1 }
      )
    )
  }
}

// 318 Mill Road, on the corner of Suez Road: keystone over the door and the
// street plates. The plate on the side stands at the height of the other one.
// https://www.geograph.org.uk/photo/6927544 (3 October 2020)
function corner318(k: Kit) {
  const plan = planOf('w132815649', 8)
  const front = plan.main.edges.find((e) => e.face === 'front')!
  const door = openings(plan, plan.main, front).find((o) => o.kind === 'round')!
  const plate = {
    font: 'Georgia,serif',
    weight: 700,
    height: 0.72,
    border: true,
    pixelsPerMetre: 420,
  }
  onWalls(k, plan, () => {
    const y = door.top - 0.03,
      z = 0.055
    const key: Vec2[] = [
      [-0.075, y],
      [0.075, y],
      [0.13, y + 0.37],
      [-0.13, y + 0.37],
    ]
    k.at(door.x, 0, 0, 0, () => {
      sheetOf(k, key, z, coat('render:#eceae2'))
      for (const [a, b] of [
        [key[1], key[2]],
        [key[2], key[3]],
        [key[3], key[0]],
      ]) {
        k.tri([a[0], a[1], z], [a[0], a[1], 0], [b[0], b[1], 0], '#d9d6cc')
        k.tri([a[0], a[1], z], [b[0], b[1], 0], [b[0], b[1], z], '#d9d6cc')
      }
    })
    k.sign(door.x + 0.02, y + 0.62, 0.012, 0.92, 0.18, 'MILL ROAD', '#efede4', '#24211f', 0, plate)
    k.at(front.q[0], 0, 0, Math.PI / 2, () =>
      k.sign(0.62, y + 0.6, 0.012, 0.92, 0.18, 'SUEZ ROAD', '#efede4', '#24211f', 0, plate)
    )
  })
}

// Paving from the lanes to the doors of 22 and 24 in the new court, and the
// door of 24. No photograph shows them. Both places are estimates.
function court(k: Kit) {
  const [near, far] = [planOf('w968252344'), planOf('w988132340')]
  const pave = (plan: HomePlan, u: Vec2, v: Vec2) =>
    terrain(k, () =>
      inHome(k, plan, () =>
        k.convexGround(
          box(u, v).map(([x, y]): Vec2 => [x, -y]),
          -0.016,
          'herringbone:#b9a493'
        )
      )
    )
  pave(near, [0.45, 1.45], [-3.9, -0.02])
  // The garages leave the west end of the wall towards the court free.
  const at = 1.08
  const rear = far.main.edges.find((e) => e.face === 'rear')!
  pave(far, [at - 0.5, at + 0.5], [rear.q[1], rear.q[1] + 3.6])
  onWalls(k, far, () =>
    alongEdge(k, rear.p, rear.q, (w) =>
      k.at(w - at, 0, 0, 0, () => {
        const grey = '#92958f'
        k.box(0, 0.05, 0.16, 1.16, 0.14, 0.34, stone)
        k.box(0, 1.31, 0.012, 1.02, 2.42, 0.05, '#a3a49d')
        k.box(0, 1.14, 0.032, 0.86, 2, 0.04, grey)
        k.box(0, 2.33, 0.034, 0.84, 0.26, 0.012, 'glass:#4e5a62')
        for (const s of [-1, 1]) {
          k.box(s * 0.2, 1.55, 0.054, 0.2, 0.74, 0.008, 'glass:#4e5a62')
          k.box(s * 0.2, 0.6, 0.054, 0.26, 0.6, 0.008, dim(grey, 0.93))
        }
        k.box(-0.36, 1.12, 0.07, 0.03, 0.14, 0.04, 'metal:#c9c7bd')
        k.box(0, 2.64, 0.006, 1.24, 0.2, 0.04, 'render:#d8cbb0')
      })
    )
  )
}

export function vineryTerraces(k: Kit) {
  terraceFronts(k)
  garage(k)
  ivy(k)
  corner318(k)
  court(k)
}
