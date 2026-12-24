import { useEffect, useState } from 'react'
import { blinkCooldownMs, blinkRange } from '@camwalk/shared'
import type { GamepadLayout } from './three/gamepad'
import { ControllerButton, controllerButtonLabel } from './ControllerButton'

export function BlinkButton({
  readyAt,
  gamepadLayout,
  onClick,
}: {
  readyAt: number
  gamepadLayout?: GamepadLayout
  onClick: () => void
}) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    let timer: number
    function tick() {
      const left = readyAt - performance.now()
      const n = Math.max(0, Math.ceil(left / 1000))
      setSeconds(n)
      if (n) timer = window.setTimeout(tick, left - (n - 1) * 1000)
    }
    tick()
    return () => clearTimeout(timer)
  }, [readyAt])
  return (
    <button
      className="tool blink"
      aria-label="Blink"
      aria-keyshortcuts="B"
      aria-description={gamepadLayout && `Press ${controllerButtonLabel(gamepadLayout, 'right')} to blink`}
      title={seconds ? `Blink ready in ${seconds}s` : `Blink up to ${blinkRange} m`}
      disabled={!!seconds}
      onClick={onClick}
    >
      {seconds ? (
        <>
          <svg aria-hidden="true" viewBox="0 0 48 48" className="blink-ring">
            <circle
              cx="24"
              cy="24"
              r="22"
              pathLength="1"
              style={{ animationDuration: blinkCooldownMs + 'ms' }}
            />
          </svg>
          {seconds}
        </>
      ) : (
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" shapeRendering="crispEdges">
          <path fill="#34c9be" d="M2 24h4v-4h4v-4h4v-4h4v4h-2v2h-2v4h-4v2H6v2H2zM2 16h4v-4h4v2H8v2H6v2H2z" />
          <path fill="#93ffdf" d="M16 2h4v4h2v2h4v4h-4v2h-2v4h-4v-4h-2v-2h-4V8h4V6h2zM8 18h2v-2h2v2h-2v2H8z" />
          <path fill="#fffbe4" d="M17 6h2v3h3v2h-3v3h-2v-3h-3V9h3z" />
          <path fill="#ffd28a" d="M21 19h2v2h2v2h-2v2h-2v-2h-2v-2h2zM5 4h2v2H5z" />
        </svg>
      )}
      {gamepadLayout ? (
        <ControllerButton layout={gamepadLayout} face="right" className="blink-binding" />
      ) : (
        <kbd aria-hidden="true" className="blink-binding">
          B
        </kbd>
      )}
    </button>
  )
}
