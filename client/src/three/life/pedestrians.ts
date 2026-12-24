import { saxCorner } from '@camwalk/shared'
import type { Conditions } from './conditions'

type Visit = 'cross' | 'browseLeft' | 'browseRight' | 'listen' | 'tip'
export type Walk = [
  x: number,
  z: number,
  endX: number,
  endZ: number,
  phase: number,
  pace: number | { seconds: number },
  size: 1 | 2,
  visit?: Visit,
  surveyOnly?: boolean,
]
export type Stop = [
  x: number,
  z: number,
  yaw: number,
  action: 'chat' | 'wait' | 'photo' | 'sit' | 'shelter' | 'shop' | 'listen' | 'record',
  seatHeight?: number,
  surveyOnly?: boolean,
]

// Open walking lanes in the mapped city (m), phase, pace (m/s) and party
// size. On Sidney Street time the intersecting routes in seconds per leg.
// Their phases leave gaps for the two crossings over a shared 280 s cycle.
const walks: Walk[] = [
  [223.1, -221.6, 238.4, -187.55, 0.16, { seconds: 35 }, 2],
  [245.9, -170.5, 261.4, -157.77, 1.38, 0.93, 2],
  [226.8, -223.17, 237.51, -199.4, 1.35, { seconds: 28 }, 1],
  [213.21, -243.81, 205.21, -272.02, 0.45, 1.11, 2],
  [191.92, -305.62, 179.9, -326.34, 0.76, 1.18, 2],
  [166.01, -346.31, 143.92, -383.14, 1.49, 1.04, 1],
  // Follow the clear strip on the road side of the Sidney Street benches.
  [225.14, -209.5, 236.28, -184.92, 0.12, { seconds: 70 / 3 }, 1],
  // August 2025, pairs by King's railings, clear through lane, market browsers at 30:32.
  // https://www.youtube.com/watch?v=2SQKrPpGNkY&t=1242s
  [-3.5, -32, -1.8, -48, 0.65, 0.95, 2],
  [1.4, -31, 2.45, -48, 1.52, 1.09, 1],
  [12.9, -30, 15.3, -61, 0.35, 1.08, 2],
  [15.28, -70, 22.15, -114, 1.27, 1.02, 2],
  [6.9, -61, 14.35, -110, 0.53, 1.15, 1],
  [13.7, -114, 6.55, -68, 1.4, 0.95, 1],
  [21.1, -134, 21.1, -165, 0.32, 0.93, 2],
  [6, -133.2, 13.5, -133.8, 0.79, 0.89, 1],
  [32, -123.9, 76, -127.3, 1.55, 0.97, 2],
  [85.5, -132, 81.9, -167, 0.77, 1.12, 2],
  [97, -120.5, 125, -123.1, 0.62, 1.02, 2],
  [90.25, -132, 87.4, -163, 0.17, 0.92, 1],
  [111.7, -151.9, 124, -152, 1.42, 1.03, 1],
  [90.2, -103, 89.5, -72, 0.49, 0.97, 2],
  [135.5, -119.3, 105.7, -114.8, 0.88, 0.83, 1],
  [144.9, -108.73, 153.1, -85.9, 1.22, 1.16, 2],
  [137.3, -130.7, 133.6, -156, 0.53, 0.98, 1],
  [132.1, -149.5, 134.6, -128, 1.77, 0.92, 2],
  [3.08, -19, 5.61, -45, 0.08, 1.15, 1],
  // From the clock past the churchyard, and east towards the Corn Exchange.
  [16.3, 21.65, 44.2, 9.25, 1.54, 0.97, 1],
  [47.95, 4.93, 71.65, -7.44, 0.44, 1.07, 2],
  [62.4, 12.9, 69.7, 22.83, 1.18, 0.91, 1],
  [7.83, 15, 7.49, -5.48, 0.54, 0.86, 2],
  [-115.68, 207.35, -88, 199.87, 1.1, 0.93, 1],
  [42.4, -342.8, 44.1, -327.6, 0.74, 1.16, 1],
  [51.15, -283.1, 50, -303, 0.54, 0.99, 2],
  // Green Street. Separate the two flows between bollards, then single
  // file in the narrowest passage between the Trinity Street shops.
  [165, -326.79, 123, -301.73, 0.73, 1.06, 2],
  [106, -293.33, 154, -321.98, 1.38, 1.23, 1],
  [118, -298.72, 86, -279.62, 0.55, 0.94, 1],
  [89, -283.11, 102, -290.87, 0.12, 1.07, 1],
  [55, -274.45, 72, -275.51, 1.57, 1.11, 1],
  // Shoppers crossing the pedestrian stretch of Sidney Street (w147493283)
  // and looking into the shops on King's Parade and Green Street.
  // https://www.greatercambridgeplanning.org/media/zq2mkxpo/sidney-street.pdf#page=2
  [222, -210, 233.3, -215.9, 0.86, { seconds: 14 }, 1, 'cross'],
  [242.2, -198.3, 230.6, -193.2, 1.36, { seconds: 14 }, 1, 'cross'],
  [14.58, -30, 15.65, -42, 0.89, 0.82, 1, 'browseRight'],
  // Live queues and diners replace these browsers and the bakery pair.
  [93, -143, 94.53, -130, 0.66, 0.93, 1, 'browseLeft', true],
  [116.95, -301.8, 123.9, -305.9, 0.73, 0.81, 1, 'browseLeft'],
  [89.3, -167.4, 90.8, -154.6, 0.79, 0.74, 1, 'browseLeft', true],
]

