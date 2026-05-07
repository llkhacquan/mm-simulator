import { useEffect, useRef, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from 'recharts'

interface Tick {
  time: string
  ts: number
  price: number
  bestBid?: number
  bestAsk?: number
}

const MAX_TICKS = 720

function fmtPrice(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B'
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K'
  return n.toFixed(0)
}

interface Props {
  mid: number
  bestBid: number | undefined
  bestAsk: number | undefined
  pairId: string
}

export function PriceChart({ mid, bestBid, bestAsk, pairId }: Props) {
  const ticksRef = useRef<Tick[]>([])
  const [ticks, setTicks] = useState<Tick[]>([])
  const prevPairRef = useRef(pairId)

  useEffect(() => {
    if (prevPairRef.current !== pairId) {
      ticksRef.current = []
      setTicks([])
      prevPairRef.current = pairId
    }
  }, [pairId])

  useEffect(() => {
    if (mid <= 0) return
    const now = new Date()
    const tick: Tick = {
      time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      ts: now.getTime(),
      price: mid,
      bestBid,
      bestAsk,
    }
    ticksRef.current = [...ticksRef.current.slice(-(MAX_TICKS - 1)), tick]
    setTicks([...ticksRef.current])
  }, [mid, bestBid, bestAsk])

  if (ticks.length < 2) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-600 text-xs">
        Waiting for price data...
      </div>
    )
  }

  const prices = ticks.map(t => t.price)
  const allValues = [...prices, ...(bestBid ? [bestBid] : []), ...(bestAsk ? [bestAsk] : [])]
  const minP = Math.min(...allValues)
  const maxP = Math.max(...allValues)
  const padding = Math.max((maxP - minP) * 0.1, maxP * 0.001)

  return (
    <div className="flex-1 flex flex-col gap-1">
      <div className="flex items-center gap-3 text-xs">
        <span className="text-gray-500 uppercase tracking-wider font-semibold">Price</span>
        <span className="font-mono text-white">{mid.toLocaleString()}</span>
        {bestBid && <span className="text-green-500 font-mono">B:{bestBid.toLocaleString()}</span>}
        {bestAsk && <span className="text-red-500 font-mono">A:{bestAsk.toLocaleString()}</span>}
        <span className="text-gray-600 ml-auto">{ticks.length} ticks</span>
      </div>
      <ResponsiveContainer width="100%" height="100%" minHeight={200}>
        <LineChart data={ticks} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis
            dataKey="time"
            tick={{ fill: '#6b7280', fontSize: 9 }}
            tickLine={false}
            axisLine={{ stroke: '#374151' }}
            interval="preserveStartEnd"
            minTickGap={60}
          />
          <YAxis
            domain={[minP - padding, maxP + padding]}
            tickFormatter={fmtPrice}
            tick={{ fill: '#6b7280', fontSize: 9 }}
            tickLine={false}
            axisLine={false}
            width={52}
          />
          {bestBid && (
            <ReferenceLine y={bestBid} stroke="#16a34a" strokeDasharray="3 3" strokeOpacity={0.5} />
          )}
          {bestAsk && (
            <ReferenceLine y={bestAsk} stroke="#dc2626" strokeDasharray="3 3" strokeOpacity={0.5} />
          )}
          <Line
            type="stepAfter"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
