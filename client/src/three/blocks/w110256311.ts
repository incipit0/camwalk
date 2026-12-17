import type { Kit } from '../kit'
import { chestertonApron } from '../regional/chestertonRoad'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// South side of Chesterton Road, immediately east of The Boathouse. Proportions
// scaled from Ken Barley's square-on photograph of 1 August 2022, using the
// mapped 12.52 m frontage. CAMRA's May view resolves the recessed reader board.
// https://www.flickr.com/photos/kenbarley/52316594805
// https://camra.org.uk/pubs/tivoli-cambridge-131297
// https://www.thetivoli.co.uk/contact-us
// https://democracy.cambridge.gov.uk/documents/s59085/2104698S73%20-%20Report.pdf
const blue = '#153956',
  navy = '#0c273d',
  white = 'plaster:#fffdf4',
  trim = 'portland:#fffbec',
  coping = 'metal:#4e5355',
  brass = 'metal:#c2a063'

function parapet(k: Kit, w: number) {
  k.box(0, 9.04, 0.084, w + 0.12, 0.16, 0.47, trim)
  k.box(0, 9.42, -0.096, w, 0.72, 0.32, white)
  // The stepped crown rises behind a ribbed circular medallion.
  for (const [i, span] of [4.56, 4.03, 3.59, 3.04, 2.37, 1.68].entries()) {
    k.box(0, 9.92 + i * 0.25, -0.088, span, 0.26, 0.32, white)
    k.box(0, 10.06 + i * 0.25, -0.089, span + 0.032, 0.048, 0.358, coping)
  }
  k.cyl(0, 10.17, 0.147, 0.55, 0.55, 0.184, trim, 32, Math.PI / 2)
  for (let i = 0; i < 36; i++) {
    const t = (i * Math.PI) / 18
    k.box(0.54 * Math.cos(t), 10.17 + 0.54 * Math.sin(t), 0.224, 0.16, 0.062, 0.128, trim, 0, 0, t)
  }
  for (const s of [-1, 1]) {
    const x = s * 4.41
    k.box(x, 9.18, 0.131, 3.95, 0.2, 0.58, trim)
    k.box(x, 9.69, 0.04, 2.21, 0.784, 0.19, white)
    k.box(x, 10.1, 0.072, 2.24, 0.066, 0.26, coping)
    k.box(x, 8.47, 0.091, 3.72, 0.74, 0.234, white)
    for (const j of [-1, 0, 1]) k.cyl(x + j * 1.432, 8.53, 0.247, 0.211, 0.211, 0.125, trim, 20, Math.PI / 2)
  }
}

function screen(k: Kit) {
  // Continuous white piers frame a blind round-headed opening. A three-piece
  // blue keystone bridges its crown and the thin cornice.
  k.cyl(0, 5.46, 0.061, 2.24, 2.24, 0.141, blue, 56, Math.PI / 2)
  k.box(0, 4.57, 0.093, 5.18, 1.81, 0.103, blue)
  k.box(0, 4.23, 0.178, 5.16, 0.079, 0.102, navy)
  for (const s of [-1, 1]) {
    k.box(s * 2.41, 5.27, 0.167, 0.399, 0.177, 0.16, navy)
    k.box(s * 2.32, 4.64, 0.16, 0.087, 1.4, 0.092, navy)
    k.box(s * 0.249, 8.307, 0.197, 0.239, 1.255, 0.242, blue, 0, 0, -s * 0.106)
  }
  k.box(0, 8.31, 0.227, 0.361, 1.29, 0.303, blue)
  const letters = { font: 'Arial', weight: 900, raised: true, height: 1.19, tracking: 0.049 }
  k.sign(0, 6.58, 0.17, 1.33, 0.59, 'THE', 'transparent', '#fffef0', 0, letters)
  k.sign(0, 5.707, 0.177, 4.26, 1.06, 'TIVOLI', 'transparent', '#fffef0', 0, letters)
}

