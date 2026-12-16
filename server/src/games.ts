import { clamp, type GameInput, type GameState, type GameType, type Point } from '@camwalk/shared'

export function newGame(type: GameType, host: string, partner?: string): GameState {
  return {
    type,
    host,
    partner,
    progress: 0,
    lane: 0,
    bot: !partner,
    pan: { x: 0.5, y: 0.5 },
    focus: 15,
    mirrors: [
      { x: 0.32, y: 0.44 },
      { x: 0.61, y: 0.57 },
    ],
  }
}

function unit(point?: Point) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return
  return { x: clamp(point.x, 0, 1), y: clamp(point.y, 0, 1) }
}

// Only inputs for a player's assigned controls can affect the shared scene.
export function applyInput(game: GameState, id: string, event: GameInput) {
  const host = id === game.host,
    second = id === game.partner || !game.partner
  if (!event || (!host && id !== game.partner)) return false
  switch (game.type) {
    case 'punting':
      if (host && event.pole === true) {
        game.progress = game.progress === 100 ? 0 : game.progress + 4
        if (game.bot) game.lane = 0.52 * Math.sin((game.progress * Math.PI) / 40)
      } else if (!game.partner && typeof event.bot === 'boolean') game.bot = event.bot
      else if (second && Number.isFinite(event.lane)) game.lane = clamp(event.lane!, -1, 1)
      else return false
      return true
    case 'telescope': {
      const pan = unit(event.pan)
      if (host && pan) game.pan = pan
      else if (second && Number.isFinite(event.focus)) game.focus = clamp(event.focus!, 0, 100)
      else return false
      return true
    }
    case 'cavendish_prism': {
      const point = unit(event.mirror),
        slot = event.mirror?.index
      if (!point || (slot !== 0 && slot !== 1)) return false
      game.mirrors[slot] = {
        x: slot === 0 ? clamp(point.x, 0.17, 0.43) : clamp(point.x, 0.53, 0.78),
        y: clamp(point.y, 0.17, 0.83),
      }
      return true
    }
  }
}
