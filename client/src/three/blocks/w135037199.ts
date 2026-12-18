import type { Kit } from '../kit'
import { dormer, lead, panel, quad, stroke } from '../regional/millTownEnd'
import { iron, pairedSashes, parade, shelf, shopDoor, yellowStock } from '../regional/millTownParade'
import type { BuildingDetail } from './types'

// No. 4, the premises after the move from No. 46. The charity's close-up
// shows the yellow blind, notice, two rows of jackets and large landscape
// formats at the foot of the window.
// https://www.amnesty.org.uk/get-involved/ethical-shopping/amnesty-bookshops/the-amnesty-bookshop-cambridge/
const yellow = '#ffdf16'
const covers = [
  '#336c72',
  '#e3c085',
  '#af4039',
  '#456990',
  '#e4d8c1',
  '#597065',
  '#c08833',
  '#873d5e',
  '#eddf86',
  '#6f5545',
  '#98b6bf',
]

// Larger mounted prints at the bottom of the cases. Reproduce only the
// approximate areas of colour, not the individual jackets or prints.
function print(k: Kit, i: number) {
  panel(k, 0, 0, 0, 0.783, 0.362, '#e6ddc9')
  panel(k, 0, 0, 0.005, 0.704, 0.301, i === 3 ? '#e6ad2a' : '#c7d4d2')
  if (i === 0) {
    for (const x of [-0.136, 0.072]) {
      stroke(k, x - 0.102, -0.095, x + 0.114, 0.095, 0.012, 0.069, '#a84a3a')
      stroke(k, x - 0.144, -0.075, x + 0.063, 0.122, 0.013, 0.024, '#cb904a')
    }
  } else if (i === 1) {
    for (let j = 0; j < 7; j++) {
      const x = (j - 3) * 0.066,
        y = 0.119 * Math.sin(4 * j),
        z = 0.009 + j * 0.002
      k.tri([x - 0.135, y, z], [x + 0.123, -0.111, z], [x + 0.013, 0.122, z], j % 2 ? '#5f9553' : '#8aae60')
    }
    stroke(k, -0.232, 0.105, 0.207, -0.137, 0.024, 0.012, '#57828a')
  } else if (i === 2) {
    panel(k, 0.122, -0.038, 0.012, 0.183, 0.192, '#495d65')
    for (let j = 0; j < 4; j++) panel(k, 0.048 + 0.049 * j, 0.066, 0.012, 0.026, 0.036, '#495d65')
    for (let j = 0; j < 3; j++) panel(k, 0.067 + 0.055 * j, -0.031, 0.016, 0.023, 0.093, '#a7bbbb')
    panel(k, -0.103, 0.04, 0.014, 0.123, 0.021, '#a5593d')
  } else
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.12,
        z = 0.009 + j * 0.002
      k.tri(
        [x - 0.084, -0.143, z],
        [x + 0.099, -0.042, z],
        [x, 0.104 - 0.042 * Math.sin(j), z],
        j % 2 ? '#304d5e' : '#4e6750'
      )
    }
}

function books(k: Kit, left: number, right: number) {
  const w = right - left,
    mid = (left + right) / 2
  panel(k, mid, 0.938, 0.072, w - 0.094, 1.301, '#413931')
  // Set each row a little further back. The front cover and turned spine
  // share a vertical edge. Keep all markings abstract and unbranded.
  for (let i = 0; i < 4; i++) {
    const x = left + (w * (i + 0.5)) / 4
    k.at(x, 0.487, 0.179, 0, () => print(k, i))
  }
  for (let row = 0; row < 2; row++) {
    const y = 0.716 + row * 0.478,
      z = 0.195 - row * 0.063
    shelf(k, mid, y, z + 0.013, w - 0.071, '#423b34')
    const pitch = (w - 0.132) / 16
    for (let i = 0; i < 16; i++) {
      const index = 5 * i + 11 * row + Math.floor(i / 4)
      const x = left + 0.066 + pitch * (i + 0.5)
      const tint = covers[(index + 3 * row) % covers.length]
      const base = y + 0.025
      const h = 0.305 + ((index + row) % 4) * 0.031
      const width = 0.215 + (index % 3) * 0.026
      if ((i + 3 * row) % 5 === 2) {
        for (let j = -2; j <= 2; j++) {
          const t = h - 0.014 * (j + 1)
          panel(k, x + j * 0.055, base + t / 2, z, 0.048, t, covers[(i + j + 5) % covers.length])
          panel(k, x + j * 0.055, base + t - 0.074, z + 0.004, 0.034, 0.036, '#ece3ce')
        }
        continue
      }
      const a = x - width / 2,
        b = x + width / 2
      const skew = Math.sin(index * 4.27) * 0.022
      quad(k, [a, base, z], [b, base, z], [b + skew, base + h, z], [a + skew, base + h, z], tint)
      quad(
        k,
        [a, base, z],
        [a + skew, base + h, z],
        [a + skew - 0.022, base + h, z - 0.046],
        [a - 0.022, base, z - 0.046],
        '#665648'
      )
      const print = index % 3 === 0 ? '#302b2a' : '#f2e7c9'
      panel(k, x + skew, base + h - 0.064, z + 0.005, width * 0.762, 0.023, print)
      if (index % 5 === 0) {
        stroke(
          k,
          a + 0.052,
          base + 0.048,
          b - 0.056,
          base + h - 0.101,
          z + 0.005,
          0.061,
          covers[(index + 7) % covers.length]
        )
      } else if (index % 3 === 1) {
        panel(k, x, base + 0.149, z + 0.004, width * 0.437, 0.127, print)
        panel(k, x - 0.006, base + 0.143, z + 0.008, width * 0.243, 0.069, covers[(index + 5) % covers.length])
      } else if (index % 2 === 0) {
        panel(k, x, base + h - 0.103, z + 0.006, width * 0.506, 0.018, print)
        panel(k, x, base + 0.093, z + 0.004, width * 0.691, 0.113, covers[(index + 2) % covers.length])
      } else {
        k.tri(
          [a + 0.038, base + 0.033, z + 0.007],
          [b - 0.031, base + 0.045, z + 0.007],
          [x, base + h * 0.587, z + 0.007],
          covers[(index + 4) % covers.length]
        )
      }
    }
  }
  for (const x of [left + 0.065, mid, right - 0.064]) panel(k, x, 1.031, 0.099, 0.041, 1.503, iron)
}

