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
  MoonStar,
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
  ['Enter', 'Open Global, send or close if empty'],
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

export function HelpDialog({ close, introvert }: { close: () => void; introvert?: boolean }) {
  const keys = introvert
    ? shortcuts.filter(([key]) => !key.endsWith('Enter') && key !== 'Alt + click')
    : shortcuts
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
            {introvert ? (
              <p>
                With AI on, you can type a question. OpenAI receives your display name, question, game position
                and view. Only you see the replies. Pip remembers your conversation until your walk ends.
              </p>
            ) : (
              <>
                <p>
                  With AI on, type a question or choose <strong>Let Pip listen</strong> to share speech. OpenAI
                  receives your display name, question, game position and view.
                </p>
                <p>
                  Your team sees replies. Pip forgets when the walk ends, the team changes or you change who
                  shares speech after a voice question.
                </p>
              </>
            )}
          </section>
          {introvert ? (
            <section>
              <h2>
                <MoonStar />
                Introvert mode
              </h2>
              <p>
                You’re the only player here. You appear offline to friends. Chat, invitations and your
                microphone are off for this walk.
              </p>
              <p>
                To switch modes, select <strong>Leave this walk</strong> in the gear menu or on the map. Choose
                a new walk on the home screen.
              </p>
            </section>
          ) : (
            <>
              <section>
                <h2>
                  <MessageCircle />
                  Friends and messages
                </h2>
                <p>
                  Open <strong>Friends</strong> to add walkers by ID, invite them on a walk or send private
                  messages.
                </p>
                <p>
                  <strong>Global</strong> reaches public walks. <strong>Team</strong> is for teammates.
                </p>
                <p>
                  Sign in and choose <strong>Introvert mode</strong> to walk alone and appear offline.
                </p>
              </section>
              <section>
                <h2>
                  <Headphones />
                  Voice chat
                </h2>
                <p>
                  Start in <strong>Nearby</strong> alone or <strong>Team</strong> with friends. Only the mic
                  button turns on your mic. A ring shows how loudly you’re speaking. Use the gear for game and
                  voice volume. The green badge counts all walkers within 25 m. Tap the online count or open
                  Chat to mute players’ voices and messages.
                </p>
              </section>
            </>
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
