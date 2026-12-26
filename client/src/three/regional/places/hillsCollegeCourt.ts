import type { Vec2 } from '../../../geo'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { cycleStand, hedge, lampColumn, pave } from '../placeParts'
import { railings } from '../trumpingtonFronts'
import { basement, borders, court, hoops, light, piers, visitor, yaw } from './plans/hillsCollegeCourt'

// Hills Road Sixth Form College. The city appraisal describes railings by
// the basement windows. The current access guide places visitor parking
// at the front and the college also records visitor cycle parking here.
// Mapped outlines of 16 December 2026 include the 2024 reception.
// Positions of the hoops, individual bays and gate piers, the paving and
// planting within the mapped lawn are estimates. No public route changes.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf (March 2012)
// https://www.cadmangroup.co.uk/projects/construction/hills-road-6th-form-college-cambridge (2024)
// https://www.hillsroad.ac.uk/student-life/travelling-to-college (checked 26 December 2026)
// https://www.accessable.co.uk/hills-road-sixth-form-college/access-guides/main-building (same date)

const flags = 'flags:#c5c0b1'
const iron = 'metal:#374243'
const a = court
function rect(l: number, r: number, b: number, t: number): Vec2[] {
  return [a(l, b), a(r, b), a(r, t), a(l, t)]
}

function* visitors(k: Kit) {
  // The driving surface ends against the service ribbon. Keep the
  // narrower strip under its two corners below the asphalt of the way.
  pave(
    k,
    [a(-48.464, 0.88), a(-28.104, 0.88), a(-28.104, 5.26), a(-28.544, 16.024), a(-48.464, 16.024)],
    -0.032,
    'asphalt:#96938c'
  )
  // White bay lines turn along the back edge. Leave room beside the two
  // wider visitor spaces. The theatre, reception and cycle stands are on
  // the raised side of the colour change.
  pave(k, rect(-39.775, -29.421, 15.921, 16.014), -0.018, 'marking:#ede9d8')
  for (const x of [-39.71, -37.03, -33.512, -29.96])
    pave(k, rect(x - 0.052, x + 0.052, 10.883, 15.924), -0.018, 'marking:#ede9d8')
  parkedCar(k, { centre: visitor, yaw: yaw + Math.PI, scale: 0.926, height: 0.99, paint: 3 })
  lampColumn(k, ...light, yaw - Math.PI / 2, 4.98, iron)
  yield
  for (const [i, u] of hoops.entries()) {
    const [x, z] = a(u, -1.704)
    terrain(k, () => k.at(x, 0, z, yaw, () => cycleStand(k, 0, 0, iron)))
    if (i === 1 || i === 3) {
      const [bx, bz] = a(u + 0.152, -1.704)
      rigid(k, k.ground(bx, bz), () =>
        k.at(bx, 0, bz, yaw + (i === 1 ? 0 : Math.PI), () =>
          bicycle(k, i === 1 ? '#37574d' : '#7e3e36', i === 3)
        )
      )
    }
    yield
  }
}

export default {
  *paint(k) {
    for (const line of basement) {
      railings(k, line, { high: 0.97, gap: 0.152 })
      yield
    }
    for (const line of borders) {
      hedge(k, line, 0.735, 0.47, '#4c683e')
      yield
    }
    for (const [x, z] of piers)
      terrain(k, () =>
        k.at(x, 0, z, yaw, () => {
          k.box(0, 0.548, 0, 0.416, 1.359, 0.416, 'brick:#a75b49')
          k.box(0, 1.263, 0, 0.527, 0.123, 0.527, 'stone:#d7c2a5')
        })
      )
    // A wider approach beyond the existing transverse path leads to the
    // two open piers. The mapped step path remains in front of the door.
    pave(k, rect(4.513, 7.587, 5.199, 20.43), -0.031, flags)
    yield
    // Keep the threshold paving tight to the splayed edges of reception,
    // the Robinson Theatre foyer and the west return of the studio block.
    pave(
      k,
      [
        a(-48.464, 0.88),
        [1290.3, 1786.5],
        [1289.8, 1790.4],
        [1281.9, 1793.4],
        [1280.3, 1790.5],
        [1282.4, 1789.8],
        [1283.9, 1786.8],
        [1282.7, 1782.6],
        [1277.8, 1780.8],
        [1276.8, 1778.2],
        [1281, 1776.4],
        [1281.5, 1774.9],
        [1278.8, 1772.6],
        [1276.1, 1766.1],
        [1274.6, 1766.7],
        [1281.5, 1764.2],
        a(-24.68, 3.264),
        a(-28.104, 3.27),
        a(-28.104, 0.88),
      ],
      -0.029,
      'pavement:#c4c1b0'
    )
    yield
    yield* visitors(k)
    // Purbeck Road. The broad return by the classroom lobby tapers off
    // towards the colourful studio lights. Stop at the back of the flags.
    pave(
      k,
      [
        [1247.4, 1814.1],
        [1302.6, 1796.1],
        [1303.084, 1797.626],
        [1248.199, 1816.587],
      ],
      -0.026,
      flags
    )
    yield
    // Assembly Hall court. Its pale apron lies under the narrower path
    // from Purbeck Road set out with the neighbouring recital room.
    pave(
      k,
      [
        [1239.4, 1794.6],
        [1239.2, 1788.6],
        [1259.6, 1780.9],
        [1262.8, 1779.7],
        [1263.3, 1781.1],
        [1258.8, 1782.8],
        [1259.1, 1784.1],
        [1257.3, 1788.4],
        [1256.2, 1788.7],
        [1257.6, 1792.8],
        [1259.5, 1792.1],
        [1242, 1798.2],
        [1240.712, 1798.6],
      ],
      -0.034,
      'pavement:#bab4a6'
    )
  },
} satisfies Place
