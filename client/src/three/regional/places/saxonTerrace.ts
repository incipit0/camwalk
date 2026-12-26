import { rigid, terrain, type Kit } from '../../kit'
import { coat, face, type Point } from '../homeFinish'
import { homePlans, longest, type HomePlan } from '../homePlan'
import { stainedGlass } from '../homeVilla'
import type { Place } from '../placePainters'
import { openings } from '../suburbanHome'

// Two Dutch gables in the Riverside appraisal, March 2012, pp.17,21,46.
// The listed local details of 1–15 Saxon Road include the datestone,
// triangular drip, paired lights with stone columns and blue brick copings.
// Profiles, colours and the widths of the two centrepieces are estimated.
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf

const terrace = [
  'w67562918',
  'w67562858',
  'w67562896',
  'w67562934',
  'w67562872',
  'w67562912',
  'w67562852',
  'w67562888',
]
const stone = '#d6cebb'
const edge = '#e8e0cb'

// A limestone column and returned drip on the actual pair of lower sashes.
function dress(k: Kit, home: HomePlan) {
  const front = longest(home.main, 'front')
  if (!front) return
  const sash = openings(home, home.main, front).find((o) => o.kind === 'window' && o.low < 2 && o.lights === 2)
  if (!sash) return
  const { low, top, w } = sash
  const x = front.p[0] + sash.x
  k.box(x, (low + top) / 2, -0.027, 0.155, top - low, 0.22, stone)
  k.box(x, low + 0.088, 0.005, 0.208, 0.176, 0.222, edge)
  k.box(x, low + 0.197, 0.008, 0.187, 0.045, 0.21, stone)
  k.box(x, top - 0.128, 0.014, 0.206, 0.058, 0.218, edge)
  k.box(x, top - 0.05, 0.012, 0.25, 0.1, 0.254, stone)
  k.box(x, top + 0.13, 0.067, w + 0.27, 0.082, 0.182, edge)
  k.box(x, top + 0.075, 0.075, w + 0.235, 0.043, 0.126, stone)
  for (const end of [-1, 1]) {
    const u = x + end * (w / 2 + 0.105)
    k.box(u, top + 0.024, 0.067, 0.066, 0.184, 0.182, edge)
    k.box(u + end * 0.021, top - 0.065, 0.064, 0.116, 0.062, 0.185, stone)
  }
}

// The raised parapet is a shell with dressed copings on its shoulders.
// Profile points run up one side as fractions of half span and rise.
function gable(k: Kit, home: HomePlan, saxon: boolean) {
  const half = saxon ? 2.46 : home.wide * 0.46
  const rise = home.ridge - home.eaves + (saxon ? 0.52 : 0.43)
  const masonry = coat(home.options.wall ?? 'gault')
  const trace: [number, number][] = [
    [1, 0],
    [1, 0.14],
    [0.94, 0.14],
    [0.94, 0.24],
    [0.83, 0.265],
    [0.745, 0.304],
    [0.679, 0.362],
    [0.628, 0.433],
    [0.594, 0.523],
    [0.547, 0.578],
    [0.473, 0.61],
    [0.413, 0.62],
    [0.413, 0.77],
    [0.46, 0.77],
    [0.46, 0.803],
    [0, 1],
  ]
  const profile = trace.map(([u, v]) => [half * u, rise * v] as [number, number])
  const front = 0.269,
    back = -0.12
  function span(a: number, b: number, y: number, t: number) {
    const band: Point[] = [
      [-a, y, front],
      [a, y, front],
      [b, t, front],
    ]
    if (b > 0) band.push([-b, t, front])
    face(
      k,
      band,
      masonry,
      band.map(([x, h]) => [x, h + home.eaves])
    )
    const reverse = band
      .slice()
      .reverse()
      .map(([x, h]): Point => [x, h, back])
    face(
      k,
      reverse,
      masonry,
      reverse.map(([x, h]) => [-x, h + home.eaves])
    )
  }
  // The short transverse slate ridge dies into the main slope.
  const high = 0.73 * rise
  const run = (home.depth * 0.5 * high) / (home.ridge - home.eaves)
  for (const side of [-1, 1]) {
    const slope: Point[] = [
      [side * half * 0.88, -0.03, 0.03],
      [0, high, 0.03],
      [0, high, -run],
    ]
    if (side > 0) slope.reverse()
    face(
      k,
      slope,
      coat('slate:#555961'),
      slope.map(([x, , z]) => [-z, -Math.abs(x)])
    )
  }
  k.rod(0, high, -0.05, 0, high, -run, 0.067, '#646365', 8)

  for (let i = 1; i < profile.length; i++) {
    const [a, y] = profile[i - 1],
      [b, t] = profile[i]
    if (t > y) span(a, b, y, t)
    for (const s of [-1, 1]) {
      const rim: Point[] = [
        [s * a, y, front],
        [s * a, y, back],
        [s * b, t, back],
        [s * b, t, front],
      ]
      if (s < 0) rim.reverse()
      face(
        k,
        rim,
        masonry,
        rim.map(([, h, z]) => [z, h + home.eaves])
      )
      const angle = Math.atan2(t - y, s * (b - a))
      k.box(
        (s * (a + b)) / 2,
        (y + t) / 2,
        0.074,
        Math.hypot(b - a, t - y) + 0.036,
        0.109,
        0.452,
        stone,
        0,
        0,
        angle
      )
    }
  }
  k.box(0, -0.082, 0.084, 2 * half, 0.188, 0.371, masonry.tint)
  k.box(0, -0.025, 0.099, 2 * half + 0.17, 0.09, 0.442, stone)
  k.box(0, 0.118, 0.1, 2 * half - 0.087, 0.112, 0.377, coat('brick:#975941').tint)
  if (!saxon) return
  const centre = rise * 0.666
  k.box(0, centre, 0.31, 1.28, 0.46, 0.126, stone)
  k.box(0, centre - 0.221, 0.346, 1.37, 0.066, 0.146, edge)
  k.sign(0, centre, 0.377, 1.13, 0.33, '1896', 'transparent', '#665d50', 0, {
    font: 'Georgia',
    border: false,
    tracking: 0.05,
    weight: 600,
  })
  for (const s of [-1, 1]) {
    k.box(s * 0.37, centre + 0.377, 0.341, 0.823, 0.092, 0.225, edge, 0, 0, -s * 0.386)
    k.box(s * 0.706, centre + 0.216, 0.34, 0.186, 0.087, 0.23, stone)
  }
}

