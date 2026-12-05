import { Link } from 'react-router-dom';
import { CitationList } from '../components/Citation';
import { Glossary } from '../components/Glossary';
import { PRACTICES_SOURCES } from '../sources';

const TITLE = 'Good practices and glossary';

export function Practices() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        Knowing how encryption works does not make it safe to build your own. This page collects the
        habits that matter most when real data is at stake, and ends with a glossary of the terms
        used across the site. The demos on this site are for learning; they are not a model to copy
        into a real system.
      </p>

      <h2>Never roll your own crypto for real systems</h2>
      <p>
        “Rolling your own” means inventing an encryption algorithm, or putting standard pieces
        together in a new way, and then trusting it. OWASP’s Cryptographic Storage Cheat Sheet is
        blunt about inventing algorithms: under “Custom Algorithms” it says, “Don’t do this.” MDN’s
        guidance for the browser’s cryptography functions is gentler but points the same way: learn
        and experiment, but do not claim your work is secure until someone knowledgeable has
        thoroughly reviewed it.
      </p>
      <p>
        The reason is that a design can look fine and still fail in ways its author cannot see.
        Standard algorithms have been examined in public by many people for years, and that scrutiny
        is much of what makes them worth trusting. The{' '}
        <Link to="/ml-dsa">post-quantum standards</Link> were chosen the same way, through a public
        process rather than a secret one.
      </p>

      <h2>Use well-reviewed libraries and high-level APIs</h2>
      <p>
        When you do need encryption in a real system, use a maintained, well-reviewed library, and
        prefer its high-level interface: one that lets you say “encrypt this message with this key”
        and makes the choices that are easy to get wrong for you. OWASP’s cheat sheet lists the
        quality of the available libraries as something to weigh when choosing an algorithm. It also
        says that details such as generating secure initialization vectors for block-cipher modes
        should be handled automatically by the library, and for RSA encryption it says to use a
        maintained library’s RSAES-OAEP implementation, not to use RSA without a padding scheme.
      </p>
      <p>
        The browser’s Web Crypto API is a good example of the other kind. MDN describes it as a set
        of low-level primitives, says it is very easy to misuse them, and notes that the pitfalls
        can be subtle. The demos on this site call it directly because they exist to show the
        individual steps. That is one more reason they are for learning only. See{' '}
        <Link to="/demos">the demo index</Link>.
      </p>

      <h2>Key management and storage matter as much as the algorithm</h2>
      <p>
        An excellent algorithm protects nothing if the key is easy to guess, is stored next to the
        data it protects, or is never changed. MDN’s warning about Web Crypto says that, even when
        the basic functions are used correctly, secure key management and overall system design are
        extremely hard to get right. NIST’s SP 800-57 Part 1 is the general U.S. guidance on
        managing cryptographic keys.
      </p>
      <p>OWASP’s cheat sheet turns this into concrete habits:</p>
      <ul>
        <li>
          Have tested processes for the whole life of a key: generating and storing it, distributing
          it, deploying it, and rotating and retiring it.
        </li>
        <li>
          Generate keys with a cryptographically secure function. Do not base a key on common words
          or phrases, or on characters typed at random on a keyboard.
        </li>
        <li>
          Where you can, keep keys in a dedicated key or secrets management system, which many cloud
          environments offer.
        </li>
        <li>
          Encrypt stored data with a data-encryption key, and protect that key with a separate
          key-encryption key. OWASP says this is only effective if the key-encryption key is stored
          separately from the data-encryption key.
        </li>
      </ul>

      <h2>Randomness must come from a cryptographic generator</h2>
      <p>
        Keys, nonces, and salts must be unpredictable. An ordinary pseudo-random generator is fast
        and fine for shuffling a page, but an attacker may be able to guess its output. OWASP says
        such generators must not be used for anything security critical. In JavaScript,{' '}
        <code>Math.random()</code> is one of them: MDN says it does not provide cryptographically
        secure random numbers and should not be used for anything related to security, and points to
        the Web Crypto API instead.
      </p>
      <p>
        In the browser, take random values from <code>crypto.getRandomValues()</code>, which MDN
        describes as returning cryptographically strong random values, or let{' '}
        <code>generateKey()</code> make the key, which MDN recommends for key generation. The W3C
        specification says implementations should use well-established cryptographic generators
        seeded with high-quality entropy, such as an operating system source. NIST SP 800-90A Rev. 1
        specifies mechanisms for generating random bits with deterministic random bit generators.
      </p>
      <p>
        The demos here follow this rule: salts, nonces, and the tiny-prime candidates come from{' '}
        <code>crypto.getRandomValues()</code>, the RSA and ECDSA key pairs come from{' '}
        <code>generateKey()</code>, and nothing uses <code>Math.random()</code>. For a cautionary
        story about a generator whose constants nobody could explain, see the Dual_EC_DRBG section
        on <Link to="/ml-dsa">the ML-DSA page</Link>.
      </p>

      <h2>End-to-end, in transit, and at rest</h2>
      <p>
        “Encrypted” can mean three different things, and each protects a different part of the
        journey. Ask which one you have, and what it leaves exposed.
      </p>

      <h3>Encryption in transit</h3>
      <p>
        <strong>What it protects.</strong> Data while it moves across a network. TLS, the protocol
        behind HTTPS, is designed to prevent eavesdropping, tampering, and message forgery between
        the two ends of a connection (RFC 9846). See <Link to="/tls">the TLS page</Link>.
      </p>
      <p>
        <strong>What it does not.</strong> The server at the far end decrypts the data, so it sees
        the plaintext, and what happens to the data after that is outside the protection of the
        connection. RFC 4949 describes a virtual private network as a restricted-use network built
        over a public one, often by using encryption at hosts or gateways. That protects the legs
        the VPN covers. It does not by itself make a message end to end, which RFC 4949 defines,
        below, as staying encrypted until it reaches its intended final destination.
      </p>

      <h3>Encryption at rest</h3>
      <p>
        <strong>What it protects.</strong> Stored data, such as a disk, a database, or a file. OWASP
        notes that encryption can be applied at the application, database, file-system, or hardware
        level, and that which level is right depends on who you are protecting the data from.
      </p>
      <p>
        <strong>What it does not.</strong> OWASP’s own example: encryption at the hardware level is
        effective against physical theft of a server, but gives no protection if an attacker
        compromises the server remotely. It also does not protect data from anyone who legitimately
        holds the key, or from a flaw in the application that asks for the data to be decrypted.
        OWASP adds that systems should still be secure if the cryptographic controls fail, with
        strong access control around the data.
      </p>

      <h3>End-to-end encryption</h3>
      <p>
        <strong>What it protects.</strong> The content of a message from the sender to the intended
        recipient. RFC 4949 defines it as encrypting data when it leaves its source, keeping it
        encrypted while it passes through any intermediate computers, and decrypting it only when it
        arrives at the intended final destination.
      </p>
      <p>
        <strong>What it does not.</strong> The two ends themselves. Anyone who controls the sender’s
        or the recipient’s device can read the message there, and the scheme only works if each side
        holds the right key for the right person.
      </p>
      <p>
        The three are not rivals. A service might use TLS between your device and its servers,
        encrypt what it stores, and, if it offers it, also encrypt messages end to end so that its
        own servers never see the plaintext. Which combination is enough depends on what you are
        protecting and from whom.
      </p>

      <h2 id="glossary">Glossary</h2>
      <p>
        These are the terms the topic pages use, each in a sentence or two, with a link back to the
        page that explains it.
      </p>
      <Glossary />

      <CitationList sources={PRACTICES_SOURCES} />
    </>
  );
}
