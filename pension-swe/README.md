# Swedish Pension Estimator (Prototype)

A simple web app to estimate Swedish public pension based on user inputs. It approximates the allmän pension split (16% income pension, 2.5% premium pension), applies PGI at ~93% of income, and caps pensionable income at 7.5 × IBB. Results are rough projections and not financial advice.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser.

## Inputs
- Current age
- Start working age
- Planned retirement age
- Jobs with annual salary before tax (add multiple)
- Assumptions: real wage growth and premium pension real return

## How it computes (simplified)
- Sums current annual salaries and applies PGI factor (93%)
- Caps pensionable income at 7.5 × IBB (placeholder IBB in code)
- From now to retirement, each year contributes:
  - 16% to an income pension notional balance (grown with wage growth)
  - 2.5% to a premium pension balance (grown with assumed real return)
- At retirement, divides total capital by a flat annuity divisor (years) to estimate monthly pension

## Important assumptions
- Income pension rate: 16%
- Premium pension rate: 2.5%
- PGI factor: 93%
- Ceiling: 7.5 × IBB (see `pensionModel.ts`)
- Annuity divisor: 20 years (placeholder)

These are approximations. Real rules depend on income indexation, cohort life expectancy, and official factors.

## Disclaimer
This tool is for educational purposes. It is not affiliated with Pensionsmyndigheten. For official forecasts, use `minpension.se` and consult professional advice.
