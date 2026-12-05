import { CitationList } from '../components/Citation';
import { GoDeeper } from '../components/GoDeeper';
import { HarvestNowDemo } from '../components/HarvestNowDemo';
import { POST_QUANTUM_SOURCES } from '../sources';

const TITLE = 'Post-quantum cryptography';

export function PostQuantum() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        A large quantum computer of a certain kind could break the public-key systems that protect
        much of today’s internet. Symmetric cryptography, such as AES, is affected much less. Nobody
        can say in what year such a machine will exist, but an attacker can already copy ciphertext
        today and wait. That risk is called harvest now, decrypt later, and it is why the transition
        to post-quantum cryptography is already underway. The next page covers the new signature and
        key-encapsulation standards themselves.
      </p>

      <h2>Shor’s algorithm, in plain language</h2>
      <p>
        In the 1990s, Peter Shor described algorithms that a large enough quantum computer could use
        to factor large integers and to compute discrete logarithms in a practical amount of time.
        Those two problems are what make today’s widely used public-key systems hard for ordinary
        computers. RSA, Diffie–Hellman, and elliptic-curve schemes all rest on them. If a
        cryptanalytically relevant quantum computer — a machine able to run such an attack on real
        public-key sizes — were built, those public-key systems would no longer be safe.
      </p>
      <p>
        Symmetric algorithms are a different case. NIST’s October 2026 transition report says the
        existing approved symmetric standards, including AES, are significantly less vulnerable to
        known quantum attacks than today’s public-key standards, and that NIST does not expect to
        replace those symmetric standards as part of the post-quantum migration. A few older
        symmetric standards at the 112-bit security level are already scheduled to be disallowed in
        2030. This page does not claim that every AES-128 deployment must move to a longer key; that
        would go beyond what NIST currently says.
      </p>

      <h2>Harvest now, decrypt later</h2>
      <p>
        An attacker does not have to wait for a quantum computer before doing any harm. They can
        record encrypted traffic or stored ciphertext today, keep the copy, and try to decrypt it
        later if a suitable quantum computer appears. NIST, CISA, and NSA all describe this “harvest
        now, decrypt later” threat. It applies especially to data protected by a quantum-vulnerable
        key exchange, because a later break of the key exchange can reveal the symmetric keys that
        were agreed in that session.
      </p>
      <p>
        The risk depends on how long the secret must stay secret. A short-lived message may already
        be less sensitive by the time a future machine exists. Health records, financial records,
        and government or corporate secrets often need to stay private for many years. For those
        long-lived secrets, ciphertext copied today could still be valuable later.
      </p>

      <h2>Nobody can give a certain year</h2>
      <p>
        NIST’s public explainer, last updated 27 February 2026, says no one knows when a quantum
        computer powerful enough to threaten current encryption will appear, and that experts’
        estimates range from a few years to a few decades. The same page notes that it is not
        possible to predict exactly when — or even if — that will happen. This page does not pick a
        date, and it does not treat any single “Q-day” year as fact.
      </p>
      <p>
        Official migration dates are not a forecast of that machine either. NIST IR 8547 describes
        U.S. federal planning targets. It cites Executive Order 14412 and OMB Memorandum M-26-15,
        which require federal high value assets and high impact systems (outside national security
        systems) to adopt post-quantum key establishment by 31 December 2030 and post-quantum
        digital signatures by 31 December 2031. Those two dates are federal policy, not NIST’s.
        NIST’s own plan is to deprecate quantum-vulnerable public-key cryptography after 2030 and
        disallow it under NIST standards after 2035. All of these are transition deadlines, not a
        claim that a cryptanalytically relevant quantum computer will arrive in one of those years.
        NIST also says no such computer currently threatens today’s security levels, and that the
        transition is starting before one has been built.
      </p>

      <h2>What this means for people, and for the world</h2>
      <p>
        For an ordinary visitor, the practical worry is information that should stay private for a
        long time: messages, health and financial records, and other personal or workplace secrets
        that travel over today’s public-key protections. For governments and companies, the same
        problem applies to secrets that must remain confidential for decades. The world will not
        flip a single switch. NIST says earlier cryptographic transitions have often taken 10 to 20
        years to work through products and infrastructure, and that this one will be a long
        coexistence of older algorithms and their replacements, not an overnight cutover.
      </p>

      <HarvestNowDemo />

      <GoDeeper>
        <h2>Mosca’s theorem, without invented numbers</h2>
        <p>
          Michele Mosca laid out this comparison in “Cybersecurity in an era with quantum computers:
          will we be ready?”, which appeared as an IACR ePrint preprint in 2015 and in IEEE Security
          &amp; Privacy in 2018. NIST IR 8547 presents it as a planning comparison: if X is how many
          years the data must stay secure, and Y is how long the transition will take, organizations
          need to start moving before X + Y exceeds Z, the expected time until a cryptanalytically
          relevant quantum computer is built. This page does not invent a value for Y or for Z. The
          demo lets you choose only X, the secrecy period, and it leaves Z unmarked because no one
          knows that year.
        </p>
        <p>
          IR 8547 describes the harvest-now threat in terms of encrypted data and key establishment,
          and says the algorithm used for authentication may be transitioned at a different time.
          This page’s own explanation, not NIST’s wording: a signature protects authenticity rather
          than secrecy, so there is nothing for an attacker to decrypt later, though migrating
          signatures is still urgent for other reasons. The harvest-now risk that the demo
          illustrates is about confidentiality, especially key exchange. The next page covers the
          standardized replacements: ML-KEM, ML-DSA, and SLH-DSA.
        </p>
      </GoDeeper>

      <CitationList sources={POST_QUANTUM_SOURCES} />
    </>
  );
}
