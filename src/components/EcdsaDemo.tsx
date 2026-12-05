import { useId, useState } from 'react';
import { DemoDisclaimer } from './DemoDisclaimer';
import {
  generateEcdsaP256KeyPair,
  signMessage,
  verifySignature,
  type EcdsaKeyPair,
} from '../lib/ecdsaP256';

export function EcdsaDemo() {
  const ids = { message: useId(), signed: useId(), signature: useId() };
  const [keys, setKeys] = useState<EcdsaKeyPair | null>(null);
  const [message, setMessage] = useState('Meet me at noon');
  const [signedMessage, setSignedMessage] = useState('Meet me at noon');
  const [signature, setSignature] = useState('');
  const [result, setResult] = useState<'valid' | 'invalid' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onGenerate() {
    setError(null);
    setResult(null);
    setSignature('');
    setBusy(true);
    try {
      setKeys(await generateEcdsaP256KeyPair());
    } catch (err) {
      setKeys(null);
      setError(err instanceof Error ? err.message : 'Could not generate a key pair.');
    } finally {
      setBusy(false);
    }
  }

  async function onSign() {
    if (!keys) return;
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const next = await signMessage(keys.privateKey, message);
      setSignature(next);
      setSignedMessage(message);
    } catch (err) {
      setSignature('');
      setError(err instanceof Error ? err.message : 'Signing failed.');
    } finally {
      setBusy(false);
    }
  }

  async function onVerify() {
    if (!keys) return;
    setError(null);
    setBusy(true);
    try {
      const ok = await verifySignature(keys.publicKey, signedMessage, signature);
      setResult(ok ? 'valid' : 'invalid');
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  }

  function tamperMessage() {
    const next = signedMessage === 'Meet me at noon' ? 'Meet me at nooo' : `${signedMessage}x`;
    setSignedMessage(next);
    setResult(null);
  }

  return (
    <section className="demo" aria-labelledby="demo-3-heading">
      <h2 id="demo-3-heading">Demo: sign with a private key, verify with a public key</h2>
      <DemoDisclaimer />
      <p>
        This demo generates an ECDSA key pair on the P-256 curve in your browser, using the Web
        Crypto API, and signs with SHA-256. Sign a message with the private key, then verify it with
        the public key. Change one character of the message and verification should fail. The
        signature is the raw 64-byte concatenation of r and s (r||s), which is the IEEE P1363 format
        Web Crypto uses for ECDSA. It is not a DER-encoded signature, which is the default encoding
        in many OpenSSL and Python tools. The keys stay in this page and are not saved.
      </p>

      <div className="demo-panel">
        <p>
          <button type="button" onClick={onGenerate} disabled={busy}>
            Generate key pair
          </button>
        </p>
        {keys ? (
          <p className="demo-success" role="status">
            An ECDSA P-256 key pair is ready in this browser. The private key can sign. The public
            key can verify.
          </p>
        ) : (
          <p>Generate a key pair to start.</p>
        )}
      </div>

      <div className="demo-panel">
        <div className="demo-field">
          <label htmlFor={ids.message}>Message to sign</label>
          <textarea
            id={ids.message}
            rows={3}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <p>
          <button type="button" onClick={onSign} disabled={busy || !keys}>
            Sign with the private key
          </button>
        </p>
        <div className="demo-field">
          <label htmlFor={ids.signature}>Signature (Base64)</label>
          <textarea
            id={ids.signature}
            rows={3}
            value={signature}
            onChange={(event) => {
              setSignature(event.target.value);
              setResult(null);
            }}
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <div className="demo-field">
          <label htmlFor={ids.signed}>Message to verify</label>
          <textarea
            id={ids.signed}
            rows={3}
            value={signedMessage}
            onChange={(event) => {
              setSignedMessage(event.target.value);
              setResult(null);
            }}
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <p>
          <button
            type="button"
            onClick={onVerify}
            disabled={busy || !keys || signature.trim() === ''}
          >
            Verify with the public key
          </button>{' '}
          <button type="button" onClick={tamperMessage} disabled={signature.trim() === ''}>
            Change one character of the message
          </button>
        </p>
        {result === 'valid' ? (
          <p className="demo-success" role="status">
            The signature is valid for this message and this public key.
          </p>
        ) : null}
        {result === 'invalid' ? (
          <p className="demo-error" role="status">
            The signature is not valid for this message. The message or the signature was changed,
            or this is the wrong public key.
          </p>
        ) : null}
        {error ? (
          <p className="demo-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
