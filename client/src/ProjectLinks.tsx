import { useEffect, useRef } from 'react'
import { CircleHelp, Footprints, Github, Headphones, Keyboard, MessageCircle, Sparkles, X } from 'lucide-react'

const repository = 'https://github.com/jizhang495/camwalk'

const shortcuts = [
  ['M', 'Open the map'],
  ['T', 'Open map / teleport to selected pin'],
  ['E', 'Interact, sit or pick up food and drinks'],
  ['F', 'Eat or drink'],
  ['G', 'Drop an item'],
  ['Enter', 'Open Global chat'],
  ['Shift + Enter', 'Open Team chat'],
  ['H', 'Hide or show names and controls'],
  ['Tab / Esc', 'Release the cursor'],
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
      aria-labelledby="help-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="paper help-card">
        <header>
          <h2 id="help-title">Welcome to Cambridge</h2>
          <button className="close" onClick={close} aria-label="Close">
            <X />
          </button>
        </header>
        <div className="help-text" tabIndex={0} role="region" aria-label="How to play">
          <section>
            <h3>
              <Footprints />
              Getting around
            </h3>
            <p>
              Click to look around. Use <strong>WASD</strong> to walk, <strong>Shift</strong> to speed up and{' '}
              <strong>Space</strong> to jump. Scroll the mouse wheel to zoom. Middle-click or press{' '}
              <strong>0</strong> to reset the zoom. On a touchscreen, use the stick to walk and swipe to look.
              Spread two fingers to zoom in and pinch to zoom out. The gear adjusts speed, sensitivity and
              Comfort Mode.
            </p>
          </section>
          <section>
            <h3>
              <Sparkles />
              Pip
            </h3>
            <p>
              Press <strong>P</strong> or tap <strong>Pip</strong> for a short story (<strong>1</strong>) or to
              ask about the view (<strong>2</strong>). Press <strong>P</strong> again to say goodbye.
            </p>
            <p>
              Your team sees replies. Solo replies are private. With AI on, type a follow-up or choose{' '}
              <strong>Let Pip listen</strong> to send your own speech to OpenAI.
            </p>
          </section>
          <section>
            <h3>
              <MessageCircle />
              Friends and messages
            </h3>
            <p>
              Sign in and open <strong>Friends</strong> to copy your ID, add someone by ID or add walkers you
              meet. You can invite friends to join your walk at any time. Choose <strong>Message</strong> to
              chat privately, even if they’re offline.
            </p>
            <p>
              <strong>Global</strong> sends to everyone walking in Cambridge. Choose <strong>Team</strong> to
              chat just with your teammates.
            </p>
          </section>
          <section>
            <h3>
              <Headphones />
              Voice chat
            </h3>
            <p>
              Guests and solo walkers start in <strong>Nearby</strong> and hear voices within 25 metres. Joining
              friends switches you to <strong>Team</strong>. Mute a player in Chat or the headphones menu to
              silence their voice and hide their walk messages. Only the mic button turns on your microphone.
            </p>
          </section>
          <section>
            <h3>
              <Keyboard />
              Shortcuts
            </h3>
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
