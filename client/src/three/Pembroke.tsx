import { Suspense, useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Model } from './Model'
import { hitchamTablet } from './Memorials'
import type { Kit } from './kit'
import { PembrokePhoto } from './PembrokePhoto'
import { progressiveTextures } from './textureDetail'
import {
  arcade,
  collegeYaw,
  collegeWalls,
  collegeObstacles,
  gate,
  lawn,
  piers,
  urns,
  type Bounds,
} from './pembrokePlan'

const stone = 'stone:#dbc7a8',
  pale = 'stone:#f3e7cf',
  grey = 'stone:#b6a692'
const red = 'brick:#c08268',
  slate = 'slate:#a7a3a2',
  lead = 'metal:#423e39',
  timber = '#4c3326'
const turn = Math.PI / 2
type Vec = [number, number, number]

// A real opening under a sprung arch with a continuous intrados, coped
// springers and radiating voussoirs. Local +Z faces the viewer.
function arch(k: Kit, r: number, y: number, rise: number, top: number, depth: number) {
  const segments = 20
  function point(i: number, thickness: number, z: number): Vec {
    const t = (i * Math.PI) / segments
    return [(r + thickness) * Math.cos(t), y + (rise + thickness) * Math.sin(t), z]
  }
  for (let i = 0; i < segments; i++) {
    const a = point(i, 0, 0),
      b = point(i + 1, 0, 0)
    const c = point(i, 0, -depth),
      d = point(i + 1, 0, -depth)
    k.tri(a, b, d, grey)
    k.tri(a, d, c, grey)
    for (const face of [0, -depth]) {
      const l = point(i, 0, face),
        q = point(i + 1, 0, face)
      k.tri(l, q, [l[0], top, face], stone)
      k.tri([l[0], top, face], q, [q[0], top, face], stone)
      const z = face ? face - 0.025 : 0.025
      const bottom = point(i + 0.02, 0, z),
        next = point(i + 0.98, 0, z)
      const outer = point(i + 0.98, 0.255, z),
        last = point(i + 0.02, 0.255, z)
      const tint = i % 3 === 2 ? stone : pale
      k.tri(bottom, next, outer, tint)
      k.tri(bottom, outer, last, tint)
      for (const t of [0.025, 0.255]) k.rod(...point(i, t, z), ...point(i + 1, t, z), 0.044, pale)
    }
  }
  for (const side of [-1, 1]) {
    k.box(side * (r + 0.106), y / 2, 0.02, 0.212, y, 0.112, pale)
    k.box(side * (r + 0.127), y, 0.04, 0.32, 0.131, 0.25, pale)
  }
  k.box(0, y + rise + 0.18, 0.069, 0.243, 0.39, 0.14, pale)
}

function light(k: Kit, x: number, y: number, z: number, w: number, h: number, n = 3) {
  k.box(x, y, z + 0.031, w + 0.23, h + 0.23, 0.087, grey)
  k.box(x, y, z + 0.078, w, h, 0.055, 'leaded:#627180')
  for (let i = 0; i <= n; i++)
    k.box(x + w * (i / n - 0.5), y, z + 0.133, i === 0 || i === n ? 0.113 : 0.085, h + 0.022, 0.168, stone)
  for (const v of [-0.5, 0.5, 0.096])
    k.box(x, y + v * h, z + 0.134, w + 0.104, v === 0.096 ? 0.067 : 0.133, 0.177, stone)
  k.box(x, y - 0.5 * h - 0.054, z + 0.21, w + 0.33, 0.12, 0.192, pale)
  k.box(x, y + 0.5 * h + 0.134, z + 0.151, w + 0.355, 0.116, 0.268, pale)
}

function stack(k: Kit, x: number, y: number, z: number) {
  k.box(x, y, z, 1.01, 3.9, 0.87, stone)
  for (const t of [0.8, 1.74, 1.92]) k.box(x, y + t, z, 1.14, 0.128, 0.994, t === 1.74 ? grey : pale)
  for (const s of [-1, 1]) k.cyl(x + s * 0.24, y + 2.16, z, 0.133, 0.149, 0.407, '#895443')
}

