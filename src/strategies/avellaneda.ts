import type { AvellanedaParams, StrategyResult, OrderLevel } from './types'

export function calcAvellaneda(params: AvellanedaParams): StrategyResult {
  const { mid, baseBalance, quoteBalance, orderLevels, orderAmount, riskAversion, volatility, timeHorizon, orderArrivalRate, levelSpread } = params

  const baseValue = baseBalance * mid
  const totalPortfolioValue = baseValue + quoteBalance
  const q = totalPortfolioValue > 0 ? (baseValue / totalPortfolioValue - 0.5) * 2 : 0

  const sigma = volatility / 100
  const T = timeHorizon / 8760
  const gamma = riskAversion
  const kappa = orderArrivalRate

  const reservationPrice = mid - q * gamma * sigma * sigma * T
  const baseSpread = gamma * sigma * sigma * T + (2 / gamma) * Math.log(1 + gamma / kappa)

  const orders: OrderLevel[] = []

  for (let i = 0; i < orderLevels; i++) {
    const spreadAtLevel = baseSpread + i * levelSpread
    const halfSpread = spreadAtLevel / 2
    const bidPrice = Math.max(0, reservationPrice - halfSpread)
    const askPrice = reservationPrice + halfSpread

    orders.push({ price: bidPrice, size: orderAmount, side: 'bid', level: i })
    orders.push({ price: askPrice, size: orderAmount, side: 'ask', level: i })
  }

  const bids = orders.filter(o => o.side === 'bid')
  const asks = orders.filter(o => o.side === 'ask')
  const bestBid = bids[0]?.price ?? mid
  const bestAsk = asks[0]?.price ?? mid
  const effectiveSpreadPct = ((bestAsk - bestBid) / mid) * 100

  return {
    orders,
    reservationPrice,
    effectiveSpreadPct,
    totalBidDepth: bids.reduce((s, o) => s + o.size, 0),
    totalAskDepth: asks.reduce((s, o) => s + o.size, 0),
  }
}
