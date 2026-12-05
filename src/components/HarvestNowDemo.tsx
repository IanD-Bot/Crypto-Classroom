import { useId, useState } from 'react';
import { DemoDisclaimer } from './DemoDisclaimer';
import {
  DEFAULT_SECRECY_YEARS,
  SECRECY_PERIODS,
  TIMELINE_UNCERTAINTY,
  harvestExplanation,
  secrecyPeriodByYears,
} from '../lib/secrecyTimeline';

export function HarvestNowDemo() {
  const headingId = useId();
  const groupId = useId();
  const [years, setYears] = useState(DEFAULT_SECRECY_YEARS);
  const period = secrecyPeriodByYears(years);
  const explanation = harvestExplanation(years);

  return (
    <section className="demo" aria-labelledby={headingId}>
      <h2 id={headingId}>Demo 5: How long must this stay secret?</h2>
      <DemoDisclaimer />
      <p>
        Choose a teaching period for how long a secret must stay private. The figure then shows why
        data encrypted today with a quantum-vulnerable key exchange can be at risk later. It is a
        teaching walk-through, not a forecast, and it does not mark a single year when a
        cryptanalytically relevant quantum computer will exist.
      </p>
      <div className="demo-panel">
        <fieldset className="secrecy-fieldset">
          <legend>How long must this stay secret?</legend>
          <div className="secrecy-choices">
            {SECRECY_PERIODS.map((choice) => {
              const choiceId = `${groupId}-${choice.id}`;
              return (
                <label key={choice.id} className="secrecy-choice" htmlFor={choiceId}>
                  <input
                    id={choiceId}
                    type="radio"
                    name="secrecy-period"
                    value={choice.years}
                    checked={years === choice.years}
                    onChange={() => setYears(choice.years)}
                  />
                  {choice.label}
                </label>
              );
            })}
          </div>
        </fieldset>
        <figure className="secrecy-timeline" aria-labelledby={`${headingId}-caption`}>
          <figcaption id={`${headingId}-caption`}>
            A {period.label} secrecy period starting today, with no year marked for a quantum
            computer.
          </figcaption>
          <div className="secrecy-track" aria-hidden="true">
            <div className="secrecy-span">
              <span className="secrecy-endpoint">Today</span>
              <span className="secrecy-mid">Secrecy period: {period.label}</span>
              <span className="secrecy-endpoint">{period.label} from now</span>
            </div>
          </div>
          <p className="secrecy-uncertain" role="status">
            {TIMELINE_UNCERTAINTY}
          </p>
        </figure>
        <p className="secrecy-explanation">{explanation}</p>
      </div>
    </section>
  );
}
