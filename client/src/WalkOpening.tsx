import { Component, Suspense, createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const messages = {
  data: 'Loading world data…',
  street: 'Preparing the street…',
  movement: 'Enabling movement…',
}
type Phase = keyof typeof messages | 'ready'
const Progress = createContext<(phase: Phase) => void>(() => {})

// Canvas bridges React contexts. Only publish a milestone when its component
// commits, since an asset can suspend and discard an entire render.
export function useOpeningPhase(phase: Phase) {
  const report = useContext(Progress)
  useEffect(() => report(phase), [phase, report])
}

function OpeningStatus({ phase }: { phase: keyof typeof messages }) {
  const [visible, show] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => show(true), 450)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="world-loading" role="status" aria-atomic="true">
      {visible && messages[phase]}
    </div>
  )
}

type Props = { children: ReactNode; hidden: boolean }
type State = { phase: Phase; failed: boolean }

export class WalkOpening extends Component<Props, State> {
  state: State = { phase: 'data', failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  private report = (phase: Phase) => {
    this.setState((s) => (s.phase === 'ready' || s.phase === phase ? null : { phase }))
  }
  render() {
    const { phase, failed } = this.state
    const { children, hidden } = this.props
    // React.lazy retains a rejected import. A full reload can fetch fresh chunks.
    if (failed)
      return hidden ? null : (
        <div className="veil">
          <div className="paper panel">
            <p role="alert">CamWalk couldn’t open the street. Check your connection and try again.</p>
            <button className="action primary" onClick={() => location.reload()}>
              Reload CamWalk
            </button>
          </div>
        </div>
      )
    return (
      <Progress.Provider value={this.report}>
        <Suspense fallback={null}>{children}</Suspense>
        {!hidden && phase !== 'ready' && <OpeningStatus phase={phase} />}
      </Progress.Provider>
    )
  }
}
