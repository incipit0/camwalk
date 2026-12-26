import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { plot } from './plans/beagleAllotment'

// Short private approaches on the Darwin Green grid. The mapped road ends,
// garage fronts and door paths fix their limits (OSM 16 December 2026).
// Widths, tapers and surface finish between those points are estimates.
// Henslow Crescent court and Wallace Way, JDCC 20 July 2022, p. 4
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// Plymouth and Falmouth Close, Barratt 17 March 2021, pp. 8–10
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf

const approaches: Vec2[][] = [
  // The end doors w1364725723 and w1364725721 look past the bends of
  // Henslow Crescent. Return the edge of the court to their short walks.
  [
    [35.42, -30.92],
    [35.42, -36.82],
    [39.32, -33.22],
    [41.34, -33.22],
    [41.34, -30.92],
  ],
  [
    [80.84, -32.97],
    [87.65, -36.9],
    [90.31, -36.9],
    [90.31, -32.97],
  ],
  // The end pair w860344401/400 shares the turning space at the blind
  // end of Plymouth Close, meeting the corner plot w860344391 opposite.
  [
    [-21.11, -219.22],
    [-13.21, -219.09],
    [-13.21, -218.06],
    [-16.16, -218.31],
    [-16.68, -212.58],
    [-18.37, -212.58],
    [-18.37, -214.21],
    [-21.11, -214.21],
  ],
  // Half of w860344421 fronts the narrow cycle link. The other half
  // abuts the much wider surface at the end of Falmouth Close.
  [
    [44.18, -207.92],
    [44.21, -210.1],
    [49.32, -210.1],
    [49.32, -208.58],
    [53.58, -208.61],
    [53.58, -207.78],
  ],
  // Turn out of w1376248129 onto the block-paved spur at Wallace Way.
  [
    [-142.79, -128.79],
    [-142.32, -131.11],
    [-138.93, -130.88],
    [-138.93, -127.17],
    [-140.32, -126.02],
    [-142.79, -126.02],
  ],
  // The drive at w1186053686 already runs beside the house. Just join
  // its inner end to the wider roller door at w1186053691.
  [
    [-143.73, -104.15],
    [-141.11, -105.01],
    [-141.11, -102.34],
    [-142.03, -99.15],
    [-143.71, -99.15],
  ],
  // w1186053688 and w1186053689. The 3 m drives open out at the rear
  // garages between the projecting wings of the adjacent houses.
  [
    [-144.06, -78.83],
    [-141.09, -78.83],
    [-138.77, -77.85],
    [-130.05, -77.85],
    [-130.04, -74.85],
    [-138.77, -74.85],
    [-141.09, -73.85],
    [-144.03, -73.85],
  ],
  [
    [-143.89, -53.56],
    [-140.92, -53.56],
    [-138.6, -52.56],
    [-129.96, -52.56],
    [-129.95, -49.56],
    [-138.6, -49.56],
    [-140.92, -48.56],
    [-143.86, -48.56],
  ],
]

const place: Place = {
  *paint(k) {
    for (const ring of approaches) {
      pave(
        k,
        ring.map(([u, v]) => plot(u, v)),
        -0.035,
        'herringbone:#b9a493'
      )
      yield
    }
  },
}
export default place
