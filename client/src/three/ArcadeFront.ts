import { rigid, terrain, type Kit } from './kit'
import { drapeTriangle, type GroundPoint } from './terrainDrape'
import {
  arcadeDoor,
  arcadeFrontLevel,
  arcadeLip,
  arcadePoint,
  arcadeShop,
  arcadeSoffit,
  arcadeYaw,
  lobbyDepth,
  lobbyWidth,
} from './arcadePlan'
import { dressForm } from './blocks/displayForms'

const trim = '#f1ede4',
  iron = 'metal:#272628',
  sandstone = 'portland:#d6ac7c',
  reveal = 'portland:#90765a',
  lit = '!#ffde98'

// Stone and copper entrance, steel lintel and deep soffit lights.
// https://commons.wikimedia.org/wiki/File:Cambridge_Grand_Arcade_entrance.jpg
// https://www.chapmantaylor.com/news/uniqlo-opens-first-cambridge-store-at-grand-arcade
function arcadeLobby(k: Kit, foot: number) {
  const width = 2 * lobbyWidth
  // Carry the kick plates below the falling floor at the inner doors.
  k.box(0, (foot + 0.13) / 2, -lobbyDepth, width, 0.13 - foot, 0.092, iron)
  const span = 7.25
  k.box(0, arcadeSoffit + 0.11, arcadeLip - span / 2, width, 0.22, span, 'stone:#eee0ca')
  k.box(0, 4.114, -4.96, 9.74, 0.49, 10.1, iron)
  for (const s of [-1, 1]) {
    k.box(s * 3.59, (foot + 0.076) / 2, -3.3, 0.122, 0.076 - foot, 6.68, 'metal:#69655b')
    k.box(s * 4.236, 1.93, -4.976, 1.25, 3.865, 9.99, 'stone:#766459')
    k.box(s * 4.491, 1.965, 0.041, 0.686, 3.93, 0.207, iron)
    k.box(s * 4.459, 2.88, 0.152, 0.18, 0.176, 0.082, 'metal:#ada18b')
    k.box(s * 4.443, 2.88, 0.198, 0.1, 0.132, 0.026, iron)
    k.box(s * 3.941, 0.165, 0.017, 0.847, 0.27, 0.229, 'metal:#69655b')
    for (const d of [-1, -3.18, -5.36]) {
      k.box(s * 3.59, 1.76, d, 0.09, 3.427, 2.05, 'retailWindow:#938372')
      k.box(s * 3.51, 1.809, d - 1.034, 0.224, 3.599, 0.176, iron)
      k.box(s * 3.53, 3.37, d, 0.19, 0.146, 2.11, '#544941')
    }
    for (let i = 0; i < 7; i++) {
      const d = -0.42 - i * 0.932
      k.cyl(s * 2.886, 3.678, d, 0.093, 0.093, 0.036, lit)
      k.cyl(s * 1.041, 3.678, d, 0.048, 0.048, 0.032, lit)
    }
    k.box(s * 2.32, 3.667, -3.269, 0.212, 0.039, 6.43, '#c2ae89')
    k.box(s * 2.326, 3.639, -3.269, 0.113, 0.017, 6.431, lit)
  }
  // The first set of doors is the playable threshold. A second layer of
  // glazing behind them suggests the shopping gallery beyond.
  k.box(0, 1.897, -7.697, width, 3.8, 0.204, 'shopWindow:#ebd6b0')
  for (let i = -3; i <= 3; i++) {
    k.box(i * 1.163, 1.475, -lobbyDepth, 0.091, 2.95, 0.142, iron)
    k.box(i * 1.163, 1.223, -lobbyDepth + 0.077, 0.035, 2.356, 0.018, 'metal:#b3a689')
  }
  for (const y of [0.131, 0.915, 2.841, 3.452]) k.box(0, y, -lobbyDepth, width, 0.086, 0.097, iron)
  for (const s of [-1, 1]) k.rod(s * 0.104, 0.834, -6.505, s * 0.104, 1.504, -6.505, 0.024, 'metal:#caa978')
  for (let i = -3; i < 3; i++)
    for (let n = 0; n < 8; n++)
      k.ball((i + 0.122 + 0.106 * n) * 1.163, 1.479, -6.605, 0.022, 0.022, 0.014, '#d4cdc0')
  // Slightly bowed brass fascia, the lettering follows the projecting rail.
  const copper = 'metal:#a6825f'
  k.box(0, 4.461, -0.102, 9.871, 0.738, 0.25, iron)
  for (let j = -8; j <= 8; j++) {
    const depth = (i: number) => 0.736 - 0.0061 * i * i
    for (const y of [3.918, 4.054, 4.253, 4.414])
      k.rod(0.534 * j - 0.267, y, depth(j - 0.5), 0.534 * j + 0.267, y, depth(j + 0.5), 0.019, copper, 6)
    if (j % 4 === 0) k.rod(j * 0.534, 4.274, 0, j * 0.534, 4.274, depth(j), 0.028, iron)
  }
  for (const [i, ch] of Array.from('GRAND ARCADE').entries()) {
    const u = (i - 5.5) * 0.591
    if (ch !== ' ')
      k.sign(u, 4.19, 0.816 - 0.021 * u * u, 0.833, 0.895, ch, 'transparent', '#e8b67a', 0.042 * u, {
        weight: 500,
        height: 0.923,
        raised: true,
      })
  }
}