// June 2019, images 57 and 59. Groups on King's Parade and visitors taking
// photos at the Corpus Clock. Leave the player's direct view of the dial clear.
// https://oc2.greatercambridgeplanning.org/docfiles/204/making_space_for_people_baseline_report_chapters_5_to_8.pdf#page=9
// Market stall and shopping activity are estimates. Routes and gestures are
// authored locally. No photographs or recordings are loaded at runtime.
// https://www.geograph.org.uk/photo/7866079
// https://www.visitcambridge.org/a-z-of-cambridge-shopping-areas/
const stops: Stop[] = [
  [9.86, 24.9, -2.15, 'photo'],
  [10.67, 21.75, -2.74, 'photo'],
  [0.33, -39.11, 1.61, 'chat'],
  [-0.96, -39.17, -1.38, 'chat'],
  [91.86, -137.15, -0.29, 'chat'],
  [92.18, -138.39, 2.85, 'chat'],
  [18.85, -76.2, 1.7, 'photo'],
  // Backless seat n11690938578 on Sidney Street, then the bench at S1
  // (n533791739) and two waiting at the other St Andrew's Street shelters.
  // Seat heights include the raised paving and avoid interactive café chairs.
  [234.12, -186.65, 1.997, 'sit', 0.507],
  [338.85, -67.18, -1.09, 'shelter', 0.56],
  [347.83, -52.65, -1.09, 'wait'],
  [356.1, -36.89, -1.09, 'wait'],
]

// Station Road w1212222957, square footways w1212222959, w1039414781
// and w1212222960. Remain on the north side of the bus turn. Positions
// on the forecourt and by the arcade benches are estimates.
// https://www.geograph.org.uk/photo/7447122 (April 2023)
// https://www.geograph.org.uk/photo/6530414
const station: Walk[] = [
  [1249, 1052, 1297.35, 1062.26, 0.3, 1.39, 1],
  [1310.88, 1066.25, 1337.5, 1075.3, 0.19, 1.29, 2],
  [1338, 1078.1, 1344.55, 1084.93, 0.31, 1.32, 1],
  [1345.3, 1085.7, 1351.56, 1088.48, 0.68, 1.24, 1],
  [1309.8, 1062.1, 1320.8, 1038.7, 0.76, 1.03, 2],
]
const regionalStops: Stop[] = [
  [1316.21, 1042.65, -2, 'sit', 0.492],
  [1346.63, 1076.82, -1.96, 'wait'],
  [1342.92, 1080.34, -2.03, 'chat'],
  [1344.23, 1080.86, 1.18, 'chat'],
  [250.2, 506.84, -1.06, 'wait'], // Fitzwilliam Museum, NaPTAN 0500CCITY422
]

