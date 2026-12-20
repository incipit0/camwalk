import { useProgress } from '@react-three/drei'

// One clock per requested camera. The neighbourhood can start another load
// between frames. After the last decode, let React reveal the suspended
// photographs (React 18 can batch reveals for 500 ms) and render the new materials.
export function surveyReady() {
  let loaded = -1
  let frames = 0
  let earliest = 0
  return () => {
    const progress = useProgress.getState()
    if (progress.active || loaded !== progress.loaded) {
      loaded = progress.loaded
      frames = 0
      earliest = performance.now() + 550
      return false
    }
    return ++frames >= 8 && performance.now() >= earliest
  }
}
