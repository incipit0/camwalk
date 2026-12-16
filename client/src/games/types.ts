import type { GameInput, GameState, Player } from '@camwalk/shared'
export type GameProps = {
  players: Player[]
  game: GameState
  input: (event: GameInput) => void
  myId: string
  paused: boolean
}
