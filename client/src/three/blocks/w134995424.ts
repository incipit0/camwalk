import type { Kit } from '../kit'
import { fascia, millGables } from '../regional/millGables'
import { panel } from '../regional/millPanels'
import type { BuildingDetail } from './types'

// 98A. The 2024 property photograph and October Street View show a white
// (including the diagonal braces) oriel, a cobalt office, silver lettering,
// a projecting sign and one grid of six sheets behind the glass.
// https://www.pure-living.co.uk/contact-us
// https://millroadcambridge.org/blogs/members/pure-living
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=69
// https://media.onthemarket.com/properties/14537918/1481862264/image-0-1024x1024.jpg
// https://www.google.com/maps/@?api=1&map_action=pano&pano=3fq39DhtQbHb3BOFqg-PmA&heading=162&pitch=8&fov=76
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ghIcltYJmyW2WIbKWNREHg&heading=264&pitch=5&fov=68
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=18
const blue = { body: '#2557aa', shade: '#1c3876', edge: '#4976bf' },
  silver = '#e2e1cd'

function particulars(k: Kit) {
  for (const x of [0.991, 1.633]) {
    for (const s of [-1, 1]) panel(k, x + s * 0.239, 1.351, 0.182, 0.01, 2.454, '#acc1c9')
    for (let row = 0; row < 3; row++) {
      const y = 0.692 + row * 0.519
      // Stylised thumbnails on the suspended sheets, without fabricated
      // listings. Each is a little roof and window detail on a sky crop.
      panel(k, x, y, 0.192, 0.579, 0.398, blue.shade)
      panel(k, x, y, 0.199, 0.544, 0.369, '#f5f4eb')
      panel(k, x, y + 0.13, 0.204, 0.509, 0.053, blue.body)
      panel(k, x - 0.11, y + 0.002, 0.204, 0.248, 0.167, row === 1 ? '#a8bab8' : '#8eabc0')
      const end = x > 1.4
      panel(
        k,
        x - 0.109,
        y - 0.036,
        0.209,
        end ? 0.209 : 0.179,
        0.087,
        row === 2 ? '#b58066' : end ? '#ede6c7' : '#d1b490'
      )
      k.tri(
        [x - 0.217, y + 0.009, 0.213],
        [x - 0.005, y + 0.009, 0.213],
        [x - (end ? 0.149 : 0.109), y + (end ? 0.046 : 0.074), 0.213],
        end ? '#86533c' : '#5b5048'
      )
      for (const d of [-1, 1]) panel(k, x - 0.11 + d * 0.052, y - 0.031, 0.215, 0.036, 0.044, blue.shade)
      for (const d of [-1, 0, 1]) panel(k, x + 0.134, y + 0.043 * d, 0.211, d ? 0.15 : 0.191, 0.015, '#79818b')
      panel(k, x - 0.055, y - 0.127, 0.212, 0.351, 0.026, '#64707c')
    }
  }
}

