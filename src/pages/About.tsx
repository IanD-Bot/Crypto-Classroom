import { Link } from 'react-router-dom';
import { CitationList } from '../components/Citation';
import { ALL_SOURCES } from '../sources';
import { ISSUES_URL, REPO_URL } from '../site';

const TITLE = 'About and sources';

export function About() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        Crypto Classroom is a free guide that explains how encryption works in plain language first,
        with optional technical detail for readers who want it. It is meant for curious people, not
        only specialists.
      </p>

      <h2>What this site is for</h2>
      <p>
        The goal is to help you understand what encryption does, where you already rely on it, and
        what is changing as the world moves to post-quantum cryptography. The site has no accounts,
        no tracking, and no cookies.
      </p>
      <p>
        It is a learning resource, not security advice. The short demos run in your browser and are
        for learning only: do not use them to protect real secrets. For real systems, follow the{' '}
        <Link to="/practices">good practices</Link> and use well-reviewed software.
      </p>

      <h2>How the facts are checked</h2>
      <p>
        Where a page makes a technical claim, it cites a primary source: the standard, the
        publisher’s announcement, or the original paper. The sources were checked against the live
        documents while the pages were written, and a full review of every cited fact and link was
        done on 5 December 2026. Its{' '}
        <a href={`${REPO_URL}/blob/main/docs/ACCURACY-REVIEW.md`} rel="noopener noreferrer">
          findings are published in the repository
        </a>
        . Standards and living documents change, so if a decision depends on a detail, check the
        source itself.
      </p>

      <h2>Report a mistake</h2>
      <p>
        If you find an error, an out-of-date claim, or a confusing explanation, please open an issue
        on this project’s public GitHub repository:{' '}
        <a href={ISSUES_URL} rel="noopener noreferrer">
          report a mistake on GitHub
        </a>
        . Say which page it is on and, if you can, link to a source. You need a free GitHub account
        to open an issue, and issues are public, so please do not include secrets or personal
        information in one.
      </p>
      <p>
        The code and content are released under the MIT license. The source is on{' '}
        <a href={REPO_URL} rel="noopener noreferrer">
          GitHub
        </a>
        .
      </p>

      <h2>All sources in one list</h2>
      <p>
        This is every source cited on the site, once each, sorted by title. Each entry is also cited
        on the page where the claim appears. The list has {ALL_SOURCES.length} entries.
      </p>
      <CitationList sources={ALL_SOURCES} label="Sources" />
    </>
  );
}
