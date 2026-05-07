import type { StrategyResult } from '../strategies/types'

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

interface Props {
  result: StrategyResult
  mid: number
}

export function SpreadSummary({ result }: Props) {
  const bids = result.orders.filter(o => o.side === 'bid').sort((a, b) => b.price - a.price)
  const asks = result.orders.filter(o => o.side === 'ask').sort((a, b) => a.price - b.price)
  const bestBid = bids[0]?.price
  const bestAsk = asks[0]?.price

  return (
    <div className="flex items-center gap-4 text-xs flex-wrap">
      <span className="text-gray-500">Spread</span>
      <span className="font-mono text-white">{result.effectiveSpreadPct.toFixed(3)}%</span>
      {bestBid && bestAsk && (
        <span className="text-gray-500 font-mono">{fmt(bestBid)} ↔ {fmt(bestAsk)}</span>
      )}
      <span className="text-gray-600">|</span>
      <span className="text-gray-500">Bid depth</span>
      <span className="font-mono text-green-400">{result.totalBidDepth.toFixed(6)}</span>
      <span className="text-gray-500">Ask depth</span>
      <span className="font-mono text-red-400">{result.totalAskDepth.toFixed(6)}</span>
      {result.reservationPrice != null && (
        <>
          <span className="text-gray-600">|</span>
          <span className="text-gray-500">Reservation</span>
          <span className="font-mono text-yellow-400">{fmt(result.reservationPrice)}</span>
        </>
      )}
    </div>
  )
}
