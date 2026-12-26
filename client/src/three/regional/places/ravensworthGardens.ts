import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { along, alongParts, pave, shrub } from '../placeParts'
import plan from './plans/ravensworthGardens'

const iron = 'enamel:#315749',
  wood = 'matte:#997250'
function slide(k: Kit) {
  const blue = 'enamel:#42638b',
    yellow = 'enamel:#eac456'
  // The low platform sits over the ladder. The long chute runs down
  // towards the centre of the larger green.
  k.box(1.01, 1.04, 0, 0.72, 0.12, 0.89, wood)
  for (const s of [-1, 1]) {
    const z = s * 0.43
    for (const x of [0.72, 1.3]) k.cyl(x, 0.88, z, 0.057, 0.057, 1.95, blue, 8)
    k.box(1.01, 1.48, z, 0.55, 0.52, 0.069, yellow)
    k.rod(1.89, 0.01, z, 1.34, 1.11, z, 0.049, blue)
    k.rod(-1.63, 0.31, s * 0.35, 0.72, 1.22, s * 0.35, 0.079, blue)
  }
  for (let i = 1; i <= 4; i++) k.box(1.88 - i * 0.114, 0.216 * i, 0, 0.17, 0.077, 0.82, yellow)
  k.box(-0.455, 0.64, 0, 2.52, 0.087, 0.67, 'metal:#b6bcc0', 0, 0, 0.368)
  k.box(-1.765, 0.193, 0, 0.36, 0.08, 0.69, 'metal:#b6bcc0')
}

export default {
  *paint(k) {
    // Short apron at w905426258 opposite spur w905426259. Estimate the
    // tarmac to the width of the door, tucked under the raised flags.
    pave(
      k,
      [
        [1229.41, 887.74],
        [1224.31, 886.57],
        [1224.11, 887.43],
        [1229.22, 888.6],
      ],
      -0.026,
      'asphalt:#8b8581'
    )
    yield
    // The estimated kerb at the south turn of w4235438 leaves the last
    // door (w884948934) behind the bend. Continue the flags from the gate
    // round the foot of w134670096, below the edge of the raised pavement.
    const flags = 'pavement:#cbc5b9'
    pave(
      k,
      [
        [1289.78, 911.29],
        [1291.91, 908.23],
        [1292.67, 906.17],
        [1293.8, 906.8],
        [1296.3, 907.4],
        [1295.6, 910.3],
        [1295.04, 912.71],
        [1289.75, 911.48],
      ],
      -0.04,
      flags
    )
    // The end of the north row (w884948926) projects beyond the mitre.
    // Carry the shallow forecourt to the walk between arches, w893732803.
    pave(
      k,
      [
        [1267.1, 879.5],
        [1272.3, 880.7],
        [1272.18, 881.16],
        [1266.96, 880.01],
      ],
      -0.04,
      flags
    )
    yield
    // Separate dark pads leave the surrounding grass visible.
    const mat = 'asphalt:#72534b'
    pave(
      k,
      [
        [1238.5, 870],
        [1245, 871.5],
        [1244.3, 874.96],
        [1237.73, 873.4],
      ],
      -0.028,
      mat
    )
    pave(
      k,
      [
        [1224.6, 867.4],
        [1230.2, 868.7],
        [1229.7, 870.9],
        [1224.1, 869.6],
      ],
      -0.028,
      mat
    )
    pave(
      k,
      [
        [1317, 914.8],
        [1321.8, 916.6],
        [1321, 918.8],
        [1316.2, 917],
      ],
      -0.028,
      mat
    )
    yield
    for (const [name, line, , h] of plan.walls) {
      if (name === 'slide') along(k, line, 5, () => slide(k))
      else if (name.startsWith('steps'))
        along(k, line, 0.61, (_, i) => {
          const top = [0.21, 0.3, 0.41, 0.49, 0.34, 0.22][i]
          k.cyl(0, top / 2 - 0.034, 0, 0.234, 0.243, top + 0.068, wood, 9)
          k.cyl(0, top, 0, 0.218, 0.219, 0.018, 'matte:#bc9266', 9)
        })
      else if (name.startsWith('seat'))
        along(k, line, 3, (w) => {
          for (const s of [-1, 1]) k.box(s * (w / 2 - 0.26), 0.17, 0, 0.09, 0.54, 0.47, iron)
          for (let i = 0; i < 5; i++) k.box(0, 0.441, (i - 2) * 0.1, w, 0.052, 0.084, wood)
          for (let i = 0; i < 3; i++) k.box(0, 0.56 + i * 0.11, 0.22, w, 0.093, 0.045, wood)
          for (const s of [-1, 1]) k.box(s * (w / 2 - 0.26), 0.62, 0.263, 0.074, 0.48, 0.047, iron)
        })
      else
        yield* alongParts(k, line, 2.43, (w, _, last) => {
          for (const y of [0.12, h - 0.09]) k.box(0, y, 0, w, 0.042, 0.046, iron)
          for (const x of last ? [-w / 2, w / 2] : [-w / 2])
            k.box(x, h / 2 - 0.027, 0, 0.07, h + 0.078, 0.07, iron)
          const n = Math.round(w / 0.187)
          for (let i = 1; i < n; i++) k.box(w * (i / n - 0.5), h / 2, 0, 0.024, h - 0.126, 0.026, iron)
        })
      yield
    }
    // Keep the crown of the main lawn open above the car park.
    for (const [x, z, s] of [
      [1227.2, 844.8, 0.78],
      [1228.3, 844.4, 0.95],
      [1229.4, 844.9, 0.86],
      [1318.6, 911.1, 0.75],
      [1317.96, 912.1, 0.79],
      [1317.5, 913.16, 0.64],
      [1322.1, 918, 0.81],
      [1321.74, 919.06, 0.71],
    ]) {
      shrub(k, x, z, s, s > 0.79 ? '#5c7941' : '#728a51')
      yield
    }
  },
} satisfies Place
