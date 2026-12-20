import { PipSpeech } from './pipSpeech'

// AudioWorkletGlobalScope isn't in TypeScript's DOM declarations.
declare const sampleRate: number
declare class AudioWorkletProcessor {
  readonly port: MessagePort
}
declare function registerProcessor(name: string, processor: typeof PipProcessor): void

class PipProcessor extends AudioWorkletProcessor {
  private active = true
  private speech = new PipSpeech(sampleRate, (event) => {
    if (typeof event === 'boolean') this.port.postMessage(event)
    else this.port.postMessage(event, [event.buffer])
  })

  constructor() {
    super()
    this.port.onmessage = () => {
      this.active = false
    }
  }

  process(inputs: Float32Array[][]) {
    const mono = inputs[0]?.[0]
    if (this.active && mono) this.speech.process(mono)
    return this.active
  }
}

registerProcessor('pip-speech', PipProcessor)
