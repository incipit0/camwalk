import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react'
import { X } from 'lucide-react'
import type { Item, MarketDish, MarketStall } from '@camwalk/shared'
import type { Connection } from './App'
import { MarketIcon } from './MarketIcon'
import { ControllerButton, controllerButtonLabel } from './ControllerButton'
import type { Pad } from './three/Pilot'
import type { GamepadLayout } from './three/gamepad'
import { servingCue } from './audio/servingSound'
import './market.css'

export function servingLabel(item: Item) {
  if (item.servings === undefined) return 'Sip / use'
  return (servingCue(item) === 'sip' ? 'Drink' : 'Eat') + ' · ' + item.servings
}

type Props = {
  stall: MarketStall
  item?: Item
  socket: Connection
  close: () => void
  notify: (text: string) => void
  pad: MutableRefObject<Pad>
  gamepadLayout?: GamepadLayout
}

export function MarketMenu({ stall, item, socket, close, notify, pad, gamepadLayout }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const controllerOpened = useRef(!!gamepadLayout)
  const ordering = useRef(false)
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    const menu = dialog.current!
    menu.showModal()
    if (controllerOpened.current) menu.querySelector<HTMLButtonElement>('.market-dish:enabled')?.focus()
    return () => menu.close()
  }, [])
  useLayoutEffect(() => {
    const controls = pad.current
    controls.onMenuInput = (action) => {
      const menu = dialog.current
      if (!menu?.open) return
      const dishes = Array.from(menu.querySelectorAll<HTMLButtonElement>('.market-dish:enabled'))
      const index = dishes.findIndex((dish) => dish === document.activeElement)
      if (action === 'select') {
        if (index >= 0) dishes[index].click()
        else dishes[0]?.focus()
        return
      }
      const step = action === 'up' || action === 'left' ? -1 : 1
      const next = index < 0 ? 0 : Math.max(0, Math.min(dishes.length - 1, index + step))
      dishes[next]?.focus()
    }
    return () => {
      delete controls.onMenuInput
    }
  }, [pad])

  async function order(dish: MarketDish) {
    if (item || ordering.current) return
    ordering.current = true
    setPending(dish.id)
    setError('')
    const result = await socket
      .timeout(4000)
      .emitWithAck('orderFood', stall.id, dish.id)
      .catch(() => 'offline')
    ordering.current = false
    if (!dialog.current?.open) return
    setPending('')
    if (result === 'served') {
      close()
      notify(dish.itemName + ' · Enjoy!')
    } else if (result === 'too-far') setError('Move closer to the counter to order.')
    else if (result === 'hands-full') setError('Put down your item first.')
    else if (result === 'offline') setError('No reply from the stall. Try again in a moment.')
    else setError('The stall is busy. Try again in a moment.')
  }

  return (
    <dialog
      className="market-menu"
      data-controller={!!gamepadLayout || undefined}
      aria-labelledby="market-title"
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onKeyDown={(e) => {
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
        const dish = stall.dishes[Number(e.key) - 1]
        if (dish) void order(dish)
      }}
    >
      <section className={'paper market-card ' + stall.kind}>
        <button
          className="close"
          onClick={close}
          aria-label="Close menu"
          aria-description={gamepadLayout && `Press ${controllerButtonLabel(gamepadLayout, 'right')} to close`}
        >
          {gamepadLayout ? <ControllerButton layout={gamepadLayout} face="right" /> : <X />}
        </button>
        <span className="market-place">Market Square</span>
        <h2 id="market-title">{stall.name}</h2>
        {stall.dishes.map((dish, i) => (
          <button
            key={dish.id}
            className="market-dish"
            aria-description={
              gamepadLayout && `Press ${controllerButtonLabel(gamepadLayout, 'bottom')} to order`
            }
            disabled={!!item || !!pending}
            onClick={() => order(dish)}
          >
            <MarketIcon id={dish.id} />
            <span>
              <strong>{dish.itemName}</strong>
              {dish.description}
            </span>
            {gamepadLayout ? <ControllerButton layout={gamepadLayout} face="bottom" /> : <kbd>{i + 1}</kbd>}
          </button>
        ))}
        <p role="status">
          {pending
            ? 'Serving…'
            : item
              ? 'Finish or put down your ' + item.itemName + ' first.'
              : error || 'Pick one, it’s on the house!'}
        </p>
      </section>
    </dialog>
  )
}
