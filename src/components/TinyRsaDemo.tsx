import { useEffect, useRef, useState } from 'react';
import { DemoDisclaimer } from './DemoDisclaimer';
import {
  KNOWN_TEACHING_MODULUS,
  bitLength,
  factorTinyModulus,
  formatDecimal,
  generateTinyModulus,
} from '../lib/tinyRsa';

interface DemoResult {
  readonly source: 'known' | 'random';
  readonly n: bigint;
  readonly bitLength: number;
  readonly p: bigint;
  readonly q: bigint;
  readonly elapsedMs: number;
}

export function TinyRsaDemo() {
  const [result, setResult] = useState<DemoResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const workTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (workTimer.current !== undefined) window.clearTimeout(workTimer.current);
    };
  }, []);

  // aria-disabled, not disabled: a disabled button that has focus drops focus to <body>,
  // so the handlers below ignore activation while busy or not ready.
  function run(source: 'known' | 'random') {
    if (busy) return;
    setError(null);
    setBusy(true);
    if (workTimer.current !== undefined) window.clearTimeout(workTimer.current);
    // Defer the work so React can paint the busy status. The previous version
    // set busy and cleared it in the same turn, so the status never appeared.
    workTimer.current = window.setTimeout(() => {
      try {
        const started = performance.now();
        if (source === 'known') {
          const factors = factorTinyModulus(KNOWN_TEACHING_MODULUS);
          setResult({
            source,
            n: KNOWN_TEACHING_MODULUS,
            bitLength: bitLength(KNOWN_TEACHING_MODULUS),
            p: factors.p,
            q: factors.q,
            elapsedMs: performance.now() - started,
          });
        } else {
          const generated = generateTinyModulus();
          const factors = factorTinyModulus(generated.n);
          setResult({
            source,
            n: generated.n,
            bitLength: generated.bitLength,
            p: factors.p,
            q: factors.q,
            elapsedMs: performance.now() - started,
          });
        }
      } catch (err) {
        setResult(null);
        setError(err instanceof Error ? err.message : 'The teaching demo could not finish.');
      } finally {
        setBusy(false);
        workTimer.current = undefined;
      }
    }, 0);
  }

  return (
    <section className="demo" aria-labelledby="demo-4-heading">
      <h2 id="demo-4-heading">Demo: factor a tiny teaching modulus</h2>
      <DemoDisclaimer />
      <p>
        Real RSA keys are hundreds or thousands of bits long. This demo uses teaching sizes only: a
        few tens of bits, small enough to factor in about a second in this browser. The code is a
        simple teaching aid, not the Web Crypto API, and it must not be reused for real secrets. A
        longer key is not just a little harder to factor; the work grows very quickly, which is why
        the estimate table below does not treat 2048 bits as &quot;twice&quot; 1024.
      </p>
      <div className="demo-panel">
        <p>
          <button type="button" onClick={() => run('known')} aria-disabled={busy || undefined}>
            Factor the known teaching modulus
          </button>{' '}
          <button type="button" onClick={() => run('random')} aria-disabled={busy || undefined}>
            Generate and factor a random tiny modulus
          </button>
        </p>
        {busy ? (
          <p role="status">Factoring the teaching modulus…</p>
        ) : result ? (
          <div className="demo-success" role="status">
            <h3>
              {result.source === 'known'
                ? 'The known teaching modulus factored'
                : 'A random tiny teaching modulus factored'}
            </h3>
            <dl className="packed-breakdown">
              <dt>Modulus n ({result.bitLength} bits)</dt>
              <dd>
                <code>{formatDecimal(result.n)}</code>
              </dd>
              <dt>Prime p</dt>
              <dd>
                <code>{formatDecimal(result.p)}</code>
              </dd>
              <dt>Prime q</dt>
              <dd>
                <code>{formatDecimal(result.q)}</code>
              </dd>
              <dt>Check</dt>
              <dd>
                p × q equals n. This took {result.elapsedMs.toFixed(1)} milliseconds in this
                browser.
              </dd>
            </dl>
          </div>
        ) : (
          <p>
            The known teaching modulus is a {bitLength(KNOWN_TEACHING_MODULUS)}-bit n ={' '}
            {formatDecimal(KNOWN_TEACHING_MODULUS)}. Its two prime factors are not shown until you
            factor it.
          </p>
        )}
        {error ? (
          <p className="demo-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
