import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { brown, gauged, yellow } from '../pantonNorthParts'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, pave, shrub } from '../placeParts'
import { leaf, pipe } from '../trumpingtonRowParts'
import { brickwork, house, leaves, piers } from './plans/pantonNorthYards'

// Garden walls of Saxon Street, Pemberton Terrace and the drive to Panton Hall.
// Seen: geograph 1943735 of 1 July 2010 and 1615916 of 19 February 2009 for the
// walls and the rounded corner of Saxon Street, 6715153 of 11 August 2017 for the
// iron gates with a lantern on either pier, 6850243 of 28 May 2021 for the wall of
// Brook Cottage and 6606649 of 17 September 2020 for that of the college house.
// The gates are drawn open. The heights, the plants and the places of the doors
// are estimated.

/** Dark door with a stone head in a garden wall, a share of the way between two points. */
function gate(k: Kit, [a, b]: Vec2[], t: number, paint: string) {
  const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, yawOf(a, b), () => {
      k.box(0, 1.05, 0, 1.2, 2.2, 0.34, gauged)
      k.box(0, 2.2, 0, 1.4, 0.2, 0.4, 'stone:#cfc6b3')
      leaf(k, 0, 0.04, 0.17, 0.94, 2, paint, [0.5, 0.5])
    })
  )
}

function ironwork(k: Kit, a: Vec2, b: Vec2) {
  along(k, [a, b], 3, (size) => {
    for (const y of [0.14, 1, 1.42]) k.box(0, y, 0, size, 0.04, 0.04, pipe)
    const n = Math.round(size / 0.14)
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * size, 0.82, 0, 0.022, 1.6, 0.022, pipe)
  })
}

function lantern(k: Kit, [x, z]: Vec2) {
  terrain(k, () => {
    for (const [u, v] of [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ])
      k.box(x + u, 1.1, z + v, 0.04, 2.2, 0.04, pipe)
    for (const y of [0.2, 1.1, 2.15]) k.box(x, y, z, 0.42, 0.05, 0.42, pipe)
    k.cyl(x, 2.32, z, 0.05, 0.09, 0.3, pipe, 6)
    k.cyl(x, 2.68, z, 0.19, 0.12, 0.42, 'glass:#cfd3c8', 6)
    k.cyl(x, 2.98, z, 0.05, 0.25, 0.2, pipe, 6)
  })
}

/** Ground beside the short cycle path between the two ends of the carriageway of Panton Street. */
const link = (side: number, near: number, far: number): Vec2[] => {
  const at = ([x, z]: Vec2, out: number): Vec2 => [x + 0.974 * side * out, z - 0.227 * side * out]
  return [at([474.3, 723], near), at([474.3, 723], far), at([475.7, 729], far), at([475.7, 729], near)]
}

/** Strip under the joint of two lengths of Panton Street which differ in width, where grass showed between them. */
const joint = ([x, z]: Vec2, from: number, to: number): Vec2[] => {
  const at = (out: number, along: number): Vec2 => [
    x + 0.974 * out + 0.227 * along,
    z - 0.227 * out + 0.974 * along,
  ]
  return [at(from, -0.4), at(to, -0.4), at(to, 0.4), at(from, 0.4)]
}

const place: Place = {
  *paint(k) {
    // Flags at the corner with Panton Street, where only a cycle path is mapped
    for (const corner of [
      [
        [463.7, 778.2],
        [477.2, 776.2],
        [481.6, 775.4],
        [482, 776.7],
        [474.9, 777.9],
      ],
      [
        [475.3, 780.6],
        [482.3, 779.5],
        [482.9, 783.5],
        [477, 784.7],
        [470.2, 785.9],
        [469.6, 782.4],
      ],
    ] as Vec2[][])
      pave(k, corner, -0.034, 'flags:#cfc8ba')
    yield
    // The same north of Union Road: tarmac beside the cycle path, then flags up to the fronts
    // On the west side the flags reach the path, because a garden wall stands closer.
    pave(k, link(-1, 1.3, 4.45), -0.03, 'flags:#cfc8ba')
    pave(k, link(1, 1.3, 3), -0.034, 'asphalt:#c6c1b7')
    pave(k, link(1, 3, 4.45), -0.03, 'flags:#cfc8ba')
    for (const at of [
      [466.9, 689.5],
      [481.9, 760],
      [486.2, 777.4],
    ] as Vec2[]) {
      pave(k, joint(at, -2.5, 2.5), -0.034, 'asphalt:#c6c1b7')
      pave(k, joint(at, -3.9, -2.5), -0.034, 'flags:#cfc8ba')
      pave(k, joint(at, 2.5, 3.9), -0.034, 'flags:#cfc8ba')
    }
    yield
    for (const [i, [, line, height]] of brickwork.entries()) {
      gardenWall(k, line, height, i % 2 ? yellow : brown, gauged, 0.24)
      yield
    }
    const [saxon, , cottage, college] = brickwork.map(([, line]) => line)
    gate(k, saxon.slice(0, 2), 0.35, '#2d3a34')
    gate(k, saxon.slice(1, 3), 0.55, '#31455c')
    gate(k, college, 0.72, '#26282a')
    yield
    hedge(
      k,
      cottage.slice(0, 2).map(([x, z]): Vec2 => [x, z - 0.6]),
      2.3,
      0.7,
      '#5f8240'
    )
    yield
    for (const p of piers) lantern(k, p)
    ironwork(k, house, piers[0])
    piers.forEach((p, i) => ironwork(k, p, leaves[i]))
    yield
    for (const [x, z, size] of [
      [426, 684.6, 1.3],
      [437.5, 683.9, 1],
      [454.8, 682, 1.4],
      [418.4, 778.6, 1.1],
      [432.2, 778.4, 1.3],
      [456.5, 775.9, 1.2],
    ])
      shrub(k, x, z, size)
  },
}
export default place
