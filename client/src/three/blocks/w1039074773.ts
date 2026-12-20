import type { BuildingDetail } from './types'
import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import { arch, ivory, lead, pale, rainPipe } from '../AndrewWest'

// https://www.geograph.org.uk/photo/6922992 (facing the court)
// https://www.geograph.org.uk/photo/4926369 (northward view)
// https://www.find-court-tribunal.service.gov.uk/courts/cambridge-magistrates-court
// Limestone base with three shallow heads, then five and three round-headed
// lights in gault brick. The survey includes the higher rear range. Estimate
// the street cornice from its alignment with Grand Arcade in the photographs.
const id = 'w1039074773'
const bath = 'portland:#dcc295'
const gault = 'stock:#dbc594'
const sill = 'portland:#8f7e61'
const aluminium = 'metal:#afb0ae'

function light(k: Kit, x: number, y: number, width: number, h: number) {
  const r = width / 2
  const spring = y + h - r
  k.box(x, y + h / 2, 0.102, width, h, 0.052, 'glass:#3d4245')
  arch(k, x, spring, r, r, 0.119, 'stock:#9f8a68', gault)
  k.box(x, y - 0.068, 0.176, width + 0.353, 0.093, 0.262, sill)
  k.box(x, y + h * 0.474, 0.149, width, 0.061, 0.048, ivory)
  k.box(x, y + 0.05, 0.174, width, 0.067, 0.084, ivory)
  for (const s of [-1, 1]) {
    k.box(x + s * (r - 0.036), y + (h - r) / 2, 0.159, 0.064, h - r, 0.067, ivory)
    k.box(x + s * (r + 0.069), y + (h - r) / 2, 0.151, 0.114, h - r, 0.184, 'stock:#9f8a68')
    k.box(x + s * (r - 0.107), y - 0.174, 0.171, 0.104, 0.179, 0.127, sill)
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 10,
      b = ((i + 1) * Math.PI) / 10
    k.rod(
      x + (r - 0.036) * Math.cos(a),
      spring + (r - 0.036) * Math.sin(a),
      0.172,
      x + (r - 0.036) * Math.cos(b),
      spring + (r - 0.036) * Math.sin(b),
      0.172,
      0.031,
      ivory
    )
  }
}

// Simplified relief on the transom. The shield, crown and supporters
// are separate from the glazing so they remain legible at an angle.
function relief(k: Kit) {
  const silver = 'metal:#bdbdb7'
  k.box(0, 3.12, 0.139, 0.367, 0.281, 0.027, silver)
  k.ball(0, 2.978, 0.133, 0.188, 0.164, 0.035, silver)
  k.box(0, 3.073, 0.158, 0.033, 0.38, 0.009, lead)
  k.box(0, 3.131, 0.158, 0.351, 0.033, 0.009, lead)
  for (const s of [-1, 1]) {
    k.ball(s * 0.334, 3.099, 0.148, 0.095, 0.178, 0.031, silver)
    k.ball(s * 0.304, 3.266, 0.151, 0.078, 0.069, 0.043, silver)
    k.rod(s * 0.361, 3.066, 0.15, s * 0.181, 3.168, 0.15, 0.035, silver)
    k.rod(s * 0.352, 3.069, 0.15, s * 0.455, 2.882, 0.15, 0.036, silver)
    k.rod(s * 0.334, 3.032, 0.15, s * 0.511, 3.244, 0.15, 0.022, silver)
    k.box(s * 0.227, 2.846, 0.146, 0.52, 0.053, 0.037, silver, 0, 0, 0.146 * s)
  }
  for (const j of [-1, 0, 1]) k.ball(j * 0.096, 3.334, 0.144, 0.052, 0.073, 0.036, silver)
}

