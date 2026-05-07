import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, ResponsiveContainer } from 'recharts'
import type { PMMParams } from '../strategies/types'
import { calcSkewCurve } from '../strategies/pmm'

interface Props {
  params: PMMParams
}

export function SkewChart({ params }: Props) {
  const data = calcSkewCurve(params)

  const baseValue = params.baseBalance * params.mid
  const totalValue = baseValue + params.quoteBalance
  const currentBasePct = totalValue > 0 ? (baseValue / totalValue) * 100 : 0

  return (
    <div className="flex flex-col gap-1 h-full">
      <div className="flex items-center gap-3 text-xs">
        <span className="text-gray-500 uppercase tracking-wider font-semibold">Inventory Skew</span>
        <span className="text-yellow-400 font-mono">{currentBasePct.toFixed(1)}% base</span>
        <span className="flex items-center gap-1"><span className="w-3 border-t-2 border-green-500 inline-block" /> Bid</span>
        <span className="flex items-center gap-1"><span className="w-3 border-t-2 border-red-500 inline-block" /> Ask</span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis
            dataKey="basePct"
            tickFormatter={v => `${v}%`}
            tick={{ fill: '#6b7280', fontSize: 9 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 2]}
            ticks={[0, 0.5, 1.0, 1.5, 2.0]}
            tick={{ fill: '#6b7280', fontSize: 9 }}
            axisLine={false}
            tickLine={false}
            width={24}
          />
          <ReferenceLine x={currentBasePct} stroke="#facc15" strokeDasharray="4 3" strokeWidth={1.5} />
          <ReferenceLine y={1.0} stroke="#374151" strokeDasharray="2 2" />
          <Line type="monotone" dataKey="bidAdj" stroke="#22c55e" dot={false} strokeWidth={1.5} isAnimationActive={false} />
          <Line type="monotone" dataKey="askAdj" stroke="#ef4444" dot={false} strokeWidth={1.5} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
