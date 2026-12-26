import { terrainHeight } from '@camwalk/shared'
import { rigid, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import plan, { at } from './plans/morleyCourt'

// East of Baldock Way. The tall roof of the 1990s flats recalls the
// earlier mission hall. The low house at the south end has a roof of
// its own. EA ranges 3.6–8.0 m and 3.3–4.7 m.
// https://www.geograph.org.uk/photo/1410815 (July 2009)
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf#page=5
// Dormers, green frames, porches and hardstanding after the letting
// photograph. Bay count, end lights and the extent of parking estimated.
// There is just a narrow strip between west wall and pavement.
// https://search.savills.com/property-detail/gbcarecal120030l
// October 2024, Baldock Way. Low shrubs below the windows. Their return
// around the corner, clipped lengths, colours and sizes are estimated.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=0pLCurFJSybpbozT6jwvFg&heading=348.3
const brick = 'brick:#e0b899',
  red = 'brick:#c79072',
  tile = 'slate:#b9a79a',
  green = 'enamel:#365345',
  light = 'enamel:#e8e6dc',
  glass = 'glass:#46545e'
const axis = yawOf(at(0, 0), at(32, 0)),
  level = terrainHeight(...at(16, 0))
const row = (k: Kit, draw: () => void) => rigid(k, level, () => k.at(1852.3, 0, 1987, axis, draw))

function range(k: Kit, u: number, w: number, eaves: number, top: number) {
  const mid = u + w / 2,
    slope = Math.atan2(top - eaves, 4.6),
    pitch = Math.hypot(top - eaves, 4.6)
  k.box(mid, (eaves - 0.43) / 2, -4.6, w, eaves + 0.43, 9.2, brick)
  for (const s of [-1, 1]) {
    const x = mid + (s * w) / 2
    k.tri([x, eaves - 0.01, 0], [x, eaves - 0.01, -9.2], [x, top, -4.6], brick, [
      [0, eaves],
      [9.2, eaves],
      [4.6, top],
    ])
    k.box(mid, (eaves + top) / 2, -4.6 + s * 2.3, w + 0.2, 0.116, pitch + 0.28, tile, s * slope)
    k.box(mid, eaves - 0.12, -4.6 + s * 4.693, w + 0.17, 0.163, 0.134, green)
    k.box(mid, 0.126, -4.6 + s * 4.602, w - 0.019, 0.361, 0.016, red)
    k.box(mid, eaves - 0.31, -4.6 + s * 4.614, w, 0.126, 0.041, red)
  }
  k.cyl(mid, top + 0.03, -4.6, 0.105, 0.105, w + 0.24, '#8d5945', 8, 0, 0, Math.PI / 2)
}

function casement(k: Kit, u: number, y: number, w: number, h: number, n: number) {
  k.box(u, y, 0.033, w + 0.12, h + 0.135, 0.094, green)
  k.box(u, y, 0.09, w, h, 0.028, glass)
  for (const s of [-1, 1]) {
    k.box(u + (s * w) / 2, y, 0.111, 0.062, h + 0.024, 0.037, light)
    k.box(u, y + (s * h) / 2, 0.113, w + 0.028, 0.063, 0.038, light)
  }
  k.box(u, y + h * 0.241, 0.115, w, 0.051, 0.041, light)
  for (let j = 1; j < n; j++) k.box(u + w * (j / n - 0.5), y, 0.116, 0.054, h, 0.042, light)
  k.box(u, y - h / 2 - 0.086, 0.085, w + 0.221, 0.089, 0.196, 'stone:#d5cbbb')
}

function porch(k: Kit, u: number) {
  k.box(u, 1.139, 0.038, 1.189, 2.323, 0.101, light)
  k.box(u, 1.116, 0.113, 1.012, 2.218, 0.114, green)
  for (const s of [-1, 1]) {
    k.box(u + s * 0.182, 1.598, 0.179, 0.292, 0.797, 0.039, glass)
    k.box(u + s * 0.187, 0.544, 0.185, 0.318, 0.722, 0.048, 'enamel:#446754')
    k.box(u + s * 0.787, 1.2, 0.106, 0.212, 2.47, 0.19, brick)
    k.rod(u + s * 0.764, 1.854, 0.147, u + s * 0.764, 2.466, 0.802, 0.054, green)
    k.box(u + s * 0.559, 2.753, 0.454, 1.31, 0.083, 0.995, tile, 0, 0, -s * 0.422)
  }
  k.box(u, 1.067, 0.209, 0.329, 0.053, 0.05, 'metal:#a89a6e')
  k.box(u, 2.456, 0.447, 2.198, 0.122, 0.883, light)
  k.tri([u - 1.046, 2.487, 0.843], [u + 1.046, 2.487, 0.843], [u, 2.993, 0.843], green)
}

// Roof houses emerge from the pitched surfaces, at the same positions
// over the casements in the wall below.
function dormer(k: Kit, x: number) {
  k.box(x, 4.735, -1.32, 1.814, 2.078, 2.268, 'matte:#dbd9cb')
  k.box(x, 4.117, -0.147, 1.945, 0.083, 0.35, 'metal:#5a615b')
  k.at(x, 0, -0.182, 0, () => casement(k, 0, 4.913, 1.354, 1.303, 2))
  k.tri([x - 0.897, 5.763, -0.179], [x + 0.897, 5.763, -0.179], [x, 6.36, -0.179], light)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.499, 6.026, -1.525, 1.284, 0.093, 3.15, tile, 0, 0, -s * 0.583)
    k.box(x + s * 0.495, 6.005, 0.037, 1.22, 0.107, 0.094, green, 0, 0, -s * 0.583)
  }
}

