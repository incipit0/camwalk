import type { Kit } from '../kit'

// Adult-sized jointed display form in a shallow shop window. Offset the
// knees, shoulders and wrists so pairs don't read as identical cut-outs.
export function dressForm(k: Kit, x: number, y: number, fabric: string, style: 'jacket' | 'skirt' | 'breton') {
  const resin = '#dccdb5',
    padded = style === 'jacket',
    skirt = style === 'skirt'
  const trousers = skirt ? resin : '#394b62'
  const lean = x > 0 ? 1 : -1
  k.at(x, y, 0.22, lean * 0.094, () => {
    k.ball(0.023 * lean, 1.638, 0, 0.101, 0.132, 0.099, resin)
    k.ball(0.023 * lean, 1.59, 0.021, 0.084, 0.091, 0.084, resin)
    k.cyl(0.018 * lean, 1.494, 0, 0.052, 0.067, 0.149, resin)
    k.ball(0.014 * lean, 1.372, 0, 0.229, 0.106, 0.106, fabric)
    k.ball(0.011 * lean, 1.259, 0, 0.186, 0.208, 0.119, fabric)
    k.ball(0, 1.069, 0, 0.168, 0.22, 0.106, fabric)
    k.ball(0, 0.89, 0, 0.181, 0.114, 0.105, trousers)
    for (const s of [-1, 1]) {
      const leg = s * lean > 0
      const knee = s * (leg ? 0.123 : 0.087)
      const foot = s * (leg ? 0.163 : 0.073)
      const z = leg ? 0.044 : -0.014
      k.rod(s * 0.084, 0.882, 0, knee, 0.503, z, 0.082, trousers, 10)
      k.ball(knee, 0.503, z, 0.081, 0.085, 0.078, trousers)
      k.rod(knee, 0.497, z, foot, 0.087, 0, skirt ? 0.042 : 0.065, trousers, 10)
      k.ball(foot, 0.081, 0.028, 0.075, 0.086, 0.113, '#6d4228')
      k.ball(foot, 0.038, 0.069, 0.074, 0.038, 0.124, '#382922')
      const shoulder = s * 0.189 + 0.014 * lean,
        elbow = s * (leg ? 0.252 : 0.266),
        wrist = s * (leg ? 0.185 : 0.242)
      const r = padded ? 0.069 : 0.056
      k.ball(shoulder, 1.377, 0, r, 0.081, r, fabric)
      k.rod(shoulder, 1.374, 0, elbow, 1.103, 0.022, r, fabric, 10)
      k.ball(elbow, 1.103, 0.022, r, r, r, fabric)
      k.rod(elbow, 1.103, 0.022, wrist, 0.871, 0.093, r - 0.006, fabric, 10)
      k.ball(wrist, 0.818, 0.093, 0.036, 0.076, 0.044, resin)
    }
    if (skirt) {
      k.cyl(0, 0.742, 0, 0.16, 0.243, 0.484, fabric, 18)
      k.cyl(0, 0.976, 0, 0.168, 0.174, 0.039, '#624532')
      for (let i = -3; i <= 3; i++) k.rod(i * 0.042, 0.945, 0.111, i * 0.064, 0.508, 0.151, 0.008, fabric)
    } else if (padded) {
      for (let i = 0; i < 6; i++)
        k.ball(
          0.004 * i * lean,
          0.941 + i * 0.086,
          0,
          0.211 - 0.033 * Math.sin(i * 0.827),
          0.083,
          0.136,
          fabric
        )
      k.rod(0, 0.896, 0.131, 0.018 * lean, 1.431, 0.131, 0.008, 'metal:#dac5a2')
      k.cyl(0.019 * lean, 1.442, 0, 0.133, 0.162, 0.118, fabric)
      for (const s of [-1, 1]) k.rod(s * 0.112, 1.061, 0.116, s * 0.154, 1.119, 0.095, 0.009, '#443a30')
    } else {
      for (let j = 0; j < 5; j++)
        k.cyl(0.003 * j * lean, 0.969 + j * 0.093, 0, 0.167, 0.168, 0.029, '#f3edd9', 20)
    }
  })
}