function notice(k: Kit, x: number, y: number, z: number, w: number) {
  panel(k, x, y, z, w, 1.39 * w, '#f6eee1')
  panel(k, x, y + 0.437 * w, z + 0.005, w * 0.746, 0.083 * w, '#646361')
  for (let i = 0; i < 5; i++)
    panel(k, x, y + (0.21 - i * 0.121) * w, z + 0.005, (0.744 - 0.183 * (i % 2)) * w, 0.035 * w, '#81817d')
}

function bookshop(k: Kit, w: number) {
  pairedSashes(k, 0, 2)
  dormer(k, 0, 'brick', yellowStock, 3)
  const half = w / 2,
    left = 0.338 - half,
    right = half - 1.741,
    width = right - left
  const x = (left + right) / 2,
    entry = right + 0.595
  // Offset the room behind the display to bring the book-lined wall
  // into view. The projecting jamb hides its outer edge.
  k.box(x + 0.55, 1.382, 0.029, width + 1.104, 2.71, 0.032, 'shopWindow:#c7b197')
  books(k, left, right)
  k.box(x, 0.119, 0.09, width - 0.018, 0.284, 0.207, yellowStock)
  k.box(x, 0.266, 0.138, width + 0.035, 0.087, 0.264, iron)
  k.box(x, 1.506, 0.23, width - 0.024, 2.454, 0.014, 'plateGlass:#aebec9')
  // Four transoms over two lights. The rails pass in front of the cases.
  panel(k, x, 2.457, 0.091, width, 0.559, '#f4ce26')
  for (const y of [2.21, 2.27, 2.676]) panel(k, x, y, 0.101, width, 0.028, '#cba127')
  k.box(x, 2.192, 0.172, width, 0.064, 0.185, iron)
  for (let i = 0; i < 5; i++) {
    const u = left + (i * width) / 4
    if (i % 2) panel(k, u, 2.478, 0.247, 0.049, 0.532, iron)
    else k.box(u, 1.506, 0.154, 0.062, 2.469, 0.196, iron)
  }
  notice(k, right - 0.388, 1.677, 0.22, 0.481)
  shopDoor(k, entry, 1.197, iron, 0.703)
  for (const [dx, y, size] of [
    [-0.18, 1.667, 0.364],
    [0.221, 1.231, 0.298],
    [-0.133, 0.989, 0.247],
  ]) {
    notice(k, entry + dx, y, 0.101, size)
  }
  // The black fascia and yellow left panel remain in April 2026.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=kDKgX2K48oLrqacfi1PbGA&heading=213&pitch=11
  // The paired sash windows, brackets and slim signboard were in place
  // at Christmas 2020. https://www.geograph.org.uk/photo/6713959
  k.box(0, 3.095, 0.125, w - 0.039, 0.742, 0.269, iron)
  k.box(0, 3.491, 0.152, w - 0.016, 0.07, 0.337, lead)
  panel(k, 0, 3.419, 0.266, w - 0.049, 0.019, '#554f4b')
  const badge = left + 0.632
  panel(k, badge, 3.084, 0.271, 1.236, 0.664, yellow)
  for (const [name, y, h] of [
    ['AMNESTY', 3.12, 0.262],
    ['INTERNATIONAL', 2.897, 0.178],
  ] as const)
    k.sign(badge, y, 0.276, 1.066, h, name, 'transparent', iron, 0, { font: 'Arial', weight: 900, height: 1 })
  k.sign(0.456, 3.081, 0.274, 4.51, 0.677, 'Bookshop', 'transparent', '#fffef7', 0, {
    font: 'Arial',
    tracking: 0.041,
    height: 1.026,
    weight: 650,
  })
  // Simple white candle at the far right of the board.
  const u = half - 0.529
  panel(k, u, 3.051, 0.273, 0.096, 0.336, '#f3efdc')
  k.tri([u - 0.063, 3.246, 0.276], [u + 0.048, 3.246, 0.276], [u + 0.016, 3.376, 0.276], '#f3efdc')
  for (let i = 0; i < 18; i++) {
    const t = (i * Math.PI) / 6,
      p = t + Math.PI / 6
    stroke(
      k,
      u - 0.146 * Math.cos(t),
      2.884 + i * 0.019,
      u - 0.146 * Math.cos(p),
      2.903 + i * 0.019,
      0.278,
      0.024,
      '#f3efdc'
    )
  }
}
const model: BuildingDetail = {
  id: 'w135037199',
  name: 'Amnesty Bookshop',
  aliases: ['4 Mill Road', 'Books for Amnesty'],
  view: [1070.31, 255.81, 1067.8, 268.3, 3.3],
  ...parade([1071, 270.2], yellowStock, bookshop),
}
export default model
