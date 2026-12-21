import { marketStalls, type Item, type ServerEvents } from '@camwalk/shared'
import type { Connection } from '../App'
import { decode, nextTake } from './recordings'
import { gameVolume } from './volume'

type Cue = 'bite' | 'sip'

const menu = new Map<string, Cue>()
for (const { kind, dishes } of marketStalls)
  for (const dish of dishes) menu.set(dish.itemName, kind === 'coffee' || kind === 'juice' ? 'sip' : 'bite')

export function servingCue(item: Item): Cue | undefined {
  if (item.servings !== undefined) return menu.get(item.itemName)
  // Older items have no serving count. For a cup with a treat on the
  // side the avatar lifts the cup.
  const name = item.emoji + ' ' + item.itemName
  if (
    /☕|🍵|🫖|🥤|🍺|🧃|🥛|\b(hot choc\w*|coffee|cocoa|tea|latte|juice|smoothie|beer|milk|water)s?\b/i.test(name)
  )
    return 'sip'
  if (
    /🥐|🍪|🥪|🍦|🍕|🍔|🌯|🥮|\b(scone|cake|bread|cookie|biscuit|bun|croissant|burger|wrap|chocolate)s?\b/i.test(
      name
    )
  )
    return 'bite'
}

const file = new URL('./field/servings.mp3', import.meta.url)
let clips: Promise<AudioBuffer | undefined> | undefined
function recordings() {
  return (clips ??= decode(file).catch(() => {
    clips = undefined
    return undefined
  }))
}

// Preload only while holding food. Each half of the file has three equal
// takes. Use the same server echo as the avatar, including the last bite.
export function servingSound(ctx: AudioContext, socket: Connection, player: string, cue: Cue) {
  void recordings()
  // Start at any take and cycle in either direction so a three-serving
  // order gets all three sounds, including when using the HUD button.
  let take = nextTake()
  const step = Math.random() < 0.5 ? 1 : 2
  let active: AudioBufferSourceNode | undefined
  let stopped = false
  const effect: ServerEvents['effect'] = async (id, kind) => {
    if (id !== player || kind !== 'sip' || document.hidden || ctx.state !== 'running') return
    const at = ctx.currentTime + 0.27 // The hand reaches the mouth around 0.33 s.
    const buffer = await recordings()
    if (stopped || !buffer || document.hidden || ctx.currentTime > at + 0.2 || active) return
    const node = ctx.createBufferSource()
    const gain = ctx.createGain()
    node.buffer = buffer
    const duration = buffer.duration / 6
    const offset = (take + (cue === 'sip' ? 3 : 0)) * duration
    take = (take + step) % 3
    gain.gain.value = cue === 'bite' ? 0.115 : 0.105
    node.connect(gain).connect(gameVolume.output(ctx))
    active = node
    node.onended = () => {
      active = undefined
      node.disconnect()
      gain.disconnect()
    }
    node.start(at, offset, duration)
  }
  socket.on('effect', effect)
  return () => {
    stopped = true
    socket.off('effect', effect)
    active?.stop()
  }
}
