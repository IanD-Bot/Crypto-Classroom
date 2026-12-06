import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { SITE_DESCRIPTION, SITE_ROUTES, routeDescription } from './routes';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('site routes', () => {
  it('lists every path in the site map exactly once', () => {
    expect(SITE_ROUTES.map((r) => r.path)).toEqual([
      '/',
      '/how-encryption-works',
      '/types-and-uses',
      '/public-and-private-keys',
      '/rsa-key-sizes',
      '/certificates',
      '/tls',
      '/post-quantum',
      '/ml-dsa',
      '/practices',
      '/demos',
      '/about',
    ]);
  });

  it.each(SITE_ROUTES.map((r) => [r.path, r.title] as const))(
    '%s renders its heading inside the layout',
    (path, title) => {
      renderAt(path);
      expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    },
  );

  it('sends an address with a trailing slash, as GitHub Pages serves each page, to the page', () => {
    renderAt('/tls/');
    expect(
      screen.getByRole('heading', { level: 1, name: 'From SSL and TLS 1.0 to TLS 1.3' }),
    ).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Topics' });
    expect(within(nav).getByRole('link', { name: 'SSL to TLS 1.3' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('shows a not-found page for unknown paths', () => {
    renderAt('/no-such-page');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });

  it('lists the pages of the site on the not-found page, and asks not to be indexed', async () => {
    renderAt('/no-such-page');
    const main = screen.getByRole('main');
    for (const route of SITE_ROUTES.slice(1)) {
      expect(within(main).getByRole('link', { name: route.title })).toHaveAttribute(
        'href',
        route.path,
      );
    }
    expect(within(main).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    await waitFor(() => expect(document.title).toBe('Page not found | Crypto Classroom'));
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
  });

  it.each(SITE_ROUTES.map((r) => [r.path, r.title] as const))(
    '%s sets a document title that starts with its heading',
    async (path, title) => {
      renderAt(path);
      const expected = path === '/' ? title : `${title} | Crypto Classroom`;
      await waitFor(() => expect(document.title).toBe(expected));
    },
  );
});

describe('meta description', () => {
  function addDescriptionTag() {
    const meta = document.createElement('meta');
    meta.name = 'description';
    meta.content = SITE_DESCRIPTION;
    document.head.append(meta);
    return meta;
  }

  it('follows the page the reader is on', () => {
    const meta = addDescriptionTag();
    try {
      const tls = SITE_ROUTES.find((route) => route.path === '/tls');
      if (!tls) throw new Error('missing /tls route');
      renderAt('/tls');
      expect(meta.content).toBe(routeDescription(tls));
      expect(meta.content).toContain(tls.summary);
    } finally {
      meta.remove();
    }
  });

  it('is the site description on the home page and on unknown paths', () => {
    const meta = addDescriptionTag();
    try {
      const { unmount } = renderAt('/');
      expect(meta.content).toBe(SITE_DESCRIPTION);
      unmount();
      meta.content = 'stale';
      renderAt('/no-such-page');
      expect(meta.content).toBe(SITE_DESCRIPTION);
    } finally {
      meta.remove();
    }
  });
});

describe('layout', () => {
  it('has a nav link for every route and marks the current one', () => {
    renderAt('/tls');
    const nav = screen.getByRole('navigation', { name: 'Topics' });
    const topLevel = within(nav)
      .getAllByRole('link')
      .filter((link) => !link.closest('.site-subnav'));
    expect(topLevel).toHaveLength(SITE_ROUTES.length);
    expect(within(nav).getByRole('link', { name: 'SSL to TLS 1.3' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('offers a skip link to the main content', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main',
    );
  });

  it('opens and closes the phone menu with the button and Escape', async () => {
    const user = userEvent.setup();
    renderAt('/');
    const button = screen.getByRole('button', { name: 'Menu' });
    const nav = screen.getByRole('navigation', { name: 'Topics' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', nav.id);
    expect(nav).toHaveAttribute('data-open', 'false');

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(nav).toHaveAttribute('data-open', 'true');

    // Escape is handled inside the nav, so move focus there first.
    within(nav).getAllByRole('link')[0]?.focus();
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });

  it('closes the phone menu after following a link', async () => {
    const user = userEvent.setup();
    renderAt('/');
    const button = screen.getByRole('button', { name: 'Menu' });
    await user.click(button);
    await user.click(
      within(screen.getByRole('navigation', { name: 'Topics' })).getByRole('link', {
        name: 'Demos',
      }),
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Demo index' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('links to a heading inside a page', () => {
  it('focuses the heading named by the fragment when the page is opened directly', () => {
    renderAt('/tls#demo-6-heading');
    expect(document.getElementById('demo-6-heading')).toHaveFocus();
  });

  it('moves focus to the demo when a visitor follows a link from the demo index', async () => {
    const user = userEvent.setup();
    renderAt('/demos');
    await user.click(screen.getByRole('link', { name: 'Open Demo 6' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'From SSL and TLS 1.0 to TLS 1.3' }),
    ).toBeInTheDocument();
    expect(document.getElementById('demo-6-heading')).toHaveFocus();
  });

  it('still moves focus to the page when the link has no fragment', async () => {
    const user = userEvent.setup();
    renderAt('/demos');
    await user.click(screen.getByRole('link', { name: 'From SSL and TLS 1.0 to TLS 1.3' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });
});

describe('On this page (sidebar sections)', () => {
  const sectionsOf = () =>
    within(screen.getByRole('navigation', { name: 'Topics' })).getByRole('list', {
      name: 'On this page',
    });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lists the h2 headings of the current page under its nav entry, and no other page', () => {
    renderAt('/public-and-private-keys');
    const nav = screen.getByRole('navigation', { name: 'Topics' });
    const entry = within(nav)
      .getByRole('link', { name: 'Public and private keys' })
      .closest('li') as HTMLElement;
    expect(entry).toContainElement(sectionsOf());
    expect(within(nav).getAllByRole('list', { name: 'On this page' })).toHaveLength(1);

    const headings = within(screen.getByRole('main'))
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent);
    expect(
      within(sectionsOf())
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(headings);
    expect(headings).toContain('Demo: sign with a private key, verify with a public key');
  });

  it('links each entry to a heading that has that id, and keeps the ids the demos already use', () => {
    renderAt('/public-and-private-keys');
    const main = screen.getByRole('main');
    const links = within(sectionsOf()).getAllByRole('link');
    const ids = links.map((a) => (a.getAttribute('href') ?? '').slice(1));
    expect(new Set(ids).size).toBe(ids.length);
    for (const [index, link] of links.entries()) {
      const heading = main.querySelector(`[id="${ids[index]}"]`);
      expect(heading?.tagName).toBe('H2');
      expect(heading).toHaveTextContent(link.textContent ?? '');
    }
    expect(
      within(sectionsOf()).getByRole('link', {
        name: 'Demo: sign with a private key, verify with a public key',
      }),
    ).toHaveAttribute('href', '#demo-3-heading');
    expect(within(sectionsOf()).getByRole('link', { name: 'What a key pair is' })).toHaveAttribute(
      'href',
      '#what-a-key-pair-is',
    );
  });

  it.each(SITE_ROUTES.map((r) => r.path))('%s lists its sections', (path) => {
    renderAt(path);
    const count = within(screen.getByRole('main')).getAllByRole('heading', { level: 2 }).length;
    expect(within(sectionsOf()).getAllByRole('link')).toHaveLength(count);
  });

  it('moves focus to the heading when an entry is activated with the keyboard', async () => {
    const user = userEvent.setup();
    renderAt('/public-and-private-keys');
    const link = within(sectionsOf()).getByRole('link', {
      name: 'Demo: sign with a private key, verify with a public key',
    });
    link.focus();
    await user.keyboard('{Enter}');
    expect(document.getElementById('demo-3-heading')).toHaveFocus();
    expect(link).toHaveAttribute('aria-current', 'location');
  });

  it('opens a closed Go deeper that holds the heading', async () => {
    const user = userEvent.setup();
    renderAt('/ml-dsa');
    const link = within(sectionsOf()).getByRole('link', {
      name: 'Module-LWE, module-SIS, and hash-based signatures',
    });
    const heading = document.getElementById(link.getAttribute('href')?.slice(1) ?? '');
    expect(heading?.closest('details')).not.toHaveAttribute('open');
    await user.click(link);
    expect(heading?.closest('details')).toHaveAttribute('open');
    expect(heading).toHaveFocus();
  });

  it('closes the phone menu after an entry is chosen', async () => {
    const user = userEvent.setup();
    renderAt('/public-and-private-keys');
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await user.click(within(sectionsOf()).getByRole('link', { name: 'What a key pair is' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('what-a-key-pair-is')).toHaveFocus();
  });

  it('opens a page at a section named in the address and marks it', () => {
    renderAt('/public-and-private-keys#demo-3-heading');
    expect(document.getElementById('demo-3-heading')).toHaveFocus();
  });

  it('marks the section being read as the page scrolls (scrollspy)', async () => {
    let report: () => void = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: () => void) {
          report = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    // jsdom has no layout: give each heading a position, and say which are on screen.
    window.innerHeight = 800;
    let scrolled = 0;
    const tops = new Map<string, number>();
    const spy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const top = (tops.get(this.id) ?? 5000) - scrolled;
        return {
          top,
          bottom: top + 30,
          left: 0,
          right: 100,
          width: 100,
          height: 30,
          x: 0,
          y: top,
          toJSON() {},
        };
      });
    const rects = vi
      .spyOn(HTMLElement.prototype, 'getClientRects')
      .mockImplementation(() => [{}] as unknown as DOMRectList);
    try {
      renderAt('/public-and-private-keys');
      const links = within(sectionsOf()).getAllByRole('link');
      const ids = links.map((a) => (a.getAttribute('href') ?? '').slice(1));
      ids.forEach((id, i) => tops.set(id, 600 + i * 1000));

      const current = () =>
        links
          .filter((a) => a.getAttribute('aria-current') === 'location')
          .map((a) => a.textContent);

      // Above the first heading: nothing is marked.
      act(() => report());
      expect(current()).toEqual([]);

      // Each heading, once scrolled to the upper part of the window, becomes the marked one.
      for (const [i, link] of links.entries()) {
        scrolled = 600 + i * 1000 - 100;
        act(() => report());
        expect(current()).toEqual([link.textContent]);
      }
      // Scrolling back up marks the earlier section again.
      scrolled = 600 + 1000 - 100;
      act(() => report());
      expect(current()).toEqual([links[1]?.textContent]);
    } finally {
      spy.mockRestore();
      rects.mockRestore();
    }
  });
});