function ridge(k: Kit, w: number, d: number, h: number, rise: number) {
  const length = Math.hypot(rise, d * 0.5)
  for (const s of [-1, 1]) {
    k.box(0, h + rise * 0.5, s * d * 0.25, w + 0.2, 0.185, length + 0.24, slate, Math.atan2(rise, d * 0.5) * s)
    k.box(0, h - 0.03, s * (d * 0.5 + 0.063), w + 0.125, 0.21, 0.221, grey)
    k.tri([s * w * 0.5, h, -d * 0.5], [s * w * 0.5, h + rise, 0], [s * w * 0.5, h, d * 0.5], stone)
  }
  k.rod(-w * 0.5, h + rise, 0, w * 0.5, h + rise, 0, 0.105, lead)
}

function dormer(k: Kit, x: number, h: number, z: number) {
  k.box(x, h + 0.59, z - 0.64, 1.07, 1.26, 1.31, '#473f37')
  k.box(x, h + 0.603, z + 0.03, 0.854, 1.013, 0.068, 'lattice:#aaa59b')
  k.box(x, h + 0.58, z + 0.078, 0.079, 1.156, 0.117, timber)
  for (const side of [-1, 1])
    k.box(x + side * 0.33, h + 1.397, z - 0.585, 0.878, 0.097, 1.68, slate, 0, 0, -side * 0.61)
  k.tri([x - 0.65, h + 1.165, z + 0.1], [x + 0.65, h + 1.165, z + 0.1], [x, h + 1.64, z + 0.1], timber)
}

function lantern(k: Kit) {
  k.rod(0, 3.24, 0, 0, 3.24, 0.67, 0.034, lead)
  k.rod(0, 3, 0, 0, 3.24, 0.34, 0.022, lead)
  k.cyl(0, 3.165, 0.59, 0.155, 0.11, 0.415, '!#ffe3a6', 6)
  k.cyl(0, 3.445, 0.59, 0.032, 0.2, 0.135, lead, 6)
  k.cyl(0, 2.935, 0.59, 0.134, 0.134, 0.086, lead, 6)
  for (let j = 0; j < 6; j++) {
    const t = (j * Math.PI) / 3
    k.rod(
      0.11 * Math.sin(t),
      2.94,
      0.59 + 0.11 * Math.cos(t),
      0.16 * Math.sin(t),
      3.386,
      0.59 + 0.16 * Math.cos(t),
      0.014,
      lead
    )
  }
}

