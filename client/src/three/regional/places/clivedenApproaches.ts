import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Join the short paved entries around the greens on the McManus estate.
// The positions follow OSM building outlines and road ends at 60b48e4c,
// with the end plots and garage rows in w119563852, w4076116, w4076119
// and w190436089. A corner house, green and garage court are described in
// https://www.onthemarket.com/details/17164150/ (undated).
// The alignments, 1.36 m shared walks and surface finishes are estimates.

export default {
  *paint(k) {
    // Stratfield Close. A path round the grass meets the turning head and the pavement by w906588852.
    pave(
      k,
      [
        [-792.1, -2180.15],
        [-793.49, -2179.78],
        [-794.03, -2178.94],
        [-793.04, -2178.28],
        [-775.5, -2165.42],
        [-774.69, -2166.51],
        [-782.51, -2172.24],
        [-779.59, -2175.31],
        [-780.57, -2176.25],
        [-783.61, -2173.05],
        [-791.41, -2178.77],
        [-771.71, -2207.46],
        [-763.77, -2201.63],
        [-762.97, -2202.73],
        [-772.04, -2209.39],
      ],
      -0.033,
      'flags:#cbc4b8'
    )
    yield
    // Cliveden Close. Connect the angled pair of rows to w190437629 and the end of w4076116.
    pave(
      k,
      [
        [-757.83, -2141.17],
        [-734.01, -2122.46],
        [-733.17, -2123.53],
        [-753.19, -2139.25],
        [-749.87, -2140.35],
        [-751.49, -2141.69],
        [-754.43, -2140.23],
        [-755.91, -2141.39],
        [-741.36, -2159.4],
        [-740.72, -2158.9],
        [-739.88, -2159.98],
        [-741.57, -2161.29],
      ],
      -0.033,
      'flags:#cbc4b8'
    )
    yield
    // Three terraces face the inner green. Follow their gate lines back to both sides of w119563852.
    pave(
      k,
      [
        [-701.74, -2106.65],
        [-713.89, -2089.23],
        [-713.46, -2088.9],
        [-712.47, -2090.06],
        [-700.06, -2081.14],
        [-699.57, -2081.76],
        [-699.91, -2082.01],
        [-690.27, -2095.42],
        [-694.15, -2098.23],
        [-694.95, -2097.13],
        [-692.17, -2095.12],
        [-700.7, -2083.26],
        [-711.14, -2090.76],
        [-701.41, -2104.75],
        [-700.35, -2104],
        [-699.57, -2105.12],
      ],
      -0.033,
      'flags:#cbc4b8'
    )
    yield
    // The bend between the two streets leaves the paths of w190440679 and w162797866 longer than the drives.
    pave(
      k,
      [
        [-722.41, -2248.71],
        [-721.82, -2249.52],
        [-720.11, -2248.37],
        [-720.22, -2247.12],
        [-720.57, -2247.02],
      ],
      -0.033,
      'herringbone:#b9a493'
    )
    yield
    // The second path falls on the Stratfield side of the junction.
    pave(
      k,
      [
        [-724.58, -2248.07],
        [-724, -2248.89],
        [-721.04, -2246.86],
        [-722.56, -2246.29],
      ],
      -0.033,
      'asphalt:#e6dfd0'
    )
    yield
    // The drive at w162797871 tapers beside the first pair.
    pave(
      k,
      [
        [-735.34, -2243.44],
        [-733.72, -2245.6],
        [-730.89, -2243.03],
        [-733.05, -2241.66],
      ],
      -0.033,
      'aggregate:#bca783'
    )
    yield
    // The two five-door rows w162923920 and w162923942 face this court off the bend in Cliveden Close.
    pave(
      k,
      [
        [-672.5, -2105.5],
        [-660.1, -2096.4],
        [-664.5, -2090.9],
        [-677.2, -2100],
        [-682.86, -2107.03],
        [-679.86, -2107.52],
      ],
      -0.033,
      'asphalt:#8a8983'
    )
    yield
    // On Arundel Close, wrap the apron of w162923918 and w906588851 around service lane w126289976.
    pave(
      k,
      [
        [-691.11, -2171.46],
        [-689.5, -2170.2],
        [-679.7, -2162.9],
        [-676, -2168.9],
        [-688.3, -2178.3],
        [-688.95, -2176.72],
        [-677.47, -2167.91],
        [-679.52, -2165.24],
        [-690.27, -2173.5],
      ],
      -0.033,
      'asphalt:#8a8983'
    )
    yield
  },
} satisfies Place
