import { useMemo, useState } from 'react'
import './App.css'
import { computePension, getDefaultAssumptions } from './pensionModel'
import type { Job, PensionOutputs } from './pensionModel'

type JobInput = Job

function App() {
  const [currentAge, setCurrentAge] = useState<number>(30)
  const [startWorkingAge, setStartWorkingAge] = useState<number>(22)
  const [retirementAge, setRetirementAge] = useState<number>(67)
  const [jobs, setJobs] = useState<JobInput[]>([{ name: 'Job 1', annualSalaryBeforeTax: 420000 }])
  const [realWageGrowthPct, setRealWageGrowthPct] = useState<number>(0.5)
  const [premiumReturnPct, setPremiumReturnPct] = useState<number>(3)

  const inputsValid = useMemo(() => {
    if (currentAge < 16 || currentAge > 80) return false
    if (startWorkingAge < 10 || startWorkingAge > currentAge) return false
    if (retirementAge <= currentAge || retirementAge > 75) return false
    if (!jobs.length) return false
    if (jobs.some(j => !isFinite(j.annualSalaryBeforeTax) || j.annualSalaryBeforeTax < 0)) return false
    return true
  }, [currentAge, startWorkingAge, retirementAge, jobs])

  const [result, setResult] = useState<PensionOutputs | null>(null)

  function updateJob(index: number, patch: Partial<JobInput>) {
    setJobs(prev => prev.map((j, i) => (i === index ? { ...j, ...patch } : j)))
  }

  function addJob() {
    setJobs(prev => [...prev, { name: `Job ${prev.length + 1}`, annualSalaryBeforeTax: 0 }])
  }

  function removeJob(index: number) {
    setJobs(prev => prev.filter((_, i) => i !== index))
  }

  function handleCompute() {
    if (!inputsValid) return
    const res = computePension(
      {
        currentAge,
        startWorkingAge,
        retirementAge,
        jobs,
        expectedRealWageGrowthPct: (realWageGrowthPct ?? 0) / 100,
        expectedPremiumPensionRealReturnPct: (premiumReturnPct ?? 0) / 100,
      },
      getDefaultAssumptions()
    )
    setResult(res)
  }

  return (
    <div className="card" role="main" aria-label="Swedish Pension Estimator">
      <h1>Swedish Pension Estimator</h1>
      <p>Estimate your future monthly pension. This is a simplified model and not official advice.</p>

      <section aria-labelledby="personal-heading">
        <h2 id="personal-heading">Personal</h2>
        <div className="row">
          <label htmlFor="currentAge">Current age</label>
          <input id="currentAge" type="number" inputMode="numeric" value={currentAge} onChange={e => setCurrentAge(Number(e.target.value))} />
        </div>
        <div className="row">
          <label htmlFor="startAge">Start working age</label>
          <input id="startAge" type="number" inputMode="numeric" value={startWorkingAge} onChange={e => setStartWorkingAge(Number(e.target.value))} />
        </div>
        <div className="row">
          <label htmlFor="retireAge">Planned retirement age</label>
          <input id="retireAge" type="number" inputMode="numeric" value={retirementAge} onChange={e => setRetirementAge(Number(e.target.value))} />
        </div>
      </section>

      <section aria-labelledby="jobs-heading">
        <h2 id="jobs-heading">Jobs and salaries (annual, before tax)</h2>
        {jobs.map((job, idx) => (
          <div key={idx} className="row">
            <input
              type="text"
              value={job.name}
              onChange={e => updateJob(idx, { name: e.target.value })}
              placeholder={`Job ${idx + 1}`}
              style={{ minWidth: 140 }}
            />
            <input
              type="number"
              value={job.annualSalaryBeforeTax}
              onChange={e => updateJob(idx, { annualSalaryBeforeTax: Number(e.target.value) })}
              placeholder="Annual salary (SEK)"
            />
            <button aria-label={`Remove ${job.name}`} onClick={() => removeJob(idx)} disabled={jobs.length === 1}>
              Remove
            </button>
          </div>
        ))}
        <button onClick={addJob} aria-label="Add job">Add job</button>
      </section>

      <section aria-labelledby="assumptions-heading">
        <h2 id="assumptions-heading">Assumptions</h2>
        <div className="row">
          <label htmlFor="wageGrowth">Real wage growth (%/yr)</label>
          <input id="wageGrowth" type="number" inputMode="numeric" value={realWageGrowthPct} onChange={e => setRealWageGrowthPct(Number(e.target.value))} />
        </div>
        <div className="row">
          <label htmlFor="premReturn">Premium pension real return (%/yr)</label>
          <input id="premReturn" type="number" inputMode="numeric" value={premiumReturnPct} onChange={e => setPremiumReturnPct(Number(e.target.value))} />
        </div>
      </section>

      <div className="row">
        <button onClick={handleCompute} disabled={!inputsValid} aria-disabled={!inputsValid}>Compute projection</button>
        {!inputsValid && <span style={{ color: 'tomato' }}>Check your inputs.</span>}
      </div>

      {result && (
        <section aria-labelledby="results-heading">
          <h2 id="results-heading">Results</h2>
          <ul>
            <li>Years worked (so far): {result.yearsWorked}</li>
            <li>Years until retirement: {result.yearsUntilRetirement}</li>
            <li>Annual pensionable income (capped): {result.annualPensionableIncome.toLocaleString('sv-SE')} SEK</li>
            <li>Income pension capital at retirement: {result.incomePensionCapitalAtRetirement.toLocaleString('sv-SE')} SEK</li>
            <li>Premium pension capital at retirement: {result.premiumPensionCapitalAtRetirement.toLocaleString('sv-SE')} SEK</li>
            <li>Total capital at retirement: {result.totalCapitalAtRetirement.toLocaleString('sv-SE')} SEK</li>
            <li><strong>Estimated monthly pension: {result.estimatedMonthlyPension.toLocaleString('sv-SE')} SEK/month</strong></li>
          </ul>
          <details>
            <summary>Model assumptions</summary>
            <div>
              <p>Income pension rate: {(result.assumptions.incomePensionRate * 100).toFixed(1)}%</p>
              <p>Premium pension rate: {(result.assumptions.premiumPensionRate * 100).toFixed(1)}%</p>
              <p>Pensionable income factor (PGI): {(result.assumptions.pgiFactor * 100).toFixed(0)}%</p>
              <p>Ceiling: {result.assumptions.ceilingMultipleIBB} x IBB = {(result.assumptions.ceilingMultipleIBB * result.assumptions.ibb).toLocaleString('sv-SE')} SEK</p>
              <p>Annuity divisor: {result.assumptions.annuityDivisorYears} years</p>
            </div>
          </details>
          <p style={{ fontSize: 12, color: '#666' }}>
            This tool is an approximation based on Swedish pension rules (18.5% split into 16% income pension and 2.5% premium pension),
            PGI at ~93% of income, and a ceiling at 7.5 IBB. Actual pensions depend on indexed notional accounts, cohort life expectancy,
            portfolio returns, and individual circumstances. Consult official sources.
          </p>
        </section>
      )}
    </div>
  )
}

export default App
