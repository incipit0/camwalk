import type { Pose } from '@camwalk/shared'
import { saxCorner, songOffset, songSeconds } from '../three/life/saxCorner'
import { direction } from './places'
import { decode } from './recordings'

const song = new URL('./music/after-the-rain.mp3', import.meta.url)
const radius = 40
const marketReach = 62
type Ear = Pick<Pose, 'x' | 'z' | 'yaw'>

// Market Street runs west and slightly south to Flat Iron (155, -221.56).
// Let a quiet, muffled tail travel along the street and fade at the side
// turnings. Keep the normal listening radius elsewhere on Sidney Street.
function marketTail(ear: Ear, distanceSq: number) {
  const west = saxCorner.x - ear.x
  if (west <= 0 || distanceSq >= marketReach ** 2) return 0
  const across = Math.abs(ear.z - saxCorner.z - west * 0.22)
  const t = Math.max(0, Math.min(1, (15 - across) / 7, (marketReach - Math.sqrt(distanceSq)) / 11))
  return 0.46 * t * t * (3 - 2 * t)
}

function start(ctx: AudioContext, master: GainNode, buffer: AudioBuffer) {
  const play = ctx.createBufferSource()
  const tone = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  const position = ctx.createStereoPanner()
  play.buffer = buffer
  play.loop = true
  play.loopEnd = Math.min(buffer.duration, songSeconds)
  tone.type = 'lowpass'
  tone.Q.value = 0
  gain.gain.value = 0
  play.connect(tone).connect(gain).connect(position).connect(master)
  play.onended = () => {
    play.disconnect()
    tone.disconnect()
    gain.disconnect()
    position.disconnect()
  }
  play.start(ctx.currentTime, songOffset(Date.now()))
  return {
    set(level: number, pan: number, distanceSq: number, tail: number) {
      const now = ctx.currentTime
      const volume = (0.36 * Math.max(level, tail)) / Math.sqrt(1 + distanceSq / 110)
      gain.gain.setTargetAtTime(volume, now, 0.09)
      position.pan.setTargetAtTime(pan, now, 0.07)
      tone.frequency.setTargetAtTime(1600 + 7400 * level, now, 0.14)
    },
    fade(seconds: number) {
      gain.gain.setTargetAtTime(0, ctx.currentTime, seconds / 5)
    },
    stop() {
      if (ctx.state !== 'running') return play.stop(ctx.currentTime)
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.025)
      play.stop(ctx.currentTime + 0.15)
    },
  }
}

// Called at street control rate. Preload within a few steps of earshot.
// A completed download alone can't start playback after a mute or teleport.
export function saxMusic(ctx: AudioContext, master: GainNode, load = decode) {
  let buffer: AudioBuffer | undefined
  let player: ReturnType<typeof start> | undefined
  let fadingUntil = 0
  let retry = 0
  return (ear?: Ear, moved = true, crossfade = 0) => {
    const { x, z } = saxCorner
    const d2 = ear ? (x - ear.x) ** 2 + (z - ear.z) ** 2 : Infinity
    const tail = ear ? marketTail(ear, d2) : 0
    if (ear && (d2 < (radius + 8) ** 2 || tail > 0) && !buffer && ctx.currentTime >= retry) {
      retry = Infinity
      load(song).then(
        (audio) => {
          buffer = audio
          retry = 0
        },
        () => {
          retry = ctx.currentTime + 30
        }
      )
    }
    if (!ear || (d2 >= radius ** 2 && !tail)) {
      // Keep one playhead during the release. A quick return can lift the
      // same loop back up without two copies of the tune or another fetch.
      if (ear && player && crossfade && !fadingUntil) {
        player.fade(crossfade)
        fadingUntil = ctx.currentTime + crossfade
      }
      if (ear && ctx.currentTime < fadingUntil) return
      fadingUntil = 0
      player?.stop()
      player = undefined
      // Release the 6.5 MiB mono buffer once well clear of the junction.
      if (d2 > 70 ** 2) buffer = undefined
    } else if (buffer && (!player || moved || fadingUntil)) {
      fadingUntil = 0
      player ??= start(ctx, master, buffer)
      const { level, pan } = direction(ear, x, z, radius)
      player.set(level, pan, d2, tail)
    }
  }
}