// The retained Robert Sayle shopfront has four groups of three lights,
// carved pilasters, continuous iron balconies and four low dormers.
// https://www.uniqlo.com/us/en/news/sp/topics/2026110901/
// https://www.geograph.org.uk/photo/7756829
// https://capturingcambridge.org/centre/st-andrews-street/12-17-st-andrews-street/
// Vertical proportions are scaled from the opening photograph. The display
// merchandise and the parts of the roof behind the parapet are estimates.
function upper(k: Kit, w: number, bays: number, arcade: boolean) {
  const stock = arcade ? 'brick:#c78676' : 'portland:#c79c6a'
  const pale = arcade ? 'portland:#e5c197' : sandstone
  const bay = w / bays
  k.box(0, 8.126, -5.143, w, 7.59, 10.28, stock)
  for (const [y, h, z] of [
    [4.54, 0.17, 0.43],
    [7.42, 0.149, 0.38],
    [7.53, 0.073, 0.49],
    [10.34, 0.105, 0.38],
    [10.49, 0.112, 0.505],
    [10.584, 0.094, 0.578],
    [11.49, 0.108, 0.322],
  ]) {
    k.box(0, y, 0, w + 0.066, h, z * 2, y === 7.42 || y === 10.49 ? reveal : pale)
  }
  for (let i = 0; i < bays; i++) {
    const x = bay * (i + 0.5 - bays / 2)
    const opening = bay - 0.59
    for (const row of [0, 1]) {
      const y = row ? 8.84 : 5.967,
        h = row ? 2.095 : 2.369
      const glass = row ? 'glass:#45505a' : arcade ? 'glass:#74624b' : 'retailWindow:#8c6e4b'
      k.box(x, y, 0.033, opening + 0.12, h + 0.103, 0.107, reveal)
      k.box(x, y, 0.102, opening, h, 0.065, glass)
      k.box(x, y + 0.69, 0.15, opening, 0.057, 0.064, trim)
      for (const s of [-1, 1]) {
        const u = x + s * opening * 0.222
        k.box(u, y, 0.154, 0.082, h + 0.012, 0.129, trim)
        if (!arcade) {
          k.cyl(u, y, 0.24, 0.081, 0.111, h, pale, 9)
          k.box(u, y + h / 2, 0.224, 0.298, 0.205, 0.332, sandstone)
          k.ball(u, y + h / 2 - 0.018, 0.396, 0.086, 0.088, 0.037, reveal)
        }
      }
      for (const s of [-1, 1]) k.box(x + s * (opening / 2 - 0.031), y, 0.145, 0.065, h, 0.073, trim)
      k.box(x, y - h / 2, 0.171, opening + 0.108, 0.094, 0.243, pale)
      if (row || arcade) {
        for (const dy of [0, 0.554]) k.box(x, y - h / 2 + 0.075 + dy, 0.44, opening + 0.372, 0.045, 0.049, iron)
        const n = Math.round(opening / 0.155)
        for (let j = 0; j <= n; j++)
          k.box(x + (j / n - 0.5) * (opening + 0.28), y - h / 2 + 0.344, 0.439, 0.018, 0.57, 0.022, iron)
      } else {
        k.box(x, y + 0.886, 0.161, opening * 0.381, 0.033, 0.015, lit)
        k.box(x, y - 0.313, 0.153, 0.041, 1.725, 0.036, trim)
      }
    }
    // Open balustrade between the attic piers.
    if (!arcade) {
      for (let j = -4; j <= 4; j++) {
        const u = x + j * 0.279
        k.cyl(u, 11.062, 0.192, 0.053, 0.111, 0.469, pale, 8)
        k.ball(u, 10.987, 0.192, 0.121, 0.166, 0.109, pale)
        k.cyl(u, 11.307, 0.192, 0.108, 0.063, 0.117, pale, 8)
      }
    }
    k.box(x, 12.281, -0.946, bay * 0.62, 1.545, 1.418, trim)
    for (const s of [-1, 0, 1])
      k.box(x + s * bay * 0.179, 12.287, -0.219, bay * 0.157, 1.079, 0.054, 'glass:#665f56')
    k.box(x, 13.056, -0.979, bay * 0.67, 0.102, 1.8, pale)
    for (let j = -5; j <= 5; j++) {
      const a = j * 0.192
      k.box(x + 0.77 * Math.sin(a), 12.664 + 0.739 * Math.cos(a), -0.112, 0.162, 0.124, 0.23, trim, 0, 0, -a)
    }
  }
  for (let j = 0; j <= bays; j++) {
    const x = ((j - bays / 2) * (w - 0.32)) / bays
    k.box(x, 7.421, 0.111, 0.422, 5.805, 0.293, stock)
    k.box(x, 5.966, 0.253, 0.255, 2.416, 0.153, reveal)
    for (let n = 0; n < 6; n++) {
      const s = n % 2 ? 1 : -1
      k.ball(x + s * 0.047, 5.058 + n * 0.338, 0.35, 0.085, 0.16, 0.071, pale)
      k.rod(x, 5 + n * 0.339, 0.381, x - s * 0.081, 5.225 + n * 0.339, 0.385, 0.023, sandstone, 6)
    }
    for (const y of [4.792, 7.069, 7.83, 10.13]) k.box(x, y, 0.163, 0.519, 0.208, 0.518, pale)
    k.box(x, 11.056, 0.038, j === 0 || j === bays ? 0.342 : bay * 0.31, 0.84, 0.546, pale)
  }
  // Mansard and striped chimney stacks visible from the opposite walk.
  k.box(0, 12.421, -2.194, w, 0.23, 5.18, 'slate:#74665e', 0.548)
  k.box(0, 13.666, -7.084, w, 0.262, 6.517, 'slate:#6b625c')
  for (const x of [-w * 0.465, 0, w * 0.457]) {
    k.box(x, 13.322, -2.794, 0.688, 3.665, 1.181, 'stock:#967456')
    for (let j = 0; j < 5; j++) k.box(x, 12.641 + j * 0.551, -2.794, 0.708, 0.214, 1.189, 'stone:#b99b79')
    k.box(x, 15.11, -2.794, 0.846, 0.214, 1.388, reveal)
  }
}

