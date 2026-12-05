import type { SiteRoute } from '../routes';

/** Placeholder body for a page whose content has not been written yet. */
export function StubPage({ route }: { route: SiteRoute }) {
  return (
    <>
      <title>{`${route.title} | Crypto Classroom`}</title>
      <h1>{route.title}</h1>
      <p className="lede">{route.summary}</p>
      <p className="stub-note">This page is coming soon.</p>
    </>
  );
}
