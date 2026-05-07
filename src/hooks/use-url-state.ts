import { useEffect, useRef } from 'react'

type AnyState = Record<string, unknown>

const PARAM_MAP: Record<string, string> = {
  'pairId': 'pair',
  'strategy': 's',
  'common.mid': 'mid',
  'common.baseBalance': 'base',
  'common.quoteBalance': 'quote',
  'common.orderLevels': 'levels',
  'common.orderAmount': 'amount',
  'pmm.bidSpread': 'bidSpd',
  'pmm.askSpread': 'askSpd',
  'pmm.orderLevelSpread': 'lvlSpd',
  'pmm.orderLevelAmount': 'lvlAmt',
  'pmm.targetBasePct': 'target',
  'pmm.inventoryRangeMultiplier': 'irm',
  'avellaneda.riskAversion': 'gamma',
  'avellaneda.volatility': 'vol',
  'avellaneda.timeHorizon': 'horizon',
  'avellaneda.orderArrivalRate': 'kappa',
  'avellaneda.levelSpread': 'asLvlSpd',
  'grid.gridSpacing': 'gridSpd',
  'grid.spacingIsPercent': 'gridPct',
  'livePrice.usdVndRate': 'fxRate',
  'livePrice.intervalMs': 'interval',
  'livePrice.enabled': 'live',
}

const REVERSE_MAP = Object.fromEntries(
  Object.entries(PARAM_MAP).map(([k, v]) => [v, k])
)

function flatten(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(result, flatten(v as Record<string, unknown>, key))
    } else {
      result[key] = String(v)
    }
  }
  return result
}

export function stateToUrl(state: AnyState): string {
  const flat = flatten(state)
  const params = new URLSearchParams()
  for (const [fullKey, value] of Object.entries(flat)) {
    const short = PARAM_MAP[fullKey]
    if (short) params.set(short, value)
  }
  return '?' + params.toString()
}

export function urlToOverrides(): Record<string, string> | null {
  const params = new URLSearchParams(window.location.search)
  if (params.size === 0) return null
  const result: Record<string, string> = {}
  for (const [short, value] of params.entries()) {
    const fullKey = REVERSE_MAP[short]
    if (fullKey) result[fullKey] = value
  }
  return Object.keys(result).length > 0 ? result : null
}

function coerce(value: string): unknown {
  if (value === 'true') return true
  if (value === 'false') return false
  const n = Number(value)
  if (!isNaN(n) && value.trim() !== '') return n
  return value
}

export function applyOverrides<T>(
  base: T,
  overrides: Record<string, string>,
  prefix: string,
): T {
  const result = { ...base } as Record<string, unknown>
  for (const [fullKey, value] of Object.entries(overrides)) {
    if (!fullKey.startsWith(prefix + '.')) continue
    const field = fullKey.slice(prefix.length + 1)
    if (field in result) {
      result[field] = coerce(value)
    }
  }
  return result as T
}

export function useUrlSync(state: AnyState) {
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const url = stateToUrl(state)
    window.history.replaceState(null, '', url)
  }, [state])
}
