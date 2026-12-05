import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { SITE_ROUTES } from './routes';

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

  it('shows a not-found page for unknown paths', () => {
    renderAt('/no-such-page');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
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
