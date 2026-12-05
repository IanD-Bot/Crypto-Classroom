import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HOW_ENCRYPTION_WORKS_SOURCES } from '../sources';
import { Home } from './Home';
import { HowEncryptionWorks } from './HowEncryptionWorks';

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Home />
    </MemoryRouter>,
  );
}

function renderHow() {
  return render(
    <MemoryRouter initialEntries={['/how-encryption-works']}>
      <HowEncryptionWorks />
    </MemoryRouter>,
  );
}

describe('Home', () => {
  it('opens with the site purpose, the locking illustration, and how to use Go deeper', () => {
    renderHome();
    expect(screen.getByRole('heading', { level: 1, name: 'Crypto Classroom' })).toBeInTheDocument();
    expect(screen.getByText(/plain language first/i)).toBeInTheDocument();
    expect(
      screen.getByText('Locking a message so only the intended reader can open it'),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Meet me at noon').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('heading', { level: 2, name: 'How to use this site' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, el) =>
          el?.tagName === 'P' &&
          /Go deeper/.test(el.textContent ?? '') &&
          /technical detail/.test(el.textContent ?? ''),
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Start here' })).toBeInTheDocument();
    const startLinks = screen.getAllByRole('link', { name: 'How encryption works' });
    expect(startLinks.length).toBeGreaterThan(0);
    for (const link of startLinks) {
      expect(link).toHaveAttribute('href', '/how-encryption-works');
    }
  });

  it('lists every later topic with a link', () => {
    renderHome();
    const list = screen.getByRole('heading', { level: 2, name: 'Topics' }).closest('h2')
      ?.nextElementSibling as HTMLElement;
    expect(list.tagName).toBe('UL');
    expect(within(list).getAllByRole('link').length).toBeGreaterThanOrEqual(10);
    expect(within(list).getByRole('link', { name: 'How encryption works' })).toHaveAttribute(
      'href',
      '/how-encryption-works',
    );
  });
});

describe('How encryption works', () => {
  it('covers plaintext, key, ciphertext, decryption, a public algorithm, and encoding', () => {
    renderHow();
    expect(
      screen.getByRole('heading', { level: 1, name: 'How encryption works' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Plaintext, a key, ciphertext, and decryption')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The four pieces' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What a key is' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Why the algorithm can be public' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Encoding or scrambling is not encryption' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Meet me at noon/).length).toBeGreaterThan(0);
    expect(screen.getByText('TWVldCBtZSBhdCBub29u')).toBeInTheDocument();
    expect(screen.getAllByText(/FIPS 197/).length).toBeGreaterThan(0);
  });

  it('keeps Go deeper collapsed until the summary is activated, then shows bits and authentication', async () => {
    const user = userEvent.setup();
    renderHow();
    const details = screen.getByText('Go deeper').closest('details');
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByRole('heading', { name: 'Bits and key space' })).not.toBeVisible();
    const summary = details?.querySelector('summary');
    expect(summary).not.toBeNull();
    await user.click(summary as HTMLElement);
    expect(details).toHaveAttribute('open');
    expect(screen.getByRole('heading', { name: 'Bits and key space' })).toBeVisible();
    expect(
      screen.getByRole('heading', {
        name: 'Hiding a message is not the same as authenticating one',
      }),
    ).toBeVisible();
    await user.click(summary as HTMLElement);
    expect(details).not.toHaveAttribute('open');
  });

  it('lists citations that link out to the primary sources', () => {
    renderHow();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
    expect(within(sources).getAllByRole('listitem')).toHaveLength(
      HOW_ENCRYPTION_WORKS_SOURCES.length,
    );
    for (const source of HOW_ENCRYPTION_WORKS_SOURCES) {
      const link = within(sources).getByRole('link', { name: source.title });
      expect(link).toHaveAttribute('href', source.url);
      expect(source.url.startsWith('https://')).toBe(true);
    }
  });
});
