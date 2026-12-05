// Teaching data for the TLS 1.2 / TLS 1.3 handshake walk-through only.
// This is not a protocol implementation.

export type HandshakeSender = 'client' | 'server' | 'both';

/** How the message is protected on the wire in this teaching walk-through. */
export type HandshakeProtection = 'clear' | 'handshake' | 'application';

export interface HandshakeMessage {
  readonly id: string;
  readonly name: string;
  readonly sender: HandshakeSender;
  readonly protection: HandshakeProtection;
  /** Plain-language note shown with the message. */
  readonly detail: string;
}

export interface HandshakeFlight {
  /** Version-specific description of what happens at this step. */
  readonly caption: string;
  readonly messages: readonly HandshakeMessage[];
}

export interface HandshakeStep {
  readonly title: string;
  readonly tls12: HandshakeFlight;
  readonly tls13: HandshakeFlight;
}

export const TLS12_COLUMN_LABEL = 'TLS 1.2, with RSA key exchange';
export const TLS13_COLUMN_LABEL = 'TLS 1.3';

/**
 * A typical full handshake with no client certificate, no session resumption,
 * no 0-RTT, and no HelloRetryRequest. The TLS 1.2 column uses static RSA key
 * exchange, which TLS 1.3 removed. Details that are simplified are labeled in
 * the demo and in "Go deeper."
 *
 * Message names and the encryption of TLS 1.3 handshake messages after
 * ServerHello follow RFC 5246 (TLS 1.2) and RFC 9846 (TLS 1.3).
 */
export const HANDSHAKE_STEPS: readonly HandshakeStep[] = [
  {
    title: 'The client hello',
    tls12: {
      caption:
        'The client sends ClientHello, naming the TLS versions and cipher suites it can use. This flight is in the clear.',
      messages: [
        {
          id: '12-ch',
          name: 'ClientHello',
          sender: 'client',
          protection: 'clear',
          detail: 'Offers TLS 1.2, cipher suites, and extensions. Sent in the clear.',
        },
      ],
    },
    tls13: {
      caption:
        'The client also sends ClientHello in the clear, but it already includes a key share so the server can finish the key agreement in one trip.',
      messages: [
        {
          id: '13-ch',
          name: 'ClientHello',
          sender: 'client',
          protection: 'clear',
          detail:
            'Offers TLS 1.3, cipher suites, and a key_share (for example X25519 or X25519MLKEM768). Sent in the clear.',
        },
      ],
    },
  },
  {
    title: 'The server replies',
    tls12: {
      caption:
        'The server chooses the version and cipher suite, sends its certificate in the clear, and ends the flight with ServerHelloDone. There is no ServerKeyExchange here, because this column uses RSA key exchange.',
      messages: [
        {
          id: '12-sh',
          name: 'ServerHello',
          sender: 'server',
          protection: 'clear',
          detail: 'Chooses TLS 1.2 and a cipher suite. Sent in the clear.',
        },
        {
          id: '12-cert',
          name: 'Certificate',
          sender: 'server',
          protection: 'clear',
          detail:
            'The server certificate is sent in the clear, so anyone on the path can read the names in it.',
        },
        {
          id: '12-shd',
          name: 'ServerHelloDone',
          sender: 'server',
          protection: 'clear',
          detail: 'Marks the end of the server’s first flight. Sent in the clear.',
        },
      ],
    },
    tls13: {
      caption:
        'ServerHello is still in the clear and carries the server’s key share. Everything after it in this flight is encrypted, including the certificate.',
      messages: [
        {
          id: '13-sh',
          name: 'ServerHello',
          sender: 'server',
          protection: 'clear',
          detail: 'Chooses TLS 1.3 and sends a key_share. Sent in the clear.',
        },
        {
          id: '13-ee',
          name: 'EncryptedExtensions',
          sender: 'server',
          protection: 'handshake',
          detail:
            'Extensions that TLS 1.2 often sent in the clear now go here, under handshake encryption.',
        },
        {
          id: '13-cert',
          name: 'Certificate',
          sender: 'server',
          protection: 'handshake',
          detail: 'The server certificate is encrypted, unlike in the TLS 1.2 column.',
        },
        {
          id: '13-cv',
          name: 'CertificateVerify',
          sender: 'server',
          protection: 'handshake',
          detail:
            'A signature over the handshake, proving the server holds the certificate’s private key.',
        },
        {
          id: '13-sf',
          name: 'Finished',
          sender: 'server',
          protection: 'handshake',
          detail:
            'Completes the server’s handshake. After this, the server may send application data. That is the 1-RTT design.',
        },
      ],
    },
  },
  {
    title: 'The client’s second flight',
    tls12: {
      caption:
        'The client encrypts a premaster secret to the server’s long-term RSA key and sends it in ClientKeyExchange. That RSA key exchange does not provide forward secrecy. Finished is the first TLS 1.2 handshake message that is encrypted.',
      messages: [
        {
          id: '12-cke',
          name: 'ClientKeyExchange',
          sender: 'client',
          protection: 'clear',
          detail:
            'Carries a premaster secret encrypted to the server’s RSA certificate key. If that private key is stolen later, recorded traffic can be decrypted. This is the static RSA key exchange that TLS 1.3 removed, and it does not provide forward secrecy.',
        },
        {
          id: '12-ccs',
          name: 'ChangeCipherSpec',
          sender: 'client',
          protection: 'clear',
          detail: 'Signals that the next records will be protected. Sent in the clear.',
        },
        {
          id: '12-cf',
          name: 'Finished',
          sender: 'client',
          protection: 'handshake',
          detail: 'The first encrypted handshake message in this TLS 1.2 walk-through.',
        },
      ],
    },
    tls13: {
      caption:
        'The client sends only Finished, already under handshake encryption. There is no ClientKeyExchange and no static RSA key exchange. The 1-RTT handshake is complete, and application data may follow.',
      messages: [
        {
          id: '13-cf',
          name: 'Finished',
          sender: 'client',
          protection: 'handshake',
          detail:
            'Confirms the handshake under encryption. There is no ClientKeyExchange and no static RSA key exchange.',
        },
        {
          id: '13-app-early',
          name: 'Application data',
          sender: 'both',
          protection: 'application',
          detail:
            'Application data can already flow. TLS 1.3 got here in one round trip; the TLS 1.2 column still has another flight to go.',
        },
      ],
    },
  },
  {
    title: 'The last TLS 1.2 flight',
    tls12: {
      caption:
        'The server still has to send its own ChangeCipherSpec and Finished. Only after this second round trip can both sides send application data.',
      messages: [
        {
          id: '12-sccs',
          name: 'ChangeCipherSpec',
          sender: 'server',
          protection: 'clear',
          detail: 'Signals that the server’s following records will be protected.',
        },
        {
          id: '12-sf',
          name: 'Finished',
          sender: 'server',
          protection: 'handshake',
          detail: 'Completes the TLS 1.2 handshake after a second round trip.',
        },
      ],
    },
    tls13: {
      caption:
        'TLS 1.3 has nothing more to send for the handshake. Both sides can already exchange application data from the previous step.',
      messages: [],
    },
  },
  {
    title: 'Application data',
    tls12: {
      caption:
        'Both sides can now send application data, encrypted. Getting here took two round trips.',
      messages: [
        {
          id: '12-app',
          name: 'Application data',
          sender: 'both',
          protection: 'application',
          detail: 'Encrypted application data, after two round trips.',
        },
      ],
    },
    tls13: {
      caption:
        'Application data continues, encrypted. Getting here took one round trip, and more of the handshake itself was encrypted.',
      messages: [],
    },
  },
];