function flats(k: Kit, middle: number) {
  for (const s of [-1, 1])
    k.at(middle, 0, s > 0 ? 0 : -9.2, s > 0 ? 0 : Math.PI, () => {
      for (const u of [-2.661, 2.661]) {
        casement(k, u, 1.537, 1.88, 1.422, 3)
        k.box(u, 2.411, 0.043, 2.123, 0.16, 0.11, red)
        dormer(k, u)
      }
      if (s < 0) porch(k, 0)
      else {
        casement(k, 0, 1.873, 0.918, 1.526, 2)
        k.box(0, 2.83, 0.038, 1.102, 0.163, 0.083, red)
      }
      k.cyl(-4.095, 1.696, 0.121, 0.049, 0.049, 3.567, green, 8)
    })
}

const place: Place = {
  // One mapped outline exactly encloses three others. The outer one
  // carries the continuous shell. Each nested ID owns its elevations.
  // All four draw at a common sill height.
  homes: {
    w177322331(k) {
      row(k, () => {
        range(k, 0, 26.08, 3.62, 8.01)
        range(k, 26.08, 5.89, 3.29, 4.69)
      })
    },
    w176973582(k) {
      row(k, () => {
        flats(k, 4.327)
        flats(k, 12.98)
        // Gable towards Blinco Grove.
        k.at(0, 0, -4.6, -Math.PI / 2, () => {
          for (const s of [-1, 1]) {
            casement(k, s * 2.51, 1.59, 1.785, 1.451, 3)
            k.box(s * 2.51, 2.455, 0.059, 2.062, 0.168, 0.13, red)
            k.box(s * 2.336, 5.811, 0.096, 6.604, 0.19, 0.19, light, 0, 0, -s * 0.762)
          }
          casement(k, 0, 4.875, 2.433, 1.795, 3)
          k.box(0, 3.33, 0.021, 9.197, 0.138, 0.058, red)
        })
      })
    },
    w177322328(k) {
      row(k, () => flats(k, 21.687))
    },
    w177322332(k) {
      row(k, () => {
        casement(k, 28.96, 1.485, 2.435, 1.384, 4)
        k.at(31.97, 0, -4.6, Math.PI / 2, () => {
          porch(k, -1.851)
          casement(k, 1.634, 1.425, 2.434, 1.441, 4)
          k.box(0, 2.981, 0.051, 9.221, 0.153, 0.14, red)
        })
        k.at(29.08, 0, -9.2, Math.PI, () => {
          casement(k, -1.36, 1.488, 1.47, 1.43, 2)
          casement(k, 1.36, 1.488, 1.47, 1.43, 2)
        })
      })
    },
  },
  *paint(k) {
    // The return into the court opens off Baldock Way beyond the low end.
    pave(
      k,
      [
        at(17.31, -9.16),
        at(17.31, -17.25),
        at(39.78, -17.25),
        at(39.78, -0.17),
        at(32.04, -0.17),
        at(32.04, -9.16),
      ],
      -0.031,
      'flags:#ac9f91'
    )
    yield
    for (const [, line, depth, high] of plan.walls) {
      hedge(k, line, high, depth, high < 0.7 ? '#4f6c3d' : '#5c7547')
      yield
    }
    // Keep the rounded heads below the sills, within the 1.2 m strip.
    for (const [u, z, h] of [
      [-0.8, -2.19, 0.62],
      [-0.91, -1.4, 0.73],
      [-0.78, -0.59, 0.57],
      [-0.46, 0.18, 0.65],
      [0.37, 0.6, 0.58],
      [1.19, 0.62, 0.67],
      [2.04, 0.59, 0.51],
      [6.53, 0.61, 0.56],
      [7.31, 0.65, 0.66],
      [8.14, 0.6, 0.62],
      [9.55, 0.64, 0.49],
      [10.31, 0.61, 0.63],
      [15.23, 0.6, 0.65],
      [16.04, 0.65, 0.56],
      [18.64, 0.62, 0.61],
      [19.47, 0.65, 0.55],
      [23.87, 0.64, 0.52],
      [24.63, 0.61, 0.63],
      [25.41, 0.62, 0.56],
      [26.49, 0.6, 0.61],
      [31.24, 0.64, 0.57],
    ]) {
      shrub(k, ...at(u, z), h, h > 0.62 ? '#657d45' : '#859050')
      yield
    }
    for (const n of [18.01, 19.24, 24.56, 26.32, 31.13]) {
      shrub(k, ...at(n, -10.24), 0.784, '#6e774b')
      yield
    }
  },
}
export default place