function entrances(k: Kit, w: number) {
  // Carry the plinth and steps into the downhill paving. The three
  // thresholds share a lower lip where the footway runs across them.
  const foot = k.scope === 'district' ? 0.12 : 0
  k.box(0, 2.112 - foot / 2, 0.047, w, 4.224 + foot, 0.073, bath)
  k.box(0, 4.259, 0.128, w, 0.153, 0.288, lead)
  k.box(0, 3.51, 0.135, w, 0.065, 0.201, pale)
  k.sign(0, 3.878, 0.102, w - 0.69, 0.52, 'CAMBRIDGE MAGISTRATES’ COURTS', 'transparent', '#816d4d', 0, {
    font: 'Georgia',
    height: 0.875,
    weight: 500,
    tracking: 0.024,
    raised: true,
  })
  for (const i of [-1, 0, 1]) {
    const x = i * w * 0.326,
      r = i ? 1.168 : 1.527
    const spring = i ? 2.438 : 2.774
    const rise = i ? 0.305 : 0.614
    const fanlight = i === -1 ? '!#ffe7b0' : i ? 'glass:#6e6d63' : 'glass:#323333'
    k.box(x, (spring + rise) / 2, 0.109, 2 * r, spring + rise, 0.039, fanlight)
    arch(k, x, spring, r, rise, 0.094, 'portland:#bea880', bath)
    k.box(x, 1.205, 0.143, 2 * r, 2.336, 0.024, aluminium)
    for (const side of [-1, 1]) {
      k.box(x + side * (r + 0.098), spring / 2, 0.166, 0.196, spring, 0.177, bath)
      k.box(x + side * (r + 0.098), 0.448 - foot / 2, 0.174, 0.217, 0.895 + foot, 0.196, 'stone:#77726b')
      const panel = x + side * (r * 0.49)
      k.box(panel, 1.193, 0.174, r - 0.165, 2.178, 0.029, i ? 'metal:#7e807d' : 'glass:#383b38')
      if (i) {
        // The flanking entrances have frosted panels and central pull
        // handles. The south door sits under a warm backlit transom.
        k.box(panel, 1.277, 0.193, r - 0.237, 1.954, 0.015, 'glass:#939895')
        k.box(panel, 0.207, 0.205, r - 0.182, 0.158, 0.022, aluminium)
        k.box(x + side * 0.041, 1.201, 0.201, 0.028, 2.188, 0.027, 'metal:#474641')
        if (side === 1) {
          k.rod(x + 0.165, 0.971, 0.286, x + 0.165, 1.412, 0.286, 0.026, aluminium)
          for (const y of [0.972, 1.412]) k.box(x + 0.165, y, 0.237, 0.043, 0.041, 0.087, aluminium)
        }
      } else {
        k.rod(side * 0.163, 0.841, 0.212, side * 0.163, 1.545, 0.212, 0.027, 'metal:#999892')
        k.box(panel, 1.49, 0.204, 0.321, 0.292, 0.013, ivory)
        k.box(panel, 1.548, 0.217, 0.234, 0.047, 0.019, '#536476')
        for (const y of [1.392, 1.429, 1.466]) k.box(panel, y, 0.224, 0.234, 0.012, 0.01, '#7a858b')
      }
    }
    k.box(x, 2.325, 0.165, r * 2, 0.084, 0.062, 'metal:#888884')
    k.box(x, 0.079 - foot, 0.166, r * 2, 0.123 + foot, 0.314, 'stone:#746d66')
  }
  for (const side of [-1, 1]) {
    k.box(side * 1.938, 1.209, 0.109, 0.18, 0.258, 0.072, 'metal:#65625c')
    k.box(side * 1.938, 1.251, 0.154, 0.11, 0.086, 0.021, lead)
    k.ball(side * 1.938, 1.151, 0.155, 0.022, 0.022, 0.013, aluminium)
  }
  relief(k)
}

export default {
  id,
  name: 'Cambridge Magistrates’ Court',
  aliases: [
    '12 St Andrew’s Street',
    '12 Saint Andrew’s Street',
    'Cambridge Magistrates Courts',
    'Magistrates Court',
  ],
  // Diagonal from between S2 and S3 so the shelter clears the entrance.
  view: [353.41, -45.9, 344.73, -48.49, 4.51],
  eaves: 12,
  wall: gault,
  facade(k, face) {
    const { w, h, yaw } = face
    if (Math.sin(yaw) < 0.84 || w < 10) return false
    // The public entrance is 90 cm above the centre of this deep site.
    // Keep the heraldry and three arches together and share the reduced
    // height between both window rows beneath the existing cornice.
    const lift = streetThreshold(k, id, face, 0, 0.323)
    k.at(0, lift, 0, 0, () => entrances(k, w))
    for (let i = -2; i <= 2; i++) light(k, i * w * 0.183, 4.625 + lift, i ? 1.576 : 1.944, 2.811 - lift / 2)
    for (const i of [-1, 0, 1]) light(k, i * w * 0.29, 8.292 + lift / 2, 1.472, 2.412 - lift / 2)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 19; j++) {
        const q = j % 2 ? 0.189 : 0.432
        k.box((side * (w - q)) / 2, 4.516 + j * 0.355 + lift * (1 - j / 18), 0.086, q, 0.292, 0.158, pale)
      }
      k.box(side * (w / 2 - 0.197), h - 0.081, 0.021, 0.408, 0.665, 0.432, sill)
    }
    k.box(0, 11.266, 0.132, w, 0.157, 0.312, sill)
    k.box(0, h - 0.064, 0.076, w, 0.136, 0.232, lead)
    rainPipe(k, w / 2 - 0.065, h, 4.312 + lift)
    return true
  },
} satisfies BuildingDetail
