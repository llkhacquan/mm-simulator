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
          <Param label="Bid Spread" tooltip="How far below mid price to place the best bid. 0.01 = 1%.">
            <Num value={pmm.bidSpread} onChange={v => onPmmChange({ bidSpread: v })} step={0.001} min={0} />
          </Param>
          <Param label="Ask Spread" tooltip="How far above mid price to place the best ask. 0.01 = 1%.">
            <Num value={pmm.askSpread} onChange={v => onPmmChange({ askSpread: v })} step={0.001} min={0} />
          </Param>
          <Param label="Level Spread" tooltip="Additional spread per level. 0.005 = 0.5% wider per level.">
            <Num value={pmm.orderLevelSpread} onChange={v => onPmmChange({ orderLevelSpread: v })} step={0.001} min={0} />
          </Param>
          <Param label={`Level Amount (${pair.baseAsset})`} tooltip="Extra size per level. Level N = order_amount + N × this.">
            <Num value={pmm.orderLevelAmount} onChange={v => onPmmChange({ orderLevelAmount: v })} step={0.00001} min={0} />
          </Param>
          <Param label="Target Base %" tooltip="Target portfolio allocation in base. 0.5 = 50/50.">
            <Num value={pmm.targetBasePct} onChange={v => onPmmChange({ targetBasePct: v })} step={0.01} min={0} />
          </Param>
          <Param label="Inv. Range Mult." tooltip="Skew tolerance. Higher = gentler. 10000 = barely skews. 1 = aggressive.">
            <Num value={pmm.inventoryRangeMultiplier} onChange={v => onPmmChange({ inventoryRangeMultiplier: v })} step={100} min={1} />
          </Param>
        </>
      )}

      {strategy === 'avellaneda' && (
        <>
          <Param label="Risk Aversion (γ)" tooltip="Inventory risk penalty. Higher = wider spreads. Range: 0.1–10.">
            <Num value={avellaneda.riskAversion} onChange={v => onAvellanedaChange({ riskAversion: v })} step={0.1} min={0.001} />
          </Param>
          <Param label="Volatility σ (%)" tooltip="Annualized volatility. BTC ~60-100%. σ² in formula.">
            <Num value={avellaneda.volatility} onChange={v => onAvellanedaChange({ volatility: v })} step={1} min={0} />
          </Param>
          <Param label="Horizon (hrs)" tooltip="Optimization window. Shorter = tighter spreads.">
            <Num value={avellaneda.timeHorizon} onChange={v => onAvellanedaChange({ timeHorizon: v })} step={1} min={0.1} />
          </Param>
          <Param label="Arrival Rate (κ)" tooltip="Expected fills per unit time. Higher = tighter spread.">
            <Num value={avellaneda.orderArrivalRate} onChange={v => onAvellanedaChange({ orderArrivalRate: v })} step={0.1} min={0.001} />
          </Param>
          <Param label="Level Spread" tooltip="Absolute spacing between levels.">
            <Num value={avellaneda.levelSpread} onChange={v => onAvellanedaChange({ levelSpread: v })} step={10000} min={0} />
          </Param>
        </>
      )}

      {strategy === 'grid' && (
        <>
          <Param label="Grid Spacing" tooltip="Distance between levels. Absolute VND or % of mid.">
            <Num value={grid.gridSpacing} onChange={v => onGridChange({ gridSpacing: v })} step={grid.spacingIsPercent ? 0.001 : 100000} min={0} />
          </Param>
          <Param label="Spacing Type" tooltip="Absolute = fixed VND gap. Percent = scales with mid.">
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
