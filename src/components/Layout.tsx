import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { collectSections, publishSections, revealSection } from '../lib/pageSections';
import { useActiveSection, usePageSections } from '../lib/useSections';
import { SITE_DESCRIPTION, SITE_ROUTES, findRoute, routeDescription } from '../routes';
import { REPO_URL } from '../site';
import { SectionNav } from './SectionNav';

export function Layout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  // The phone menu is open only for the page it was opened on, so navigating
  // anywhere (links, back button) closes it without an effect.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const menuOpen = openOnPath === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const navId = useId();
  const sections = usePageSections();
  const [activeSection, setActiveSection] = useActiveSection(sections);
  // The section a click asked for. Showing it waits until the render that closes the phone menu
  // has been drawn, because closing the menu moves the page.
  const [revealRequest, setRevealRequest] = useState<{ id: string; count: number } | null>(null);
  const currentPath = findRoute(pathname)?.path;

  // List the page's h2 headings for the sidebar, and give each one an id. This runs before the
  // effects below, so a link such as /tls#what-changed-in-tls-1-3-and-why-it-matters finds its
  // target. The page's content is in the DOM by now, and it is scanned again if it changes (for
  // example when a lazy part of the page arrives).
  useLayoutEffect(() => {
    const root = main.current;
    if (!root) return;
    publishSections(collectSections(root));
    const observer = new MutationObserver(() => publishSections(collectSections(root)));
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      publishSections([]);
    };
  }, [pathname]);

  // After a client-side navigation, scroll to the top and move focus to the page
  // so keyboard and screen-reader users start at its top.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus();
  }, [pathname]);

  // Keep the meta description in step with the page. The static HTML carries it for readers
  // without scripts; this covers client-side navigation.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) return;
    const route = findRoute(pathname);
    meta.content = route ? routeDescription(route) : SITE_DESCRIPTION;
  }, [pathname]);

  // A link such as /tls#demo-6-heading lands on that element. Runs after the effect above, so
  // the target, not <main>, ends up with focus. The hash of the skip link is left to the browser.
  useEffect(() => {
    if (!hash || hash === '#main') return;
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      // Keep the raw fragment if it is not valid percent-encoding.
    }
    const target = document.getElementById(id);
    if (!target) return;
    revealSection(target);
  }, [pathname, hash]);

  // A click on an "On this page" entry: show the heading, move focus to it, close the phone
  // menu, and keep the address in step so the section can be shared.
  function goToSection(id: string, event: MouseEvent<HTMLAnchorElement>) {
    if (!document.getElementById(id)) return;
    event.preventDefault();
    navigate({ pathname, hash: `#${id}` }, { replace: hash === `#${id}` });
    setRevealRequest((previous) => ({ id, count: (previous?.count ?? 0) + 1 }));
    setActiveSection(id);
    setOpenOnPath(null);
  }

  useEffect(() => {
    if (!revealRequest) return;
    const target = document.getElementById(revealRequest.id);
    if (target) revealSection(target);
  }, [revealRequest]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="site-header">
        <Link className="site-title" to="/">
          Crypto Classroom
        </Link>
        <button
          ref={menuButton}
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls={navId}
          onClick={() => setOpenOnPath(menuOpen ? null : pathname)}
        >
          {menuOpen ? 'Close menu' : 'Menu'}
        </button>
      </header>
      <div className="site-body">
        <nav
          id={navId}
          className="site-nav"
          aria-label="Topics"
          data-open={menuOpen}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && menuOpen) {
              setOpenOnPath(null);
              menuButton.current?.focus();
            }
          }}
        >
          <ul>
            {SITE_ROUTES.map((route) => (
              <li key={route.path}>
                <NavLink to={route.path} end>
                  {route.navLabel}
                </NavLink>
                {route.path === currentPath ? (
                  <SectionNav sections={sections} activeId={activeSection} onSelect={goToSection} />
                ) : null}
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" className="site-main" tabIndex={-1} ref={main}>
          <Outlet />
        </main>
      </div>
      <footer className="site-footer">
        <p>
          Crypto Classroom is a free learning site. It has no accounts, no tracking, and no cookies.
        </p>
        <p>
          The demos are for learning and must not be used to protect real secrets. Code and content
          are released under the <a href={`${REPO_URL}/blob/main/LICENSE`}>MIT license</a>. Source
          code: <a href={REPO_URL}>GitHub</a>.
        </p>
      </footer>
    </>
  );
}
