import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  HOW_ENCRYPTION_WORKS_SOURCES,
  PUBLIC_AND_PRIVATE_KEYS_SOURCES,
  RSA_KEY_SIZES_SOURCES,
  CERTIFICATES_SOURCES,
  TYPES_AND_USES_SOURCES,
  TLS_HISTORY_SOURCES,
  POST_QUANTUM_SOURCES,
  ML_DSA_SOURCES,
} from '../sources';
import { Home } from './Home';
import { HowEncryptionWorks } from './HowEncryptionWorks';
import { TypesAndUses } from './TypesAndUses';
import { PublicAndPrivateKeys } from './PublicAndPrivateKeys';
import { RsaKeySizes } from './RsaKeySizes';
import { Certificates } from './Certificates';
import { TlsHistory } from './TlsHistory';
import { PostQuantum } from './PostQuantum';
import { MlDsa } from './MlDsa';
import { TIMELINE_UNCERTAINTY } from '../lib/secrecyTimeline';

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

afterEach(() => {
  vi.useRealTimers();
});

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

function renderTypes() {
  return render(
    <MemoryRouter initialEntries={['/types-and-uses']}>
      <TypesAndUses />
    </MemoryRouter>,
  );
}

describe('Where it is used, and the types', () => {
  it('covers everyday uses, the three types, and says hashing is not encryption', () => {
    renderTypes();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Where it is used, and the types' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Where you already meet it' })).toBeInTheDocument();
    expect(screen.getByText(/HTTPS/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The main types' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Symmetric encryption' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Asymmetric, or public-key, encryption' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hashing is not encryption' })).toBeInTheDocument();
    expect(screen.getByText(/A hash is not designed to be reversed/i)).toBeInTheDocument();
    expect(screen.getByText(/They are not a substitute for encryption/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Authenticated encryption' })).toBeInTheDocument();
  });

  it('shows the demo disclaimer and the encrypt and decrypt controls', () => {
    renderTypes();
    expect(screen.getByLabelText('Demo disclaimer')).toHaveTextContent(/for learning only/i);
    expect(
      screen.getByRole('heading', { name: 'Demo: encrypt and decrypt with a password' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Encrypt' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decrypt' })).toBeInTheDocument();
  });

  it('lists citations that link out to the primary sources', () => {
    renderTypes();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getAllByRole('listitem')).toHaveLength(TYPES_AND_USES_SOURCES.length);
    for (const source of TYPES_AND_USES_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.url,
      );
    }
  });
});

function renderKeys() {
  return render(
    <MemoryRouter initialEntries={['/public-and-private-keys']}>
      <PublicAndPrivateKeys />
    </MemoryRouter>,
  );
}

describe('Public and private keys', () => {
  it('explains a key pair and keeps the two directions distinct', () => {
    renderKeys();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Public and private keys' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('The two directions of a public and private key pair'),
    ).toBeInTheDocument();
    expect(screen.getByText('To hide a message')).toBeInTheDocument();
    expect(screen.getByText('To sign a message')).toBeInTheDocument();
    expect(screen.getByText('Only the matching private key can open it')).toBeInTheDocument();
    expect(
      screen.getByText('Passes, or fails if even one character was changed'),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What a key pair is' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Encrypt with the public key, decrypt with the private key',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Sign with the private key, verify with the public key',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Verification does not/i)).toBeInTheDocument();
  });

  it('shows the disclaimer and controls on both demos', () => {
    renderKeys();
    expect(screen.getAllByLabelText('Demo disclaimer')).toHaveLength(2);
    expect(
      screen.getByRole('heading', {
        name: 'Demo: encrypt with a public key, decrypt with a private key',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Demo: sign with a private key, verify with a public key',
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Generate key pair' })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Encrypt with the public key' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Decrypt with the private key' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Try decrypting with the public key' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign with the private key' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Verify with the public key' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Change one character of the message' }),
    ).toBeInTheDocument();
  });

  it('lists citations that link out to the primary sources', () => {
    renderKeys();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getAllByRole('listitem')).toHaveLength(
      PUBLIC_AND_PRIVATE_KEYS_SOURCES.length,
    );
    for (const source of PUBLIC_AND_PRIVATE_KEYS_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.url,
      );
    }
  });
});