function lodge(k: Kit) {
  // Trumpington Street elevation and the passable gatehouse.
  k.at(-0.36, 0, 0, -turn, () => {
    arch(k, 1.91, 2.51, 1.23, 4.18, 7.36)
    k.box(0, 6.68, -3.68, 6.8, 5.04, 7.36, stone)
    for (const side of [-1, 1]) {
      k.box(side * 2.97, 4.74, 0.142, 0.72, 9.5, 0.53, stone)
      for (let i = 0; i < 9; i++) k.box(side * 2.97, 1.11 * i + 0.38, 0.438, 0.83, 0.184, 0.15, pale)
      k.at(side * 2.43, 0, 0.097, 0, () => lantern(k))
      // Two oak doors lie open against the passage walls.
      for (let i = 0; i < 10; i++) k.box(side * 1.864, 1.4, -0.675 - i * 0.166, 0.091, 2.78, 0.157, timber)
      for (const y of [0.44, 1.91, 2.42]) k.box(side * 1.808, y, -1.37, 0.05, 0.093, 1.706, lead)
    }
    light(k, 0, 6.32, 0, 2.51, 2.09, 4)
    k.box(0, 8.87, 0, 6.79, 0.24, 0.45, pale)
    for (let i = -3; i <= 3; i++) k.box(i * 0.93, 9.51, -0.094, 0.62, 0.7, 0.47, stone)
    k.sign(0, 4.677, 0.174, 3.86, 0.486, 'P E M B R O K E   C O L L E G E', '#263934', '#f4e1b9')
    k.sign(-2.95, 1.77, 0.49, 0.697, 0.436, 'PORTERS', '#303432', '#e5d3a1')
  })
  k.at(0, 0, 0, -turn, () => {
    for (let i = 0; i < 7; i++) {
      const z = 5.8 + i * 4.42
      for (const y of [2.1, 5.88]) light(k, z, y, 0, 2.05, 2.18)
      if (i % 2 === 1) k.cyl(z - 2.24, 4, 0.088, 0.062, 0.074, 8.39, lead, 9)
    }
    for (const y of [0.47, 4.12, 8]) k.box(19.9, y, 0.086, 32.93, 0.221, 0.31, pale)
    for (const y of [2.12, 5.84]) light(k, -6.54, y, 0, 2.91, 2.58, 4)
  })
  k.at(3.43, 0, 13.225, -turn, () => ridge(k, 46.35, 6.86, 8.37, 2.8))
  for (const z of [-6, 5.5, 11.76, 20.3, 24.1, 27.2, 33.15]) {
    k.at(6.78, 0, z, turn, () => dormer(k, 0, 8.41, 0))
    k.at(0.126, 0, z, -turn, () => dormer(k, 0, 8.41, 0))
  }
  for (const z of [4.7, 16.05, 22.63, 30.88]) stack(k, 4.93, 10.73, z)
  k.at(6.9, 0, 14.475, turn, () => {
    k.tri([-3.175, 8.27, 0], [3.175, 8.27, 0], [0, 12.32, 0], stone)
    for (const s of [-1, 1]) {
      k.rod(s * 3.28, 8.25, 0.04, 0, 12.32, 0.04, 0.105, pale)
      k.box(s * 1.613, 10.25, -1.687, 5.268, 0.176, 3.46, slate, 0, 0, -s * 0.898)
    }
  })
  // Old Library on the lane side.
  k.at(21.64, 0, -6.675, 0, () => ridge(k, 42.98, 6.55, 8.36, 3.19))
  for (const x of [9.96, 13.1, 16.1, 19, 22.1, 24.75, 27.38, 30.17, 32.73, 35.05]) dormer(k, x, 8.44, -3.54)
  for (const x of [3.76, 15.24, 25.88, 32.62]) stack(k, x, 11.97, -6.48)
  k.at(21.6, 0, -9.95, Math.PI, () => {
    // The street elevation of the north range has rough rubble, narrow
    // paired stone lights and grilled basement vents (April 2026, s11).
    k.box(-3.3, 4.145, 0.008, 29.34, 8.296, 0.029, 'rubble:#e5d9bf')
    for (let i = 0; i < 11; i++) {
      const x = 19.2 - i * 3.85
      if (i < 3) light(k, x, 4.11, 0, 1.83, 5.42, 2)
      else if (i < 10) {
        for (const y of [2.23, 5.31])
          light(k, x, y, 0.023, i === 6 || i === 8 ? 0.812 : 1.39, 1.637, i === 6 || i === 8 ? 1 : 2)
        if (i === 4 || i === 7 || i === 9) {
          k.box(x, 0.341, 0.127, 1.49, 0.615, 0.134, '#242526')
          for (let j = -7; j <= 7; j++) k.box(x + j * 0.096, 0.341, 0.21, 0.023, 0.623, 0.042, lead)
        }
        if (i === 4 || i === 8) k.cyl(x - 1.726, 4.14, 0.13, 0.074, 0.071, 8.266, lead)
      } else for (const y of [2.22, 5.89]) light(k, x, y, 0, 1.946, 2.22)
      if (i !== 4 && i !== 7) dormer(k, x, 8.53, -0.087)
    }
    for (const y of [0.36, 7.8]) k.box(0, y, 0.018, 43.15, 0.3, 0.173, grey)
  })
  // Add physical relief to window sills and rain pipes captured on the
  // photographic elevations.
  for (const x of [8.8, 12.1, 15.3, 18.32, 22.33, 24.54, 26.5, 28.26, 33, 35.24]) {
    if (x < 20) k.box(x, 2.065, -3.26, 1.812, 0.137, 0.29, stone)
    else for (const y of [1.015, 4.55]) k.box(x, y, -3.27, 1.405, 0.126, 0.237, stone)
  }
  for (const x of [13.57, 29.38, 35.91]) {
    k.cyl(x, 4.08, -3.229, 0.072, 0.072, 8.2, lead, 10)
    for (let i = 0; i < 5; i++) k.cyl(x, 0.55 + i * 1.8, -3.229, 0.093, 0.093, 0.079, lead)
  }
}

