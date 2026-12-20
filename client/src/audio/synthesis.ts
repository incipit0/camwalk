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
  lift: 0.52,
  settle: 0.66,
  pickup: 0.145,
  blink: 0.68,
}
export type Effect = keyof typeof durations

const ease = (x: number) => (x >= 1 ? 1 : x * x * (3 - 2 * x))

// A moving band of wind noise. Independent streams keep the low gust
// rolling after the brighter rush of air has passed the listener.
function windBand(damping: number) {
  let low = 0
  let band = 0
  return (hz: number) => {
    const step = 2 * Math.sin((Math.PI * hz) / sampleRate)
    low += step * band
    band += step * (white() - low - damping * band)
    return band
  }
}

function blink(data: Float32Array) {
  const rumble = windBand(0.65)
  const howl = windBand(0.34)
  const air = windBand(0.85)
  for (let i = 0; i < data.length; i++) {
    const t = i / sampleRate
    // The air whistles up to the pass, then drops in pitch faster than
    // it fades. Leave a short, fluttering wake behind the low pressure hit.
    const past = Math.max(0, t - 0.105)
    const pass = ease(t / 0.105) * Math.exp(-past * 15)
    const rush = ease((t + 0.02) / 0.12) * Math.exp(-past * 9)
    const wake = ease(t / 0.145) * Math.exp(-past * 5) * ease((data.length - i) / (sampleRate * 0.16))
    const eddy = 1 + 0.08 * Math.sin(t * 49) + 0.05 * Math.sin(t * 83)
    const gust = 3.6 * rumble(80 + 150 * pass) + 1.5 * howl((205 + 660 * pass) * eddy)
    data[i] = 0.94 * Math.tanh(gust * wake + air(780 + 2370 * pass) * rush)
  }
}

// A flexing plate under load. Its quieter upper mode bends by a different
// amount as the motor glides. Two low passes soften the swish of the fluid.
function motor(data: Float32Array, up: boolean) {
  let phase = 0,
    plate = 0,
    motion = 0,
    flow = 0
  for (let i = 0; i < data.length; i++) {
    const u = i / (data.length - 1)
    const bend = up ? ease(1.37 * u) : ease(1.25 * (1 - u))
    const hz = up ? 216 + 232 * bend + 44 * u : 143 + 299 * bend + 50 * (1 - u)
    phase += (tau * hz) / sampleRate
    plate += (tau * (1.54 * hz + 104 - 119 * bend)) / sampleRate
    motion += 0.042 * (white() - motion)
    flow += 0.12 * (motion - flow)
    const drive = (up ? 0.27 : 0.23) * Math.sin(phase) + 0.17 * Math.sin(phase / 2)
    const ring = (0.137 - 0.078 * bend) * Math.sin(plate)
    const wash = flow * (0.43 + 0.85 * Math.cos(phase) + 0.33 * Math.cos(plate))
    data[i] = ease(u * 5) * ease((1 - u) * (up ? 4.75 : 3.5)) * (drive + ring + wash)
  }
}

export function synthesise(kind: Effect) {
  const data = new Float32Array(Math.ceil(sampleRate * durations[kind]))
  if (kind === 'noise') {
    for (let i = 0; i < data.length; i++) data[i] = white()
  } else if (kind === 'blink') {
    blink(data)
  } else if (kind === 'lift' || kind === 'settle' || kind === 'pickup') {
    motor(data, kind !== 'settle')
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