function copings(k: Kit, p: HomePlan) {
  const blue = '#414350'
  for (const { kind, a, b, thick, height } of p.garden?.items ?? []) {
    if (kind !== 'wall' || Math.abs(a[0] - b[0]) <= Math.abs(a[1] - b[1])) continue
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at((a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      k.box(0, height - 0.025, 0, length + 0.004, 0.059, thick + 0.008, blue)
      k.rod(-length / 2, height - 0.018, 0, length / 2, height - 0.018, 0, thick / 2, blue, 10)
      if (length > 1.2)
        for (const s of [-1, 1])
          k.box(s * (length / 2 - 0.12), height + 0.094, 0, 0.248, 0.059, thick + 0.013, blue)
    })
  }
}

// The 2010 hydraulic inventory, entry 929, puts damboard grooves at
// the Abbey Road door to 12 Riverside. Aluminium, height and present
// condition estimated. Leave the threshold open between the channels.
// https://democracy.cambridge.gov.uk/documents/s6758/Appendix%20C%20-%20C1.11%20-%20Hydraulic%20Structures%20and%20Defences.pdf#page=10
// The appraisal identifies the coloured glass of 32 and 33. Assume
// consecutive plots from 12. Pattern and surviving colours estimated.
function riverDoor(k: Kit, p: HomePlan) {
  const front = longest(p.main, 'front')
  if (!front) return
  const leaf = openings(p, p.main, front).find((o) => o.kind === 'door' || o.kind === 'round')
  if (!leaf) return
  const x = leaf.x + front.p[0]
  for (const end of [-1, 1]) {
    if (p.id === 'w67559231') {
      const jamb = x + end * (leaf.w / 2 + 0.04)
      k.box(jamb, leaf.low + 0.346, 0.022, 0.07, 0.71, 0.047, 'metal:#8d9088')
      k.box(jamb - end * 0.031, leaf.low + 0.346, 0.046, 0.012, 0.71, 0.04, 'metal:#b4b4a7')
    } else {
      const wide = leaf.w / 2 - 0.195
      const centre = x + end * (0.04 + wide / 2)
      stainedGlass(k, centre, leaf.low + 0.98, leaf.low + 1.87, wide, 0.034 - leaf.deep, p.seed)
    }
  }
}

export default {
  *paint(k: Kit) {
    for (const id of [...terrace, 'w67559237', 'w67559231', 'w61492826', 'w61492830']) {
      const p = homePlans.get(id)?.[0]
      if (!p) continue
      const { x, z, dx, dz } = p.frame
      const yaw = Math.atan2(-dz, dx)
      const saxon = terrace.includes(id)
      rigid(k, p.datum, () =>
        k.at(x, 0, z, yaw, () => {
          if (!saxon && id !== 'w67559237') return riverDoor(k, p)
          if (saxon) dress(k, p)
          if (!saxon || id === 'w67562872')
            k.at(saxon ? p.wide : p.wide / 2, p.eaves, 0, 0, () => gable(k, p, saxon))
        })
      )
      if (saxon) terrain(k, () => k.at(x, 0, z, yaw, () => copings(k, p)))
      yield
    }
  },
} satisfies Place
