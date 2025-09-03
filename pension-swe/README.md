# Swedish Pension Estimator (Prototype)

A simple web app to estimate Swedish public pension based on user inputs. It approximates the allmän pension split (16% income pension, 2.5% premium pension), applies PGI at ~93% of income, and caps pensionable income at 7.5 × IBB. Results are rough projections and not financial advice.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser.

## Deploy to GitHub Pages

This project can auto-deploy via GitHub Actions to Pages. Steps:

1) Create a GitHub repository and push this project.
2) Ensure Pages is enabled: Settings → Pages → Build and deployment → GitHub Actions.
3) The included workflow at `.github/workflows/deploy.yml` builds the site and deploys `dist/`.

The Vite `base` is set from `BASE_PATH`. The workflow sets:

```
BASE_PATH=/<repo-name>/
```

so assets resolve correctly at `https://<user>.github.io/<repo-name>/`.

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
