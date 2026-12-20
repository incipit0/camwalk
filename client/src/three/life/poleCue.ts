// A plant is a single transient, separate from the continuous hull wash.
// Seconds on the scene clock, world metres on the Cam, strength in [0, 1].
type Plant = (time: number, x: number, z: number, strength: number) => void
let listener: { report: Plant } | undefined

export function listenToPolePlants(report: Plant) {
  const subscription = { report }
  listener = subscription
  return () => {
    if (listener === subscription) listener = undefined
  }
}

export function reportPolePlant(time: number, x: number, z: number, strength: number) {
  listener?.report(time, x, z, strength)
}
