import { useEffect, useRef } from 'react'
import {
  CircleHelp,
  Footprints,
  Github,
  Headphones,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
  X,
} from 'lucide-react'

const repository = 'https://github.com/jizhang495/camwalk'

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
              <strong>Space</strong> to jump. Scroll to zoom and press <strong>0</strong> to reset. On a
              touchscreen, use the stick to walk and swipe to look. Spread two fingers on the scene to zoom in
              and pinch to zoom out. The gear adjusts speed, sensitivity and Comfort Mode.
            </p>
          </section>
          <section>
            <h3>
              <MapPin />
              Map and directions
            </h3>
            <p>
              Press <strong>M</strong> to find a landmark or drop a pin. Walk there automatically or teleport.
              Select a teammate to follow on foot or copy their teleports. Press a movement key to take over.
              Use <strong>E</strong> at a café chair or marked landmark.
            </p>
          </section>
          <section>
            <h3>
              <Users />
              Solo and team walks
            </h3>
            <p>
              Sign in and choose <strong>Explore solo</strong> to walk with Friends available. Invite someone to
              meet you on the street, or choose <strong>Explore with friends</strong> to gather in a lobby
              before you start.
            </p>
          </section>
          <section>
            <h3>
              <MessageCircle />
              Friends and messages
            </h3>
            <p>
              Sign in and open <strong>Friends</strong> to copy your ID or add someone by ID. You can also add
              walkers you meet. Choose <strong>Invite</strong> to start a team together or{' '}
              <strong>Message</strong> to chat privately, even if they’re offline.
            </p>
          </section>
          <section>
            <h3>
              <Headphones />
              Voice chat
            </h3>
            <p>
              Listen with your mic off. Solo walkers and guests hear <strong>Nearby</strong> voices within 25
              metres. Teams start in private <strong>Team</strong> voice. Mute a player in Chat or the
              headphones menu to silence their voice and hide their walk messages. Only the mic button turns on
              your microphone.
            </p>
          </section>
          <section>
            <h3>
              <Sparkles />
              Pip and shortcuts
            </h3>
            <p>
              Press <strong>P</strong> or tap <strong>Hey Pip!</strong> for a short story (<strong>1</strong>)
              or to ask about the view (<strong>2</strong>). Press <strong>P</strong> again to say goodbye.
            </p>
            <p>
              With AI on, type a follow-up or turn on your mic and choose <strong>Let Pip listen</strong>. Each
              speaker opts in to send speech to OpenAI. Only participants see Pip’s replies.
            </p>
            <p>
              Pick up food and drinks at Market Square. Use <strong>F</strong> to eat or drink and{' '}
              <strong>G</strong> to put down an item. Press <strong>H</strong> to hide or show names and
              controls. <strong>Tab</strong> or <strong>Esc</strong> releases the cursor.
            </p>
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
