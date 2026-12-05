/**
 * Required on every demo. It says, in plain words, that the demo is for
 * learning, runs in the browser, and must not protect real secrets.
 */
export function DemoDisclaimer() {
  return (
    <aside className="demo-disclaimer" aria-label="Demo disclaimer">
      <p>
        <strong>For learning only.</strong> This demo runs in your browser. Do not use it to protect
        real secrets, and do not type real passwords, keys, or private messages into it.
      </p>
    </aside>
  );
}
