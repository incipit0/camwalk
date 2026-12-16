import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { marketSash } from './marketJoinery'

// https://www.amorino.com/en/stores/amorino-cambridge
// https://admin.amorino.com/wp-content/uploads/2023/06/Ouverture-3.jpg
// https://www.twkeil.com/wp-content/uploads/2024/05/cambridge-7-8-market-street-image.png
const caramel = '#eabb80'
const bronze = '#a47647'
const ink = '#292326'
const marble = '#f6f0dc'
const sides = [-1, 1]

function medallion(k: Kit) {
  k.ball(0, 0, 0, 0.372, 0.272, 0.038, ink)
  k.ball(0.062, 0.109, 0.044, 0.069, 0.071, 0.014, marble)
  k.ball(-0.021, 0.017, 0.042, 0.079, 0.067, 0.011, marble)
  for (const side of sides) {
    k.rod(-0.046, -0.017, 0.044, -0.148 + side * 0.07, -0.14 - side * 0.06, 0.044, 0.025, marble)
    k.rod(-0.074, 0.062, 0.042, -0.196, 0.132 + side * 0.04, 0.042, 0.027, marble)
  }
  k.rod(0, 0.034, 0.047, 0.142, -0.017, 0.047, 0.021, marble)
  k.cyl(0.153, 0.011, 0.047, 0.038, 0.006, 0.119, marble)
}

function shop(k: Kit, w: number) {
  const edge = w / 2 - 0.335
  const pane = edge - 0.337
  k.box(0, 1.36, 0.033, w, 2.72, 0.084, 'cafeWindow:#946d51')
  k.box(0, 0.067, 0.163, w, 0.135, 0.354, 'metal:#a2a2a2')
  for (const s of sides) {
    const x = s * edge
    k.box(x, 1.355, 0.172, 0.672, 2.71, 0.356, caramel)
    for (const [y, h] of [
      [0.493, 0.706],
      [1.837, 1.717],
    ]) {
      k.box(x, y, 0.358, 0.565, h, 0.027, bronze)
      k.box(x, y, 0.377, 0.531, h - 0.046, 0.022, caramel)
    }
    k.box(s * pane, 1.36, 0.207, 0.095, 2.72, 0.253, ink)
  }
  k.box(0, 3.271, 0.157, w, 1.161, 0.334, caramel)
  k.box(0, 3.892, 0.164, w, 0.112, 0.451, '#494340')
  k.box(0, 3.419, 0.327, w - 0.047, 0.817, 0.105, caramel)
  for (const s of sides) {
    k.box(0, 3.42 + s * 0.372, 0.389, w - 0.086, 0.027, 0.032, bronze)
    for (let i = -15; i <= 15; i++)
      k.ball(((w - 0.194) * i) / 30, 3.42 + s * 0.375, 0.408, 0.014, 0.014, 0.012, ink)
  }
  k.at(-0.925, 3.423, 0.419, 0, () => medallion(k))
  k.sign(0.492, 3.423, 0.391, 1.991, 0.653, 'Amorino', caramel, ink, 0, {
    font: 'Palatino Linotype, Georgia, serif',
    weight: 400,
    height: 0.934,
    border: false,
  })
  k.rod(-edge, 3.612, 0.358, -edge, 3.612, 0.956, 0.033, ink)
  for (const s of sides) k.at(-edge, 3.321, 0.898, (s * Math.PI) / 2, () => medallion(k))

  // Open left leaf, fluted oak counter behind the two right glazed panels.
  k.box(pane / 2, 0.547, 0.139, pane, 0.847, 0.117, '#a17146')
  for (let i = 0; i < 5; i++) k.box(pane / 2, 0.243 + 0.156 * i, 0.213, pane, 0.138, 0.05, '#d2a97a')
  k.box(pane / 2, 0.944, 0.178, pane, 0.056, 0.214, marble)
  for (let i = 0; i < 8; i++) {
    const x = ((i + 0.5) * pane) / 8
    const colour = ['#a5af60', '#f5e7bc', '#b34052', '#73452c'][i % 4]
    k.ball(x, 1.034, 0.195, 0.115, 0.091, 0.075, colour)
  }
  k.box(pane / 2, 1.301, 0.17, pane, 0.034, 0.215, 'metal:#cdc8b6')
  for (const x of [0, pane / 2]) k.box(x, 1.382, 0.311, 0.078, 2.611, 0.095, ink)
  for (const y of [0.151, 2.644]) k.box(pane / 2, y, 0.313, pane, 0.098, 0.095, ink)
  k.cyl(0.301, 2.47, 0.186, 0.017, 0.017, 0.442, ink)
  k.ball(0.301, 2.239, 0.207, 0.201, 0.217, 0.097, '!#ffcc77')
  for (const dy of [-0.114, 0, 0.114]) k.box(0.301, 2.239 + dy, 0.302, 0.346, 0.016, 0.021, bronze)
  const x = pane * 0.739
  k.box(x, 1.55, 0.266, 0.596, 1.452, 0.068, ink)
  k.box(x, 1.55, 0.31, 0.527, 1.386, 0.036, marble)
  k.sign(x, 2.075, 0.338, 0.491, 0.119, 'The Signature', marble, ink, 0, { border: false })
  k.cyl(x, 1.302, 0.352, 0.15, 0.004, 0.477, '#d09552')
  for (let i = -1; i <= 1; i++) k.ball(x + i * 0.097, 1.603, 0.38, 0.105, 0.136, 0.055, '#f4cb87')
  k.ball(x, 1.778, 0.37, 0.096, 0.103, 0.04, '#de8f84')
}

export default {
  id: 'w1288730354',
  name: 'Amorino · 9 Market Street',
  view: [175.4, -225.28, 172.27, -231.615, 3.11],
  wall: 'stock:#d5c7a7',
  roof: 'slate:#827d7a',
  facade(k, { w, h, a, b }) {
    if (a[0] !== 168.14 || b[0] !== 175.28) return false
    // The short western section of the survey sits over the passage.
    const passage = 2.30
    k.box((passage - w) / 2, 3.635, 0.032, passage, .54, 0.083, 'stock:#d5c7a7')
    k.at(passage / 2, 0, 0, 0, () => shop(k, w - passage))
    for (let bay = -1; bay <= 1; bay++) {
      const x = (bay * w) / 3
      marketSash(k, x, 4.091, 1.723, 1)
      marketSash(k, x, 6.79, 1.513, 2)
      marketSash(k, x, h - 1.739, 1.075, 2)
      for (let i = -6; i <= 6; i++) {
        const angle = (i * Math.PI) / 13
        k.box(
          x + 0.744 * Math.sin(angle),
          5.856 + 0.629 * Math.cos(angle),
          0.072,
          0.181,
          0.167,
          0.173,
          i % 2 ? '#b79971' : '#c5af8b',
          0,
          0,
          -angle
        )
      }
    }
    k.box(0, h - 1.862, 0.073, w, 0.11, 0.243, marble)
    k.box(0, h, 0.036, w, 0.129, 0.319, '#746958')
    return true
  },
} satisfies BuildingDetail
