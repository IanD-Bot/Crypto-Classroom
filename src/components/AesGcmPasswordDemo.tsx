import { useId, useState, type FormEvent } from 'react';
import { DemoDisclaimer } from './DemoDisclaimer';
import {
  DEMO_PBKDF2_ITERATIONS,
  DecryptFailedError,
  PackedValueError,
  decryptWithPassword,
  encryptWithPassword,
  unpack,
} from '../lib/aesGcmPassword';

function formatBytes(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(' ');
}

export function AesGcmPasswordDemo() {
  const ids = {
    message: useId(),
    password: useId(),
    packed: useId(),
    decryptPassword: useId(),
  };
  const [message, setMessage] = useState('Meet me at noon');
  const [password, setPassword] = useState('');
  const [packed, setPacked] = useState('');
  const [decryptPassword, setDecryptPassword] = useState('');
  const [plaintext, setPlaintext] = useState<string | null>(null);
  const [encryptError, setEncryptError] = useState<string | null>(null);
  const [decryptError, setDecryptError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const parts = (() => {
    try {
      return packed ? unpack(packed) : null;
    } catch {
      return null;
    }
  })();

  // aria-disabled, not disabled: a disabled button that has focus drops focus to <body>,
  // so the handlers below ignore activation while busy or not ready.
  async function onEncrypt(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setEncryptError(null);
    setDecryptError(null);
    setPlaintext(null);
    setBusy(true);
    try {
      const next = await encryptWithPassword(message, password);
      setPacked(next);
      setDecryptPassword(password);
    } catch (error) {
      setPacked('');
      setEncryptError(error instanceof Error ? error.message : 'Encryption failed.');
    } finally {
      setBusy(false);
    }
  }

  async function onDecrypt(event: FormEvent) {
    event.preventDefault();
    if (busy || packed.trim() === '') return;
    setDecryptError(null);
    setPlaintext(null);
    setBusy(true);
    try {
      setPlaintext(await decryptWithPassword(packed, decryptPassword));
    } catch (error) {
      if (error instanceof DecryptFailedError || error instanceof PackedValueError) {
        setDecryptError(error.message);
      } else {
        setDecryptError('Decryption failed.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="demo" aria-labelledby="demo-1-heading">
      <h2 id="demo-1-heading">Demo: encrypt and decrypt with a password</h2>
      <DemoDisclaimer />
      <p>
        Type a short message and a password. The demo derives an AES-GCM key from the password with
        PBKDF2, encrypts the message in your browser, and packs the salt, the iteration count, the
        nonce, and the ciphertext into one value. You need all of those parts, plus the same
        password, to decrypt. This uses the Web Crypto API. It is for learning, not for real
        secrets.
      </p>

      <form className="demo-panel" onSubmit={onEncrypt}>
        <div className="demo-field">
          <label htmlFor={ids.message}>Message</label>
          <textarea
            id={ids.message}
            rows={3}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="demo-field">
          <label htmlFor={ids.password}>Password</label>
          <input
            id={ids.password}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
          />
        </div>
        <p>
          <button type="submit" aria-disabled={busy || undefined}>
            Encrypt
          </button>
        </p>
        {encryptError ? (
          <p className="demo-error" role="alert">
            {encryptError}
          </p>
        ) : null}
      </form>

      <div className="demo-panel">
        <div className="demo-field">
          <label htmlFor={ids.packed}>Packed value</label>
          <textarea
            id={ids.packed}
            rows={4}
            value={packed}
            onChange={(event) => {
              setPacked(event.target.value);
              setPlaintext(null);
              setDecryptError(null);
            }}
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        {parts ? (
          <div className="packed-breakdown">
            <h3>What is in the packed value</h3>
            <p>
              The format is{' '}
              <code>cc1.&lt;iterations&gt;.&lt;salt&gt;.&lt;nonce&gt;.&lt;ciphertext&gt;</code>,
              with the last three fields in Base64. Decryption reads the iteration count and the
              salt from this value; if either is wrong, the derived key will not match and
              decryption fails.
            </p>
            <dl>
              <dt>Version</dt>
              <dd>
                <code>{parts.version}</code>
              </dd>
              <dt>PBKDF2 iteration count</dt>
              <dd>
                <code>{parts.iterations.toLocaleString('en-US')}</code>
                {parts.iterations === DEMO_PBKDF2_ITERATIONS
                  ? " (this demo's teaching default)"
                  : null}
              </dd>
              <dt>Salt ({parts.salt.byteLength} bytes)</dt>
              <dd>
                <code>{formatBytes(parts.salt)}</code>
              </dd>
              <dt>Nonce, also called the IV ({parts.iv.byteLength} bytes)</dt>
              <dd>
                <code>{formatBytes(parts.iv)}</code>
              </dd>
              <dt>Ciphertext and GCM tag ({parts.ciphertext.byteLength} bytes)</dt>
              <dd>
                <code>{formatBytes(parts.ciphertext)}</code>
              </dd>
            </dl>
          </div>
        ) : null}
      </div>

      <form className="demo-panel" onSubmit={onDecrypt}>
        <div className="demo-field">
          <label htmlFor={ids.decryptPassword}>Password to decrypt</label>
          <input
            id={ids.decryptPassword}
            type="password"
            value={decryptPassword}
            onChange={(event) => setDecryptPassword(event.target.value)}
            autoComplete="new-password"
          />
        </div>
        <p>
          <button type="submit" aria-disabled={busy || packed.trim() === '' || undefined}>
            Decrypt
          </button>
        </p>
        {decryptError ? (
          <p className="demo-error" role="alert">
            {decryptError}
          </p>
        ) : null}
        {plaintext !== null ? (
          <div className="demo-success" role="status">
            <h3>Decrypted message</h3>
            <p className="demo-output">{plaintext === '' ? '(empty)' : plaintext}</p>
          </div>
        ) : null}
      </form>
    </section>
  );
}
