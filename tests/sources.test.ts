import { describe, expect, it } from 'vitest';
import * as sources from '../src/sources';

interface SourceLike {
  title: string;
  body: string;
  url: string;
}

function isSource(value: unknown): value is SourceLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'title' in value &&
    'url' in value &&
    'body' in value &&
    typeof value.title === 'string' &&
    typeof value.url === 'string'
  );
}

const singles = Object.entries(sources).filter(
  ([name, value]) => name.startsWith('SOURCE_') && isSource(value),
) as [string, SourceLike][];

describe('combined source list', () => {
  it('contains every source the site exports, once each', () => {
    expect(singles.length).toBeGreaterThan(60);
    const urls = sources.ALL_SOURCES.map((source) => source.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const [name, source] of singles) {
      expect(urls, `${name} is missing from ALL_SOURCES`).toContain(source.url);
    }
    expect(urls.length).toBe(new Set(singles.map(([, source]) => source.url)).size);
  });

  it('is sorted by title, then document number, then URL', () => {
    const keys = sources.ALL_SOURCES.map((source) => [
      source.title,
      source.docNumber ?? '',
      source.url,
    ]);
    const sorted = [...keys].sort(
      (a, b) =>
        (a[0] ?? '').localeCompare(b[0] ?? '', 'en') ||
        (a[1] ?? '').localeCompare(b[1] ?? '', 'en') ||
        (a[2] ?? '').localeCompare(b[2] ?? '', 'en'),
    );
    expect(keys).toEqual(sorted);
  });

  it('uses web links only, and every entry has a year or a document number', () => {
    for (const source of sources.ALL_SOURCES) {
      expect(source.url, source.title).toMatch(/^https:\/\//);
      expect(source.year !== undefined || source.docNumber !== undefined, source.title).toBe(true);
    }
  });

  it('includes the sources added for the follow-up fixes', () => {
    const urls = sources.ALL_SOURCES.map((source) => source.url);
    expect(urls).toContain('https://github.com/mozilla/crlite/issues/313#issuecomment-3202280938');
    expect(urls).toContain('https://eprint.iacr.org/2015/1075');
    expect(urls).toContain('https://doi.org/10.1109/MSP.2018.3761723');
    expect(urls).toContain('https://doi.org/10.6028/NIST.SP.800-208');
    expect(urls).toContain('https://doi.org/10.6028/NIST.FIPS.186-5');
  });
});
