import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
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
    expect(within(nav).getAllByRole('link')).toHaveLength(SITE_ROUTES.length);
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
