import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export type CameraPreferences = {
  sensitivity: number
  comfort: boolean
  walkingSpeed: number
  centred: boolean
}
const key = 'cc-camera'
const min = 25
const max = 200

export function loadCameraPreferences(): CameraPreferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (typeof value?.sensitivity === 'number' && value.sensitivity >= min && value.sensitivity <= max)
      return {
        sensitivity: value.sensitivity,
        comfort: value.comfort === true,
        centred: value.centred === true,
        walkingSpeed:
          typeof value.walkingSpeed === 'number' && value.walkingSpeed >= 1 && value.walkingSpeed <= 8
            ? value.walkingSpeed
            : 4,
      }
  } catch {
    // Preferences are optional in browsers that restrict local storage.
  }
  return { sensitivity: 100, comfort: false, walkingSpeed: 4, centred: false }
}

type Props = {
  value: CameraPreferences
  onChange: (next: CameraPreferences) => void
  close: () => void
}

export function CameraSettings({ value, onChange, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])

  function update(change: Partial<CameraPreferences>) {
    const next = { ...value, ...change }
    onChange(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Still apply the change for this walk.
    }
  }

  return (
    <dialog
      ref={dialog}
      className="camera-menu"
      aria-labelledby="camera-heading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="paper panel">
        <h2 id="camera-heading">Camera settings</h2>
        <button className="close" aria-label="Close camera settings" onClick={close}>
          <X />
        </button>
        <div className="camera-row">
          <label htmlFor="sensitivity">Mouse Sensitivity</label>
          <output htmlFor="sensitivity">{value.sensitivity}%</output>
        </div>
        <input
          id="sensitivity"
          type="range"
          min={min}
          max={max}
          step={5}
          value={value.sensitivity}
          aria-valuetext={value.sensitivity + '%'}
          onChange={(e) => update({ sensitivity: e.target.valueAsNumber })}
        />
        <div className="camera-row">
          <label htmlFor="walking-speed">Walking speed</label>
          <output htmlFor="walking-speed">{value.walkingSpeed.toFixed(1)} m/s</output>
        </div>
        <input
          id="walking-speed"
          type="range"
          min={1}
          max={8}
          step={0.5}
          value={value.walkingSpeed}
          aria-valuetext={value.walkingSpeed + ' metres per second'}
          onChange={(e) => update({ walkingSpeed: e.target.valueAsNumber })}
        />
        <p className="fine">Also sets your auto-walk pace. Hold Shift to go faster.</p>
        <button
          className="camera-row comfort-switch"
          role="switch"
          aria-checked={value.centred}
          aria-describedby="centre-info"
          onClick={() => update({ centred: !value.centred })}
        >
          Centre third-person view <span aria-hidden="true" />
        </button>
        <p className="fine" id="centre-info">
          {value.centred
            ? 'The camera follows directly behind you. Forward movement lines up with the crosshair.'
            : 'The camera looks over your right shoulder so you can see the street ahead.'}
        </p>
        <button
          className="camera-row comfort-switch"
          role="switch"
          aria-checked={value.comfort}
          aria-describedby="comfort-info"
          onClick={() => update({ comfort: !value.comfort })}
        >
          Comfort Mode <span aria-hidden="true" />
        </button>
        <p className="fine" id="comfort-info">
          Start in third person and turn 40% slower. Press V to switch views anytime.
        </p>
      </div>
    </dialog>
  )
}
