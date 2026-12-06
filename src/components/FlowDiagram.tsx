import type { ReactNode } from 'react';

interface Step {
  title: string;
  body: ReactNode;
}

/**
 * One arrow between two steps. It is decoration: screen readers skip it, and the same words reach
 * them through the visually hidden lead-in that Flow puts in front of the step the arrow points to.
 * Both arrow drawings are always in the page. CSS shows the sideways one in a row and the downward
 * one in a stack, so the label and the arrow are one box and stay together at every width.
 */
function Arrow({ label }: { label: string }) {
  return (
    <div className="diagram-arrow" aria-hidden="true">
      <span className="diagram-arrow-label">{label}</span>
      <svg
        className="diagram-arrow-svg diagram-arrow-svg-right"
        viewBox="0 0 72 16"
        role="presentation"
        focusable="false"
      >
        <path d="M2 8 H62 L54 2 M62 8 L54 14" />
      </svg>
      <svg
        className="diagram-arrow-svg diagram-arrow-svg-down"
        viewBox="0 0 16 40"
        role="presentation"
        focusable="false"
      >
        <path d="M8 2 V32 L3 24 M8 32 L13 24" />
      </svg>
    </div>
  );
}

function StepCard({ title, body, lead }: Step & { lead?: string }) {
  return (
    <div className="diagram-card">
      {lead ? <span className="visually-hidden">{lead}</span> : null}
      <p className="diagram-card-title">{title}</p>
      <p className="diagram-card-body">{body}</p>
    </div>
  );
}

/**
 * A left-to-right flow: step, arrow, step, arrow, step. `labels[i]` is the arrow from `steps[i]`
 * to `steps[i + 1]`, so every arrow sits between its source and its target. A row on a wide
 * container (no wrapping) and a column with downward arrows on a narrow one: see the diagram
 * rules in global.css.
 */
function Flow({ steps, labels }: { steps: readonly Step[]; labels: readonly string[] }) {
  if (labels.length !== steps.length - 1) {
    throw new Error('A flow needs exactly one arrow label between each pair of steps.');
  }
  return (
    <div className="diagram-flow">
      {steps.map((step, index) => (
        <FlowItem
          key={step.title}
          step={step}
          // The arrow into this step; the first step has none.
          arrowLabel={index > 0 ? labels[index - 1] : undefined}
        />
      ))}
    </div>
  );
}

function FlowItem({ step, arrowLabel }: { step: Step; arrowLabel: string | undefined }) {
  return (
    <>
      {arrowLabel ? <Arrow label={arrowLabel} /> : null}
      <StepCard {...step} lead={arrowLabel ? `${arrowLabel}, giving: ` : undefined} />
    </>
  );
}

export function LockingIllustration() {
  return (
    <figure className="diagram">
      <figcaption>Locking a message so only the intended reader can open it</figcaption>
      <Flow
        steps={[
          { title: 'A message', body: 'Meet me at noon' },
          { title: 'Locked message', body: 'Looks like nonsense to anyone without the key' },
          { title: 'Readable again', body: 'Meet me at noon' },
        ]}
        labels={['Lock with a key', 'Open with the same key']}
      />
    </figure>
  );
}

export function EncryptionFlowIllustration() {
  return (
    <figure className="diagram">
      <figcaption>Plaintext, a key, ciphertext, and decryption</figcaption>
      <Flow
        steps={[
          { title: 'Plaintext', body: 'Meet me at noon (readable)' },
          { title: 'Ciphertext', body: 'Looks like nonsense (locked)' },
          { title: 'Plaintext again', body: 'Meet me at noon (readable)' },
        ]}
        labels={['Encrypt with a key', 'Decrypt with the same key']}
      />
    </figure>
  );
}

export function PublicPrivateDirectionsIllustration() {
  return (
    <figure className="diagram">
      <figcaption>The two directions of a public and private key pair</figcaption>
      <p className="diagram-row-label">To hide a message</p>
      <Flow
        steps={[
          { title: 'A short message', body: 'Meet me at noon' },
          {
            title: 'Ciphertext',
            body: 'Looks like nonsense to anyone without the private key',
          },
          { title: 'Readable again', body: 'Only the matching private key can open it' },
        ]}
        labels={['Encrypt with the public key', 'Decrypt with the private key']}
      />
      <p className="diagram-row-label">To sign a message</p>
      <Flow
        steps={[
          { title: 'A short message', body: 'Meet me at noon, sent in the clear' },
          { title: 'Signature', body: 'Travels with the message, not instead of it' },
          { title: 'The check', body: 'Passes, or fails if even one character was changed' },
        ]}
        labels={['Sign with the private key', 'Verify with the public key']}
      />
    </figure>
  );
}

export function ChainOfTrustIllustration() {
  return (
    <figure className="diagram" aria-labelledby="chain-of-trust-caption">
      <figcaption id="chain-of-trust-caption">
        A chain of trust from a root already in the device&apos;s root store
      </figcaption>
      <Flow
        steps={[
          {
            title: 'Root certificate',
            body: 'Teaching Root CA, already in the device root store. This example is invented for teaching.',
          },
          {
            title: 'Intermediate certificate',
            body: 'Teaching Intermediate CA, signed by the root. The root key stays isolated.',
          },
          {
            title: 'Site certificate',
            body: (
              <>
                shop.
                <wbr />
                example.
                <wbr />
                test, signed by the intermediate, binds that name to a public key.
              </>
            ),
          },
        ]}
        labels={['Signs the intermediate', 'Signs the site certificate']}
      />
    </figure>
  );
}
