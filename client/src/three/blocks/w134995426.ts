import type { Kit } from '../kit'
import { millRoadShop } from '../regional/millRoad'
import type { BuildingDetail } from './types'

// 94A is the gap in the run of timber oriels. Use the photographed,
// boarded elevation, pending confirmation of the proposed restoration.
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
// https://planning.org.uk/app/179/TOEG1YDXJS200
function boarded(k: Kit, w: number) {
  k.box(0, 1.704, 0.044, w - 0.024, 3.583, 0.096, '#4b4440')
  k.box(0.59, 4.903, 0.065, 2.57, 2.865, 0.145, '#5d4d3d')
  for (let j = -1; j <= 1; j++)
    k.box(0.59 + j * 0.792, 4.923, 0.156, 0.78, 2.687, 0.055, j ? '#94765b' : '#ab896c')
  k.box(0.63, 3.564, 0.187, 2.862, 0.186, 0.443, 'stone:#9f937e')
  k.box(0, 3.352, 0.115, w, 0.157, 0.277, '#3d3736')
  const pitch = (w - 0.048) / 5
  for (let j = -2; j <= 2; j++) {
    const x = j * pitch
    k.box(x, 1.516, 0.159, pitch - 0.012, 3.143, 0.079, j % 2 ? '#a4a7a5' : '#a7acae')
    k.box(x, 3.19, 0.168, pitch - 0.01, 0.208, 0.067, j < 0 ? '#ac886a' : '#bcb9af')
    for (const y of [0.21, 1.617, 2.894]) k.box(x + 0.465, y, 0.206, 0.026, 0.026, 0.014, '#686866')
  }
  // Small safety panel, avoiding any speculative opening or trading name.
  k.box(-0.478, 1.647, 0.219, 0.44, 0.611, 0.025, '#ede7d7')
  for (const y of [1.52, 1.78]) k.box(-0.478, y, 0.236, 0.394, 0.176, 0.026, y > 1.7 ? '#386797' : '#deba5e')
  k.box(2.047, 8.313, -1.487, 0.741, 3.945, 0.969, 'stock:#d2b687')
  for (const y of [10.101, 10.359]) k.box(2.047, y, -1.487, 0.866, 0.133, 1.146, 'brick:#9e8063')
  k.cyl(2.069, 10.685, -1.494, 0.119, 0.163, 0.556, '#a56e51', 8)
}

const model: BuildingDetail = {
  id: 'w134995426',
  name: '94A Mill Road',
  view: [1446, 497.2, 1440.3, 506.55, 4.05],
  ...millRoadShop([1442.7, 508], boarded, 0),
}
export default model
