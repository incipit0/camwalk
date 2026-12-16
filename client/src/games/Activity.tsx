import { MessageCircle, X } from 'lucide-react'
import type { GameProps } from './types'
import { Punting } from './Punting'
import { Prism } from './Prism'
import { Telescope } from './Telescope'

const modes = {
  punting: { title: 'River Cam Punting', Game: Punting },
  telescope: { title: 'Rooftop Telescope', Game: Telescope },
  cavendish_prism: { title: 'Cavendish Prism', Game: Prism },
}
export function Activity({ quit, chat, ...props }: GameProps & { quit: () => void; chat: () => void }) {
  const { title, Game } = modes[props.game.type]
  return (
    <div className="veil play-veil">
      <section role="dialog" aria-label={title} className="paper panel activity">
        <h2>{title}</h2>
        <button className="close mr-10" title="Chat during game" onClick={chat}>
          <MessageCircle size={21} />
        </button>
        <button className="close" title="End game" onClick={quit}>
          <X />
        </button>
        <Game {...props} />
      </section>
    </div>
  )
}
