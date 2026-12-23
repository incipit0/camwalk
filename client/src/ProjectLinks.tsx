import { useEffect, useRef } from 'react'
import { blinkRange } from '@camwalk/shared/lobby'
import {
  CircleHelp,
  Footprints,
  Github,
  Headphones,
  Keyboard,
  LogOut,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react'

const repository = 'https://github.com/jizhang495/camwalk'

const shortcuts = [
  ['M', 'Open the map'],
  ['T', 'Open map / teleport to selected pin or teammate'],
  ['Alt + click', 'Ping your team on the map for one minute'],
  ['E', 'Interact, sit or pick up food and drinks'],
  ['F', 'Eat or drink'],
  ['G', 'Drop an item'],
  ['Enter', 'Open chat, send or close if empty'],
  ['Shift + Enter', 'Open Team chat'],
  ['H', 'Hide or show names and controls'],
  ['Tab / Esc / Right-click', 'Release the cursor'],
  ['Right-click', 'Walk to a spot or change course'],
  ['B', `Blink up to ${blinkRange} m`],
  ['Z/X/C', 'Rizz'],
]

export function GitHubLink() {
  return (
    <a
      className="tool"
      href={repository}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="CamWalk on GitHub"
      title="CamWalk on GitHub"
    >
      <Github aria-hidden="true" />
    </a>
  )
}

export function LeaveWalkLink({ className }: { className: string }) {
  return (
    <a className={className} href="/">
      <LogOut size={16} aria-hidden="true" />
      Leave this walk
    </a>
  )
}

export function HelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="tool help-button"
      aria-label="How to play"
      title="How to play"
      aria-haspopup="dialog"
      onClick={onClick}
    >
      <CircleHelp />
    </button>
  )
}

export function HelpDialog({
  close,
  exclusive,
  quiet,
}: {
  close: () => void
  exclusive?: boolean
  quiet?: boolean
}) {
  const keys = shortcuts.filter(([key]) =>
    quiet ? !key.endsWith('Enter') && key !== 'Alt + click' : !exclusive || key !== 'Shift + Enter'
  )
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      onCancel={close}
      className="help-dialog"
      aria-label="How to play"
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="paper help-card">
        <button className="close" onClick={close} aria-label="Close">
          <X />
        </button>
        <div className="help-text" tabIndex={0} role="region" aria-label="How to play">
          <section>
            <h2>
              <Footprints />
              Getting around
            </h2>
            <p>Left-click to look. Right-click to free the cursor, then right-click open ground to walk.</p>
            <p>
              Use <strong>WASD</strong> to walk, arrows to look, <strong>Shift</strong> to speed up and{' '}
              <strong>Space</strong> to jump.
            </p>
            <p>
              Scroll the mouse wheel to zoom. Middle-click or press <strong>0</strong> to reset. Use the gear
              for speed, sensitivity and <strong>Comfort Mode</strong>. On touchscreens, use the stick, swipe to
              look and pinch to zoom.
            </p>
          </section>
          <section>
            <h2>
              <Sparkles />
              Pip
            </h2>
            <p>
              Press <strong>P</strong> or tap <strong>Pip</strong> for a short story (<strong>1</strong>) or to
              ask about the view (<strong>2</strong>). Press <strong>P</strong> again to close Pip.
            </p>
            <p>
              With AI on, type a question
              {!quiet && (
                <>
                  {' '}
                  or choose <strong>Let Pip listen</strong> to share speech
                </>
              )}
              . OpenAI receives your display name, question, game position and view.
            </p>
            <p>
              {quiet ? 'Only you see replies while walking alone.' : 'Your team sees replies.'} Pip forgets when
              the walk ends, the team changes or you change who shares speech after a voice question.
            </p>
          </section>
          <section>
            <h2>
              <MessageCircle />
              Friends and messages
            </h2>
            <p>
              Use <strong>Friends</strong> for invites, messages and adding walkers by ID. Choose{' '}
              <strong>Invisible</strong> to appear offline to friends.
            </p>
            {exclusive ? (
              <p>
                Only your team shares this city.{' '}
                {quiet ? 'Chat and voice open when a friend joins.' : 'Chat and voice stay within the team.'}
              </p>
            ) : (
              <p>
                To walk alone or with just your team, choose <strong>Create a walk</strong>, then{' '}
                <strong>Start exclusive walk</strong>.
              </p>
            )}
          </section>
          {!quiet && (
            <section>
              <h2>
                <Headphones />
                Chat and voice
              </h2>
              {exclusive ? (
                <p>
                  Press <strong>Enter</strong> to message your team. You can hear teammates anywhere on the map.
                </p>
              ) : (
                <p>
                  <strong>Global</strong> chat reaches public walks. <strong>Nearby</strong> voice covers 25 m.
                  Use <strong>Team</strong> for teammates only.
                </p>
              )}
              <p>The mic ring shows your volume. Use the gear to adjust sound and Chat to mute players.</p>
            </section>
          )}
          <section>
            <h2>
              <Keyboard />
              Shortcuts
            </h2>
            <ul className="help-shortcuts">
              {keys.map(([key, action]) => (
                <li key={key}>
                  <kbd>{key}</kbd>
                  {action}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <footer>
          <span>CamWalk is open source.</span>
          <a href={repository} target="_blank" rel="noopener noreferrer">
            <Github size={17} aria-hidden="true" />
            github.com/jizhang495/camwalk
          </a>
        </footer>
      </div>
    </dialog>
  )
}