// Keep the west entrance to the market and the view towards the fountain
// open. The counters face the west aisle of w400160681 and w400160680.
const shoppingAisles: Walk[] = [
  [89.96, -149.83, 104.61, -150.86, 0.27, 1.11, 1],
  [8.49, -11.54, 11.13, -28.31, 0.12, 0.99, 2],
  [98.52, -152.61, 96.82, -166.43, 1.39, 0.86, 1, 'browseLeft'],
]
const shoppers: Stop[] = [
  [99.83, -147.18, -1.45, 'shop', 0, true],
  [99.96, -146.06, -1.21, 'shop', 0, true],
  [101.88, -156.23, -1.46, 'shop'],
  [101.65, -157.49, -1.71, 'shop'],
  [94.23, -151.21, -1.47, 'chat'],
  [95.57, -151.46, 1.78, 'chat'],
  [11.39, -20.14, -0.11, 'chat'],
  [11.68, -21.48, 2.83, 'chat'],
  [2.67, -16.84, 0.61, 'photo'],
]

const ramp = 0.44
export function cast(paths: Walk[], stationary: Stop[]) {
  const walking = paths.flatMap(([x, z, endX, endZ, phase, pace, size, action = 'walk', surveyOnly], party) => {
    const dx = endX - x,
      dz = endZ - z
    const yaw = Math.atan2(-dx, -dz)
    const length = Math.hypot(dx, dz)
    const pause = action === 'cross' ? 4.5 : action.startsWith('browse') ? 6.7 : 1.2
    const speed = typeof pace === 'number' ? pace : length / (pace.seconds - pause - ramp)
    return Array.from({ length: size }, (_, n) => {
      const lane = (n - (size - 1) * 0.5) * 0.92
      return {
        action,
        surveyOnly,
        x: x + Math.cos(yaw) * lane,
        z: z - Math.sin(yaw) * lane,
        yaw,
        lane,
        phase,
        dx,
        dz,
        length,
        speed,
        pause,
        party,
        seatHeight: 0,
      }
    })
  })
  const still = stationary.map(([x, z, yaw, action, seatHeight = 0, surveyOnly]) => ({
    action,
    surveyOnly,
    x,
    z,
    yaw,
    seatHeight,
    lane: 0,
    phase: 0,
    dx: 0,
    dz: 0,
    length: 0,
    speed: 0,
    pause: 0,
    party: 0,
  }))
  return [...walking, ...still]
}

export const surveyPedestrians = [
  ...cast(walks, stops),
  ...cast(station, regionalStops),
  ...cast(shoppingAisles, shoppers),
]

// The performance and its audience only appear in live walks. Leave a clear
// gap between the two groups for the route from the map stop to the case.
const audience = cast(
  [
    // Friends approaching from the phone boxes and from north Sidney Street.
    [215.26, -218.5, 210.2, -232.2, 0.55, 1.29, 2, 'listen'],
    [207.5, -244.63, 206.4, -236.16, 1.55, 0.89, 2, 'tip'],
    [221.8, -231.95, 209.68, -234.59, 0.48, 1.11, 1, 'tip'],
    [191.5, -237.5, 204.77, -236.8, 1.18, 1.06, 1, 'listen'],
    // Through traffic on the far side of the tree and the street lamp.
    [203.4, -233.82, 187.5, -227.87, 0.28, 1.15, 2],
    [220.8, -223.7, 214.96, -229.4, 1.31, 0.98, 2],
  ],
  [
    [205.08, -235.65, 0, 'record'],
    [210.85, -235.55, 0, 'listen'],
  ]
)
export const pedestrians = [...surveyPedestrians, ...audience]
export type Pedestrian = (typeof pedestrians)[number]
const clamp = (n: number) => Math.max(0, Math.min(n, 1))
const ease = (n: number) => n * n * (3 - 2 * n)

