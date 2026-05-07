import { useMemo, useCallback, useState } from 'react'
import type { StrategyType, CommonParams, PMMParams, AvellanedaParams, GridParams } from './strategies/types'
import { calcPMM } from './strategies/pmm'
import { calcAvellaneda } from './strategies/avellaneda'
import { calcGrid } from './strategies/grid'
import { useLivePrice } from './hooks/use-live-price'
import type { LivePriceConfig } from './hooks/use-live-price'
import { usePersistedState } from './hooks/use-persisted-state'
import { urlToOverrides, applyOverrides, useUrlSync } from './hooks/use-url-state'
import { PAIRS, getPair } from './pairs'
import type { TradingPair } from './pairs'
import { ParameterPanel } from './components/parameter-panel'
import { OrderLadder } from './components/order-ladder'
import { SpreadSummary } from './components/spread-summary'
import { SkewChart } from './components/skew-chart'
import { PriceChart } from './components/price-chart'
import { StrategyParams } from './components/strategy-params'

function defaultCommon(pair: TradingPair): CommonParams {
  return {
    mid: pair.defaultMid,
    baseBalance: pair.defaultBaseBalance,
    quoteBalance: pair.defaultQuoteBalance,
    orderLevels: 5,
    orderAmount: pair.defaultOrderAmount,
  }
}

const DEFAULT_PMM: Omit<PMMParams, keyof CommonParams> = {
  bidSpread: 0.01,
  askSpread: 0.01,
  orderLevelSpread: 0.005,
  orderLevelAmount: 0,
  targetBasePct: 0.5,
  inventoryRangeMultiplier: 10000,
}

const DEFAULT_AVELLANEDA: Omit<AvellanedaParams, keyof CommonParams> = {
  riskAversion: 0.5,
  volatility: 80,
  timeHorizon: 1,
  orderArrivalRate: 1.5,
  levelSpread: 50_000_000,
}

const DEFAULT_GRID: Omit<GridParams, keyof CommonParams> = {
  gridSpacing: 10_000_000,
  spacingIsPercent: false,
}

function defaultLivePrice(pair: TradingPair): LivePriceConfig {
  return {
    enabled: true,
    source: 'binance',
    intervalMs: 5000,
    usdVndRate: 25_800,
    binanceSymbol: pair.binanceSymbol,
  }
}

const URL_OVERRIDES = urlToOverrides()