function renderSizes() {
  return render(
    <MemoryRouter initialEntries={['/rsa-key-sizes']}>
      <RsaKeySizes />
    </MemoryRouter>,
  );
}

describe('RSA key sizes', () => {
  it('says 1024-bit RSA must not be used and cites NIST deprecation status', () => {
    renderSizes();
    expect(screen.getByRole('heading', { level: 1, name: 'RSA key sizes' })).toBeInTheDocument();
    expect(
      screen.getAllByText(/1024-bit RSA must not be used for new keys/).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/SP 800-131A Rev\. 2/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/disallowed/i).length).toBeGreaterThan(0);
  });

  it('shows the teaching demo, disclaimer, and an estimate table with labels and citations', () => {
    renderSizes();
    expect(screen.getByLabelText('Demo disclaimer')).toHaveTextContent(/for learning only/i);
    expect(
      screen.getByRole('heading', { name: 'Demo: factor a tiny teaching modulus' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Factor the known teaching modulus' }),
    ).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();
    expect(screen.getAllByText('Estimate').length).toBeGreaterThan(0);
    expect(
      screen.getAllByText('No published time estimate in the sources cited here').length,
    ).toBeGreaterThan(0);
    expect(within(table).getAllByRole('link', { name: 'SP 800-131A Rev. 2' })[0]).toHaveAttribute(
      'href',
      'https://doi.org/10.6028/NIST.SP.800-131Ar2',
    );
  });

  it('cites the RSA-240 and RSA-250 records and both 2048-bit security estimates', () => {
    renderSizes();
    expect(screen.getAllByText(/RSA-240/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/RSA-250/).length).toBeGreaterThan(0);
    expect(screen.getByText(/approximate security level of 106 bits/)).toBeInTheDocument();
    expect(screen.getByText(/2048-bit RSA with 112 bits of security/)).toBeInTheDocument();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(
      within(sources).getByRole('link', { name: '795-bit factoring and discrete logarithms' }),
    ).toHaveAttribute('href', 'https://caramba.loria.fr/dlp240-rsa240.txt');
    expect(within(sources).getByRole('link', { name: 'Factorization of RSA-250' })).toHaveAttribute(
      'href',
      'https://caramba.inria.fr/rsa250.txt',
    );
    expect(
      within(sources).getByRole('link', {
        name: 'Universal security; from bits and mips to pools, lakes -- and beyond',
      }),
    ).toHaveAttribute('href', 'https://eprint.iacr.org/2013/635');
  });

  it('shows a busy status while the teaching modulus is being factored', () => {
    vi.useFakeTimers();
    renderSizes();
    fireEvent.click(screen.getByRole('button', { name: 'Factor the known teaching modulus' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Factoring the teaching modulus/i);
    act(() => {
      vi.runAllTimers();
    });
    expect(screen.queryByText(/Factoring the teaching modulus/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'The known teaching modulus factored' }),
    ).toBeInTheDocument();
  });

  it('lists citations that link out to the primary sources', () => {
    renderSizes();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getAllByRole('listitem')).toHaveLength(RSA_KEY_SIZES_SOURCES.length);
    for (const source of RSA_KEY_SIZES_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.url,
      );
    }
  });
});

function renderCertificates() {
  return render(
    <MemoryRouter initialEntries={['/certificates']}>
      <Certificates />
    </MemoryRouter>,
  );
}

