import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Short approaches at the bends and service roads around Windsor Road.
// Fit the ends to OSM footprints and separate paths at 60b48e4c.
// Widths, turns and surfaces between the mapped features are estimates.

export default {
  *paint(k) {
    // w161828964. The back of w1204501395 turns out towards the cycleway.
    pave(
      k,
      [
        [-616.48, -1900.23],
        [-619.66, -1902.71],
        [-620.45, -1901.72],
        [-618.09, -1900.7],
        [-616.51, -1900.12],
      ],
      -0.033,
      'herringbone:#b9a493'
    )
    yield
    // Opposite corner of the same cycle link, beside w161887782.
    pave(
      k,
      [
        [-622.83, -1904.77],
        [-622.04, -1905.57],
        [-622.96, -1906.4],
      ],
      -0.033,
      'herringbone:#b9a493'
    )
    yield
    // At w161720008, turn around the wing to the Richmond Road pavement.
    pave(
      k,
      [
        [-608.55, -1808.61],
        [-607.75, -1808.02],
        [-607.24, -1801.88],
        [-608.39, -1801.54],
        [-609.21, -1807.62],
      ],
      -0.033,
      'flags:#cbc4b8'
    )
    yield
    // Paired doors of w162923904 and w430114128 feed one footpath to Lingholme Close.
    pave(
      k,
      [
        [-458.04, -1959.29],
        [-459.87, -1956.95],
        [-460.95, -1957.67],
        [-465.72, -1958.12],
        [-465.58, -1959.6],
        [-460.37, -1959.11],
        [-459.52, -1959.75],
      ],
      -0.033,
      'flags:#cbc4b8'
    )
    yield
    // Carry the block paving in front of w162923915 round to w1443089430.
    pave(
      k,
      [
        [-429.35, -1979.44],
        [-432.31, -1979.93],
        [-431.83, -1982.62],
        [-426.98, -1981.77],
        [-427.41, -1979.31],
        [-429.36, -1979.62],
      ],
      -0.033,
      'herringbone:#b9a493'
    )
    yield
    // Eastern garage court. Meet both rows around the end of w126290057.
    pave(
      k,
      [
        [-430.83, -1920.19],
        [-432.44, -1913.35],
        [-428.6, -1912.6],
        [-425.7, -1926.8],
        [-425.1, -1927.6],
        [-441.9, -1931.2],
        [-441.33, -1929.33],
        [-439.26, -1928.77],
        [-429.18, -1923.12],
      ],
      -0.033,
      'asphalt:#8a8983'
    )
    yield
    // Western garage row w185133390 fronts the service drive w126946670.
    pave(
      k,
      [
        [-536.4, -1935.1],
        [-548.4, -1919.4],
        [-545.55, -1917.12],
        [-533.29, -1932.93],
      ],
      -0.033,
      'asphalt:#8a8983'
    )
    yield
  },
} satisfies Place
