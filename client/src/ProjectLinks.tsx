import { useEffect, useRef } from 'react'
import { CircleHelp, Footprints, Github, Headphones, Keyboard, MessageCircle, Sparkles, X } from 'lucide-react'

const repository = 'https://github.com/jizhang495/camwalk'

const shortcuts = [
  ['M', 'Open the map'],
  ['T', 'Open map / teleport to selected pin'],
  ['E', 'Interact, sit or pick up food and drinks'],
  ['F', 'Eat or drink'],
  ['G', 'Drop an item'],
  ['Enter', 'Open Global, send or close if empty'],
  ['Shift + Enter', 'Open Team chat'],
  ['H', 'Hide or show names and controls'],
  ['Tab / Esc / Right-click', 'Release the cursor'],
  ['Right-click', 'Walk to a spot or change course'],
  ['B', 'Blink up to 6 m'],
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

export function HelpDialog({ close }: { close: () => void }) {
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
            <p>
              Left-click to look around. Right-click to free the cursor, then right-click open ground to walk.
              Click <strong>Stop walking</strong> or use <strong>WASD</strong> to take over.
            </p>
            <p>
              Use <strong>WASD</strong> to walk, the arrow keys to look, <strong>Shift</strong> to speed up and{' '}
              <strong>Space</strong> to jump.
            </p>
            <p>
              Scroll the mouse wheel to zoom. Middle-click or press <strong>0</strong> to reset. Use the gear to
              adjust walking speed and look sensitivity or try <strong>Comfort Mode</strong>. On touchscreens,
              use the stick, swipe to look and pinch to zoom.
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
              With AI on, anyone on the team can type a question or ask about their own view. OpenAI receives
              the asker’s display name, question, game position and view. Choose <strong>Let Pip listen</strong>{' '}
              to share your own speech.
            </p>
            <p>
              Your team sees replies. Pip remembers the conversation until the team changes or the walk ends.
              Changing who shares speech after a voice question also clears this memory. Solo replies are
              private.
            </p>
          </section>
          <section>
            <h2>
              <MessageCircle />
              Friends and messages
            </h2>
            <p>
              Sign in to add nearby walkers. Open <strong>Friends</strong> to copy your ID, add friends by ID or
              invite them on a walk. Choose <strong>Message</strong> to chat privately, even if they’re offline.
            </p>
            <p>
              <strong>Global</strong> reaches everyone walking in Cambridge. <strong>Team</strong> reaches only
              your teammates.
            </p>
          </section>
          <section>
            <h2>
              <Headphones />
              Voice chat
            </h2>
            <p>Use the gear to adjust game sounds and other walkers’ voices separately.</p>
            <p>
              Start in <strong>Nearby</strong> alone or <strong>Team</strong> with friends. Only the mic button
              turns on your mic. The green badge counts walkers within 25 m, even with mics off. Tap the online
              count to see them. Mute there or in Chat to silence a player and hide their Global and Team
              messages.
            </p>
          </section>
          <section>
            <h2>
              <Keyboard />
              Shortcuts
            </h2>
            <ul className="help-shortcuts">
              {shortcuts.map(([key, action]) => (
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
