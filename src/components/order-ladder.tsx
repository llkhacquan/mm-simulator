import type { StrategyResult, OrderLevel } from '../strategies/types'

const VISIBLE_LEVELS = 10
const ROW_HEIGHT = 'h-6'

function fmtPrice(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

function fmtSize(n: number): string {
  return n.toFixed(6)
}

function fmtSpread(mid: number, bestBid: number, bestAsk: number): string {
  const spread = bestAsk - bestBid
  const pct = (spread / mid) * 100
  return `${fmtPrice(spread)} (${pct.toFixed(2)}%)`
}

function EmptyRow({ side }: { side: 'ask' | 'bid' }) {
  return (
    <div className={`grid grid-cols-3 text-xs px-2 ${ROW_HEIGHT} items-center`}>
      <span className={side === 'ask' ? 'text-red-900/30' : 'text-green-900/30'}>—</span>
      <span className="text-right text-gray-800">—</span>
      <span className="text-right text-gray-800">—</span>
    </div>
  )
}

function OrderRow({ order, maxSize, side }: { order: OrderLevel; maxSize: number; side: 'ask' | 'bid' }) {
  const barPct = (order.size / maxSize) * 100
  const bgColor = side === 'ask' ? 'bg-red-900/20' : 'bg-green-900/20'
  const textColor = side === 'ask' ? 'text-red-400' : 'text-green-400'

  return (
    <div className={`relative grid grid-cols-3 text-xs px-2 ${ROW_HEIGHT} items-center hover:bg-gray-800/50`}>
      <div className={`absolute inset-y-0 right-0 ${bgColor}`} style={{ width: `${barPct}%` }} />
      <span className={`relative ${textColor} font-mono`}>{fmtPrice(order.price)}</span>
      <span className="relative text-right text-gray-300 font-mono">{fmtSize(order.size)}</span>
      <span className="relative text-right text-gray-500 font-mono text-[10px]">
        {fmtPrice(Math.round(order.price * order.size))}
      </span>
    </div>
  )
}

interface Props {
  result: StrategyResult
  mid: number
  baseAsset?: string
  quoteAsset?: string
}

export function OrderLadder({ result, mid, baseAsset = 'BTC', quoteAsset = 'VND' }: Props) {
  const asks = result.orders
    .filter(o => o.side === 'ask')
    .sort((a, b) => b.price - a.price)
    .slice(0, VISIBLE_LEVELS)

  const bids = result.orders
    .filter(o => o.side === 'bid')
    .sort((a, b) => b.price - a.price)
    .slice(0, VISIBLE_LEVELS)

  const maxSize = Math.max(...result.orders.map(o => o.size), 0.000001)

  const bestBid = bids.length ? bids[0].price : mid
  const bestAsk = asks.length ? asks[asks.length - 1].price : mid

  const askPadding = VISIBLE_LEVELS - asks.length
  const bidPadding = VISIBLE_LEVELS - bids.length

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Order Book</h3>

      <div className="border border-gray-800 rounded overflow-hidden">
        <div className="grid grid-cols-3 text-[10px] text-gray-500 uppercase tracking-wider px-2 py-1 border-b border-gray-800 bg-gray-900/50">
          <span>Price ({quoteAsset})</span>
          <span className="text-right">Size ({baseAsset})</span>
          <span className="text-right">Total ({quoteAsset})</span>
        </div>

        {/* Ask padding (empty rows at top) */}
        {Array.from({ length: askPadding }).map((_, i) => (
          <EmptyRow key={`ask-pad-${i}`} side="ask" />
        ))}

        {/* Asks — highest first */}
        {asks.map((o, i) => (
          <OrderRow key={`ask-${i}`} order={o} maxSize={maxSize} side="ask" />
        ))}

        {/* Spread row */}
        <div className="grid grid-cols-3 text-[10px] px-2 py-1 border-y border-gray-700 bg-gray-900/80">
          <span className="text-yellow-400 font-semibold font-mono">
            {fmtPrice(result.reservationPrice ?? mid)}
          </span>
          <span className="text-right text-gray-400">
            Spread: {fmtSpread(mid, bestBid, bestAsk)}
          </span>
          <span className="text-right text-gray-500">
            Oracle: {fmtPrice(mid)}
          </span>
        </div>

        {/* Bids — highest first */}
        {bids.map((o, i) => (
          <OrderRow key={`bid-${i}`} order={o} maxSize={maxSize} side="bid" />
        ))}

        {/* Bid padding (empty rows at bottom) */}
        {Array.from({ length: bidPadding }).map((_, i) => (
          <EmptyRow key={`bid-pad-${i}`} side="bid" />
        ))}
      </div>
    </div>
  )
}
