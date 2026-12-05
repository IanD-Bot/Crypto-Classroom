import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <>
      <title>Page not found | Crypto Classroom</title>
      <h1>Page not found</h1>
      <p>There is no page at this address.</p>
      <p>
        <Link to="/">Go to the home page</Link>
      </p>
    </>
  );
}
