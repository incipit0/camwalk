import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { marketStalls, type Item, type MarketDish, type MarketStall } from '@camwalk/shared'
import type { Connection } from './App'
import { MarketIcon } from './MarketIcon'
import './market.css'

export function servingLabel(item: Item) {
  if (item.servings === undefined) return 'Sip / use'
  const kind = marketStalls.find((s) => s.dishes.some((d) => d.itemName === item.itemName))?.kind
  return (kind === 'coffee' || kind === 'juice' ? 'Drink' : 'Eat') + ' · ' + item.servings
}

type Props = {
  stall: MarketStall
  item?: Item
  socket: Connection
  close: () => void
  notify: (text: string) => void
}

export function MarketMenu({ stall, item, socket, close, notify }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    const menu = dialog.current!
    menu.showModal()
    return () => menu.close()
  }, [])

  async function order(dish: MarketDish) {
    if (item || pending) return
    setPending(dish.id)
    setError('')
    const result = await socket
      .timeout(4000)
      .emitWithAck('orderFood', stall.id, dish.id)
      .catch(() => 'offline')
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
        <button className="close" onClick={close} aria-label="Close menu">
          <X />
        </button>
        <span className="market-place">Market Square</span>
        <h2 id="market-title">{stall.name}</h2>
        {stall.dishes.map((dish, i) => (
          <button
            key={dish.id}
            className="market-dish"
            disabled={!!item || !!pending}
            onClick={() => order(dish)}
          >
            <MarketIcon id={dish.id} />
            <span>
              <strong>{dish.itemName}</strong>
              {dish.description}
            </span>
            <kbd>{i + 1}</kbd>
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