// Keep a pair together when the shops shut and the crowds thin. Shelter
// seats remain in use during showers, unlike the open benches.
export function active(p: Pedestrian, { night, rain }: Conditions) {
  if (p.action === 'wait' || p.action === 'shelter') return true
  if (p.action === 'shop') return !night
  if (p.action === 'tip' || p.action === 'listen') {
    if (!p.speed) return true
    if (rain) return !night && p.action === 'tip' && !p.lane
    return !night || !!p.lane || p.action === 'tip'
  }
  if (p.action === 'walk' || p.action === 'cross')
    return (!night || p.party % 3 === 0) && (!rain || p.party % 4 !== 2)
  return !(night || rain)
}

// Each walker owns one scratch pose. Derive both feet and position from
// distance, including acceleration and braking, so off-screen time can be
// skipped. Never advance a clock separately for an individual actor.
export function motion(p: Pedestrian) {
  const { x, z, length, speed, yaw, lane, phase, dx, dz, action } = p
  const concert = action === 'listen' || action === 'tip' || action === 'record'
  const facing = Math.atan2(x + dx - saxCorner.x, z + dz - saxCorner.z)
  const pose = { x, z, yaw, walk: 0, travelled: 0, look: 0, listening: 0, tipAge: Infinity }
  if (concert && !speed) {
    pose.yaw = facing
    pose.listening = 1
  }
  if (speed === 0) return () => pose
  const moving = length / speed + ramp
  const shopping = action === 'browseLeft' || action === 'browseRight'
  // Sixteen bars at 75 bpm. The pairs arrive eight bars apart. Only the
  // end beside the performer has a long pause, with a normal turn elsewhere.
  const leg = moving + p.pause
  const cycle = concert ? 51.2 : 2 * leg
  const outward = cycle - leg
  const angle = Math.atan2(Math.sin(facing - yaw), Math.cos(facing - yaw))
  return (t: number) => {
    const clock = (t + (phase * cycle) / 2 + lane * 0.3) % cycle
    const returning = clock >= outward
    const local = returning ? clock - outward : clock
    const duration = returning ? leg : outward
    const remaining = Math.max(0, moving - local)
    const d =
      local < ramp
        ? (speed * local * local) / (2 * ramp)
        : remaining < ramp
          ? length - (speed * remaining * remaining) / (2 * ramp)
          : speed * (local - ramp / 2)
    const u = returning ? 1 - d / length : d / length
    const stop = local - moving
    const side = (returning ? -1 : 1) * (action === 'browseRight' ? -1 : 1)
    const turn = shopping
      ? side * (ease(clamp(stop)) + ease(clamp(1 - (duration - local)))) * 0.5
      : ease(clamp(stop / 1.2))
    pose.x = x + dx * u
    pose.z = z + dz * u
    pose.travelled = (returning ? length : 0) + d
    pose.walk = clamp(Math.min(local, remaining) / ramp)
    pose.yaw = yaw + Math.PI * ((returning ? 1 : 0) + turn)
    if (concert) {
      const arriving = ease(clamp((stop + 0.35) / 1.15))
      const leaving = ease(clamp((local - outward + 1.3) / 1.3))
      pose.listening = returning ? 0 : arriving - leaving
      if (!returning) pose.yaw = yaw + angle * pose.listening + Math.sign(angle) * Math.PI * leaving
      // One friend tips while their companion keeps listening.
      pose.tipAge = action === 'tip' && lane <= 0 && !returning ? stop - (lane ? 8 : 5) : Infinity
    }
    pose.look =
      action === 'cross' && stop > 1.2
        ? 0.74 * Math.sin((stop - 1.2) * ((2 * Math.PI) / 3.3))
        : shopping
          ? side * 0.35 * Math.sin(Math.PI * turn * side * 2)
          : 0
    return pose
  }
}
