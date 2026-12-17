import type { BuildingDetail } from './types'
import { arch, bracket, door, letters, pane, pipe, shop, upper, white } from '../GreenNorth'

// Left to right from the facing pavement, Green Street 5, 4 and 3.
// https://www.oliverbrownlondon.com/pages/stores/cambridge (address, not a colour survey)
// https://lairdlondon.co.uk/cdn/shop/files/1771599587_0_2048x.png?v=7609830589082788454
// https://www.modishonline.co.uk/img/modish-cambridge.webp
// The shop at no. 5 is a new lease. Its sage paint and suit display are
// inferred from the tailor's other branches, unlike the two historic fronts.
export default {
  id: 'w1288644219',
  name: 'Modish',
  aliases: ['3 Green Street', 'Modish Shoes'],
  view: [150.82, -317.53, 148.31, -321.8, 2.46],
  facade(k, { w, h, yaw }) {
    if (w < 13 || Math.cos(yaw) < 0.81) return false
    upper(k, w, h, 'stock:#c9b69b', 6)
    pipe(k, -2.454, h)
    pipe(k, w / 2 - 0.061, h)
    const sage = '#596a5c'
    k.at(-4.785, 0, 0, 0, () => {
      shop(k, 4.62, sage, 'shopWindow:#968574')
      for (const s of [-1, 1]) pane(k, 1.395 * s, 1.432, sage, 0.411, 1)
      door(k, 0, 1.347, sage)
      k.box(0, 2.437, 0.266, 4.32, 0.071, 0.13, sage)
      k.sign(0, 3.184, 0.284, 3.769, 0.424, 'OLIVER BROWN', 'transparent', '#f1e3cb', 0, letters)
      for (const s of [-1, 1]) {
        const x = s * 1.37
        const gold = 'metal:#b39263'
        k.cyl(x, 0.66, 0.179, 0.013, 0.012, 0.471, gold)
        k.box(x, 0.486, 0.17, 0.351, 0.06, 0.129, gold)
        const cloth = s === 1 ? '#293039' : '#544733'
        k.box(x, 1.189, 0.168, 0.326, 0.709, 0.084, cloth)
        k.ball(x, 1.447, 0.167, 0.228, 0.204, 0.066, cloth)
        for (const d of [-1, 1]) {
          k.box(x + d * 0.217, 1.241, 0.171, 0.088, 0.674, 0.095, cloth, 0, 0, d * 0.089)
          k.ball(x + d * 0.184, 1.554, 0.17, 0.065, 0.07, 0.048, cloth)
          k.box(x + d * 0.108, 1.078, 0.219, 0.123, 0.034, 0.011, '#242629')
          k.tri(
            [x + d * 0.134, 1.578, 0.232],
            [x, 1.239, 0.235],
            [x + d * 0.176, 1.414, 0.232],
            s === 1 ? '#424753' : '#77624c'
          )
          k.box(x + d * 0.535, 1.42, 0.119, 0.18, 1.967, 0.034, '#a09983')
          for (let i = 0; i < 6; i++) {
            const y = 0.674 + i * 0.283
            k.box(x + d * 0.534, y, 0.179, 0.267, 0.033, 0.127, '#75462e')
            k.box(
              x + d * 0.534,
              y + 0.088,
              0.166,
              0.202,
              0.119,
              0.083,
              ['#ece4ce', '#545d6a', '#c0baa2'][(d + i + 1) % 3]
            )
          }
        }
        k.cyl(x, 1.648, 0.172, 0.046, 0.063, 0.141, gold, 10)
        k.ball(x, 1.739, 0.17, 0.043, 0.035, 0.041, gold)
        k.tri([x - 0.104, 1.598, 0.234], [x, 1.292, 0.237], [x + 0.104, 1.598, 0.234], white)
        k.box(x, 1.47, 0.242, 0.036, 0.224, 0.009, '#623435')
        for (const y of [1.249, 1.182]) k.ball(x, y, 0.22, 0.011, 0.011, 0.006, gold)
      }
    })
    k.at(-0.026, 0, 0, 0, () => {
      const ochre = '#d6b378'
      shop(k, 4.762, ochre, 'shopWindow:#967152')
      door(k, 0, 1.032, ochre, 0.323)
      k.box(0, 0.082, 0.361, 1.059, 0.166, 0.331, 'stone:#938675')
      k.sign(0, 3.18, 0.278, 4.253, 0.439, 'LAIRD HATTERS', 'transparent', '#452626', 0, letters)
      k.sign(-2.185, 3.188, 0.277, 0.313, 0.391, '4', 'transparent', '#452626', 0, letters)
      bracket(k, -1.724, 'Hats', ochre, '#311d17', 'Caps')
      for (const side of [-1, 1]) {
        const x = side * 1.357
        pane(k, x, 1.468, ochre, 0.671, 1)
        arch(k, x, 1.477, 2.73, 0.151, ochre)
        k.box(x, 0.715, 0.287, 1.489, 0.042, 0.105, white)
        for (let i = 0; i < 3; i++) {
          const y = 0.808 + i * 0.513
          k.box(x, y, 0.152, 1.347, 0.032, 0.174, '#745133')
          for (const j of [-1, 1]) {
            const u = x + j * 0.332,
              velvet = ['#5b4335', '#b39962', '#36333c'][(i + (j + 1) / 2) % 3]
            k.cyl(u, y + 0.062, 0.167, 0.208, 0.208, 0.035, velvet, 12)
            k.cyl(u, y + 0.14, 0.167, 0.122, 0.134, 0.144, velvet, 12)
            k.cyl(u, y + 0.097, 0.167, 0.134, 0.136, 0.041, '#2a2522', 12)
          }
        }
      }
    })
    k.at(4.73, 0, 0, 0, () => {
      shop(k, 4.709, white, 'shopWindow:#99816c')
      pane(k, -0.655, 2.899, white, 0.539, 1)
      arch(k, -0.655, 2.954, 2.563, 0.37, white)
      door(k, 1.518, 0.963, white, 0.257)
      arch(k, 1.518, 0.995, 2.463, 0.49, white)
      for (let i = -2; i <= 2; i++)
        k.rod(
          1.518,
          2.466,
          0.194,
          1.518 + 0.461 * Math.sin(i * 0.526),
          2.466 + 0.455 * Math.cos(i * 0.526),
          0.194,
          0.017,
          white
        )
      k.sign(-0.686, 1.706, 0.286, 1.117, 0.386, 'Modish', 'transparent', white, 0, { ...letters, weight: 400 })
      bracket(k, 0.946, 'Modish', white, '#483f36')
      for (let i = -6; i <= 6; i++) {
        const x = -0.655 + i * 0.205,
          y = 2.242 + 0.008 * i * i
        k.tri(
          [x - 0.099, y, 0.222],
          [x, y - 0.171, 0.222],
          [x + 0.099, y, 0.222],
          ['#c73c32', '#488380', '#cda047', '#ea7477'][(i + 6) % 4]
        )
      }
      for (const x of [-1.751, 0.441]) {
        k.box(x, 1.199, 0.119, 0.582, 1.032, 0.039, '#c7a47b')
        for (let i = 0; i < 3; i++) {
          const y = 0.89 + 0.285 * i
          k.box(x, y, 0.178, 0.635, 0.034, 0.145, white)
          k.ball(x, y + 0.074, 0.18, 0.176, 0.049, 0.073, ['#733629', '#aa8e64', '#312e32'][i])
          k.ball(x + 0.113, y + 0.118, 0.18, 0.064, 0.083, 0.072, '#453735')
        }
      }
      for (let i = 0; i < 7; i++) {
        const x = -1.77 + 0.37 * i,
          colour = ['#94372b', '#ac8a52', '#333437'][i % 3]
        k.box(x, 0.597, 0.174, 0.323, 0.096, 0.141, '#d6c5ad')
        k.ball(x, 0.691, 0.177, 0.158, 0.047, 0.076, colour)
        k.ball(x + 0.09, 0.736, 0.181, 0.063, 0.09, 0.074, colour)
      }
    })
    return true
  },
} satisfies BuildingDetail