function cloister(k: Kit) {
  k.box(5.1, 6.121, 27.11, 3.52, 4.46, 18.58, red)
  k.box(5.13, 3.9, 27.11, 3.56, 0.199, 18.58, stone)
  for (const [x, z, u, v] of piers) {
    const t = (z + v) / 2
    k.box(6.551, 1.4, t, u - x, 2.82, v - z, stone)
    for (const y of [0.192, 0.4, 2.27, 2.405]) k.box(6.551, y, t, 1.046, 0.158, 0.827, pale)
    k.box(6.526, 0.089, t, 1.14, 0.165, 0.951, grey)
  }
  for (let i = 0; i < arcade.count; i++) {
    const z = arcade.start + (i + 0.5) * arcade.bay
    k.at(6.995, 0, z, turn, () => {
      arch(k, (arcade.bay - arcade.width) * 0.5, 2.41, 1.175, 3.94, 0.89)
      if (i >= 1 && i <= 3) k.at(0, 1.669, -3.56, 0, () => hitchamTablet(k, 3 - i))
    })
    k.box(6.927, 5.328, z, 0.221, 0.114, 1.957, stone)
  }
  k.box(6.979, 4.125, 27.045, 0.294, 0.145, 18.66, pale)
  k.box(6.963, 7.116, 27.042, 0.164, 0.089, 18.665, grey)
  for (const z of [12.56, 17.717]) k.cyl(7, 4.17, z, 0.056, 0.073, 8.36, lead)
}

function chapel(k: Kit) {
  // Wren's north elevation, Corinthian pilasters and hexagonal lantern.
  k.at(15.34, 0, 41.73, 0, () => ridge(k, 30.68, 10.66, 12.3, 3.63))
  for (const side of [-1, 1])
    k.at(15.34, 0, 41.73 + side * 5.33, side === 1 ? 0 : Math.PI, () => {
      for (const [y, h, d] of [
        [0.74, 1.53, 0.184],
        [1.55, 0.17, 0.323],
        [10.59, 0.24, 0.29],
        [11.71, 0.24, 0.38],
        [12.03, 0.194, 0.479],
      ])
        k.box(0, y, d * 0.41, 30.78, h, d, pale)
      for (let i = 0; i < 7; i++) {
        const x = i * 4.52 - 13.56
        k.box(x, 6.062, 0.159, 0.719, 8.88, 0.387, stone)
        for (const y of [1.705, 1.948, 10.105, 10.374]) k.box(x, y, 0.245, 0.923, 0.175, 0.514, pale)
        if (i === 6) continue
        light(k, x + 2.26, 5.494, 0.013, 2.342, 5.651)
        k.at(x + 2.26, 0, 0.12, 0, () => {
          k.box(0, 8.326, 0, 2.408, 0.189, 0.26, stone)
          for (let j = 0; j <= 21; j++) {
            const t = (Math.PI * j) / 21
            k.box(
              -1.122 * Math.cos(t),
              8.334 + 0.54 * Math.sin(t),
              0.066,
              0.204,
              1.08 * Math.sin(t) + 0.06,
              0.083,
              'leaded:#62514b'
            )
            if (j !== 21)
              k.rod(
                -1.122 * Math.cos(t),
                8.334 + 1.08 * Math.sin(t),
                0.164,
                -1.122 * Math.cos(t + Math.PI / 21),
                8.334 + 1.08 * Math.sin(t + Math.PI / 21),
                0.164,
                0.123,
                pale
              )
          }
        })
      }
    })
  for (const x of [0, 30.68])
    k.at(x, 0, 41.73, x === 0 ? -turn : turn, () => {
      for (const side of [-1, 1]) {
        k.rod(side * 5.39, 12.23, 0.088, 0, 15.952, 0.088, 0.23, pale)
        for (const u of [2.136, 4.66]) {
          k.box(side * u, 5.951, 0.207, 0.82, 9.88, 0.472, stone)
          for (const y of [0.78, 1.08, 10.4, 10.72]) k.box(side * u, y, 0.235, 1.084, 0.218, 0.677, pale)
        }
      }
      for (const y of [10.986, 12.03]) k.box(0, y, 0.186, 10.77, 0.268, 0.763, pale)
      light(k, 0, 6.85, 0, 2.33, 4.29)
      k.box(0, 1.909, 0.164, 2.513, 3.822, 0.29, timber)
    })
  k.at(6.41, 0, 41.73, 0, () => {
    const gilded = 'metal:#e5b451'
    k.cyl(0, 15.64, 0, 1.62, 1.665, 2.61, stone, 6)
    k.cyl(0, 17.047, 0, 1.691, 1.721, 0.222, pale, 6)
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3
      k.cyl(1.2 * Math.sin(t), 18.481, 1.2 * Math.cos(t), 0.135, 0.172, 2.93, pale, 8)
    }
    k.cyl(0, 19.845, 0, 1.375, 1.33, 0.291, pale, 6)
    k.cyl(0, 20.403, 0, 0.843, 1.426, 0.922, lead, 6)
    k.cyl(0, 21.317, 0, 0.16, 0.843, 0.93, lead, 6)
    k.cyl(0, 22.445, 0, 0.035, 0.072, 1.63, lead)
    k.ball(0, 21.957, 0, 0.24, 0.24, 0.24, gilded)
    k.rod(-0.4, 22.898, 0, 0.46, 22.898, 0, 0.037, gilded)
    k.tri([0, 22.54, 0], [0.955, 22.78, 0], [0, 22.93, 0], gilded)
  })
}

