import { describe, expect, it } from 'vitest';
import {
  HANDSHAKE_STEPS,
  LAST_HANDSHAKE_STEP,
  assertHandshakeTableIntegrity,
  clampHandshakeStep,
  messagesThroughStep,
} from '../src/lib/tlsHandshakes';

describe('tlsHandshakes teaching table', () => {
  it('keeps a consistent teaching table for both versions', () => {
    expect(() => assertHandshakeTableIntegrity()).not.toThrow();
    expect(HANDSHAKE_STEPS).toHaveLength(5);
    expect(LAST_HANDSHAKE_STEP).toBe(4);
  });

  it('clamps the step index to the walk-through bounds', () => {
    expect(clampHandshakeStep(-3)).toBe(0);
    expect(clampHandshakeStep(0)).toBe(0);
    expect(clampHandshakeStep(4)).toBe(4);
    expect(clampHandshakeStep(99)).toBe(4);
  });

  it('shows static RSA key exchange in TLS 1.2 and not in TLS 1.3', () => {
    const tls12 = messagesThroughStep('tls12', LAST_HANDSHAKE_STEP);
    const tls13 = messagesThroughStep('tls13', LAST_HANDSHAKE_STEP);
    const clientKeyExchange = tls12.find((message) => message.name === 'ClientKeyExchange');
    expect(clientKeyExchange).toBeDefined();
    expect(clientKeyExchange?.detail).toMatch(/static RSA key exchange/i);
    expect(clientKeyExchange?.detail).toMatch(/forward secrecy/i);
    expect(tls13.some((message) => message.name === 'ClientKeyExchange')).toBe(false);
    expect(
      tls13.some((message) => /no ClientKeyExchange|no static RSA/i.test(message.detail)),
    ).toBe(true);
  });

  it('encrypts the TLS 1.3 certificate and the later handshake, unlike TLS 1.2', () => {
    const tls12 = messagesThroughStep('tls12', LAST_HANDSHAKE_STEP);
    const tls13 = messagesThroughStep('tls13', LAST_HANDSHAKE_STEP);
    expect(tls12.find((message) => message.name === 'Certificate')?.protection).toBe('clear');
    expect(tls13.find((message) => message.name === 'Certificate')?.protection).toBe('handshake');
    expect(tls13.find((message) => message.name === 'EncryptedExtensions')?.protection).toBe(
      'handshake',
    );
    const tls13ServerHello = tls13.find((message) => message.name === 'ServerHello');
    expect(tls13ServerHello?.protection).toBe('clear');
    const afterServerHello = tls13.slice(
      tls13.findIndex((message) => message.name === 'ServerHello') + 1,
    );
    expect(afterServerHello.length).toBeGreaterThan(0);
    expect(afterServerHello.every((message) => message.protection !== 'clear')).toBe(true);
  });

  it('reaches application data in one TLS 1.3 round trip and two TLS 1.2 round trips', () => {
    const tls13AtClientFinished = messagesThroughStep('tls13', 2);
    expect(tls13AtClientFinished.some((message) => message.name === 'Application data')).toBe(true);
    const tls12AtClientFinished = messagesThroughStep('tls12', 2);
    expect(tls12AtClientFinished.some((message) => message.name === 'Application data')).toBe(
      false,
    );
    const tls12Done = messagesThroughStep('tls12', LAST_HANDSHAKE_STEP);
    expect(tls12Done.some((message) => message.name === 'Application data')).toBe(true);
  });
});
