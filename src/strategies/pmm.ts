import type { PMMParams, StrategyResult, OrderLevel } from './types'

function interp(x: number, xRange: [number, number], yRange: [number, number]): number {
  const [x0, x1] = xRange
  const [y0, y1] = yRange
  if (x1 === x0) return y0
  const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))
  return y0 + t * (y1 - y0)
}

function inventoryAdj(params: PMMParams): { bidAdj: number; askAdj: number } {
  const { mid, baseBalance, quoteBalance, orderLevels, orderAmount, orderLevelAmount, targetBasePct, inventoryRangeMultiplier } = params

  const baseValue = baseBalance * mid
  const totalPortfolioValue = baseValue + quoteBalance

  const totalOrderSize =
    2 * (orderLevels * orderAmount + orderLevels * (orderLevels - 1) / 2 * orderLevelAmount)

  // range is in base units → convert to value for comparison
  let baseAssetRangeValue = totalOrderSize * inventoryRangeMultiplier * mid
  baseAssetRangeValue = Math.min(baseAssetRangeValue, totalPortfolioValue * 0.5)

  const targetBaseValue = totalPortfolioValue * targetBasePct
  const leftLimit = Math.max(targetBaseValue - baseAssetRangeValue, 0)
  const rightLimit = targetBaseValue + baseAssetRangeValue

  let bidAdj: number
  if (baseValue < targetBaseValue) {
    const bidRatio = interp(baseValue, [leftLimit, targetBaseValue], [0, 0.5])
    bidAdj = interp(bidRatio, [0, 0.5], [2.0, 1.0])
  } else {
    const bidRatio = interp(baseValue, [targetBaseValue, rightLimit], [0.5, 1.0])
    bidAdj = interp(bidRatio, [0.5, 1.0], [1.0, 0.0])
  }

  const askAdj = 2.0 - bidAdj
  return { bidAdj, askAdj }
}

export function calcPMM(params: PMMParams): StrategyResult {
  const { mid, orderLevels, orderAmount, bidSpread, askSpread, orderLevelSpread, orderLevelAmount } = params
  const { bidAdj, askAdj } = inventoryAdj(params)

  const orders: OrderLevel[] = []

  for (let i = 0; i < orderLevels; i++) {
    const rawSize = orderAmount + i * orderLevelAmount
    const bidPrice = mid * (1 - bidSpread - i * orderLevelSpread)
    const askPrice = mid * (1 + askSpread + i * orderLevelSpread)
    const bidSize = rawSize * bidAdj
    const askSize = rawSize * askAdj

    if (bidSize > 0) {
      orders.push({ price: bidPrice, size: bidSize, side: 'bid', level: i })
    }
    if (askSize > 0) {
      orders.push({ price: askPrice, size: askSize, side: 'ask', level: i })
    }
  }

  const bids = orders.filter(o => o.side === 'bid')
  const asks = orders.filter(o => o.side === 'ask')
  const bestBid = bids.length ? bids[0].price : mid * (1 - bidSpread)
  const bestAsk = asks.length ? asks[0].price : mid * (1 + askSpread)
  const effectiveSpreadPct = ((bestAsk - bestBid) / mid) * 100

  return {
    orders,
    effectiveSpreadPct,
    totalBidDepth: bids.reduce((s, o) => s + o.size, 0),
    totalAskDepth: asks.reduce((s, o) => s + o.size, 0),
  }
}

export function calcSkewCurve(params: PMMParams): Array<{ basePct: number; bidAdj: number; askAdj: number }> {
  const points: Array<{ basePct: number; bidAdj: number; askAdj: number }> = []
  const { mid, quoteBalance, orderLevels, orderAmount, orderLevelAmount, targetBasePct, inventoryRangeMultiplier } = params

  const totalOrderSize =
    2 * (orderLevels * orderAmount + orderLevels * (orderLevels - 1) / 2 * orderLevelAmount)

  for (let pct = 0; pct <= 100; pct += 2) {
    const basePctFrac = pct / 100
    const syntheticBase = basePctFrac > 0 ? (quoteBalance * basePctFrac) / (1 - basePctFrac) / mid : 0
    const baseValue = syntheticBase * mid
    const totalPortfolioValue = baseValue + quoteBalance

    let baseAssetRangeValue = totalOrderSize * inventoryRangeMultiplier * mid
    baseAssetRangeValue = Math.min(baseAssetRangeValue, totalPortfolioValue * 0.5)

    const targetBaseValue = totalPortfolioValue * targetBasePct
    const leftLimit = Math.max(targetBaseValue - baseAssetRangeValue, 0)
    const rightLimit = targetBaseValue + baseAssetRangeValue

    let bidAdj: number
    if (baseValue < targetBaseValue) {
      const bidRatio = interp(baseValue, [leftLimit, targetBaseValue], [0, 0.5])
      bidAdj = interp(bidRatio, [0, 0.5], [2.0, 1.0])
    } else {
      const bidRatio = interp(baseValue, [targetBaseValue, rightLimit], [0.5, 1.0])
      bidAdj = interp(bidRatio, [0.5, 1.0], [1.0, 0.0])
    }

    points.push({ basePct: pct, bidAdj, askAdj: 2.0 - bidAdj })
  }

  return points
}
