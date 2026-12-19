import type { BufferGeometry, Object3D } from 'three'
import type { MarketStall } from '@camwalk/shared'

type Add = (
  geo: BufferGeometry,
  bone: Object3D,
  colour: number,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  rx?: number,
  rz?: number
) => void

export const aprons = { bakery: 0x9a3b27, coffee: 0x194060, wraps: 0x1c6b64, grill: 0x7b2340, juice: 0x24553b }

// Keep clothing and food in the pedestrian instance batches, including shadows.
export function uniform(
  add: Add,
  box: BufferGeometry,
  ball: BufferGeometry,
  torso: Object3D,
  head: Object3D,
  colour: number
) {
  const canvas = 0xffe6b1
  for (const side of [-1, 1]) {
    add(box, torso, colour, side * 0.093, 0.46, -0.122, 0.033, 0.19, 0.025, 0, side * 0.09)
    add(box, torso, canvas, side * 0.1, 0.358, -0.16, 0.02, 0.02, 0.01)
  }
  add(box, torso, colour, 0, 0.19, -0.138, 0.27, 0.39, 0.032)
  add(box, torso, colour, 0, -0.046, -0.146, 0.36, 0.267, 0.039)
  add(box, torso, canvas, 0, 0.114, -0.166, 0.18, 0.016, 0.01)
  add(box, torso, colour, 0, 0.063, -0.17, 0.18, 0.085, 0.015)
  add(ball, head, colour, 0, 0.2, 0, 0.108, 0.082, 0.117)
  add(ball, head, colour, 0, 0.183, -0.084, 0.102, 0.013, 0.104, 0.07)
  add(box, head, canvas, 0, 0.215, -0.115, 0.044, 0.029, 0.008)
}

export function serving(
  add: Add,
  box: BufferGeometry,
  ball: BufferGeometry,
  hand: Object3D,
  kind: MarketStall['kind']
) {
  const bread = 0xe9963d,
    paper = 0xffefd0,
    leaf = 0x73ad3c
  switch (kind) {
    case 'coffee':
    case 'juice':
      add(box, hand, kind === 'juice' ? 0xffac15 : paper, 0, 0, 0, 0.089, 0.137, 0.089)
      add(box, hand, aprons[kind], 0, 0.003, 0, 0.092, 0.053, 0.092)
      add(box, hand, kind === 'juice' ? paper : 0x312529, 0, 0.068, 0, 0.104, 0.019, 0.104)
      break
    case 'wraps':
      add(box, hand, paper, 0, -0.005, 0, 0.087, 0.155, 0.087)
      add(ball, hand, 0xf3ce86, 0, 0.078, 0, 0.054, 0.059, 0.063)
      add(ball, hand, leaf, 0, 0.115, 0, 0.049, 0.031, 0.054)
      add(ball, hand, 0xd73d22, 0.019, 0.118, 0.037, 0.028, 0.025, 0.02)
      break
    case 'bakery':
      add(ball, hand, paper, 0, 0.011, 0, 0.098, 0.011, 0.096)
      add(ball, hand, bread, 0, 0.049, 0, 0.083, 0.045, 0.083)
      add(ball, hand, 0x8d4624, 0, 0.085, 0, 0.046, 0.012, 0.045)
      add(ball, hand, bread, 0, 0.093, 0, 0.028, 0.009, 0.023)
      break
    case 'grill':
      add(ball, hand, bread, 0, 0, 0, 0.093, 0.028, 0.09)
      add(ball, hand, 0x63341b, 0, 0.034, 0, 0.096, 0.024, 0.094)
      add(box, hand, leaf, 0, 0.052, 0, 0.172, 0.016, 0.178)
      add(ball, hand, bread, 0, 0.075, 0, 0.095, 0.047, 0.093)
  }
}
