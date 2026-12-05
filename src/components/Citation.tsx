export interface CitationProps {
  /** Title of the document, for example "Module-Lattice-Based Digital Signature Standard". */
  title: string;
  /** Publishing body, for example "NIST" or "IETF". */
  body: string;
  /** Link to the primary source. Only http and https links are rendered as links. */
  url: string;
  /** Document number, for example "FIPS 204" or "RFC 8446". */
  docNumber?: string;
  /** Year of publication. */
  year?: number;
}

/** Citations need a year, a document number, or both. */
export type CitationInput = CitationProps & ({ year: number } | { docNumber: string });

function isWebUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * One cited source: linked title, then the body, document number, and year,
 * then the plain URL so the source is still visible in print.
 */
export function Citation({ title, body, url, docNumber, year }: CitationInput) {
  const meta = [body, docNumber, year === undefined ? undefined : String(year)].filter(Boolean);
  const linkable = isWebUrl(url);
  return (
    <p className="citation">
      <cite>{linkable ? <a href={url}>{title}</a> : title}</cite>
      <span className="citation-meta"> — {meta.join(', ')}. </span>
      <span className="citation-meta">{url}</span>
    </p>
  );
}

interface CitationListProps {
  sources: readonly CitationInput[];
  /** Accessible name for the list, for example "Sources". */
  label?: string;
}

/** A numbered list of citations, for the end of a page or a "Go deeper" section. */
export function CitationList({ sources, label = 'Sources' }: CitationListProps) {
  return (
    <section aria-label={label}>
      <h2>{label}</h2>
      <ol className="citation-list">
        {sources.map((source) => (
          <li key={source.url}>
            <Citation {...source} />
          </li>
        ))}
      </ol>
    </section>
  );
}
