# MM Simulator

Interactive market making strategy simulator with live price feeds. Visualize how different MM algorithms place orders on a book given your portfolio, risk parameters, and real-time oracle prices.

**Live demo:** https://llkhacquan.github.io/mm-simulator/

## Strategies

### Pure Market Making (PMM)
Fixed-spread quoting with inventory skew. Places symmetric bid/ask orders around a reference price, adjusts sizes to rebalance inventory toward a target allocation. Simple, predictable, full control over spreads.

### Avellaneda-Stoikov
Optimal market making under inventory risk (2008 paper). Spreads widen automatically with volatility and inventory exposure. The reservation price shifts away from mid to discourage accumulation. Best for volatile markets.

### Grid Trading
Equal-spaced ladder of buy/sell orders. No inventory intelligence — purely mechanical. Profits from mean reversion in range-bound markets.

## Features

- **Live price feed** — BTC/ETH/SOL from Binance × configurable USD/VND rate
- **Order book visualization** — vertical table with depth bars, spread row
- **Price chart** — real-time tick history with bid/ask reference lines
- **Inventory skew curve** — PMM bid/ask adjustment ratios vs portfolio allocation
- **Portfolio controls** — allocation slider with linked/free balance mode
- **Basis points** — spread inputs in bps (100 bps = 1%)
- **Shareable URLs** — all params encoded in query string
- **Persistent state** — localStorage survives refresh

## Pairs

| Pair | Binance Source | Default Oracle |
|------|---------------|----------------|
| BTC-VND | BTCUSDT × USD/VND | ~2.14B VND |
| ETH-VND | ETHUSDT × USD/VND | ~47M VND |
| SOL-VND | SOLUSDT × USD/VND | ~4.3M VND |

## Dev

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
```

## Deploy

Pushes to `main` auto-deploy to GitHub Pages via Actions.

## Tech

Vite + React + TypeScript + Tailwind CSS + Recharts. No backend — all calculations are pure client-side math.