function uniqlo(k: Kit) {
  const w = 17.42
  // Close the shallow gap under the last window where the pavement descends.
  k.box(0, -0.041, -0.483, w, 0.198, 1.216, trim)
  k.box(0, 2.214, -5.83, w, 4.437, 9.17, '#63513e')
  k.box(0, 3.941, -0.47, w, 1.117, 1.127, trim)
  k.box(0, 4.476, 0.133, w, 0.159, 0.415, iron)
  k.box(0, 4.365, 0.178, w, 0.062, 0.333, trim)
  k.box(0, 3.392, 0.105, w, 0.117, 0.333, trim)
  for (let i = 0; i <= 4; i++) {
    const u = (i - 2) * 4.155
    k.box(u, 1.774, -0.48, 0.787, 3.544, 1.131, trim)
    k.box(u, 1.893, 0.107, 0.535, 2.654, 0.076, '#d8d2c2')
    k.box(u, 1.893, 0.147, 0.46, 2.568, 0.033, trim)
    k.box(u, 0.238, 0.067, 0.861, 0.416, 0.298, trim)
    k.box(u, 3.308, 0.117, 0.817, 0.158, 0.353, trim)
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 4.155
    const door = i === 1
    k.box(x, 1.699, -1.172, 3.86, 3.362, 0.164, 'retailWindow:#dbbb8f')
    k.box(x, door ? 0.077 : 0.298, -0.435, 3.455, door ? 0.113 : 0.494, 1.146, trim)
    k.box(x, 3.175, -0.472, 3.406, 0.122, 1.221, trim)
    for (let j = -2; j <= 2; j++) k.cyl(x + j * 0.629, 3.109, -0.543, 0.051, 0.051, 0.029, lit)
    for (const s of [-1, 1]) {
      k.box(x + s * 1.608, 1.812, -0.009, 0.108, 2.803, 0.154, trim)
      if (door) {
        k.box(x + s * 0.994, 1.671, -0.334, 0.064, 3.097, 0.071, iron)
        k.rod(x + s * 0.09, 0.791, -0.303, x + s * 0.09, 1.703, -0.303, 0.024, 'metal:#907967')
      }
    }
    if (!door) {
      for (const [j, color] of [
        ['#947f68', '#963b32'],
        ['', ''],
        ['#333b4a', '#b7a48d'],
        ['#6a6556', '#eee4c5'],
      ][i].entries()) {
        k.at(x, 0, -0.773, 0, () => dressForm(k, j ? -0.531 : 0.514, 0.552, color, j ? 'jacket' : 'breton'))
      }
    }
  }
  for (const [j, lines] of [
    ['ユニ', 'クロ'],
    ['UNI', 'QLO'],
  ].entries()) {
    const x = -2.078 + (j - 0.5) * 0.422
    k.box(x, 3.838, 0.167, 0.381, 0.381, 0.124, '#d01019')
    lines.forEach((t, n) =>
      k.sign(x, 3.918 - n * 0.151, 0.237, 0.348, 0.152, t, '#d01019', '#ffffff', 0, {
        font: 'Arial',
        weight: 800,
        height: 0.977,
      })
    )
  }
  upper(k, w, 4, false)
}

