import { useId, useState } from 'react';
import { DemoDisclaimer } from './DemoDisclaimer';
import {
  LAST_HANDSHAKE_STEP,
  TLS12_COLUMN_LABEL,
  TLS13_COLUMN_LABEL,
  clampHandshakeStep,
  handshakeStepAt,
  isNewAtStep,
  messagesThroughStep,
  type HandshakeMessage,
  type HandshakeProtection,
  type HandshakeSender,
} from '../lib/tlsHandshakes';

function senderLabel(sender: HandshakeSender): string {
  if (sender === 'client') return 'Client to server';
  if (sender === 'server') return 'Server to client';
  return 'Both directions';
}

type TlsVersion = 'tls12' | 'tls13';

/**
 * TLS 1.3 protects its later handshake messages with dedicated handshake keys. TLS 1.2 has no such
 * thing: its Finished message is simply the first one protected with the newly negotiated keys
 * (RFC 5246, Section 7.4.9).
 */
function protectionLabel(protection: HandshakeProtection, version: TlsVersion): string {
  if (protection === 'clear') return 'Sent in the clear';
  if (protection === 'handshake') {
    return version === 'tls13'
      ? 'Encrypted with handshake keys'
      : 'Encrypted with the newly negotiated keys';
  }
  return 'Encrypted application data';
}

function MessageCard({
  message,
  version,
  current,
}: {
  message: HandshakeMessage;
  version: TlsVersion;
  current: boolean;
}) {
  const badgeClass =
    message.protection === 'clear'
      ? 'handshake-badge handshake-badge-clear'
      : 'handshake-badge handshake-badge-encrypted';
  return (
    <li className={current ? 'handshake-message handshake-message-current' : 'handshake-message'}>
      <p className="handshake-message-meta">
        <span className="handshake-sender">{senderLabel(message.sender)}</span>
        <span className={badgeClass}>{protectionLabel(message.protection, version)}</span>
      </p>
      <p className="handshake-message-name">{message.name}</p>
      <p className="handshake-message-detail">{message.detail}</p>
    </li>
  );
}

function Column({
  label,
  headingId,
  version,
  step,
}: {
  label: string;
  headingId: string;
  version: TlsVersion;
  step: number;
}) {
  const flight = handshakeStepAt(step)[version];
  const messages = messagesThroughStep(version, step);
  return (
    <section className="handshake-column demo-panel" aria-labelledby={headingId}>
      <h3 id={headingId}>{label}</h3>
      <p className="handshake-caption">{flight.caption}</p>
      <ol className="handshake-message-list">
        {messages.map((message) => (
          <MessageCard
            key={message.id}
            message={message}
            version={version}
            current={isNewAtStep(message.id, version, step)}
          />
        ))}
      </ol>
    </section>
  );
}

export function TlsHandshakeDemo() {
  // Stable id so the demo index can link straight to this demo.
  const headingId = 'demo-6-heading';
  const statusId = useId();
  const tls12HeadingId = useId();
  const tls13HeadingId = useId();
  const [step, setStep] = useState(0);
  const current = handshakeStepAt(step);
  const stepLabel = `Step ${step + 1} of ${LAST_HANDSHAKE_STEP + 1}: ${current.title}`;

  function goTo(next: number) {
    setStep(clampHandshakeStep(next));
  }

  return (
    <section className="demo" aria-labelledby={headingId}>
      <h2 id={headingId}>Demo 6: Compare a TLS 1.2 handshake with a TLS 1.3 handshake</h2>
      <DemoDisclaimer />
      <p>
        This is a teaching walk-through, not a live TLS implementation. It shows a typical full
        handshake without a client certificate, session resumption, 0-RTT, or a HelloRetryRequest.
        The TLS 1.2 column uses static RSA key exchange so you can see what TLS 1.3 removed. TLS 1.2
        can also use ephemeral Diffie–Hellman, which does provide forward secrecy; that path is not
        drawn here.
      </p>
      <div className="handshake-toolbar">
        <p className="handshake-step-status" id={statusId} aria-live="polite">
          {stepLabel}
        </p>
        <div className="handshake-controls">
          {/*
            aria-disabled, not disabled: a disabled button that has focus drops focus to <body>.
            goTo() clamps the step, so a click on a dimmed button changes nothing.
          */}
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            aria-disabled={step === 0 ? 'true' : undefined}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => goTo(step + 1)}
            aria-disabled={step === LAST_HANDSHAKE_STEP ? 'true' : undefined}
          >
            Next
          </button>
          <button
            type="button"
            onClick={() => goTo(0)}
            aria-disabled={step === 0 ? 'true' : undefined}
          >
            Start over
          </button>
        </div>
      </div>
      <div className="handshake-columns">
        <Column label={TLS12_COLUMN_LABEL} headingId={tls12HeadingId} version="tls12" step={step} />
        <Column label={TLS13_COLUMN_LABEL} headingId={tls13HeadingId} version="tls13" step={step} />
      </div>
    </section>
  );
}
