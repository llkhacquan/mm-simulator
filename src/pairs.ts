export interface TradingPair {
  id: string
  label: string
  baseAsset: string
  quoteAsset: string
  binanceSymbol: string
  defaultMid: number
  defaultBaseBalance: number
  defaultQuoteBalance: number
  defaultOrderAmount: number
  orderAmountStep: number
}

export const PAIRS: TradingPair[] = [
  {
    id: 'BTC-VND',
    label: 'BTC-VND',
    baseAsset: 'BTC',
    quoteAsset: 'VND',
    binanceSymbol: 'BTCUSDT',
    defaultMid: 2_142_000_000,
    defaultBaseBalance: 1,
    defaultQuoteBalance: 2_000_000_000,
    defaultOrderAmount: 0.00001,
    orderAmountStep: 0.00001,
  },
  {
    id: 'ETH-VND',
    label: 'ETH-VND',
    baseAsset: 'ETH',
    quoteAsset: 'VND',
    binanceSymbol: 'ETHUSDT',
    defaultMid: 47_000_000,
    defaultBaseBalance: 10,
    defaultQuoteBalance: 500_000_000,
    defaultOrderAmount: 0.001,
    orderAmountStep: 0.001,
  },
  {
    id: 'SOL-VND',
    label: 'SOL-VND',
    baseAsset: 'SOL',
    quoteAsset: 'VND',
    binanceSymbol: 'SOLUSDT',
    defaultMid: 4_300_000,
    defaultBaseBalance: 100,
    defaultQuoteBalance: 500_000_000,
    defaultOrderAmount: 0.1,
    orderAmountStep: 0.1,
  },
]

export function getPair(id: string): TradingPair {
  return PAIRS.find(p => p.id === id) ?? PAIRS[0]
}