export function arcadeFront(k: Kit, foundation: number) {
  const level = arcadeFrontLevel()
  const foot = k.ground(...arcadePoint(0, -lobbyDepth)) - level - 0.08
  const local = k.scope === 'building'
  rigid(k, level, () =>
    k.at(arcadeDoor[0], local ? level - foundation : 0, arcadeDoor[1], arcadeYaw, () => {
      arcadeLobby(k, foot)
      upper(k, 9.965, 3, true)
      k.at(arcadeShop[0], 0, arcadeShop[1], 0, () => uniqlo(k))
    })
  )

  // The playable recess drops 28 cm towards its doors. Bake the same
  // survey facets into an individual GLB, relative to the mall origin.
  const floor = [
    arcadePoint(-lobbyWidth, -lobbyDepth - 0.03),
    arcadePoint(-lobbyWidth, 0.12),
    arcadePoint(lobbyWidth, 0.12),
    arcadePoint(lobbyWidth, -lobbyDepth - 0.03),
  ]
  const lift = 0.005,
    flags = 'flags:#eee2cf'
  if (!local) return terrain(k, () => k.convexGround(floor, lift, flags))
  const [a, b, c, d] = floor.map(([x, z]): GroundPoint => [x, lift - foundation, z])
  const face = (a: GroundPoint, b: GroundPoint, c: GroundPoint) => k.tri(a, b, c, flags)
  drapeTriangle(a, b, c, face)
  drapeTriangle(a, c, d, face)
}