function hall(k: Kit) {
  k.at(39.8, 0, 10.95, turn, () => ridge(k, 41.88, 6.8, 11.72, 4.28))
  for (const side of [-1, 1])
    k.at(39.8 + side * 3.4, 0, 0, turn * side, () => {
      const face = -side
      for (let i = 0; i < 9; i++) {
        const x = face * (-7.292 + i * 4.49)
        if (side < 0 && i === 7) continue
        light(k, x, 6.839, 0, 2.46, 5.19)
        light(k, x, 2.14, 0, 1.796, 2.361)
        for (const y of [3.72, 10.1]) k.box(x, y, 0.17, 4.49, 0.163, 0.284, pale)
        for (const s of [-1, 1]) k.box(x + s * 2.143, 6, 0.064, 0.206, 11.798, 0.339, stone)
        if (i % 2 === 0) dormer(k, x, 11.972, -0.163)
      }
      k.box(10.95 * face, 0.37, 0.105, 41.807, 0.677, 0.281, grey)
      for (const s of [-1, 1]) k.box(10.95 * face, 11.46 + s * 0.23, 0.139, 41.81, 0.147, 0.416, stone)
    })
  // Projecting red-brick bay, alternated ashlar quoins and carved reveal.
  k.at(32, 0, 22.58, -turn, () => {
    const w = 5.96
    for (const s of [-1, 1]) {
      for (let i = 0; i < 18; i++)
        k.box(s * (w * 0.5 - 0.156), 0.249 + i * 0.48, 0.016, i % 2 ? 0.45 : 0.64, 0.475, 0.151, stone)
      k.at(2.37 * s, 0, 0, 0, () => lantern(k))
      k.at(2.979 * s, 0, -2.287, s * turn, () => {
        light(k, 0, 6.535, 0, 2.734, 2.468)
        light(k, 0, 2.274, 0, 2.734, 2.709)
      })
    }
    light(k, 0, 6.38, 0, 3.145, 2.454, 4)
    k.box(0, 1.854, 0.052, 2.295, 3.642, 0.132, timber)
    for (let p = -6; p <= 6; p++) k.box(0.164 * p, 1.86, 0.133, 0.157, 3.6, 0.061, '#35241c')
    arch(k, 1.187, 2.82, 0.854, 4.311, 0.26)
    k.box(0, 4.388, 0.026, 5.931, 0.264, 0.403, pale)
    for (let i = -8; i <= 8; i++) k.box(i * 0.322, 4.129, 0.195, 0.153, 0.261, 0.149, stone)
    for (const h of [8.661, 8.963]) k.box(0, h, -2.21, 6.081, 0.267, 4.758, h === 8.661 ? stone : grey)
    for (let i = -4; i <= 4; i++) k.box(0.666 * i, 9.291, -0.041, 0.401, 0.524, 0.341, red)
  })
  for (const z of [-7.15, 11.4, 28.81]) stack(k, 39.97, 15.47, z)
}

