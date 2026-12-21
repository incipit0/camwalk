import { gameVolume } from './audio/volume'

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
    oscillator.connect(volume).connect(gameVolume.output(ctx))
    oscillator.start(t)
    oscillator.stop(t + length + 0.01)
  })
}
