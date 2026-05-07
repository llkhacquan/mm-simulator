import React, { useState } from 'react'
import ReactDOM from 'react-dom'
import type { StrategyType, CommonParams } from '../strategies/types'
import { STRATEGY_INFO } from '../strategies/types'
import type { LivePriceConfig, LivePriceState } from '../hooks/use-live-price'
import type { TradingPair } from '../pairs'

const INTERVAL_OPTIONS = [
  { label: '1s', ms: 1000 },
  { label: '5s', ms: 5000 },
  { label: '30s', ms: 30000 },
  { label: '1m', ms: 60000 },
]

interface Props {
  pair: TradingPair
  strategy: StrategyType
  onStrategyChange: (s: StrategyType) => void
  common: CommonParams
  onCommonChange: (p: Partial<CommonParams>) => void
  livePriceConfig: LivePriceConfig
  onLivePriceConfigChange: (p: Partial<LivePriceConfig>) => void
  livePriceState: LivePriceState
}

function Tooltip({ text }: { text: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const ref = React.useRef<HTMLSpanElement>(null)

  function show() {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setPos({ x: rect.right + 8, y: rect.top })
  }

  return (
    <span className="inline-block ml-1">
      <span
        ref={ref}
        className="cursor-help text-gray-500 hover:text-blue-400 text-xs font-bold"
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
      >ⓘ</span>
      {pos && ReactDOM.createPortal(
        <span
          className="fixed z-[9999] w-64 p-2.5 bg-gray-800 border border-gray-600 rounded text-xs text-gray-300 leading-relaxed shadow-xl"
          style={{ left: pos.x, top: pos.y }}
        >
          {text}
        </span>,
        document.body
      )}
    </span>
  )
}

function Field({ label, tooltip, children }: { label: string; tooltip?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-400 uppercase tracking-wider">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
      {children}
    </div>
  )
}

function NumInput({ value, onChange, step = 'any', min }: { value: number; onChange: (v: number) => void; step?: string | number; min?: number }) {
  return (
    <input
      type="number"
      value={value}
      step={step}
      min={min}
      onChange={e => onChange(parseFloat(e.target.value) || 0)}
      className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 w-full"
    />
  )
}

function SliderInput({ value, onChange, min, max }: { value: number; onChange: (v: number) => void; min: number; max: number }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        className="flex-1 accent-blue-500"
      />
      <span className="text-sm text-white w-6 text-right">{value}</span>
    </div>
  )
}

const STRATEGIES: { id: StrategyType; label: string }[] = [
  { id: 'pmm', label: 'PMM' },
  { id: 'avellaneda', label: 'Avellaneda-Stoikov' },
  { id: 'grid', label: 'Grid' },
]

export function ParameterPanel({ pair, strategy, onStrategyChange, common, onCommonChange, livePriceConfig, onLivePriceConfigChange, livePriceState }: Props) {
  const info = STRATEGY_INFO[strategy]
  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="flex gap-1 bg-gray-800 rounded p-1">
        {STRATEGIES.map(s => (
          <button
            key={s.id}
            onClick={() => onStrategyChange(s.id)}
            className={`flex-1 py-1.5 text-sm rounded transition-colors ${strategy === s.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Strategy info */}
      <div className="bg-gray-900 border border-gray-800 rounded p-3 flex flex-col gap-2">
        <p className="text-sm font-semibold text-blue-400">{info.name}</p>
        <p className="text-xs text-gray-400 leading-relaxed">{info.summary}</p>
        <p className="text-xs text-gray-500 leading-relaxed italic">{info.idea}</p>
        <a href={info.link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:text-blue-400 underline">
          {info.linkLabel} ↗
        </a>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Common</p>

        <Field label={`Oracle / Mid Price (${pair.quoteAsset})`} tooltip={`The reference price from an external oracle (e.g. Binance ${pair.baseAsset}/USDT × USD/${pair.quoteAsset}). All bid/ask prices are calculated relative to this.`}>
          <NumInput value={common.mid} onChange={v => onCommonChange({ mid: v })} step={1000} min={0} />
        </Field>

        {/* Live price feed */}
        <div className="bg-gray-900 border border-gray-800 rounded p-2.5 flex flex-col gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={livePriceConfig.enabled}
              onChange={e => onLivePriceConfigChange({ enabled: e.target.checked })}
              className="accent-blue-500"
            />
            <span className="text-xs text-gray-300">Auto-fetch from Binance</span>
            <Tooltip text="Fetches BTC/USDT from Binance and multiplies by USD/VND rate to get BTC-VND price. Updates the oracle price automatically." />
          </label>

          {livePriceConfig.enabled && (
            <>
              <div className="flex gap-1">
                {INTERVAL_OPTIONS.map(opt => (
                  <button
                    key={opt.ms}
                    onClick={() => onLivePriceConfigChange({ intervalMs: opt.ms })}
                    className={`flex-1 py-1 text-xs rounded transition-colors ${livePriceConfig.intervalMs === opt.ms ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <Field label="USD/VND Rate" tooltip="Exchange rate used to convert BTC/USDT to BTC/VND. Approximate rate — adjust to match your preferred source.">
                <NumInput value={livePriceConfig.usdVndRate} onChange={v => onLivePriceConfigChange({ usdVndRate: v })} step={100} min={1} />
              </Field>

              {livePriceState.loading && (
                <span className="text-xs text-yellow-400">Fetching...</span>
              )}
              {livePriceState.price && (
                <span className="text-xs text-gray-500">
                  BTC/USDT: {Math.round(livePriceState.price / livePriceConfig.usdVndRate).toLocaleString()} → {livePriceState.price.toLocaleString()} VND
                </span>
              )}
            </>
          )}
        </div>

        <Field label={`Base Balance (${pair.baseAsset})`} tooltip={`How much base asset (${pair.baseAsset}) the market maker holds. Affects inventory skew calculations.`}>
          <NumInput value={common.baseBalance} onChange={v => onCommonChange({ baseBalance: v })} step={0.001} min={0} />
        </Field>

        <Field label={`Quote Balance (${pair.quoteAsset})`} tooltip={`How much quote asset (${pair.quoteAsset}) the market maker holds. Together with base balance, determines inventory position.`}>
          <NumInput value={common.quoteBalance} onChange={v => onCommonChange({ quoteBalance: v })} step={1000000} min={0} />
        </Field>

        <Field label={`Order Levels: ${common.orderLevels}`} tooltip="Number of orders on each side of the book. More levels = deeper book but more capital tied up in orders.">
          <SliderInput value={common.orderLevels} onChange={v => onCommonChange({ orderLevels: v })} min={1} max={10} />
        </Field>

        <Field label={`Order Amount (${pair.baseAsset})`} tooltip="Base size of the first order level. For PMM, additional levels can add extra size via Order Level Amount.">
          <NumInput value={common.orderAmount} onChange={v => onCommonChange({ orderAmount: v })} step={pair.orderAmountStep} min={0} />
        </Field>
      </div>

      {/* Strategy-specific params moved to center column — see strategy-params.tsx */}
    </div>
  )
}
