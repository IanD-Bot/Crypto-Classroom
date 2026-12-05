import { useId, useState, type FormEvent } from 'react';
import { DemoDisclaimer } from './DemoDisclaimer';
import {
  PublicKeyCannotDecryptError,
  RSA_MODULUS_BITS,
  decryptWithPrivateKey,
  encryptWithPublicKey,
  generateRsaOaepKeyPair,
  tryDecryptWithPublicKey,
  type RsaOaepKeyPair,
} from '../lib/rsaOaep';

export function RsaOaepDemo() {
  const ids = { message: useId(), ciphertext: useId() };
  const [keys, setKeys] = useState<RsaOaepKeyPair | null>(null);
  const [message, setMessage] = useState('Meet me at noon');
  const [ciphertext, setCiphertext] = useState('');
  const [plaintext, setPlaintext] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [publicTry, setPublicTry] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onGenerate() {
    setError(null);
    setPublicTry(null);
    setPlaintext(null);
    setCiphertext('');
    setBusy(true);
    try {
      setKeys(await generateRsaOaepKeyPair());
    } catch (err) {
      setKeys(null);
      setError(err instanceof Error ? err.message : 'Could not generate a key pair.');
    } finally {
      setBusy(false);
    }
  }

  async function onEncrypt(event: FormEvent) {
    event.preventDefault();
    if (!keys) return;
    setError(null);
    setPublicTry(null);
    setPlaintext(null);
    setBusy(true);
    try {
      setCiphertext(await encryptWithPublicKey(keys.publicKey, message));
    } catch (err) {
      setCiphertext('');
      setError(err instanceof Error ? err.message : 'Encryption failed.');
    } finally {
      setBusy(false);
    }
  }

  async function onDecrypt() {
    if (!keys) return;
    setError(null);
    setPublicTry(null);
    setPlaintext(null);
    setBusy(true);
    try {
      setPlaintext(await decryptWithPrivateKey(keys.privateKey, ciphertext));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Decryption failed.');
    } finally {
      setBusy(false);
    }
  }

  async function onTryPublic() {
    if (!keys) return;
    setError(null);
    setPlaintext(null);
    setBusy(true);
    try {
      await tryDecryptWithPublicKey(keys.publicKey, ciphertext);
      setPublicTry('Unexpectedly succeeded. That should not happen.');
    } catch (err) {
      const text =
        err instanceof PublicKeyCannotDecryptError ? err.message : 'The public key cannot decrypt.';
      setPublicTry(text);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="demo" aria-labelledby="demo-2-heading">
      <h2 id="demo-2-heading">Demo: encrypt with a public key, decrypt with a private key</h2>
      <DemoDisclaimer />
      <p>
        This demo generates an RSA-OAEP key pair in your browser ({RSA_MODULUS_BITS}-bit, SHA-256)
        using the Web Crypto API. Encrypt with the public key, then open the ciphertext with the
        private key. A button lets you try decrypting with the public key, which should fail. The
        keys stay in this page and are not saved.
      </p>

      <div className="demo-panel">
        <p>
          <button type="button" onClick={onGenerate} disabled={busy}>
            Generate key pair
          </button>
        </p>
        {keys ? (
          <p className="demo-success" role="status">
            A {RSA_MODULUS_BITS}-bit RSA-OAEP key pair is ready in this browser. The public key can
            encrypt. The private key can decrypt.
          </p>
        ) : (
          <p>Generate a key pair to start.</p>
        )}
      </div>

      <form className="demo-panel" onSubmit={onEncrypt}>
        <div className="demo-field">
          <label htmlFor={ids.message}>Short message</label>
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
          <button type="submit" disabled={busy || !keys}>
            Encrypt with the public key
          </button>
        </p>
      </form>

      <div className="demo-panel">
        <div className="demo-field">
          <label htmlFor={ids.ciphertext}>Ciphertext (Base64)</label>
          <textarea
            id={ids.ciphertext}
            rows={4}
            value={ciphertext}
            onChange={(event) => {
              setCiphertext(event.target.value);
              setPlaintext(null);
              setPublicTry(null);
            }}
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <p>
          <button
            type="button"
            onClick={onDecrypt}
            disabled={busy || !keys || ciphertext.trim() === ''}
          >
            Decrypt with the private key
          </button>{' '}
          <button
            type="button"
            onClick={onTryPublic}
            disabled={busy || !keys || ciphertext.trim() === ''}
          >
            Try decrypting with the public key
          </button>
        </p>
        {plaintext !== null ? (
          <div className="demo-success" role="status">
            <h3>Decrypted with the private key</h3>
            <p className="demo-output">{plaintext === '' ? '(empty)' : plaintext}</p>
          </div>
        ) : null}
        {publicTry ? (
          <p className="demo-error" role="status">
            {publicTry}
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
