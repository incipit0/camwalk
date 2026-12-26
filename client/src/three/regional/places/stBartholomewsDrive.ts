import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// St Bartholomew’s Court. OpenStreetMap at 60b48e4c marks both footways
// and the access as asphalt. The 76 St Bartholomew’s Court sale photograph
// (checked Dec 2026) shows the paved walks and planting at the entrance.
// https://alto-live.s3.amazonaws.com/f9K3ToAXQleAQ29SV9AeSrFLnMI/iCydPbaGOnsu7zFGBgDa8wN9F88/Brochure/%5B0%5D/TcsneCjARk2AVsy808u66Q.pdf#page=1
// Estimate the short curves back to w1160708204 inside the railings. Run
// under the mapped ends by a hand's breadth and 6 mm below their surface.
const tar = 'asphalt:#c6c1b7'
export default {
  *paint(k) {
    // w1160708202 on the hedge side of the arch.
    pave(
      k,
      [
        [1756.707, -1052.93],
        [1757.835, -1053.839],
        [1759.131, -1054.411],
        [1760.553, -1054.532],
        [1761.655, -1054.325],
        [1762.645, -1053.894],
        [1762.022, -1052.376],
        [1761.283, -1052.706],
        [1760.299, -1052.784],
        [1759.041, -1052.37],
        [1758.661, -1052.058],
      ],
      -0.027,
      tar
    )
    yield
    // w1160708205 is closer to the drive and meets the shorter return.
    pave(
      k,
      [
        [1755.434, -1049.808],
        [1755.642, -1048.752],
        [1756.243, -1047.695],
        [1757.074, -1046.809],
        [1758.521, -1045.977],
        [1759.189, -1047.475],
        [1758.506, -1047.857],
        [1757.893, -1048.349],
        [1757.662, -1048.814],
      ],
      -0.027,
      tar
    )
  },
} satisfies Place
