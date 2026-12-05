import { Link } from 'react-router-dom';
import { HOME_ROUTE, TOPIC_ROUTES } from '../routes';

export function Home() {
  return (
    <>
      <title>{HOME_ROUTE.title}</title>
      <h1>{HOME_ROUTE.title}</h1>
      <p className="lede">
        A free guide to how encryption works, written in plain language first. Each page has an
        optional &quot;Go deeper&quot; section for readers who want the technical detail.
      </p>
      <p className="stub-note">
        This site is still being built. The pages below are in place so you can find your way
        around, and their content is being added one page at a time.
      </p>
      <h2>Topics</h2>
      <ul className="topic-list">
        {TOPIC_ROUTES.map((route) => (
          <li key={route.path}>
            <Link to={route.path}>{route.title}</Link>
            <p>{route.summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
