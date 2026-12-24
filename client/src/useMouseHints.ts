import { useState } from 'react'

const labels = {
  look: 'Left-click to look',
  drag: 'Drag to look',
  walk: 'Right-click to walk',
  release: 'Esc or right-click for cursor',
}
export type MouseControl = keyof typeof labels
export type MouseCapture = 'idle' | 'locked' | 'unavailable'
const controls: Record<MouseCapture, MouseControl[]> = {
  idle: ['look', 'walk'],
  locked: ['release'],
  unavailable: ['drag', 'walk'],
}

function learnedControls(): MouseControl[] {
  try {
    return (Object.keys(labels) as MouseControl[]).filter(
      (key) => localStorage.getItem('cw-mouse-' + key) === '1'
    )
  } catch {
    return []
  }
}

export function useMouseHints() {
  const [capture, lock] = useState<MouseCapture>()
  const [learned, setLearned] = useState(learnedControls)
  const [faded, setFaded] = useState<MouseControl[]>([])

  function learn(control: MouseControl) {
    if (learned.includes(control)) return
    setLearned((previous) => [...previous, control])
    try {
      localStorage.setItem('cw-mouse-' + control, '1')
    } catch {
      // Remember it for this walk even if browser storage is unavailable.
    }
  }

  // Fading leaves untried controls available again on the next walk.
  const visible = capture
    ? controls[capture].filter((key) => !learned.includes(key) && !faded.includes(key))
    : []
  const hint = visible.map((key) => labels[key]).join(' · ')
  return { capture, lock, learn, hint, fade: () => setFaded([...faded, ...visible]) }
}
