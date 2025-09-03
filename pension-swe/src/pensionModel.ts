export type Job = {
  name: string
  annualSalaryBeforeTax: number
}

export type PensionInputs = {
  currentAge: number
  startWorkingAge: number
  retirementAge: number
  jobs: Job[]
  expectedRealWageGrowthPct?: number // e.g., 0.5 means 0.5% real growth per year
  expectedPremiumPensionRealReturnPct?: number // expected real return for premium pension
}

export type PensionOutputs = {
  yearsWorked: number
  yearsUntilRetirement: number
  annualPensionableIncome: number
  incomePensionCapitalAtRetirement: number
  premiumPensionCapitalAtRetirement: number
  totalCapitalAtRetirement: number
  estimatedMonthlyPension: number
  assumptions: Assumptions
}

export type Assumptions = {
  incomePensionRate: number // 16%
  premiumPensionRate: number // 2.5%
  ibb: number // income base amount, SEK
  pgiFactor: number // 0.93 of income becomes pensionable (PGI)
  ceilingMultipleIBB: number // 7.5 IBB ceiling
  annuityDivisorYears: number // simplistic annuity divisor in years
}

export function getDefaultAssumptions(): Assumptions {
  // NOTE: Values approximate and should be verified against current year rules.
  // Inkomstbasbelopp (IBB) placeholder; update when year changes.
  const ibb = 76200 // SEK (2024). Replace with 2025 when confirmed.
  return {
    incomePensionRate: 0.16,
    premiumPensionRate: 0.025,
    ibb,
    pgiFactor: 0.93,
    ceilingMultipleIBB: 7.5,
    annuityDivisorYears: 20, // rough divisor; in practice depends on cohort life expectancy
  }
}

function clampPensionableIncome(totalAnnualIncome: number, assumptions: Assumptions): number {
  const ceiling = assumptions.ceilingMultipleIBB * assumptions.ibb
  const pgiIncome = totalAnnualIncome * assumptions.pgiFactor
  return Math.max(0, Math.min(pgiIncome, ceiling))
}

export function computePension(inputs: PensionInputs, overrides?: Partial<Assumptions>): PensionOutputs {
  const assumptions = { ...getDefaultAssumptions(), ...overrides }
  const yearsWorked = Math.max(0, inputs.currentAge - inputs.startWorkingAge)
  const yearsUntilRetirement = Math.max(0, inputs.retirementAge - inputs.currentAge)

  const baseAnnualIncome = inputs.jobs.reduce((sum, job) => sum + (job.annualSalaryBeforeTax || 0), 0)
  const pensionableIncomeNow = clampPensionableIncome(baseAnnualIncome, assumptions)

  // Allow simple real growth for future contributions
  const realWageGrowth = inputs.expectedRealWageGrowthPct ?? 0
  const premiumRealReturn = inputs.expectedPremiumPensionRealReturnPct ?? 0.03 // 3% real as a default

  // Accumulate future contributions from now until retirement in real terms.
  // Simplified: treat contributions at year-end; income pension accrual behaves like notional account (rate not modeled),
  // and premium pension compounds at expected real return.
  let incomePensionCapital = 0
  let premiumPensionCapital = 0
  for (let year = 0; year < yearsUntilRetirement; year++) {
    const incomeThisYear = pensionableIncomeNow * Math.pow(1 + realWageGrowth, year)
    const incomePensionContribution = incomeThisYear * assumptions.incomePensionRate
    const premiumPensionContribution = incomeThisYear * assumptions.premiumPensionRate

    // Income pension: in reality, notional account grows with income index; we approximate with wage growth
    incomePensionCapital = incomePensionCapital * (1 + realWageGrowth) + incomePensionContribution

    // Premium pension: financial return
    premiumPensionCapital = premiumPensionCapital * (1 + premiumRealReturn) + premiumPensionContribution
  }

  // This model ignores past accruals as we do not have historical incomes from inputs; yearsWorked shown informationally.

  const totalCapital = incomePensionCapital + premiumPensionCapital
  const monthly = totalCapital / (assumptions.annuityDivisorYears * 12)

  return {
    yearsWorked,
    yearsUntilRetirement,
    annualPensionableIncome: pensionableIncomeNow,
    incomePensionCapitalAtRetirement: Math.round(incomePensionCapital),
    premiumPensionCapitalAtRetirement: Math.round(premiumPensionCapital),
    totalCapitalAtRetirement: Math.round(totalCapital),
    estimatedMonthlyPension: Math.round(monthly),
    assumptions,
  }
}

