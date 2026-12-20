import { pipWav } from './pipSpeech'

export type PipListener = {
  speaking: (active: boolean) => void
  audio: (blob: Blob) => void
  error: () => void
}

const installed = new WeakMap<AudioContext, Promise<void>>()
function install(ctx: AudioContext) {
  let ready = installed.get(ctx)
  if (!ready) {
    ready = import('./pipProcessor?worker&url')
      .then(({ default: url }) => ctx.audioWorklet.addModule(url))
      .catch((error) => {
        installed.delete(ctx)
        throw error
      })
    installed.set(ctx, ready)
  }
  return ready
}

export function listenToPip(
  ctx: AudioContext,
  source: MediaStreamAudioSourceNode,
  track: MediaStreamTrack,
  listener: PipListener
) {
  let node: AudioWorkletNode | undefined
  let stopped = false
  let speaking = false
  function stop() {
    if (stopped) return
    stopped = true
    track.removeEventListener('mute', fail)
    if (node) {
      node.onprocessorerror = node.port.onmessage = null
      node.port.postMessage('stop')
      node.port.close()
      source.disconnect(node)
    }
    if (speaking) listener.speaking(false)
  }
  function fail() {
    if (stopped) return
    stop()
    listener.error()
  }
  const live = () => track.enabled && !track.muted && track.readyState === 'live'
  track.addEventListener('mute', fail)
  void install(ctx)
    .then(() => {
      if (stopped) return
      if (!live()) return fail()
      // An input-only sink shares the authorised mic with voice chat. Nothing
      // is sent to the speakers or across the network while the mic is quiet.
      const processor = new AudioWorkletNode(ctx, 'pip-speech', {
        numberOfOutputs: 0,
        channelCount: 1,
        channelCountMode: 'explicit',
      })
      source.connect(processor)
      node = processor
      node.onprocessorerror = fail
      node.port.onmessage = ({ data }: MessageEvent<boolean | Int16Array>) => {
        if (stopped) return
        if (!live()) return fail()
        if (typeof data === 'boolean') {
          speaking = data
          listener.speaking(data)
        } else listener.audio(pipWav(data))
      }
    })
    .catch(fail)
  return stop
}
