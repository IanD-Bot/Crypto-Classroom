import { Link } from 'react-router-dom';
import { TOPIC_ROUTES } from '../routes';

export function NotFound() {
  return (
    <>
      <title>Page not found | Crypto Classroom</title>
      <meta name="robots" content="noindex" />
      <h1>Page not found</h1>
      <p>
        There is no page at this address. It may have moved, or the link may have a typo. Here are
        the pages on this site:
      </p>
      <ul>
        <li>
          <Link to="/">Home</Link>
        </li>
        {TOPIC_ROUTES.map((route) => (
          <li key={route.path}>
            <Link to={route.path}>{route.title}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
