import { Citation } from '../components/Citation';
import { DemoDisclaimer } from '../components/DemoDisclaimer';
import { GoDeeper } from '../components/GoDeeper';

/**
 * Every shared component and form control on one page, so the browser tests can
 * check theme and contrast on all of them. This route exists only in development
 * and in the end-to-end build (see App.tsx). It is not in the production site.
 */
export function StyleGallery() {
  return (
    <>
      <title>Style gallery | Crypto Classroom</title>
      <h1>Style gallery</h1>
      <p>
        Plain text, a <a href="#main">link</a>, and <code>inline code</code>.
      </p>
      <pre>
        <code>const key = await crypto.subtle.generateKey(...);</code>
      </pre>

      <form onSubmit={(event) => event.preventDefault()}>
        <p>
          <label htmlFor="g-text">Text input</label>
          <br />
          <input id="g-text" type="text" placeholder="Type here" />
        </p>
        <p>
          <label htmlFor="g-area">Text area</label>
          <br />
          <textarea id="g-area" rows={3} placeholder="Longer text" />
        </p>
        <p>
          <label htmlFor="g-select">Drop-down</label>
          <br />
          <select id="g-select" defaultValue="aes">
            <option value="aes">AES-GCM</option>
            <option value="rsa">RSA-OAEP</option>
            <option value="ecdsa">ECDSA P-256</option>
          </select>
        </p>
        <p>
          <input id="g-check" type="checkbox" /> <label htmlFor="g-check">Checkbox</label>
        </p>
        <p>
          <input id="g-radio" type="radio" name="g-radio" /> <label htmlFor="g-radio">Radio</label>
        </p>
        <p>
          <label htmlFor="g-range">Slider</label>
          <br />
          <input id="g-range" type="range" min={0} max={10} defaultValue={4} />
        </p>
        <p>
          <label htmlFor="g-progress">Progress</label>
          <br />
          <progress id="g-progress" max={100} value={40} />
        </p>
        <p>
          <button type="submit">Button</button>{' '}
          <button type="button" disabled>
            Disabled
          </button>
        </p>
      </form>

      <h2>Scroll area</h2>
      <div className="scroll-sample" tabIndex={0} role="region" aria-label="Scrollable sample">
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Scrollable line {i + 1}</p>
        ))}
      </div>

      <GoDeeper>
        <p>Technical detail goes here.</p>
        <Citation
          title="Transport Layer Security (TLS) Protocol Version 1.3"
          body="IETF"
          docNumber="RFC 8446"
          year={2018}
          url="https://www.rfc-editor.org/rfc/rfc8446"
        />
      </GoDeeper>

      <DemoDisclaimer />
    </>
  );
}
