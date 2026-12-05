interface Step {
  title: string;
  body: string;
}

function ArrowLabel({ label, direction }: { label: string; direction: 'right' | 'down' }) {
  const horizontal = direction === 'right';
  return (
    <div className={`diagram-arrow-wrap diagram-arrow-${direction}`} aria-hidden="true">
      <span className="diagram-arrow-label">{label}</span>
      <svg
        className="diagram-arrow-svg"
        viewBox={horizontal ? '0 0 72 16' : '0 0 16 40'}
        role="presentation"
        focusable="false"
      >
        {horizontal ? (
          <path d="M2 8 H62 L54 2 M62 8 L54 14" />
        ) : (
          <path d="M8 2 V32 L3 24 M8 32 L13 24" />
        )}
      </svg>
    </div>
  );
}

function StepCard({ title, body }: Step) {
  return (
    <div className="diagram-card">
      <p className="diagram-card-title">{title}</p>
      <p className="diagram-card-body">{body}</p>
    </div>
  );
}

export function LockingIllustration() {
  return (
    <figure className="diagram">
      <figcaption>Locking a message so only the intended reader can open it</figcaption>
      <div className="diagram-flow">
        <StepCard title="A message" body="Meet me at noon" />
        <ArrowLabel label="Lock with a key" direction="right" />
        <ArrowLabel label="Lock with a key" direction="down" />
        <StepCard title="Locked message" body="Looks like nonsense to anyone without the key" />
        <ArrowLabel label="Open with the same key" direction="right" />
        <ArrowLabel label="Open with the same key" direction="down" />
        <StepCard title="Readable again" body="Meet me at noon" />
      </div>
    </figure>
  );
}

export function EncryptionFlowIllustration() {
  return (
    <figure className="diagram">
      <figcaption>Plaintext, a key, ciphertext, and decryption</figcaption>
      <div className="diagram-flow">
        <StepCard title="Plaintext" body="Meet me at noon (readable)" />
        <ArrowLabel label="Encrypt with a key" direction="right" />
        <ArrowLabel label="Encrypt with a key" direction="down" />
        <StepCard title="Ciphertext" body="Looks like nonsense (locked)" />
        <ArrowLabel label="Decrypt with the same key" direction="right" />
        <ArrowLabel label="Decrypt with the same key" direction="down" />
        <StepCard title="Plaintext again" body="Meet me at noon (readable)" />
      </div>
    </figure>
  );
}

export function PublicPrivateDirectionsIllustration() {
  return (
    <figure className="diagram">
      <figcaption>The two directions of a public and private key pair</figcaption>
      <p className="diagram-row-label">To hide a message</p>
      <div className="diagram-flow">
        <StepCard title="A short message" body="Meet me at noon" />
        <ArrowLabel label="Encrypt with the public key" direction="right" />
        <ArrowLabel label="Encrypt with the public key" direction="down" />
        <StepCard title="Ciphertext" body="Looks like nonsense to anyone without the private key" />
        <ArrowLabel label="Decrypt with the private key" direction="right" />
        <ArrowLabel label="Decrypt with the private key" direction="down" />
        <StepCard title="Readable again" body="Only the matching private key can open it" />
      </div>
      <p className="diagram-row-label">To sign a message</p>
      <div className="diagram-flow">
        <StepCard title="A short message" body="Meet me at noon, sent in the clear" />
        <ArrowLabel label="Sign with the private key" direction="right" />
        <ArrowLabel label="Sign with the private key" direction="down" />
        <StepCard title="Signature" body="Travels with the message, not instead of it" />
        <ArrowLabel label="Verify with the public key" direction="right" />
        <ArrowLabel label="Verify with the public key" direction="down" />
        <StepCard title="The check" body="Passes, or fails if even one character was changed" />
      </div>
    </figure>
  );
}

export function ChainOfTrustIllustration() {
  return (
    <figure className="diagram" aria-labelledby="chain-of-trust-caption">
      <figcaption id="chain-of-trust-caption">
        A chain of trust from a root already in the device&apos;s root store
      </figcaption>
      <div className="diagram-flow">
        <StepCard
          title="Root certificate"
          body="Teaching Root CA, already in the device root store. This example is invented for teaching."
        />
        <ArrowLabel label="Signs the intermediate" direction="right" />
        <ArrowLabel label="Signs the intermediate" direction="down" />
        <StepCard
          title="Intermediate certificate"
          body="Teaching Intermediate CA, signed by the root. The root key stays isolated."
        />
        <ArrowLabel label="Signs the site certificate" direction="right" />
        <ArrowLabel label="Signs the site certificate" direction="down" />
        <StepCard
          title="Site certificate"
          body="shop.example.test, signed by the intermediate, binds that name to a public key."
        />
      </div>
    </figure>
  );
}

