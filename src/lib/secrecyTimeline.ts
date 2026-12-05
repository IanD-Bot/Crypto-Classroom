// Teaching data for the harvest-now, decrypt-later timeline. This is not a
// forecast, and it does not pick a year for a cryptanalytically relevant
// quantum computer.

export interface SecrecyPeriod {
  readonly years: number;
  readonly id: string;
  readonly label: string;
  /** Plain-language example of data people often want to keep private this long. */
  readonly example: string;
}

/**
 * The visitor chooses how long the secret must stay private. These periods are
 * teaching choices, not legal retention rules.
 */
export const SECRECY_PERIODS: readonly SecrecyPeriod[] = [
  {
    years: 1,
    id: '1',
    label: '1 year',
    example:
      'A short-lived message may already matter less a year from now, but anything still private at that point could have been copied today.',
  },
  {
    years: 5,
    id: '5',
    label: '5 years',
    example:
      'Plans, contracts, or personal records that should stay private for several years can already be recorded by an attacker today.',
  },
  {
    years: 10,
    id: '10',
    label: '10 years',
    example:
      'A decade is long enough that a later quantum computer, if one is built in time, could still find the data useful.',
  },
  {
    years: 25,
    id: '25',
    label: '25 years',
    example:
      'Health and financial records are often meant to stay private for decades. NIST highlights long-lived secrets such as medical records as a reason to start the transition now.',
  },
  {
    years: 50,
    id: '50',
    label: '50 years',
    example:
      'Some personal and corporate records are meant to stay secret for a working lifetime or longer.',
  },
  {
    years: 100,
    id: '100',
    label: '100 years',
    example:
      'State secrets and some personal records may need to stay private for a lifetime or more. The longer this period is, the more harvest-now, decrypt-later matters today.',
  },
];

export const DEFAULT_SECRECY_YEARS = 25;

/** The timeline bar is drawn on a scale from today to this many years from now. */
export const MAX_SECRECY_YEARS = Math.max(...SECRECY_PERIODS.map((period) => period.years));

/** Always shown in the demo. Sourced from NIST’s public PQC explainer. */
export const TIMELINE_UNCERTAINTY =
  'This timeline does not pick a year when a cryptanalytically relevant quantum computer will exist. No one knows that year. Experts’ published estimates range from a few years to a few decades.';

export function secrecyPeriodByYears(years: number): SecrecyPeriod {
  const found = SECRECY_PERIODS.find((period) => period.years === years);
  if (!found) {
    throw new Error('That secrecy period is not one of the teaching choices.');
  }
  return found;
}

export function harvestExplanation(years: number): string {
  const period = secrecyPeriodByYears(years);
  return (
    `If this information must stay secret for ${period.label}, an attacker who records ` +
    `ciphertext today — for example traffic protected by a quantum-vulnerable key exchange — ` +
    `can keep that copy and try to decrypt it later, whenever a suitable quantum computer ` +
    `exists. That machine might be built before, during, or after this ${period.label} secrecy period. ` +
    `${period.example}`
  );
}

/**
 * How much of the timeline bar the chosen period fills, as a percentage of the
 * full scale (today to MAX_SECRECY_YEARS from now). The bar is drawn to scale.
 */
export function periodSharePercent(years: number): number {
  return (secrecyPeriodByYears(years).years / MAX_SECRECY_YEARS) * 100;
}