function rosette(k: Kit, x: number, y: number, z: number, r: number, count: number) {
  const greens = ['#62803e', '#536b34', '#33522d', '#435f34', '#82934b']
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + x
    const s = Math.sin(a),
      c = Math.cos(a)
    const d = r * (0.26 + 0.91 * (i / count))
    const bend = 0.48 * Math.cos(i * 3.28)
    const h = y + r * (1.04 - 0.86 * (i / count) + bend * 0.55)
    const w = r * (0.106 + 0.134 * Math.abs(Math.sin(i * 23)))
    const root: Vec = [x, y, z],
      tip: Vec = [x + c * d, h, z + s * d]
    const l: Vec = [x + c * d * 0.55 + s * w, h + r * 0.14, z + s * d * 0.55 - c * w]
    const m: Vec = [x + c * d * 0.64, h + r * 0.17, z + s * d * 0.64]
    const q: Vec = [x + c * d * 0.55 - s * w, h + r * 0.125, z + s * d * 0.55 + c * w]
    k.tri(root, l, m, greens[i % 5])
    k.tri(l, m, tip, greens[i % 5])
    k.tri(root, q, m, greens[(i + 1) % 5])
    k.tri(q, m, tip, greens[(i + 1) % 5])
  }
}
function garden(k: Kit) {
  const { west, east, north, south } = lawn
  const x = (west + east) * 0.5,
    z = (north + south) * 0.5
  k.box(x, 0.038, z, east - west, 0.061, south - north, 'grass:#619545')
  const n = 10
  for (let i = 0; i < n; i++) {
    const width = (east - west) / n
    k.box(
      west + (i + 0.5) * width,
      0.073,
      z,
      width,
      0.014,
      south - north,
      i % 2 ? 'grass:#679948' : 'grass:#649348'
    )
  }
  for (const edge of [west, east]) k.box(edge, 0.069, z, 0.098, 0.054, south - north + 0.15, '#4b4634')
  for (const edge of [north, south]) k.box(x, 0.069, edge, east - west, 0.054, 0.098, '#4b4634')
  // Dark flagstones along the chapel and within the west arcade.
  for (const [cx, cz, w, d] of [
    [21, 33.76, 27.65, 2.05],
    [5.276, 23.912, 3.439, 23.11],
    [8.936, 17.986, 1.97, 35.07],
    [21.6, -0.074, 27.58, 1.687],
  ]) {
    const l = cx - w / 2,
      r = cx + w / 2,
      a = cz - d / 2,
      b = cz + d / 2
    k.tri([l, 0.045, a], [l, 0.045, b], [r, 0.045, b], 'pavement:#92816e')
    k.tri([l, 0.045, a], [r, 0.045, b], [r, 0.045, a], 'pavement:#92816e')
  }
  for (const [x, z] of urns) {
    k.cyl(x, 0.401, z, 0.389, 0.285, 0.693, lead, 14)
    k.cyl(x, 0.756, z, 0.411, 0.419, 0.088, 'metal:#674e3d', 14)
    rosette(k, x, 0.75, z, 0.49, 124)
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        r = 0.36 * Math.sqrt(i / 17)
      const u = x + r * Math.cos(a),
        v = z + r * Math.sin(a)
      const h = 1.01 + 0.53 * (1 - i / 17)
      k.rod(x, 0.8, z, u, h, v, 0.008, '#546931', 5)
      k.ball(u, h, v, 0.046, 0.078, 0.048, i % 2 ? '#a83a58' : '#d5ad8e')
    }
  }
  for (const s of [-1, 1]) {
    k.box(16 + s * 7.12, 0.118, -2.59, 11.947, 0.175, 0.952, '#392a27')
    for (let i = 0; i < 57; i++) {
      const x = 10.214 + s * 7.12 + i * 0.204,
        t = 87 * i + s
      const y = 0.3 + 0.11 * Math.cos(t * 7)
      if (x < 7.56) continue
      const z = -2.573 + 0.147 * Math.sin(t)
      rosette(k, x, 0.188, z, 0.25 + 0.063 * Math.cos(t), 25)
      k.rod(x, 0.23, z, x, y + 0.26, z, 0.007, '#556b36', 5)
      k.ball(x, y + 0.24, z, 0.046, 0.106, 0.047, ['#d2baa5', '#938ab9', '#b07066', '#965588'][i % 4])
    }
  }
}

