// Original mono effects, built once on demand. Web Audio resamples on playback.
// The only repeating signal is unmodulated noise, with independent read heads
// for each sound. Gusts and splashes are scheduled separately.
export const sampleRate = 22050
const tau = Math.PI * 2
const white = () => 2 * Math.random() - 1

export const durations = {
  noise: 3.7,
  bell: 4.8,
  ring: 0.66,
  coin: 0.24,
  bird: 0.26,
  lap: 0.56,
}
export type Effect = keyof typeof durations
export function synthesise(kind: Effect) {
  const data = new Float32Array(Math.ceil(sampleRate * durations[kind]))
  if (kind === 'noise') {
    for (let i = 0; i < data.length; i++) data[i] = white()
  } else if (kind === 'coin') {
    // Brief metal contact, followed by the softer rebound on velvet.
    for (const [start, level] of [
      [0, 1],
      [0.16, 0.35],
    ]) {
      for (let i = Math.round(start * sampleRate); i < data.length; i++) {
        const t = i / sampleRate - start
        data[i] +=
          level *
          Math.exp(-40 * t) *
          (0.4 * Math.sin(tau * 2370 * t) + 0.32 * Math.sin(tau * 3930 * t) + 0.18 * white())
      }
    }
  } else if (kind === 'bell' || kind === 'ring') {
    // A hum, prime, minor third, fifth and slightly sharp nominal. Upper
    // partials decay first, leaving the hum audible across the colleges.
    const tower = kind === 'bell'
    const overtones = tower
      ? [
          [0.5, 0.15],
          [1, 0.32],
          [1.19, 0.14],
          [1.505, 0.08],
          [2.008, 0.19],
          [2.69, 0.07],
        ]
      : [
          [1, 0.44],
          [1.014, 0.29],
          [1.95, 0.21],
        ]
    for (const [partial, level] of overtones) {
      const increment = (tau * (tower ? 330 : 1610) * partial) / sampleRate
      const fall = Math.exp(-(4 + 2.5 * partial) / data.length)
      let a = level
      for (let i = 0; i < data.length; i++, a *= fall) data[i] += a * Math.sin(i * increment)
    }
  } else {
    let phase = 0,
      low = 0,
      mid = 0
    for (let i = 0; i < data.length; i++) {
      const u = i / data.length,
        t = i / sampleRate
      const hiss = white()
      low += 0.075 * (hiss - low)
      mid += 0.39 * (hiss - mid)
      if (kind === 'bird') {
        phase += (tau * (2370 + 960 * Math.sin(4.1 * u) + 67 * Math.sin(u * 31))) / sampleRate
        data[i] = Math.sin(phase) * Math.sin(u * Math.PI) ** 2 * 0.61
      } else if (kind === 'lap') {
        data[i] = Math.sin(Math.PI * u ** 0.62) * (low + 0.35 * mid) * (0.6 + 0.35 * Math.sin(t * 24))
      }
    }
  }
  // Suppress clicks at either end of one-shots.
  if (kind !== 'noise')
    for (let i = 0; i < 88; i++) {
      data[i] *= i / 88
      data[data.length - i - 1] *= i / 88
    }
  return data
}