function office(k: Kit, w: number) {
  fascia(k, w, blue)
  // Trim 42 transparent columns per side at the same pixel density.
  k.sign(0, 3.153, 0.384, (3.485 * 840) / 924, 0.379, 'PURE LIVING', 'transparent', silver, 0, {
    height: 0.886,
    weight: 600,
    raised: true,
    tracking: 0.018,
  })
  k.sign(0, 2.877, 0.384, 1.977, 0.166, 'Sales & Lettings', 'transparent', silver, 0, {
    weight: 600,
    height: 0.888,
    raised: true,
  })
  // The projecting sign is mounted on the bistro-side pier.
  k.box(2.926, 2.423, 0.452, 0.109, 0.465, 0.554, '#d9d9ce')
  for (const s of [-1, 1]) {
    k.at(2.926 + s * 0.063, 0, 0.456, (s * Math.PI) / 2, () => {
      panel(k, 0, 2.423, 0, 0.477, 0.389, blue.shade)
      for (const x of [-0.094, 0.094]) panel(k, x, 2.441, 0.006, 0.16, 0.031, silver)
      panel(k, 0, 2.391, 0.006, 0.247, 0.011, silver)
    })
  }
  // The original central entry axis is retained. The photographed office
  // door is further left, so the three fixed lights have unequal spans.
  k.box(0.011, 1.371, 0.041, 5.696, 2.671, 0.031, 'shopWindow:#828b97')
  panel(k, -2.592, 1.339, 0.097, 0.649, 2.788, blue.body)
  for (const [y, h] of [
    [1.312, 0.986],
    [0.568, 0.317],
  ]) {
    panel(k, -2.588, y, 0.112, 0.454, h, '#ddd9d1')
    for (let i = -1; i <= 1; i++) panel(k, -2.588, y + (i * h) / 4, 0.118, 0.327, 0.013, '#868e9a')
  }
  // Desk, screen, chair backs and low cabinet behind the suspended cards.
  panel(k, -1.404, 0.518, 0.118, 1.626, 0.728, '#c7b499')
  panel(k, -1.406, 0.905, 0.123, 1.663, 0.062, '#ebe4d8')
  panel(k, -1.406, 0.852, 0.127, 1.642, 0.041, '#8f7a64')
  for (const x of [-2.069, -1.448, -0.756]) panel(k, x, 0.506, 0.129, 0.025, 0.688, '#897663')
  panel(k, -1.522, 1.003, 0.126, 0.073, 0.157, '#504e49')
  panel(k, -1.522, 1.242, 0.131, 0.57, 0.346, '#445062')
  panel(k, -1.522, 1.251, 0.14, 0.534, 0.301, '#677788')
  for (const x of [-1.929, -1.143]) {
    for (const d of [-1, 1]) panel(k, x + d * 0.178, 0.429, 0.158, 0.021, 0.547, '#373738')
    panel(k, x, 0.754, 0.166, 0.431, 0.358, '#dfded7')
    panel(k, x, 0.563, 0.171, 0.419, 0.057, '#a99f91')
    panel(k, x, 0.513, 0.175, 0.397, 0.039, '#73685e')
  }
  panel(k, 2.421, 0.302, 0.131, 0.837, 0.336, '#cda061')
  particulars(k)
  for (const [x, span] of [
    [-1.398, 1.778],
    [1.69, 2.331],
  ]) {
    k.box(x, 1.422, 0.247, span, 2.59, 0.012, 'plateGlass:#a4bdcf')
    panel(k, x, 2.026, 0.26, span, 0.045, '#e6e6e1')
    panel(k, x, 2.526, 0.179, span, 0.372, '#ddd5c4')
    k.box(x, 0.052, 0.154, span, 0.191, 0.309, blue.body)
  }
  for (const x of [-2.271, -0.53, 0.53, 2.046, 2.85]) {
    k.box(x, 1.381, 0.164, 0.067, 2.673, 0.261, blue.body)
    panel(k, x - 0.021, 1.387, 0.302, 0.014, 2.622, blue.edge)
  }
  k.box(0, 1.335, 0.186, 1.024, 2.691, 0.012, 'plateGlass:#8eabb3')
  for (const [y, h] of [
    [0.1, 0.18],
    [1.091, 0.123],
    [2.077, 0.102],
  ])
    k.box(0, y, 0.167, 1.047, h, 0.14, blue.body)
  panel(k, 0, 1.269, 0.206, 0.973, 0.19, '#989a96')
  panel(k, 0, 1.268, 0.214, 0.441, 0.025, '#d9d9d1')
  k.cyl(0.373, 1.149, 0.253, 0.019, 0.019, 0.497, '#b8c1c2', 8)
}

const model: BuildingDetail = {
  id: 'w134995424',
  name: 'Pure Living',
  aliases: ['98A Mill Road'],
  view: [1455.5, 503.7, 1450.25, 512.8, 4.05],
  ...millGables({
    front: [1452.9, 514.5],
    wing: 'office',
    shop: office,
    downpipe: '#bbc1bb',
    bays: [{ timber: '#dbd7cd', plaster: 'plaster:#ebe8db', glass: 'glass:#93a4af' }],
    dormers: [0.361],
  }),
}
export default model
