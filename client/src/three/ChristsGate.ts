import type { Kit } from './kit'

// Christ’s College, St Andrew’s Street, e15.
// https://www.christs.cam.ac.uk/great-gate
// https://www.christs.cam.ac.uk/sites/default/files/imageedit_1_5961306524.jpg
// The heraldic carving is simplified at street scale. The upper rose and
// portcullis switch sides below, either side of the crowned Beaufort arms.
const gold = 'metal:#d9ae5f'
const pale = 'portland:#eadac0'
const bed = 'portland:#b6a38b'
const rub = 'stone:#998369'
const red = '#8c2631'
const azure = '#202f56'

function emblem(k: Kit, x: number, y: number, size: number, rose: boolean) {
  const z = y > 6 ? 0.495 : 0.721
  k.box(x, y, z, size, size, 0.078, bed)
  if (rose) {
    for (let j = 0; j < 9; j++) {
      const a = (j * Math.PI * 2) / 9
      k.ball(
        x + Math.cos(a) * size * 0.266,
        y + Math.sin(a) * size * 0.266,
        z + 0.097,
        size * 0.189,
        size * 0.189,
        0.065,
        red
      )
    }
    k.ball(x, y, z + 0.122, size * 0.265, size * 0.265, 0.049, '#af3340')
    k.ball(x, y, z + 0.163, size * 0.089, size * 0.089, 0.039, gold)
  } else {
    for (let j = -2; j <= 2; j++) {
      const d = j * size * 0.18
      k.box(x + d, y, z + 0.111, size * 0.062, size * 0.815, 0.059, gold)
      k.box(x, y + d, z + 0.074, size * 0.815, size * 0.052, 0.052, gold)
    }
  }
  k.box(x, y + size * 0.478, z + 0.107, size * 0.84, size * 0.077, 0.116, gold)
  for (let j = -2; j <= 2; j++)
    k.ball(x + j * size * 0.186, y + size * 0.556, z + 0.115, size * 0.047, size * 0.102, 0.039, gold)
}

export function gateRelief(k: Kit) {
  k.box(0, 4.891, 0.503, 3.365, 1.523, 0.191, bed)
  for (const y of [4.13, 5.678]) k.box(0, y, 0.57, 3.532, 0.124, 0.372, pale)
  for (const s of [-1, 1]) {
    emblem(k, s * 1.38, 4.541, 0.491, s < 0)
    emblem(k, s * 1.38, 5.225, 0.57, s > 0)
    emblem(k, s * 1.054, 9.896, 0.998, s < 0)
    const lower = s < 0 ? red : azure
    k.box(s * 0.224, 5.271, 0.731, 0.449, 0.436, 0.111, s < 0 ? azure : red)
    k.box(s * 0.224, 4.884, 0.731, 0.449, 0.341, 0.111, lower)
    k.tri([s * 0.449, 4.714, 0.792], [0, 4.714, 0.792], [0, 4.443, 0.792], lower)
    k.rod(s * 0.449, 4.714, 0.796, 0, 4.443, 0.796, 0.032, gold)
    k.box(s * 0.451, 5.107, 0.786, 0.042, 0.798, 0.079, gold)
    for (const y of [4.829, 5.246]) {
      const lilies = s < 0 ? y > 5 : y < 5
      for (let i = -1; i <= 1; i++) {
        if (lilies) k.ball(s * 0.227 + i * 0.089, y + Math.abs(i) * 0.116, 0.799, 0.053, 0.079, 0.042, gold)
        else k.box(s * 0.227, y + i * 0.098 + 0.05, 0.811, 0.237, 0.038, 0.048, gold, 0, 0, 0.086)
      }
    }
    // White supporters in low relief alongside the quartered shield.
    const ivory = '#e7dbc3'
    k.rod(s * 1.071, 4.528, 0.738, s * 0.665, 5.188, 0.754, 0.119, ivory)
    k.ball(s * 0.701, 5.252, 0.781, 0.131, 0.157, 0.079, ivory)
    k.rod(s * 0.721, 5.343, 0.763, s * 0.845, 5.525, 0.773, 0.033, gold)
    k.rod(s * 0.748, 5.097, 0.81, s * 0.426, 4.94, 0.819, 0.045, ivory)
    k.rod(s * 1.066, 4.542, 0.774, s * 0.899, 4.155, 0.807, 0.058, ivory)
    k.rod(s * 0.069, 4.53, 0.737, s * 1.356, 3.273, 0.759, 0.035, gold)
  }
  k.box(0, 4.979, 0.804, 0.035, 1.075, 0.061, gold)
  for (const y of [5.499, 5.053]) k.box(0, y, 0.808, 0.927, 0.049, 0.061, gold)
  for (let i = -3; i <= 3; i++) k.ball(i * 0.122, 5.578, 0.834, 0.039, 0.096, 0.042, gold)

  // Lady Margaret's niche between the two upper windows.
  k.box(0, 7.05, 0.529, 0.734, 2.489, 0.188, rub)
  k.box(0, 5.931, 0.676, 0.83, 0.154, 0.491, pale)
  k.cyl(0, 6.719, 0.737, 0.157, 0.251, 1.397, '#544339', 8)
  k.ball(0, 7.584, 0.732, 0.163, 0.227, 0.139, pale)
  k.rod(-0.151, 6.328, 0.921, 0.137, 7.241, 0.908, 0.036, gold)
  k.box(0, 8.281, 0.698, 0.809, 0.185, 0.495, gold)
  for (const s of [-1, 1]) {
    k.box(s * 0.367, 7.043, 0.716, 0.077, 2.241, 0.121, pale)
    k.rod(s * 0.363, 8.297, 0.873, 0, 10.865, 0.787, 0.039, gold)
    k.rod(s * 0.348, 8.198, 0.889, 0, 8.771, 0.889, 0.034, gold)
  }
  k.rod(0, 8.29, 0.851, 0, 10.978, 0.773, 0.045, gold)
  k.ball(0, 10.96, 0.774, 0.077, 0.097, 0.077, gold)
  // Flagstaff and stays above the central parapet.
  k.cyl(0, 16.583, -0.443, 0.042, 0.042, 7.081, '#e3dfcf', 8)
  k.ball(0, 20.132, -0.443, 0.076, 0.094, 0.076, gold)
  for (const s of [-1, 1]) k.rod(0, 16.034, -0.443, s * 1.53, 13.327, -0.078, 0.014, '#392f2b')
}

