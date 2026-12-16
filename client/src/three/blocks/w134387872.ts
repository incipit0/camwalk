import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// https://www.ryderamies.co.uk/contact-us/
// https://www.varsity.co.uk/interviews/31069
// https://www.gpsmycity.com/attractions/ryder-amies-32582.html
// https://historicengland.org.uk/listing/the-list/list-entry/1100341
const oak = '#633923'
const polish = '#905736'
const shadow = '#3e241c'
const gold = '#ffda84'
const stone = '#d9c6ab'
const white = '#f6efda'
const sides = [-1, 1]
const letters = { font: 'Georgia, serif', tracking: 0.037, height: 0.86, border: false }
const colours = ['#943734', '#323b62', '#e2be72', '#327069', '#a0d2ca', '#663252']

function sash(k: Kit, x: number, y: number, h: number) {
  k.box(x, y, 0.036, 1.319, h, 0.117, '#513e37')
  k.box(x, y, 0.096, 1.234, h - 0.04, 0.052, 'glass:#525b5f')
  for (const dx of [-0.592, 0.592]) k.box(x + dx, y, 0.146, 0.089, h, 0.078, white)
  for (const f of [-0.479, 0, 0.479]) k.box(x, y + f * h, 0.163, 1.264, 0.081, 0.058, white)
  k.box(x, y - h / 2 - 0.073, 0.12, 1.522, 0.146, 0.31, stone)
  for (let j = -5; j <= 5; j++)
    k.box(x + j * 0.134, y + h / 2 + 0.15, 0.055, 0.126, 0.294, 0.106, j ? '#a35337' : stone, 0, 0, -j * 0.061)
}

function ties(k: Kit, x: number, width: number) {
  for (let row = 0; row < 4; row++) {
    const y = 0.588 + 0.314 * row
    k.box(x, y, 0.219, width, 0.031, 0.223, polish)
    for (let i = 0; i < 8; i++) {
      const u = x + ((i - 3.5) * width) / 8
      const colour = colours[(row * 3 + i) % 6]
      k.box(u, y + 0.156, 0.211, width / 8 - 0.028, 0.27, 0.086, colour)
      k.box(u, y + 0.16, 0.264, width / 8, 0.041, 0.019, i % 2 ? gold : white, 0, 0, 0.52)
    }
  }
}

function blazer(k: Kit, x: number, colour: string) {
  k.cyl(x, 1.036, 0.219, 0.021, 0.021, 0.951, 'metal:#bc956e')
  k.cyl(x, 1.933, 0.215, 0.072, 0.089, 0.199, '#d4ae84')
  k.box(x, 1.473, 0.206, 0.412, 0.788, 0.159, colour)
  for (const side of sides) {
    k.box(x + side * 0.256, 1.501, 0.207, 0.124, 0.699, 0.129, colour, 0, 0, side * 0.129)
    k.box(x + side * 0.052, 1.73, 0.293, 0.102, 0.308, 0.026, white, 0, 0, -side * 0.27)
  }
  k.box(x, 1.719, 0.312, 0.052, 0.269, 0.021, '#952e39')
  for (const y of [1.31, 1.412, 1.514]) k.ball(x, y, 0.292, 0.019, 0.019, 0.017, gold)
}

function bay(k: Kit, x: number, width: number, legend: string, door = false) {
  k.box(x, 1.548, 0.04, width, 3.096, 0.117, 'retailWindow:#bb976f')
  k.box(x, 3.297, 0.203, width, 0.512, 0.413, oak)
  k.sign(x, 3.299, 0.42, width - 0.152, door ? 0.312 : 0.222, legend, oak, gold, 0, letters)
  for (const s of sides) {
    const u = x + s * (width / 2 - 0.068)
    k.box(u, 1.747, 0.234, 0.134, 3.493, 0.436, oak)
    k.box(u, 1.637, 0.456, 0.048, 2.236, 0.042, polish)
    k.box(u, 3.284, 0.247, 0.141, 0.484, 0.472, polish, 0.107)
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) * Math.PI) / 12
      k.box(
        u - s * (0.408 - 0.392 * Math.cos(a)),
        2.649 + 0.392 * Math.sin(a),
        0.315,
        0.137,
        0.133,
        0.181,
        polish,
        0,
        0,
        s * a
      )
    }
  }
  if (door) {
    k.sign(x, 2.751, 0.125, width - 0.411, 0.211, 'OLD SCHOOL COLOURS', shadow, gold, 0, letters)
    k.box(x, 0.056, 0.227, width - 0.252, 0.112, 0.463, stone)
    k.box(x, 2.442, 0.193, width - 0.24, 0.101, 0.181, oak)
    k.rod(x + 0.386, 0.863, 0.19, x + 0.386, 1.518, 0.19, 0.027, 'metal:#c39957')
    return
  }
  k.box(x, 0.291, 0.19, width - 0.239, 0.58, 0.394, oak)
  k.box(x, 0.307, 0.395, width - 0.337, 0.38, 0.036, polish)
  k.box(x, 0.307, 0.418, width - 0.409, 0.308, 0.026, oak)
  k.box(x, 0.58, 0.232, width - 0.211, 0.065, 0.442, polish)
  if (legend.startsWith('HOSIERS')) ties(k, x, width - 0.261)
  else for (const s of sides) blazer(k, x + (s * (width - 0.199)) / 4, s < 0 ? '#212c3a' : '#3e5947')
}

export default {
  id: 'w134387872',
  name: '22 King’s Parade · Ryder & Amies',
  view: [17.75, -117.42, 23.61, -115.13, 3.414],
  wall: 'brick:#c47f62',
  roof: 'slate:#a66851',
  facade(k, { w, h, yaw }) {
    const west = Math.sin(yaw) < -0.9
    if (!west && Math.cos(yaw) > -0.9) return false
    const count = west ? 2 : 5
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) / count - 0.5) * w
      sash(k, x, 5.396, 2.103)
      sash(k, x, 8.817, 1.79)
    }
    for (const y of [3.612, 3.783, h - 0.964, h - 0.849, h - 0.064])
      k.box(0, y, 0.127, w + 0.123, 0.123, 0.413, stone)
    for (let i = 0; i < w / 0.24; i++)
      k.box(i * 0.24 - w / 2 + 0.087, h - 1.112, 0.118, 0.111, 0.194, 0.245, stone)
    if (west) {
      k.cyl(0, 6.78, 0.189, 0.066, 0.066, 6.097, '#443a35')
      k.cyl(0, 9.968, 0.183, 0.191, 0.077, 0.288, '#443a35', 8)
      const span = (w - 1.451) / 2
      bay(k, -(w - span) / 2, span, 'HOSIERS & SHIRTMAKERS')
      bay(k, 0, 1.451, 'RYDER & AMIES', true)
      bay(k, (w - span) / 2, span, 'CLUB OUTFITTERS')
    } else {
      const legends = ['ROBE MAKERS', 'GENERAL TAILORS', 'RYDER & AMIES', 'CLUB OUTFITTERS']
      legends.forEach((legend, i) => bay(k, ((i - 1.5) * w) / 4, w / 4, legend))
      k.box(w / 2 + 0.16, 1.774, 0.184, 0.446, 3.548, 0.438, oak)
    }
    return true
  },
} satisfies BuildingDetail