describe('Certificate authorities', () => {
  it('explains the chain of trust and shows a readable diagram', () => {
    renderCertificates();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Certificate authorities' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/A chain of trust from a root already in the device's root store/),
    ).toBeInTheDocument();
    expect(screen.getByText('Root certificate')).toBeInTheDocument();
    expect(screen.getByText('Intermediate certificate')).toBeInTheDocument();
    expect(screen.getByText('Site certificate')).toBeInTheDocument();
    expect(screen.getAllByText(/shop\.example\.test/).length).toBeGreaterThan(0);
    expect(screen.getByText(/invented for teaching/i)).toBeInTheDocument();
  });

  it('covers roots, revocation limits, and Certificate Transparency, with citations', () => {
    renderCertificates();
    expect(
      screen.getByRole('heading', { name: 'Why roots are kept isolated' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What a root store is' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Revocation, and why it is not perfect' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/not a complete guarantee/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/does not claim that revocation always works/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Certificate Transparency' })).toBeInTheDocument();
    expect(
      screen.getByText(/Firefox 142\.0, released 19 August 2025, disabled OCSP/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/planned to disable OCSP/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/RFC 9162/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/RFC 5280/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/RFC 6960/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/RFC 6277/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/RFC 9654/).length).toBeGreaterThan(0);
    expect(screen.getByText(/obsoletes RFC 8954/)).toBeInTheDocument();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getAllByRole('listitem')).toHaveLength(CERTIFICATES_SOURCES.length);
    for (const source of CERTIFICATES_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.url,
      );
    }
  });
});

function renderTls() {
  return render(
    <MemoryRouter initialEntries={['/tls']}>
      <TlsHistory />
    </MemoryRouter>,
  );
}

function renderPostQuantum() {
  return render(
    <MemoryRouter initialEntries={['/post-quantum']}>
      <PostQuantum />
    </MemoryRouter>,
  );
}

function renderMlDsa() {
  return render(
    <MemoryRouter initialEntries={['/ml-dsa']}>
      <MlDsa />
    </MemoryRouter>,
  );
}

describe('TlsHistory', () => {
  it('tells the TLS story, including RSA key-exchange removal and forward secrecy', () => {
    renderTls();
    expect(
      screen.getByRole('heading', { level: 1, name: 'From SSL and TLS 1.0 to TLS 1.3' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/static RSA and Diffie/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/forward secrecy/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/X25519MLKEM768/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/RFC 9846/).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'RFC 8446' })).toHaveAttribute(
      'href',
      'https://www.rfc-editor.org/rfc/rfc8446',
    );
  });

  it('lets a visitor step through both handshake columns', async () => {
    const user = userEvent.setup();
    renderTls();
    expect(
      screen.getByRole('heading', {
        name: 'Demo 6: Compare a TLS 1.2 handshake with a TLS 1.3 handshake',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'TLS 1.2, with RSA key exchange' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'TLS 1.3' })).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 5: The client hello')).toBeInTheDocument();
    expect(screen.getAllByText('ClientHello').length).toBe(2);

    const next = screen.getByRole('button', { name: 'Next' });
    await user.click(next);
    expect(screen.getByText(/no ServerKeyExchange here/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Everything after it in this flight is encrypted/i),
    ).toBeInTheDocument();

    await user.click(next);
    expect(screen.getByText('ClientKeyExchange')).toBeInTheDocument();
    expect(
      screen.getByText(/This is the static RSA key exchange that TLS 1.3 removed/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/The 1-RTT handshake is complete/i)).toBeInTheDocument();

    await user.click(next);
    expect(screen.getAllByText(/second round trip/i).length).toBeGreaterThan(0);
    await user.click(next);
    expect(screen.getByText('Step 5 of 5: Application data')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByText('Step 4 of 5: The last TLS 1.2 flight')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText('Step 1 of 5: The client hello')).toBeInTheDocument();
    expect(screen.queryByText('ClientKeyExchange')).not.toBeInTheDocument();
  });

  it('cites RFC 9846 and current hybrid post-quantum references', () => {
    renderTls();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getAllByRole('listitem')).toHaveLength(TLS_HISTORY_SOURCES.length);
    for (const source of TLS_HISTORY_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.url,
      );
    }
    expect(
      within(sources).getByRole('link', {
        name: 'The Transport Layer Security (TLS) Protocol Version 1.3',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc9846');
    expect(
      within(sources).getByRole('link', {
        name: 'Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc10024');
  });
});

describe('PostQuantum', () => {
  it('explains Shor, harvest now, and uncertain timelines without over-claiming a year', () => {
    renderPostQuantum();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Post-quantum cryptography' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Shor’s algorithm, in plain language' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/harvest now, decrypt later/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/no one knows/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/few years to a few decades/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/transition deadlines, not a claim that a cryptanalytically relevant/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Q-day is 20\d{2}/i)).not.toBeInTheDocument();
    expect(screen.getByText(/significantly less vulnerable/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/every AES-128 deployment must move to a longer key/i),
    ).toBeInTheDocument();
  });

  it('lets a visitor change the secrecy period while uncertainty stays on screen', () => {
    renderPostQuantum();
    const demo = screen.getByRole('region', { name: 'Demo 5: How long must this stay secret?' });
    expect(within(demo).getByLabelText('Demo disclaimer')).toBeInTheDocument();
    expect(within(demo).getByRole('radio', { name: '25 years' })).toBeChecked();
    expect(within(demo).getByText(/must stay secret for 25 years/i)).toBeInTheDocument();
    expect(within(demo).getByText(TIMELINE_UNCERTAINTY)).toBeInTheDocument();

    fireEvent.click(within(demo).getByRole('radio', { name: '1 year' }));
    expect(within(demo).getByRole('radio', { name: '1 year' })).toBeChecked();
    expect(within(demo).getByText(/must stay secret for 1 year/i)).toBeInTheDocument();
    expect(within(demo).queryByText(/must stay secret for 25 years/i)).not.toBeInTheDocument();
    expect(within(demo).getByText(TIMELINE_UNCERTAINTY)).toBeInTheDocument();

    fireEvent.click(within(demo).getByRole('radio', { name: '100 years' }));
    expect(within(demo).getByText(/must stay secret for 100 years/i)).toBeInTheDocument();
    expect(within(demo).getByText(TIMELINE_UNCERTAINTY)).toBeInTheDocument();
  });

  it('cites Shor, NIST IR 8547, the NIST explainer, and the CISA and NSA materials', () => {
    renderPostQuantum();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getAllByRole('listitem')).toHaveLength(POST_QUANTUM_SOURCES.length);
    for (const source of POST_QUANTUM_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.url,
      );
    }
  });
});

