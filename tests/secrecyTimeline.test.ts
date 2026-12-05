import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SECRECY_YEARS,
  MAX_SECRECY_YEARS,
  SECRECY_PERIODS,
  TIMELINE_UNCERTAINTY,
  harvestExplanation,
  periodSharePercent,
  secrecyPeriodByYears,
} from '../src/lib/secrecyTimeline';

describe('secrecyTimeline', () => {
  it('offers a fixed set of teaching periods, defaulting to 25 years', () => {
    expect(SECRECY_PERIODS.map((period) => period.years)).toEqual([1, 5, 10, 25, 50, 100]);
    expect(DEFAULT_SECRECY_YEARS).toBe(25);
    expect(secrecyPeriodByYears(25).label).toBe('25 years');
  });

  it('explains harvest now, decrypt later for each period without picking a Q-day year', () => {
    for (const period of SECRECY_PERIODS) {
      const text = harvestExplanation(period.years);
      expect(text).toContain(`must stay secret for ${period.label}`);
      expect(text).toMatch(/records ciphertext today/i);
      expect(text).toMatch(/quantum-vulnerable key exchange/i);
      expect(text).not.toMatch(/Q-day is 20\d{2}/i);
      expect(text).not.toMatch(/will arrive in 20\d{2}/i);
      expect(text).not.toMatch(/in the year 20\d{2}/i);
    }
  });

  it('states that no one knows the year, and that published estimates disagree', () => {
    expect(TIMELINE_UNCERTAINTY).toMatch(/does not pick a year/i);
    expect(TIMELINE_UNCERTAINTY).toMatch(/No one knows that year/i);
    expect(TIMELINE_UNCERTAINTY).toMatch(/few years to a few decades/i);
    expect(TIMELINE_UNCERTAINTY).not.toMatch(/20\d{2}/);
  });

  it('rejects a period that is not one of the teaching choices', () => {
    expect(() => secrecyPeriodByYears(7)).toThrow(/not one of the teaching choices/i);
  });

  it('draws the bar to scale: each period fills its share of the longest period', () => {
    expect(MAX_SECRECY_YEARS).toBe(100);
    expect(periodSharePercent(1)).toBe(1);
    expect(periodSharePercent(25)).toBe(25);
    expect(periodSharePercent(100)).toBe(100);
    const shares = SECRECY_PERIODS.map((period) => periodSharePercent(period.years));
    expect([...shares].sort((a, b) => a - b)).toEqual(shares);
    expect(() => periodSharePercent(7)).toThrow(/not one of the teaching choices/i);
  });
});
