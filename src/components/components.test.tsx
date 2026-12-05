import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Citation, CitationList } from './Citation';
import { DemoDisclaimer } from './DemoDisclaimer';
import { GoDeeper } from './GoDeeper';

describe('GoDeeper', () => {
  it('is collapsed by default and exposes a summary control', () => {
    render(
      <GoDeeper>
        <p>Technical text</p>
      </GoDeeper>,
    );
    const details = screen.getByText('Go deeper').closest('details');
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute('open');
  });

  it('expands and collapses when the summary is activated', async () => {
    const user = userEvent.setup();
    render(
      <GoDeeper>
        <p>Technical text</p>
      </GoDeeper>,
    );
    const details = screen.getByText('Go deeper').closest('details');
    const summary = details?.querySelector('summary');
    expect(summary).not.toBeNull();
    // Keyboard activation (Enter and Space) is native <summary> behavior that jsdom
    // does not simulate; the Playwright suite covers it in a real browser.
    await user.click(summary as HTMLElement);
    expect(details).toHaveAttribute('open');
    await user.click(summary as HTMLElement);
    expect(details).not.toHaveAttribute('open');
  });

  it('accepts a custom title and can start open', () => {
    render(
      <GoDeeper title="More detail" defaultOpen>
        <p>Technical text</p>
      </GoDeeper>,
    );
    expect(screen.getByText('More detail').closest('details')).toHaveAttribute('open');
  });
});

describe('Citation', () => {
  it('shows the title as a link plus body, document number, year, and URL', () => {
    render(
      <Citation
        title="Transport Layer Security (TLS) Protocol Version 1.3"
        body="IETF"
        docNumber="RFC 8446"
        year={2018}
        url="https://www.rfc-editor.org/rfc/rfc8446"
      />,
    );
    const link = screen.getByRole('link', {
      name: 'Transport Layer Security (TLS) Protocol Version 1.3',
    });
    expect(link).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc8446');
    expect(screen.getByText(/IETF, RFC 8446, 2018/)).toBeInTheDocument();
    expect(screen.getByText('https://www.rfc-editor.org/rfc/rfc8446')).toBeInTheDocument();
  });

  it('works with only a year', () => {
    render(<Citation title="A paper" body="Some body" year={2020} url="https://example.org/a" />);
    expect(screen.getByText(/Some body, 2020/)).toBeInTheDocument();
  });

  it('does not turn a non-web URL into a link', () => {
    render(<Citation title="Bad" body="Nobody" year={2020} url="javascript:alert(1)" />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Bad')).toBeInTheDocument();
  });

  it('renders a numbered list of sources', () => {
    render(
      <CitationList
        sources={[
          { title: 'One', body: 'A', year: 2001, url: 'https://example.org/1' },
          { title: 'Two', body: 'B', docNumber: 'X 2', url: 'https://example.org/2' },
        ]}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});

describe('DemoDisclaimer', () => {
  it('says the demo is for learning, runs in the browser, and is not for real secrets', () => {
    render(<DemoDisclaimer />);
    const note = screen.getByLabelText('Demo disclaimer');
    expect(note).toBeVisible();
    expect(note).toHaveTextContent(/for learning only/i);
    expect(note).toHaveTextContent(/runs in your browser/i);
    expect(note).toHaveTextContent(/do not use it to protect real secrets/i);
  });
});
