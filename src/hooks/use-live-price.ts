import { useEffect, useRef, useState } from 'react'

export type PriceSource = 'binance'

export interface LivePriceConfig {
  enabled: boolean
  source: PriceSource
  intervalMs: number
  usdVndRate: number
  binanceSymbol: string
}

export interface LivePriceState {
  price: number | null
  usdtPrice: number | null
  lastUpdated: Date | null
  error: string | null
  loading: boolean
}

async function fetchBinanceVnd(symbol: string, usdVndRate: number): Promise<{ vnd: number; usdt: number }> {
  const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`)
  if (!res.ok) throw new Error(`Binance API ${res.status}`)
  const data = await res.json()
  const usdt = parseFloat(data.price)
  return { vnd: Math.round(usdt * usdVndRate), usdt }
}

export function useLivePrice(
  config: LivePriceConfig,
  onPrice: (price: number) => void,
): LivePriceState {
  const [state, setState] = useState<LivePriceState>({
    price: null,
    usdtPrice: null,
    lastUpdated: null,
    error: null,
    loading: false,
  })
  const onPriceRef = useRef(onPrice)
  onPriceRef.current = onPrice

  useEffect(() => {
    if (!config.enabled) return

    let cancelled = false

    async function tick() {
      setState(s => ({ ...s, loading: true, error: null }))
      try {
        const { vnd, usdt } = await fetchBinanceVnd(config.binanceSymbol, config.usdVndRate)
        if (cancelled) return
        setState({ price: vnd, usdtPrice: usdt, lastUpdated: new Date(), error: null, loading: false })
        onPriceRef.current(vnd)
      } catch (e) {
        if (cancelled) return
        setState(s => ({ ...s, loading: false, error: (e as Error).message }))
      }
    }

    tick()
    const id = setInterval(tick, config.intervalMs)
    return () => { cancelled = true; clearInterval(id) }
  }, [config.enabled, config.source, config.intervalMs, config.usdVndRate, config.binanceSymbol])

  return state
}