function masonry(k: Kit) {
  collegeWalls.forEach(([x, z, u, v, h], i) => {
    k.box((u + x) * 0.5, h * 0.5 - 0.07, (z + v) * 0.5, u - x, h + 0.14, v - z, i > 5 ? red : stone)
  })
  lodge(k)
  cloister(k)
  chapel(k)
  hall(k)
  garden(k)
  for (const [x, z, u, v, h] of paving) {
    const y = h + 0.0001
    k.tri([x, y, z], [x, y, v], [u, y, v], 'pavement:#c6bcac')
    k.tri([x, y, z], [u, y, v], [u, y, z], 'pavement:#c6bcac')
  }
}
const paving: Bounds[] = [
  [-3.22, -1.875, 7.12, 1.875, 0.04],
  [3.25, -3.46, 36.45, 36.55, 0.041],
]

// Keep the high-detail decorative geometry out of Rapier. These merged
// structural triangles, including the lintels, share bounds with the map.
export function collegeGeometry() {
  const solids = [...collegeObstacles, ...paving]
  solids.push(
    [-0.36, -1.91, 7, 1.91, 9.2],
    [3.35, arcade.start, 6.86, 36.4, 8.35],
    [lawn.west, lawn.north, lawn.east, lawn.south, 0.08]
  )
  const shapes = solids.map(([x, z, u, v, top], i) => {
    const bottom = i === solids.length - 3 ? 3.5 : i === solids.length - 2 ? 3.08 : -0.23
    return new T.BoxGeometry(u - x, top - bottom, v - z).translate((u + x) / 2, (top + bottom) / 2, (v + z) / 2)
  })
  const joined = mergeGeometries(shapes, false)
  for (const shape of shapes) shape.dispose()
  return joined
}
export function Pembroke() {
  const collider = useMemo(collegeGeometry, [])
  useEffect(() => () => collider.dispose(), [collider])
  // Keep the collision mesh in the world, even when the visual model is
  // culled by the city fog.
  const [visible, setVisible] = useState(false)
  const [court, showCourt] = useState(false)
  useFrame(({ camera }) => {
    const d = Math.hypot(camera.position.x - 78, camera.position.z - 246)
    if (!visible && d < 296) setVisible(true)
    else if (visible && d > 330) setVisible(false)
    // The panorama covers the inside of Old Court. Load it on approach,
    // well before the gate, and keep it for the rest of this visit.
    if (!court && (!progressiveTextures || d < 150)) showCourt(true)
  })
  return (
    <>
      <RigidBody
        type="fixed"
        position={[gate[0], 0, gate[1]]}
        rotation={[0, collegeYaw, 0]}
        colliders="trimesh"
        includeInvisible
      >
        <mesh visible={false} geometry={collider} />
      </RigidBody>
      {visible && (
        <group position={[gate[0], 0, gate[1]]} rotation-y={collegeYaw}>
          <Model paint={masonry} />
          {court && (
            <Suspense fallback={null}>
              <PembrokePhoto />
            </Suspense>
          )}
        </group>
      )}
    </>
  )
}