describe('MlDsa', () => {
  it('covers ML-DSA, ML-KEM, and SLH-DSA and cites the current FIPS documents', () => {
    renderMlDsa();
    expect(
      screen.getByRole('heading', { level: 1, name: 'ML-DSA, ML-KEM, and SLH-DSA' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What ML-DSA is' })).toBeInTheDocument();
    expect(screen.getByText(/derived from CRYSTALS-Dilithium/i)).toBeInTheDocument();
    expect(screen.getAllByText(/FIPS 204/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ML-DSA-44/).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('heading', { name: 'ML-KEM, the key-encapsulation companion' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/derived from CRYSTALS-KYBER/i)).toBeInTheDocument();
    expect(screen.getByText(/ML-KEM-512/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'SLH-DSA, a hash-based alternative' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/based on SPHINCS\+/i)).toBeInTheDocument();
    expect(screen.getAllByText(/FIPS 203/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/FIPS 205/).length).toBeGreaterThan(0);
  });

  it('explains trustworthiness and contrasts Dual_EC_DRBG without a legal finding', () => {
    renderMlDsa();
    expect(
      screen.getByRole('heading', { name: 'Why this process is designed to be trustworthy' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/public, multi-year, competition-like process/i)).toBeInTheDocument();
    expect(screen.getByText(/no hidden parameters/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A contrast: Dual_EC_DRBG' })).toBeInTheDocument();
    expect(screen.getByText(/does not claim a legal finding/i)).toBeInTheDocument();
    expect(screen.getByText(/SP 800-90A Revision 1/i)).toBeInTheDocument();
    expect(screen.queryByText(/NSA backdoor/i)).not.toBeInTheDocument();
  });

  it('cites FIPS 203, 204, and 205 and the Dual_EC_DRBG materials', () => {
    renderMlDsa();
    const sources = screen.getByRole('region', { name: 'Sources' });
    expect(within(sources).getAllByRole('listitem')).toHaveLength(ML_DSA_SOURCES.length);
    for (const source of ML_DSA_SOURCES) {
      expect(within(sources).getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.url,
      );
    }
  });
});
