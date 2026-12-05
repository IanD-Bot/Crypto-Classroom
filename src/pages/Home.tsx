import { Link } from 'react-router-dom';
import { LockingIllustration } from '../components/FlowDiagram';
import { HOME_ROUTE, TOPIC_ROUTES } from '../routes';

export function Home() {
  return (
    <>
      <title>{HOME_ROUTE.title}</title>
      <h1>{HOME_ROUTE.title}</h1>
      <p className="lede">
        A free guide to how encryption works, written in plain language first. You do not need a
        technical background to follow the main text. Each topic page has an optional &quot;Go
        deeper&quot; section if you want more detail.
      </p>

      <LockingIllustration />

      <p>
        Encryption is a way of locking a message so that only someone with the right key can open
        it. The rest of this site explains that idea carefully: what a key is, where encryption
        shows up in ordinary life, how public and private keys work, and what is changing as we move
        to post-quantum cryptography.
      </p>

      <h2>How to use this site</h2>
      <p>
        Start with the main text on each page. Open <strong>Go deeper</strong> only if you want the
        technical detail; you can skip those sections and still follow the story. Where a page makes
        a technical claim, you will find sources at the bottom, and every source is a link you can
        follow.
      </p>
      <p>
        Some pages have short demos that run in your browser. They are for learning. Do not use them
        to protect real secrets. The <Link to="/demos">demo index</Link> lists all six.
      </p>

      <h2>Start here</h2>
      <p>
        <Link to="/how-encryption-works">How encryption works</Link> walks through plaintext, a key,
        ciphertext, and decryption, and explains why encoding or scrambling text is not encryption.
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
      <p className="home-note">
        Every topic is written. If you find a mistake, see{' '}
        <Link to="/about">About and sources</Link> for how to report it, and for the full list of
        sources.
      </p>
    </>
  );
}
