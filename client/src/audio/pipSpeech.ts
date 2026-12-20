// Mono PCM for short, completed utterances. Count samples instead of game
// frames so a slow frame cannot clip a word or lengthen the listening window.
const rate = 16000
const frame = rate / 50 // 20 ms
const maxFrames = 599 // below 384 kB including the 44-byte WAV header

export class PipSpeech {
  private buffer = new Int16Array(frame * maxFrames)
  private size = 0
  private energy = 0
  private voiced = 0
  private quiet = 0
  private active = false
  private waitForQuiet = false
  private readonly ratio: number
  private remaining: number
  private sum = 0

  constructor(
    sampleRate: number,
    private emit: (event: boolean | Int16Array) => void
  ) {
    this.ratio = this.remaining = sampleRate / rate
  }

  // Average fractional intervals across render quanta, including at 44.1 kHz.
  process(input: Float32Array) {
    for (let i = 0; i < input.length; i++) {
      const sample = input[i]
      let width = 1
      while (this.remaining <= width) {
        const value = (this.sum + sample * this.remaining) / this.ratio
        this.buffer[this.size++] = Math.round(Math.max(-1, Math.min(1, value)) * 32767)
        this.energy += value * value
        if (this.size % frame === 0) this.checkFrame()
        width -= this.remaining
        this.remaining = this.ratio
        this.sum = 0
      }
      this.sum += sample * width
      this.remaining -= width
    }
  }

  private checkFrame() {
    const loud = this.energy / frame > 0.0001 // same threshold as the voice meter
    this.energy = 0
    if (loud) {
      this.voiced++
      this.quiet = 0
    } else this.quiet++

    // Don't submit unending background noise as a stream of paid turns.
    if (this.waitForQuiet) {
      this.size = this.voiced = 0
      if (this.quiet >= 35) this.waitForQuiet = false
      return
    }

    if (!this.active) {
      if (!loud) this.voiced = 0
      if (this.voiced < 3) {
        // Keep only the onset of a possible word. Isolated clicks never upload.
        if (this.size > 8 * frame) {
          this.buffer.copyWithin(0, this.size - 8 * frame, this.size)
          this.size = 8 * frame
        }
        return
      }
      this.active = true
      this.emit(true)
    }

    // Bridge pauses shorter than 700 ms, then trim most of the trailing silence.
    if (this.quiet < 35 && this.size < this.buffer.length) return
    this.emit(false)
    if (this.voiced >= 7) this.emit(this.buffer.slice(0, this.size - Math.max(0, this.quiet - 6) * frame))
    this.waitForQuiet = this.quiet < 35
    this.size = this.voiced = this.quiet = 0
    this.active = false
  }
}

export function pipWav(samples: Int16Array) {
  const header = new DataView(new ArrayBuffer(44))
  header.setUint32(0, 0x52494646) // RIFF
  header.setUint32(4, 36 + samples.byteLength, true)
  header.setUint32(8, 0x57415645) // WAVE
  header.setUint32(12, 0x666d7420) // fmt
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true) // PCM
  header.setUint16(22, 1, true) // mono
  header.setUint32(24, rate, true)
  header.setUint32(28, rate * 2, true)
  header.setUint16(32, 2, true)
  header.setUint16(34, 16, true)
  header.setUint32(36, 0x64617461) // data
  header.setUint32(40, samples.byteLength, true)
  return new Blob([header, samples], { type: 'audio/wav' })
}