export const LAST_HANDSHAKE_STEP = HANDSHAKE_STEPS.length - 1;

export function handshakeStepAt(step: number): HandshakeStep {
  const current = HANDSHAKE_STEPS[clampHandshakeStep(step)];
  if (!current) {
    throw new Error('The handshake walk-through is missing a step.');
  }
  return current;
}

export function clampHandshakeStep(step: number): number {
  if (step < 0) return 0;
  if (step > LAST_HANDSHAKE_STEP) return LAST_HANDSHAKE_STEP;
  return step;
}

export function messagesThroughStep(
  version: 'tls12' | 'tls13',
  step: number,
): readonly HandshakeMessage[] {
  const index = clampHandshakeStep(step);
  const out: HandshakeMessage[] = [];
  for (let i = 0; i <= index; i += 1) {
    const flight = HANDSHAKE_STEPS[i]?.[version];
    if (flight) out.push(...flight.messages);
  }
  return out;
}

export function isNewAtStep(messageId: string, version: 'tls12' | 'tls13', step: number): boolean {
  const index = clampHandshakeStep(step);
  return (HANDSHAKE_STEPS[index]?.[version].messages ?? []).some(
    (message) => message.id === messageId,
  );
}

/** Integrity checks used by unit tests and as a guard against a drift in the teaching table. */
export function assertHandshakeTableIntegrity(): void {
  const tls12 = messagesThroughStep('tls12', LAST_HANDSHAKE_STEP);
  const tls13 = messagesThroughStep('tls13', LAST_HANDSHAKE_STEP);
  if (!tls12.some((m) => m.name === 'ClientKeyExchange')) {
    throw new Error('TLS 1.2 walk-through must include ClientKeyExchange.');
  }
  if (tls13.some((m) => m.name === 'ClientKeyExchange')) {
    throw new Error('TLS 1.3 walk-through must not include ClientKeyExchange.');
  }
  const tls12Cert = tls12.find((m) => m.name === 'Certificate');
  const tls13Cert = tls13.find((m) => m.name === 'Certificate');
  if (tls12Cert?.protection !== 'clear') {
    throw new Error('The TLS 1.2 Certificate message must be shown in the clear.');
  }
  if (tls13Cert?.protection !== 'handshake') {
    throw new Error('The TLS 1.3 Certificate message must be shown as handshake-encrypted.');
  }
  if (!tls13.some((m) => m.name === 'EncryptedExtensions')) {
    throw new Error('TLS 1.3 walk-through must include EncryptedExtensions.');
  }
  if (tls13.some((m) => m.name === 'ServerHelloDone')) {
    throw new Error('TLS 1.3 walk-through must not include ServerHelloDone.');
  }
}
