import { Link } from 'react-router-dom';
import { GLOSSARY, glossaryId } from '../lib/glossary';
import { SITE_ROUTES } from '../routes';

function topicTitle(path: string): string {
  return SITE_ROUTES.find((route) => route.path === path)?.title ?? path;
}

/** The glossary as a description list, with a link back to each topic page. */
export function Glossary() {
  return (
    <dl className="glossary">
      {GLOSSARY.map((entry) => (
        <div key={entry.term} className="glossary-entry">
          <dt id={glossaryId(entry.term)}>{entry.term}</dt>
          <dd>
            <span>{entry.definition}</span>{' '}
            <span className="glossary-see">
              Read more:{' '}
              {entry.see.map((path, index) => (
                <span key={path}>
                  {index > 0 ? ', ' : ''}
                  <Link to={path}>{topicTitle(path)}</Link>
                </span>
              ))}
              .
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
