import { Link } from 'react-router-dom';
import { DemoDisclaimer } from '../components/DemoDisclaimer';
import { DEMOS } from '../lib/demos';
import { SITE_ROUTES } from '../routes';

const TITLE = 'Demo index';

function pageTitle(path: string): string {
  return SITE_ROUTES.find((route) => route.path === path)?.title ?? path;
}

export function Demos() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        There are six short demos. Each one lives on the topic page it belongs to, and each runs
        entirely in your browser: nothing you type is sent anywhere.
      </p>
      <DemoDisclaimer />

      <ol className="demo-index">
        {DEMOS.map((demo) => (
          <li key={demo.number}>
            <h2>
              Demo {demo.number}: {demo.title}
            </h2>
            <p>{demo.description}</p>
            <p>
              <Link to={`${demo.path}#${demo.headingId}`}>Open Demo {demo.number}</Link> on{' '}
              <Link to={demo.path}>{pageTitle(demo.path)}</Link>
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}
