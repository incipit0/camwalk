import type { BuildingDetail } from './types'
// College range at the exit from Rose Crescent. MarketPhoto owns the five
// south-facing segments. The cut stone return and recessed corner window
// are visible at https://unsplash.com/photos/R5P1haqb7YU. Trading name:
// https://www.linkedin.com/posts/j-barbour-%26-sons-ltd_new-store-opening-cambridge-meet-barbour-activity-7270779808358227969-n96o
const dress = 'stone:#dac39e',
  black = '#232521',
  pale = '#f0dfc4'
export default {
  id: 'w13864148',
  name: 'Barbour · 16 Market Hill',
  view: [105.42, -200.68, 101.937, -195.097, 2.22],
  facade(k, { x, w, h, yaw }) {
    if (x < 100 || Math.sin(yaw) < 0.8) return false
    k.box(0, h / 2, 0.041, w, h, 0.087, 'stone:#d7c4a2')
    k.box(0, 0.204, 0.078, w, 0.408, 0.176, 'stone:#a18d73')
    const start = -w / 2
    for (const y of [3.94, 6.878, h - 0.417]) k.box(0, y, 0.109, w + 0.067, 0.1, 0.243, dress)
    for (let j = 0; j < 5; j++) {
      const u = ((j - 2) * w) / 5
      for (let y = 5.318; y < h - 0.88; y += 2.914) {
        k.box(u, y, 0.097, 1.354, 1.857, 0.109, 'glass:#515b61')
        for (const s of [-1, 0, 1]) k.box(u + s * 0.648, y, 0.157, 0.101, 2.014, 0.158, dress)
        for (const s of [-1, 0.373, 1]) k.box(u, y + s * 0.929, 0.161, 1.506, 0.094, 0.178, dress)
      }
    }
    for (let j = 0; j < 2; j++) {
      const u = start + 1.783 + j * 3.217
      k.box(u, 1.551, 0.102, 3.107, 3.076, 0.194, black)
      k.box(u, 1.614, 0.199, 2.931, 2.655, 0.051, 'shopWindow:#c7af8b')
      for (const s of [-1, 1]) {
        k.box(u + s * 0.573, 1.523, 0.29, 0.631, 1.061, 0.167, s < 0 ? '#615940' : '#3b4436')
        k.box(u + s * 0.573, 1.523, 0.382, 0.018, 1.061, 0.017, '#b19c73')
        k.ball(u + s * 0.573, 2.179, 0.289, 0.138, 0.193, 0.114, '#c1af95')
        k.box(u + s * 0.573, 0.681, 0.285, 0.477, 0.745, 0.117, '#3d3b33')
      }
    }
    k.sign(start + 1.782, 3.344, 0.212, 2.893, 0.492, 'Barbour', black, pale, 0, {
      border: false,
      height: 0.836,
    })
    const door = start + 8.77
    k.box(door, 1.524, 0.169, 2.442, 3.058, 0.193, dress)
    k.box(door, 1.39, 0.274, 1.993, 2.776, 0.048, '#504031')
    for (const y of [0.767, 2.011])
      for (const s of [-1, 1]) k.box(door + s * 0.467, y, 0.309, 0.794, 1.069, 0.045, '#352b24')
    k.box(start + 12.177, 1.793, 0.091, 1.684, 1.96, 0.089, 'leaded:#52595f')
    for (const s of [-1, 0, 1]) k.box(start + 12.177 + s * 0.824, 1.793, 0.178, 0.106, 2.033, 0.139, dress)
    return true
  },
} satisfies BuildingDetail