export default function App() {
  const [pairId, setPairId] = usePersistedState('pairId', URL_OVERRIDES?.['pairId'] ?? 'BTC-VND')
  const pair = getPair(pairId)

  const [strategy, setStrategy] = usePersistedState<StrategyType>(
    'strategy',
    (URL_OVERRIDES?.['strategy'] as StrategyType) ?? 'pmm',
  )
  const [common, setCommon] = usePersistedState<CommonParams>(
    'common',
    URL_OVERRIDES ? applyOverrides(defaultCommon(pair), URL_OVERRIDES, 'common') : defaultCommon(pair),
  )
  const [pmm, setPmm] = usePersistedState(
    'pmm',
    URL_OVERRIDES ? applyOverrides(DEFAULT_PMM, URL_OVERRIDES, 'pmm') : DEFAULT_PMM,
  )
  const [avellaneda, setAvellaneda] = usePersistedState(
    'avellaneda',
    URL_OVERRIDES ? applyOverrides(DEFAULT_AVELLANEDA, URL_OVERRIDES, 'avellaneda') : DEFAULT_AVELLANEDA,
  )
  const [grid, setGrid] = usePersistedState(
    'grid',
    URL_OVERRIDES ? applyOverrides(DEFAULT_GRID, URL_OVERRIDES, 'grid') : DEFAULT_GRID,
  )
  const [livePriceConfig, setLivePriceConfig] = usePersistedState<LivePriceConfig>(
    'livePrice',
    URL_OVERRIDES ? applyOverrides(defaultLivePrice(pair), URL_OVERRIDES, 'livePrice') : defaultLivePrice(pair),
  )

  const [copied, setCopied] = useState(false)

  useUrlSync({ pairId, strategy, common, pmm, avellaneda, grid, livePrice: livePriceConfig })

  function handlePairChange(newPairId: string) {
    const newPair = getPair(newPairId)
    setPairId(newPairId)
    setCommon(defaultCommon(newPair))
    setLivePriceConfig(c => ({ ...c, binanceSymbol: newPair.binanceSymbol }))
  }

  function patchCommon(patch: Partial<CommonParams>) {
    setCommon(c => ({ ...c, ...patch }))
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleLivePrice = useCallback((price: number) => {
    setCommon(c => ({ ...c, mid: price }))
  }, [])

  const livePriceState = useLivePrice(livePriceConfig, handleLivePrice)

  const result = useMemo(() => {
    if (strategy === 'pmm') return calcPMM({ ...common, ...pmm })
    if (strategy === 'avellaneda') return calcAvellaneda({ ...common, ...avellaneda })
    return calcGrid({ ...common, ...grid })
  }, [strategy, common, pmm, avellaneda, grid])

  const pmmFull: PMMParams = { ...common, ...pmm }

  const bids = result.orders.filter(o => o.side === 'bid').sort((a, b) => b.price - a.price)
  const asks = result.orders.filter(o => o.side === 'ask').sort((a, b) => a.price - b.price)
  const bestBid = bids[0]?.price
  const bestAsk = asks[0]?.price

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      <header className="border-b border-gray-800 px-4 py-2 flex items-center gap-3">
        <span className="text-blue-400 font-bold tracking-tight">MM Simulator</span>
        <div className="flex gap-0.5 bg-gray-800 rounded p-0.5">
          {PAIRS.map(p => (
            <button
              key={p.id}
              onClick={() => handlePairChange(p.id)}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${pairId === p.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <SpreadSummary result={result} mid={common.mid} />
        <button
          onClick={copyLink}
          className="text-[10px] px-2 py-1 rounded border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors whitespace-nowrap"
        >
          {copied ? 'Copied!' : 'Share link'}
        </button>
        {livePriceConfig.enabled && livePriceState.lastUpdated && (
          <span className="text-[10px] text-green-500 ml-auto whitespace-nowrap">
            LIVE {livePriceState.usdtPrice?.toLocaleString()} USDT · {livePriceState.lastUpdated.toLocaleTimeString()}
          </span>
        )}
        {livePriceConfig.enabled && livePriceState.error && (
          <span className="text-[10px] text-red-400 ml-auto">{livePriceState.error}</span>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-72 shrink-0 border-r border-gray-800 p-3 overflow-y-auto">
          <ParameterPanel
            pair={pair}
            strategy={strategy}
            onStrategyChange={setStrategy}
            common={common}
            onCommonChange={patchCommon}
            livePriceConfig={livePriceConfig}
            onLivePriceConfigChange={p => setLivePriceConfig(c => ({ ...c, ...p }))}
            livePriceState={livePriceState}
          />
        </aside>

        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="shrink-0 border-b border-gray-800 px-3 py-2">
            <StrategyParams
              pair={pair}
              strategy={strategy}
              pmm={pmm}
              onPmmChange={p => setPmm(c => ({ ...c, ...p }))}
              avellaneda={avellaneda}
              onAvellanedaChange={p => setAvellaneda(c => ({ ...c, ...p }))}
              grid={grid}
              onGridChange={p => setGrid(c => ({ ...c, ...p }))}
            />
          </div>
          <div className="h-72 shrink-0 p-3">
            <PriceChart mid={common.mid} bestBid={bestBid} bestAsk={bestAsk} pairId={pairId} />
          </div>
          {strategy === 'pmm' && (
            <div className="h-48 shrink-0 border-t border-gray-800 p-3">
              <SkewChart params={pmmFull} />
            </div>
          )}
        </div>

        <aside className="w-80 shrink-0 border-l border-gray-800 p-3 overflow-y-auto">
          <OrderLadder result={result} mid={common.mid} baseAsset={pair.baseAsset} quoteAsset={pair.quoteAsset} />
        </aside>
      </div>
    </div>
  )
}