export function gatePanels(k: Kit) {
  // Weathered oak frames and inset fields. Do not run the lower rails
  // through the wicket that was cut into the larger leaves.
  const oak = ['#76614d', '#705948', '#8a725b', '#67574a']
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.357
    const top = 3.658 - Math.abs(x) * 0.332 - x * x * 0.31
    for (const [j, [lo, hi]] of [
      [0.091, 0.478],
      [0.524, 1.294],
      [1.336, 2.366],
      [2.402, top],
    ].entries()) {
      if ((Math.abs(i) <= 1 && j < 3) || hi <= lo) continue
      const y = (lo + hi) / 2
      k.box(x, y, 0.523, 0.257, hi - lo - 0.055, 0.019, oak[(i + 4 + j) % oak.length])
      for (const s of [-1, 1]) {
        k.box(x + s * 0.132, y, 0.546, 0.039, hi - lo, 0.05, '#594839')
        k.box(x, y + s * ((hi - lo) / 2 - 0.012), 0.541, 0.291, 0.026, 0.033, '#8e775d')
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const y of [0.12, 0.498, 1.309]) k.box(s * 1.028, y, 0.554, 0.977, 0.072, 0.075, '#604f41')
    k.box(s * 0.497, 1.051, 0.59, 0.079, 2.125, 0.114, '#6c5948')
  }
  k.box(0, 2.114, 0.584, 1.087, 0.09, 0.133, '#7a634f')
  for (let j = -3; j <= 3; j++) {
    k.box(j * 0.118, 1.042, 0.607, 0.111, 1.971, 0.027, oak[(j + 3) % oak.length])
    for (const y of [0.183, 1.886]) k.ball(j * 0.118, y, 0.63, 0.014, 0.014, 0.009, '#3d352f')
  }
  k.box(0.309, 1.023, 0.631, 0.11, 0.209, 0.023, 'metal:#403930')
  k.ball(0.309, 1.053, 0.668, 0.046, 0.046, 0.039, gold)
  k.box(0, 0.061, 0.684, 0.924, 0.104, 0.296, rub)
}
