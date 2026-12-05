import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { SITE_DESCRIPTION, SITE_ROUTES, findRoute, routeDescription } from '../routes';
import { REPO_URL } from '../site';

export function Layout() {
  const { pathname, hash } = useLocation();
  // The phone menu is open only for the page it was opened on, so navigating
  // anywhere (links, back button) closes it without an effect.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const menuOpen = openOnPath === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const navId = useId();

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
    target.tabIndex = -1;
    target.focus();
  }, [pathname, hash]);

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
