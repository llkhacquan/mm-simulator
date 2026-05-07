import React, { useState } from 'react'
import ReactDOM from 'react-dom'
import type { StrategyType, PMMParams, AvellanedaParams, GridParams, CommonParams } from '../strategies/types'
import type { TradingPair } from '../pairs'

function Tooltip({ text }: { text: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const ref = React.useRef<HTMLSpanElement>(null)
  function show() {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setPos({ x: rect.right + 8, y: rect.top })
  }
  return (
    <span className="inline-block ml-0.5">
      <span ref={ref} className="cursor-help text-gray-500 hover:text-blue-400 text-[9px] font-bold" onMouseEnter={show} onMouseLeave={() => setPos(null)}>ⓘ</span>
      {pos && ReactDOM.createPortal(
        <span className="fixed z-[9999] w-56 p-2 bg-gray-800 border border-gray-600 rounded text-xs text-gray-300 leading-relaxed shadow-xl" style={{ left: pos.x, top: pos.y }}>{text}</span>,
        document.body
      )}
    </span>
  )
}

function Param({ label, tooltip, children }: { label: string; tooltip: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-[9px] text-gray-500 uppercase tracking-wider whitespace-nowrap">
        {label}<Tooltip text={tooltip} />
      </label>
      {children}
    </div>
  )
}

function Num({ value, onChange, step = 'any', min }: { value: number; onChange: (v: number) => void; step?: string | number; min?: number }) {
  return (
    <input
      type="number"
      value={value}
      step={step}
      min={min}
      onChange={e => onChange(parseFloat(e.target.value) || 0)}
      className="bg-gray-800 border border-gray-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-blue-500 w-24"
    />
  )
}

function BpsNum({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const bps = Math.round(value * 10000 * 100) / 100
  return (
    <input
      type="number"
      value={bps}
      step={1}
      min={0}
      onChange={e => onChange((parseFloat(e.target.value) || 0) / 10000)}
      className="bg-gray-800 border border-gray-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-blue-500 w-24"
    />
  )
}

function PctNum({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const pct = Math.round(value * 100 * 100) / 100
  return (
    <input
      type="number"
      value={pct}
      step={1}
      min={0}
      max={100}
      onChange={e => onChange((parseFloat(e.target.value) || 0) / 100)}
      className="bg-gray-800 border border-gray-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-blue-500 w-24"
    />
  )
}

interface Props {
  pair: TradingPair
  strategy: StrategyType
  pmm: Omit<PMMParams, keyof CommonParams>
  onPmmChange: (p: Partial<Omit<PMMParams, keyof CommonParams>>) => void
  avellaneda: Omit<AvellanedaParams, keyof CommonParams>
  onAvellanedaChange: (p: Partial<Omit<AvellanedaParams, keyof CommonParams>>) => void
  grid: Omit<GridParams, keyof CommonParams>
  onGridChange: (p: Partial<Omit<GridParams, keyof CommonParams>>) => void
}

export function StrategyParams({ pair, strategy, pmm, onPmmChange, avellaneda, onAvellanedaChange, grid, onGridChange }: Props) {
  return (
    <div className="flex items-end gap-3 flex-wrap">
      {strategy === 'pmm' && (
        <>
          <Param label="Bid Spread (bps)" tooltip="How far below oracle price to place the best bid. 100 bps = 1%. Example: oracle 2.14B VND, 100 bps → bid at 2.12B. Wider = safer (less chance of adverse fill) but fewer trades.">
            <BpsNum value={pmm.bidSpread} onChange={v => onPmmChange({ bidSpread: v })} />
          </Param>
          <Param label="Ask Spread (bps)" tooltip="How far above oracle price to place the best ask. 100 bps = 1%. Can differ from bid for asymmetric quoting (e.g. wider ask when you expect price to drop).">
            <BpsNum value={pmm.askSpread} onChange={v => onPmmChange({ askSpread: v })} />
          </Param>
          <Param label="Level Spread (bps)" tooltip="Extra spread added per order level. Level 1 = base spread. Level 2 = base + this. Level 3 = base + 2×this. Creates a staircase of orders at increasing distances from mid.">
            <BpsNum value={pmm.orderLevelSpread} onChange={v => onPmmChange({ orderLevelSpread: v })} />
          </Param>
          <Param label={`Level Amount (${pair.baseAsset})`} tooltip="Extra size added per order level. Level 1 = order_amount. Level 2 = order_amount + this. Set to 0 for equal-sized levels. Increase to put more capital at wider spreads.">
            <Num value={pmm.orderLevelAmount} onChange={v => onPmmChange({ orderLevelAmount: v })} step={0.00001} min={0} />
          </Param>
          <Param label="Target Base (%)" tooltip="Ideal portfolio allocation in base asset by value. 50% = balanced. The inventory skew system adjusts order sizes to push the portfolio toward this target. If you hold too much base, asks get bigger (sell more), bids get smaller (buy less).">
            <PctNum value={pmm.targetBasePct} onChange={v => onPmmChange({ targetBasePct: v })} />
          </Param>
          <Param label="Inv. Range Mult." tooltip="Controls how aggressively the bot rebalances. Low (1-10): aggressive — order sizes swing hard toward rebalancing. High (1000-10000): gentle — barely adjusts unless inventory is way off target. Set high for stable quoting, low for strict rebalancing.">
            <Num value={pmm.inventoryRangeMultiplier} onChange={v => onPmmChange({ inventoryRangeMultiplier: v })} step={100} min={1} />
          </Param>
        </>
      )}

      {strategy === 'avellaneda' && (
        <>
          <Param label="Risk Aversion (γ)" tooltip="How much the maker fears holding inventory. γ=0.1: aggressive, tight spreads, takes risk. γ=1: moderate. γ=10: defensive, wide spreads, avoids accumulation. Think of it as 'how scared am I of price moving against my position.'">
            <Num value={avellaneda.riskAversion} onChange={v => onAvellanedaChange({ riskAversion: v })} step={0.1} min={0.001} />
          </Param>
          <Param label="Volatility σ (%)" tooltip="Annualized price volatility. BTC is typically 60-100%. Higher volatility → model widens spreads automatically to compensate for risk. σ² appears in the formula, so doubling volatility quadruples the spread adjustment.">
            <Num value={avellaneda.volatility} onChange={v => onAvellanedaChange({ volatility: v })} step={1} min={0} />
          </Param>
          <Param label="Horizon (hrs)" tooltip="How many hours ahead the strategy optimizes for. 1h = short-term, tighter spreads. 24h = longer horizon, wider spreads. The model assumes you'll close your position by this time, so shorter = less risk = tighter quotes.">
            <Num value={avellaneda.timeHorizon} onChange={v => onAvellanedaChange({ timeHorizon: v })} step={1} min={0.1} />
          </Param>
          <Param label="Arrival Rate (κ)" tooltip="How often taker orders arrive (fills per time unit). κ=0.5: quiet market, few fills. κ=5: busy market. Higher arrival rate → model quotes tighter because fills are more likely. Estimate from the exchange's recent trade frequency.">
            <Num value={avellaneda.orderArrivalRate} onChange={v => onAvellanedaChange({ orderArrivalRate: v })} step={0.1} min={0.001} />
          </Param>
          <Param label="Level Spread" tooltip="Absolute VND spacing between each additional order level beyond the first. Level 2 is placed this much wider than level 1, etc.">
            <Num value={avellaneda.levelSpread} onChange={v => onAvellanedaChange({ levelSpread: v })} step={10000} min={0} />
          </Param>
        </>
      )}

      {strategy === 'grid' && (
        <>
          <Param label="Grid Spacing" tooltip="Distance between each price level. Absolute mode: fixed VND amount (e.g. 10M VND between each level). Percent mode: fraction of mid price (0.01 = 1% between levels). More levels + tight spacing = dense grid but more capital needed.">
            <Num value={grid.gridSpacing} onChange={v => onGridChange({ gridSpacing: v })} step={grid.spacingIsPercent ? 0.001 : 100000} min={0} />
          </Param>
          <Param label="Spacing Type" tooltip="Absolute: levels are a fixed VND apart regardless of price. Percent: levels scale with price — better for volatile assets where 10M VND means different things at different price levels.">
            <div className="flex gap-0.5">
              {(['abs', 'pct'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => onGridChange({ spacingIsPercent: t === 'pct' })}
                  className={`px-2 py-1 text-xs rounded border transition-colors ${(t === 'pct') === grid.spacingIsPercent ? 'border-blue-500 text-blue-400' : 'border-gray-700 text-gray-400'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Param>
        </>
      )}
    </div>
  )
}
