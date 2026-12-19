import { durations, synthesise, type Effect } from './synthesis'

// Build and transfer the whole mono bank once, off the rendering thread.
const sounds = (Object.keys(durations) as Effect[]).map((kind) => [kind, synthesise(kind)] as const)
self.postMessage(sounds, { transfer: sounds.map(([, data]) => data.buffer) })
self.close()
