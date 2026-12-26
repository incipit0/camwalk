import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { raisedFootway } from '../footways'
import { streetParking } from '../parking'
import type { Place } from '../placePainters'
import { alongParts, shrub } from '../placeParts'
import { strip, thicket } from '../ruralParts'
import plan from './plans/girtonCycleway'

// The city-bound track w1037522448 runs under the standard road and flags.
// Give it part of the same asphalt, keeping the one-way carriageway edges
// and both raised footways. The red finish follows the next stretch in
// huntingdonRoad. The divider is flush. Estimated widths use the nearby
// Eddington drawing 24067-KMC-HGN-XX-SK-CH-HR22 as scale guidance.
// Camcycle on the low kerb at Girton Corner (2006)
// https://www.camcycle.org.uk/magazine/newsletter69/article3/
// County cycling project report on the red asphalt (September 2015)
// https://www.guildenmorden.gov.uk/wp-content/uploads/2018/03/150921-gmpc-agenda-and-supporting-papers.pdf#page=6
// April 2026 street view at Girton Corner shows the reddish track, low
// divider and timber garden panels. Bay lengths and planting are estimates.
const asphalt = 'asphalt:#c6c1b7'
const red = 'asphalt:#ad8278'
const level = -0.009

// Overlapping timber courses between posts, with a concrete gravel board.
function* panels(k: Kit, line: Vec2[], h: number, grey: boolean) {
  const wood = grey ? 'matte:#817a68' : 'matte:#805f4a'
  const lap = grey ? 'matte:#8e8673' : 'matte:#90715b'
  const pitch = (h - 0.2) / Math.round((h - 0.2) / 0.14)
  yield* alongParts(k, line, 1.83, (w, i, last) => {
    const span = w - 0.09
    k.box(0, 0.04, 0, span, 0.25, 0.06, 'stone:#a59f91')
    k.box(0, h / 2 + 0.06, 0, span, h - 0.2, 0.034, wood)
    for (let y = 0.16 + pitch / 2; y < h - 0.04; y += 2 * pitch)
      k.box(0, y, 0, span, pitch - 0.008, 0.049, i % 4 === 1 ? wood : lap)
    for (const x of [-span / 4, span / 4]) k.box(x, h / 2 + 0.06, 0.03, 0.05, h - 0.2, 0.022, wood)
    k.box(0, h - 0.02, 0, span, 0.046, 0.084, lap)
    for (const x of last ? [-w / 2, w / 2] : [-w / 2])
      k.box(x, h / 2 - 0.03, 0, 0.11, h + 0.17, 0.12, 'stone:#b4afa6')
  })
}

export default {
  ribbon(k, f, index, section) {
    streetParking(k, f.id, index)
    const { d, half } = section
    const channel = -half + 0.16
    const edge = channel + 1.9
    function track(t: number, u: number, end: 'kerb' | 'opening' | 'merge') {
      strip(k, section, -half, channel, 'asphalt:#938e85', level, t, u)
      if (end === 'merge') {
        const taper: Vec2 = [edge, channel + 0.65]
        strip(k, section, channel, taper, red, level, t, u)
        strip(k, section, taper, half, asphalt, level, t, u)
        return
      }
      strip(k, section, channel, edge, red, level, t, u)
      if (end === 'opening') {
        strip(k, section, edge, half, asphalt, level, t, u)
        return
      }
      strip(k, section, edge, edge + 0.06, 'asphalt:#857f76', level, t, u)
      strip(k, section, edge + 0.06, edge + 0.3, 'portland:#b8b4a9', level, t, u)
      strip(k, section, edge + 0.3, edge + 0.36, 'asphalt:#89867e', level, t, u)
      strip(k, section, edge + 0.36, half, asphalt, level, t, u)
    }

    if (index < 2) strip(k, section, -half, half, asphalt, level)
    else if (index === 2) {
      // Start just inside w15n18. The service road joins further west.
      const start = 13.3 / d
      strip(k, section, -half, half, asphalt, level, 0, start)
      track(start, 1, 'kerb')
    } else if (index === 3) {
      // Leave the divider open across the angled Bandon path w4195902.
      const turn = 1 - 2.6 / d
      track(0, turn, 'kerb')
      track(turn, 1, 'opening')
    } else {
      const turn = 2.2 / d
      track(0, turn, 'opening')
      // The opposite carriageway w4075940 converges on this fork.
      // Pull the track clear of its asphalt before the shared endpoint.
      track(turn, 1 - 18 / d, 'kerb')
      track(1 - 18 / d, 1 - 8 / d, 'merge')
      strip(k, section, -half, half, asphalt, level, 1 - 8 / d)
    }
    for (const side of [-1, 1]) raisedFootway(f, index, side, section, k)
  },

  *paint(k) {
    for (const [name, line, depth, height] of plan.walls) {
      if (name.endsWith('-panels'))
        yield* panels(k, line, height, name === 'lane-panels' || name === 'path-panels')
      else {
        const clipped = name === 'lane-hedge' || name === 'path-hedge'
        thicket(k, line, depth, height, {
          rough: clipped ? 0.07 : 0.15,
          size: clipped ? 0.47 : 0.68,
          sprays: 4,
          core: clipped ? ['#68894b', '#6e904d', '#799850'] : ['#4a6935', '#54733b', '#607d42'],
        })
        yield
      }
    }

    // Small groups along the lane and below the taller crowns.
    shrub(k, -2011.32, -2389.13, 1.15, '#76934f')
    shrub(k, -2010.14, -2388.54, 1.49, '#4a6c42')
    shrub(k, -2005.45, -2379.98, 1.18, '#7a964d')
    shrub(k, -2004.71, -2379.07, 0.79, '#829856')
    yield
    shrub(k, -2000.66, -2375.09, 0.91, '#5a763f')
    shrub(k, -1999.26, -2374.13, 1.32, '#567a40')
    shrub(k, -1998.42, -2373.36, 1.12, '#77934d')
    shrub(k, -1990.76, -2365.36, 0.83, '#567541')
    shrub(k, -1990.12, -2364.87, 0.68, '#729042')
    shrub(k, -1989.29, -2364.25, 0.95, '#51733e')
    shrub(k, -1981.22, -2360.13, 2.15, '#77934d')
    yield
    shrub(k, -1959.89, -2343.13, 0.94, '#4d753e')
    shrub(k, -1959.12, -2342.63, 0.71, '#689044')
    shrub(k, -1951.52, -2338.98, 1.99, '#77934d')
    shrub(k, -1950.55, -2338.1, 2.31, '#678946')
    shrub(k, -1935.69, -2325.47, 0.91, '#76934f')
    shrub(k, -1934.84, -2324.89, 1.11, '#4a6c42')
    yield
  },
} satisfies Place
