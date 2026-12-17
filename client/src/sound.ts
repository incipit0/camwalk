let audio: AudioContext | undefined
let enabled = localStorage.getItem('cc-sound') !== 'off'
export const soundOn = () => enabled

export const voiceOn = () => localStorage.getItem('cw-voice') !== 'off'
export function saveVoice(value: boolean) {
  localStorage.setItem('cw-voice', value ? 'on' : 'off')
}

// The join click unlocks this context before the 3D scene mounts. Voice and
// game sounds have independent controls and share the same output device.
export function audioContext() {
  return (audio ??= new AudioContext())
}

// A soft noise bed and short, irregular transients for rain and the hearth.
export function ambience(kind: 'rain' | 'fire' | undefined) {
  if (!kind || !enabled || !audio) return
  const ctx = audio,
    rain = kind === 'rain'
  const loop = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 5), ctx.sampleRate)
  const data = loop.getChannelData(0)
  let low = 0,
    pop = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    if (Math.random() < (rain ? 0.003 : 0.00012)) pop = Math.random() * 0.7
    low = 0.974 * low + 0.026 * white
    data[i] = low * (rain ? 1 : 2.2) + white * (pop + (rain ? 0.075 : 0))
    pop *= rain ? 0.985 : 0.995
  }
  const noise = ctx.createBufferSource(),
    volume = ctx.createGain()
  noise.buffer = loop
  noise.loop = true
  volume.gain.value = 0
  volume.gain.setTargetAtTime(0.09, ctx.currentTime, 0.18)
  noise.connect(volume).connect(ctx.destination)
  noise.start()
  return () => {
    volume.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
    noise.stop(ctx.currentTime + 0.3)
    noise.onended = () => volume.disconnect()
  }
}
export function toggleSound() {
  enabled = !enabled
  localStorage.setItem('cc-sound', enabled ? 'on' : 'off')
  chime()
  return enabled
}
export function chime(notes = [659, 988], length = 0.43) {
  if (!enabled || !window.AudioContext) return
  const ctx = audioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  notes.forEach((freq, i) => {
    const oscillator = ctx.createOscillator(),
      volume = ctx.createGain()
    const t = ctx.currentTime + 0.11 * i
    oscillator.frequency.value = freq
    volume.gain.setValueAtTime(0.0001, t)
    volume.gain.exponentialRampToValueAtTime(0.075, t + 0.018)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + length)
    oscillator.connect(volume).connect(ctx.destination)
    oscillator.start(t)
    oscillator.stop(t + length + 0.01)
  })
}
