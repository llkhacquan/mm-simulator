# MM Simulator

Client-side market making strategy simulator. React SPA, no backend.

## Build / Run

```bash
npm install
npm run dev          # dev server at localhost:5173
npm run build        # production → dist/
npx tsc -b           # type check
```

## Structure

```
src/
  strategies/        # Pure calculation functions (no side effects)
    types.ts         # Shared types, strategy info/links
    pmm.ts           # PMM: spreads + inventory skew
    avellaneda.ts    # Avellaneda-Stoikov: reservation price + optimal spread
    grid.ts          # Grid: equal-spaced ladder
  components/        # React UI
    parameter-panel.tsx   # Left sidebar: strategy selector, common params, live price
    strategy-params.tsx   # Center bar: strategy-specific params (bps inputs)
    order-ladder.tsx      # Right panel: order book table
    price-chart.tsx       # Center: live price history chart
    spread-summary.tsx    # Header: spread/depth stats
    skew-chart.tsx        # Center bottom: PMM inventory skew curve
  hooks/
    use-live-price.ts     # Binance ticker fetch + interval
    use-persisted-state.ts # localStorage-backed useState
    use-url-state.ts      # URL query param sync for sharing
  pairs.ts           # Trading pair definitions (BTC/ETH/SOL-VND)
  App.tsx            # Root layout + state wiring
```

## Code Style

- TypeScript strict, React functional components
- Tailwind CSS for styling (via @tailwindcss/vite plugin)
- Recharts for visualizations
- Strategy calculations are pure functions — easy to test
- All state persisted to localStorage (`mm-sim:*` keys) and URL query params

## Key Patterns

- Spread values stored as fractions internally (0.01 = 1%), displayed as bps in UI
- Target base % stored as fraction (0.5), displayed as percentage (50%)
- Quote balance stored in VND, displayed in B VND (billions)
- Live price: Binance {ASSET}USDT × configurable USD/VND rate
- URL params use short keys (bidSpd, askSpd, gamma, etc.) — see use-url-state.ts PARAM_MAP

## Deploy

GitHub Pages via Actions. Push to `main` triggers build + deploy.
Base path: `/mm-simulator/` (set in vite.config.ts).
