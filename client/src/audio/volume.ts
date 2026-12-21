function readPercent(key: string) {
  try {
    const saved = localStorage.getItem(key)
    const value = Number(saved)
    if (saved?.trim() && Number.isInteger(value) && value >= 0 && value <= 100) return value
  } catch {
    // Storage is optional.
  }
  return 100
}

// Keep a single output per channel across room changes. Adjust the final
// gain without restarting sounds or changing their spatial mix.
function volumeControl(key: string) {
  let percent = readPercent(key)
  let output: GainNode | undefined
  const listeners = new Set<() => void>()
  return {
    percent: () => percent,
    audible: () => percent > 0,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    set(value: number) {
      if (!Number.isInteger(value) || value < 0 || value > 100 || value === percent) return
      percent = value
      if (output) {
        const now = output.context.currentTime
        const gain = output.gain
        const current = gain.value
        gain.cancelScheduledValues(now)
        gain.setValueAtTime(current, now)
        gain.linearRampToValueAtTime(percent / 100, now + 0.015)
      }
      try {
        localStorage.setItem(key, String(percent))
      } catch {
        // Keep the change for this walk.
      }
      listeners.forEach((notify) => notify())
    },
    output(ctx: AudioContext) {
      if (output?.context !== ctx) {
        output = ctx.createGain()
        output.gain.value = percent / 100
        output.connect(ctx.destination)
      }
      return output
    },
  }
}

export const gameVolume = volumeControl('cw-game-volume')
export const voiceVolume = volumeControl('cw-voice-volume')
