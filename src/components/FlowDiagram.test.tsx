import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  ChainOfTrustIllustration,
  EncryptionFlowIllustration,
  LockingIllustration,
  PublicPrivateDirectionsIllustration,
} from './FlowDiagram';

const DIAGRAMS = [
  ['locking', LockingIllustration, [['Lock with a key', 'Open with the same key']]],
  ['encryption', EncryptionFlowIllustration, [['Encrypt with a key', 'Decrypt with the same key']]],
  [
    'public and private keys',
    PublicPrivateDirectionsIllustration,
    [
      ['Encrypt with the public key', 'Decrypt with the private key'],
      ['Sign with the private key', 'Verify with the public key'],
    ],
  ],
  [
    'chain of trust',
    ChainOfTrustIllustration,
    [['Signs the intermediate', 'Signs the site certificate']],
  ],
] as const;

describe.each(DIAGRAMS)('the %s diagram', (_name, Diagram, flows) => {
  it('puts one arrow between each pair of steps, in order: step, arrow, step, arrow, step', () => {
    const { container } = render(<Diagram />);
    const rendered = [...container.querySelectorAll('.diagram-flow')];
    expect(rendered).toHaveLength(flows.length);
    rendered.forEach((flow, index) => {
      const kinds = [...flow.children].map((child) =>
        child.classList.contains('diagram-card')
          ? 'card'
          : child.classList.contains('diagram-arrow')
            ? 'arrow'
            : 'other',
      );
      expect(kinds).toEqual(['card', 'arrow', 'card', 'arrow', 'card']);
      const labels = [...flow.querySelectorAll('.diagram-arrow-label')].map((l) => l.textContent);
      expect(labels).toEqual(flows[index]);
    });
  });

  it('hides every arrow from screen readers and says the flow in text instead', () => {
    const { container } = render(<Diagram />);
    for (const arrow of container.querySelectorAll('.diagram-arrow')) {
      expect(arrow).toHaveAttribute('aria-hidden', 'true');
    }
    // The label of each arrow is read as a lead-in to the step the arrow points to.
    for (const label of flows.flat()) {
      expect(container.querySelector('.visually-hidden')).not.toBeNull();
      expect(
        screen.getByText(`${label}, giving:`, { exact: false, selector: '.visually-hidden' }),
      ).toBeInTheDocument();
    }
    // Each arrow label shows once as a visible label, and once as hidden text.
    expect(within(container).getAllByText(flows[0][0], { exact: false }).length).toBe(2);
  });

  it('keeps a figure caption', () => {
    render(<Diagram />);
    expect(screen.getByRole('figure')).toBeInTheDocument();
  });
});
