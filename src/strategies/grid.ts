import type { GridParams, StrategyResult, OrderLevel } from './types'

export function calcGrid(params: GridParams): StrategyResult {
  const { mid, orderLevels, orderAmount, gridSpacing, spacingIsPercent } = params

  const orders: OrderLevel[] = []

  for (let i = 0; i < orderLevels; i++) {
    const spacing = spacingIsPercent ? mid * (gridSpacing / 100) * (i + 1) : gridSpacing * (i + 1)
    const bidPrice = mid - spacing
    const askPrice = mid + spacing

    if (bidPrice > 0) {
      orders.push({ price: bidPrice, size: orderAmount, side: 'bid', level: i })
    }
    orders.push({ price: askPrice, size: orderAmount, side: 'ask', level: i })
  }

  const bids = orders.filter(o => o.side === 'bid')
  const asks = orders.filter(o => o.side === 'ask')
  const bestBid = bids[0]?.price ?? mid
  const bestAsk = asks[0]?.price ?? mid
  const effectiveSpreadPct = ((bestAsk - bestBid) / mid) * 100

  return {
    orders,
    effectiveSpreadPct,
    totalBidDepth: bids.reduce((s, o) => s + o.size, 0),
    totalAskDepth: asks.reduce((s, o) => s + o.size, 0),
  }
}