function wings(k: Kit, s: number) {
  const x = s * 4.415
  for (const j of [-1, 1]) {
    const u = x + j * 1.432
    for (let i = 0; i < 25; i++) {
      const y = 0.163 + i * 0.32
      k.box(u, y, 0.115, 0.771, 0.293, 0.246, y < 3.91 ? blue : white)
    }
    for (const y of [2.48, 7.96]) {
      k.box(u, y, 0.257, 0.316, 0.26, 0.144, y < 3 ? blue : trim)
      k.cyl(u, y, 0.347, 0.081, 0.081, 0.088, y < 3 ? navy : trim, 10, Math.PI / 2)
    }
  }
  // Above the blind panel are two stone shelves supporting a vertical fin.
  for (const y of [5.52, 7.13]) k.box(x, y, 0.153, 1.57, 0.064, 0.347, trim)
  k.box(x, 6.48, 0.279, 0.098, 2.108, 0.543, blue)
  k.box(x, 6.48, 0.561, 0.072, 1.94, 0.037, '#efebdb')
  k.box(x, 2.88, 0.154, 3.72, 0.499, 0.214, blue)
  k.box(x, 1.308, 0.101, 2.028, 2.629, 0.112, navy)
  for (const j of [-1, 1]) {
    const u = x + 0.466 * j
    k.box(u, 1.262, 0.157, 0.904, 2.51, 0.059, blue)
    for (const y of [0.594, 1.548, 2.153]) {
      const h = y < 1 ? 0.899 : 0.466
      k.box(u, y, 0.194, 0.699, h, 0.032, navy)
      k.box(u, y, 0.213, 0.606, h - 0.096, 0.033, blue)
    }
    k.cyl(x + 0.129 * j, 1.024, 0.254, 0.023, 0.023, 0.352, brass, 8)
  }
  const poster = s * 2.97
  k.box(poster, 1.317, 0.296, 0.64, 0.864, 0.109, brass)
  k.box(poster, 1.317, 0.358, 0.56, 0.776, 0.034, '#f6e0ba')
  for (const j of [-1, 0, 1])
    k.box(poster, 1.312 + j * 0.225, 0.388, 0.462, 0.159, 0.042, j === 0 ? '#ba5243' : '#3e7580')
}

function foyer(k: Kit) {
  k.box(0, 1.612, 0.093, 4.43, 3.236, 0.154, navy)
  for (const j of [-1, 1]) {
    k.box(1.673 * j, 1.222, 0.184, 0.951, 2.401, 0.051, 'glass:#2a3844')
    for (const y of [0.56, 1.26, 1.914]) k.box(1.673 * j, y, 0.229, 0.972, 0.055, 0.052, navy)
    k.box(j * 0.421, 1.033, 0.19, 0.798, 2.065, 0.049, 'restaurantWindow:#937856')
    k.box(j * 0.961, 1.054, 0.208, 0.272, 2.119, 0.236, blue)
    k.cyl(j * 0.149, 1.033, 0.263, 0.023, 0.023, 0.619, brass, 8)
  }
  k.sign(0, 2.255, 0.271, 1.328, 0.248, 'THE TIVOLI', '#153956', '#fbf6e7', 0, { font: 'Arial' })
  k.box(0, 2.963, 0.335, 4.31, 1.09, 0.663, navy)
  for (const [i, text] of [
    'BASEMENT    GROUND       FIRST      SECOND',
    'CLUB             THE         ELECTRIC    PRIVATE HIRE',
    'SHUFFLE   ASSEMBLY HALL    GREENS    & ROOFTOP',
  ].entries()) {
    k.sign(0, 3.285 - i * 0.307, 0.68, 4.09, 0.284, text, '#fffbee', i ? '#28262b' : '#9c433b', 0, {
      font: 'Arial',
      height: 0.93,
      weight: 700,
    })
  }
  for (let i = -13; i <= 13; i++) k.ball(i * 0.153, 2.446, 0.67, 0.024, 0.024, 0.024, '!#fff0bd')
}

const model: BuildingDetail = {
  extra: chestertonApron,
  id: 'w110256311',
  name: 'The Tivoli',
  aliases: ['Tivoli Cinema', '16 Chesterton Road'],
  view: [418.1, -1107.4, 428.8, -1090.45, 5.1],
  wall: white,
  eaves: 9.06,
  roofRise: 0,
  roof: 'metal:#6c7070',
  facade(k, { a, w, h }) {
    if (near(a, 434.6, -1092.8)) {
      k.box(0, 1.857, 0.041, w, 3.766, 0.116, blue)
      k.box(0, 3.744, 0.154, w + 0.1, 0.157, 0.49, trim)
      parapet(k, w)
      screen(k)
      for (const side of [-1, 1]) wings(k, side)
      foyer(k)
    } else if (!near(a, 423, -1088.1)) {
      // The old auditorium has largely solid flanks. Reserve the open
      // terrace treatment for the short Cam end, away from the houses.
      k.box(0, h - 0.092, 0.052, w, 0.19, 0.188, coping)
      k.box(0, 0.193, 0.051, w, 0.431, 0.116, navy)
      if (near(a, 436.5, -1055.7)) {
        for (const y of [1.68, 4.7, 7.72]) {
          k.box(0, y, 0.046, w - 0.65, 2.43, 0.117, 'glass:#738a90')
          k.box(0, y - 1.228, 0.113, w, 0.168, 0.332, coping)
          for (let i = -3; i <= 3; i++) k.box(i * 1.278, y, 0.136, 0.098, 2.467, 0.167, navy)
        }
      } else if (w > 5) {
        for (const s of [-1, 1]) k.box(s * (w / 2 - 0.217), 4.51, 0.061, 0.34, 8.99, 0.186, white)
      }
    }
    return true
  },
}

export default model
