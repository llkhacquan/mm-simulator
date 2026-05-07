export type StrategyType = 'pmm' | 'avellaneda' | 'grid'

export interface OrderLevel {
  price: number
  size: number
  side: 'bid' | 'ask'
  level: number
}

export interface StrategyResult {
  orders: OrderLevel[]
  reservationPrice?: number
  effectiveSpreadPct: number
  totalBidDepth: number
  totalAskDepth: number
}

export interface CommonParams {
  mid: number
  baseBalance: number
  quoteBalance: number
  orderLevels: number
  orderAmount: number
}

export interface PMMParams extends CommonParams {
  bidSpread: number
  askSpread: number
  orderLevelSpread: number
  orderLevelAmount: number
  targetBasePct: number
  inventoryRangeMultiplier: number
}

export interface AvellanedaParams extends CommonParams {
  riskAversion: number
  volatility: number
  timeHorizon: number
  orderArrivalRate: number
  levelSpread: number
}

export interface GridParams extends CommonParams {
  gridSpacing: number
  spacingIsPercent: boolean
}

export interface StrategyInfo {
  name: string
  summary: string
  idea: string
  link: string
  linkLabel: string
}

export const STRATEGY_INFO: Record<StrategyType, StrategyInfo> = {
  pmm: {
    name: 'Pure Market Making',
    summary: 'Fixed-spread quoting with inventory skew. Places symmetric bid/ask orders around a reference price, then adjusts sizes to rebalance inventory toward a target allocation.',
    idea: 'Simple and predictable — you set the spread, it quotes. Inventory skew prevents one-sided accumulation by shrinking order sizes on the overweight side. Best for stable markets where you want control over exact spreads.',
    link: 'https://github.com/hummingbot/hummingbot/blob/master/hummingbot/strategy/pure_market_making/pure_market_making.pyx',
    linkLabel: 'PMM source code (Hummingbot)',
  },
  avellaneda: {
    name: 'Avellaneda-Stoikov',
    summary: 'Optimal market making under inventory risk. Spreads widen automatically with volatility and inventory exposure. The reservation price shifts away from mid to discourage accumulation.',
    idea: 'Based on the 2008 paper "High-frequency trading in a limit order book." The key insight: a market maker\'s fair price isn\'t the mid — it\'s shifted by inventory risk (γqσ²τ). Spread is set optimally given order arrival rate. Best for volatile markets where manual spread tuning can\'t keep up.',
    link: 'https://math.nyu.edu/~avellane/HighFrequencyTrading.pdf',
    linkLabel: 'Avellaneda & Stoikov (2008) paper',
  },
  grid: {
    name: 'Grid Trading',
    summary: 'Equal-spaced ladder of buy/sell orders above and below mid price. No inventory intelligence — purely mechanical.',
    idea: 'Profits from mean reversion in range-bound markets. Each grid level acts as a "buy low, sell high" pair. Dangerous in trending markets — accumulates losing positions on one side. Best for sideways price action with clear support/resistance.',
    link: 'https://www.investopedia.com/terms/g/grid-trading.asp',
    linkLabel: 'Grid Trading — Investopedia',
  },
}
