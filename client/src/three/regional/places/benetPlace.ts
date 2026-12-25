import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { benet } from '../benetFronts'
import type { Place } from '../placePainters'
import { gardenWall, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { railings } from '../trumpingtonFronts'
import { edge, fences, lamps, screens } from './plans/benetPlace'

// Bene't Place on the north side of Lensfield Road, and Nos 69 to 71 opposite.
// Nos 2 and 3: N Chadwick, 12 March 2016, https://www.geograph.org.uk/photo/4986045
// Nos 4 and 5: photos 3922362, 12 January 2014, and 4904324, 18 October 2015. Both show
//   eight windows to a floor and three storeys. The listing text gives two storeys.
// Nos 69 to 71: Hugh Venables, 9 March 2013, photo 8192866, and photo 4141924, 28 May 2014.
//   The cycle shop there has closed, so the fascia is blank and the windows are screened.
// Listing texts: britishlistedbuildings.co.uk 101126187, 101100627 and 101126188.
// Heights and trees: Environment Agency 1 m lidar. Outlines: OpenStreetMap.
// Estimated: No. 1 beyond its listing text, every back, the shelter, all shrubs, the
// lamp places and the line of the screen walls.
const lawn = 'grass:#7d9c52',
  slabs = 'pavement:#c4beb1',
  flags = 'flags:#d5cbb6',
  brick = 'stock:#cbc2ab',
  coping = 'stone:#bdb3a0'

function* paint(k: Kit) {
  // Concrete flags between the standard footway and the low wall
  pave(k, [[337.9, 657.1], edge(346.3, 0.45), edge(411.5, 0.45), edge(411.5, -0.1), edge(346.3, -0.1), [337.9, 656.5]], -0.003, slabs) // prettier-ignore
  yield
  pave(k, [[338.4, 656.55], edge(346.3), edge(352), [351.9, 645.9], [348.6, 646.2], [347.3, 648], [347.5, 651.8], [339.1, 652.8]], -0.032, lawn) // prettier-ignore
  yield
  pave(k, [edge(352), edge(382), [382, 646.4], [374.3, 646.9], [372.4, 648.9], [354.3, 650.2], [353.9, 645.7], [351.9, 645.9]], -0.032, lawn) // prettier-ignore
  yield
  pave(k, [edge(382), edge(411.5), [411.8, 646], [389.9, 647.1], [389.9, 645.9], [382, 646.4]], -0.032, lawn) // prettier-ignore
  yield
  // Flagged ways from each gate to its door
  for (const ring of [
    [edge(340.2, 0.2), edge(342, 0.2), [341.9, 652.4], [340.2, 652.6]],
    [edge(356.9, 0.2), edge(358.7, 0.2), [358.5, 650.9], [356.8, 651]],
    [
      [358.5, 652.4],
      [358.5, 650.9],
      [353.2, 651.2],
      [353.2, 645.7],
      [351.5, 645.85],
      [351.5, 652.75],
    ],
    [edge(390.1, 0.2), edge(391.9, 0.2), [391.9, 646.9], [390.1, 647]],
    [edge(406.7, 0.2), edge(408.5, 0.2), [408.4, 648.6], [411.6, 648.4], [411.6, 646], [406.7, 646.2]],
  ] as Vec2[][]) {
    pave(k, ring, -0.01, flags)
    yield
  }
  pave(k, [[366.1, 666.3], [350.8, 667.4], [350.1, 679.6], [352.5, 679.6], [353.2, 671.3], [365.8, 670]], -0.004, slabs) // prettier-ignore
  yield
  pave(k, [[376.5, 627], [378.5, 631.5], [393, 625], [391, 620.5]], -0.02, 'asphalt:#a9a7a2') // prettier-ignore
  yield

  for (const line of fences) {
    gardenWall(k, line, 0.38, brick, coping, 0.3)
    yield
    railings(k, line, { foot: 0.42, high: 1.5, gap: 0.155 })
    yield
    // Taller standards beside each gate
    terrain(k, () => {
      for (const [x, z] of [line[0], line[line.length - 1]]) k.box(x, 0.85, z, 0.1, 1.75, 0.1, 'metal:#23262a')
    })
  }
  for (const { line, high } of screens) {
    // The top sweeps down in a curve, then runs level.
    const d = length(line[0], line[1]),
      n = Math.ceil(d / 1.1),
      top = (i: number) => high[1] + (high[0] - high[1]) * Math.max(0, 1 - (i / n) * 1.7) ** 2
    const quad = (p: P3[], finish: string) => {
      k.tri(p[0], p[1], p[2], finish)
      k.tri(p[0], p[2], p[3], finish)
    }
    terrain(k, () =>
      k.at(line[0][0], 0, line[0][1], yawOf(line[0], line[1]), () => {
        for (let i = 0; i < n; i++) {
          const [l, r, y, Y] = [(d * i) / n, (d * (i + 1)) / n, top(i), top(i + 1)]
          quad([[l, -0.2, 0.15], [r, -0.2, 0.15], [r, Y, 0.15], [l, y, 0.15]], brick) // prettier-ignore
          quad([[r, -0.2, -0.15], [l, -0.2, -0.15], [l, y, -0.15], [r, Y, -0.15]], brick) // prettier-ignore
          for (const z of [0.2, -0.2]) {
            const face: P3[] = [[l, y - 0.02, z], [r, Y - 0.02, z], [r, Y + 0.07, z], [l, y + 0.07, z]] // prettier-ignore
            quad(z > 0 ? face : [face[1], face[0], face[3], face[2]], coping)
          }
          quad([[l, y + 0.07, 0.2], [r, Y + 0.07, 0.2], [r, Y + 0.07, -0.2], [l, y + 0.07, -0.2]], coping) // prettier-ignore
        }
      })
    )
    yield
  }
  lamps.forEach(([x, z], i) => {
    lampColumn(k, x, z, 0.07, 8, 'metal:#7f8586')
    if (i !== 1) return
    terrain(k, () =>
      k.at(x, 0, z, 0.07, () => {
        k.box(0, 2.75, 0.07, 0.62, 0.36, 0.02, '#e0b51f')
        k.sign(0, 2.75, 0.082, 0.58, 0.32, 'URBAN CLEARWAY', '#e0b51f', '#17181a', 0, {
          font: 'Arial,sans-serif',
          height: 0.24,
        })
        k.box(0, 2.42, 0.07, 0.62, 0.22, 0.02, '#17181a')
        k.box(0, 2.14, 0.07, 0.24, 0.26, 0.02, '#f0eee6')
      })
    )
  })
  yield
  for (const [x, z, size, tint] of [
    [343.2, 655.2, 1, '#5d7f45'],
    [345.6, 654.9, 1.2, '#6b8450'],
    [349.6, 654.6, 1.1, '#58783f'],
    [355.2, 654.2, 1.3, '#58783f'],
    [354.9, 652.8, 0.9, '#6f8a4c'],
    [360.2, 653.8, 1, '#5d7f45'],
    [387.6, 648.4, 1.5, '#4f6f3b'],
    [394.6, 651.4, 0.8, '#6b8450'],
    [402.2, 650.9, 0.9, '#5d7f45'],
  ] as const) {
    shrub(k, x, z, size, tint)
    yield
  }
}

const place: Place = {
  paint,
  ribbon: () => {}, // The flags above replace both flights.
  homes: {
    w134022596: benet.first,
    w134022560: benet.middle,
    w134022597: benet.verandah,
    w134022592: benet.shelter,
    w159704084: benet.corner,
  },
}
export default place
