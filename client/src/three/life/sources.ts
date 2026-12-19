// Only the current walk listens. Renderers report nearby motion without
// importing Web Audio or holding on to an audio context between rooms.
export type StreetSource = 'cycle' | 'punt' | 'car' | 'bus'
type Report = (kind: StreetSource | 'coin', x: number, z: number, speed: number) => void
let listen: Report | undefined

export function listenToStreet(report: Report) {
  listen = report
  return () => {
    if (listen === report) listen = undefined
  }
}

export function reportStreetSound(kind: StreetSource | 'coin', x: number, z: number, speed: number) {
  listen?.(kind, x, z, speed)
}
