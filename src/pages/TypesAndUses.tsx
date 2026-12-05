import { CitationList } from '../components/Citation';
import { AesGcmPasswordDemo } from '../components/AesGcmPasswordDemo';
import { GoDeeper } from '../components/GoDeeper';
import { DEMO_PBKDF2_ITERATIONS } from '../lib/aesGcmPassword';
import { TYPES_AND_USES_SOURCES } from '../sources';

const TITLE = 'Where it is used, and the types';
const SHA256_EXAMPLE = '170684987e2ca4247af506465984a3e4eef6d08e5c8d3026d0d33aa94e0f02d7';

export function TypesAndUses() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        Encryption is not only for specialists. It already sits under everyday tools: websites,
        phones, disks, messages, some email, virtual private networks, and some identity documents.
        The same few ideas show up in all of those places: a shared secret key, a public and private
        key pair, or a hash, which is not encryption at all.
      </p>

      <h2>Where you already meet it</h2>
      <ul>
        <li>
          <strong>Websites.</strong> When a site is served over HTTPS, the connection is protected
          by TLS, currently TLS 1.3 in the IETF standard (RFC 9846, which obsoletes RFC 8446).
          Encryption is what keeps the page and the data you send from being readable to someone who
          only sees the traffic on the path.
        </li>
        <li>
          <strong>Phones and disks.</strong> Many phones and computers can encrypt stored files or
          the whole disk. The data at rest is unreadable without the key, which is often unlocked
          when you sign in. NIST describes full disk, volume, and file or folder encryption for end
          user devices in SP 800-111.
        </li>
        <li>
          <strong>Messaging.</strong> Many messaging apps encrypt data as it travels. Some also
          encrypt end to end, so the service that carries the message cannot read it. RFC 4949
          defines end-to-end encryption as keeping data encrypted from its source until it reaches
          its intended final destination. The next pages explain the public and private keys that
          those designs often use.
        </li>
        <li>
          <strong>Email.</strong> Ordinary email is often not encrypted end to end. There is a
          standard for encrypting and signing mail, S/MIME (RFC 8551), and other tools exist, but
          they are optional and not used for every message.
        </li>
        <li>
          <strong>Virtual private networks (VPNs).</strong> RFC 4949 describes a VPN as a
          restricted-use network built over a public one, often by using encryption at hosts or
          gateways. Where it does, traffic between those two points is not readable as cleartext. It
          does not, by itself, encrypt a message all the way to its final recipient.
        </li>
        <li>
          <strong>Identity documents.</strong> Some electronic identity documents, including many
          passports with a chip, use cryptography. ICAO Doc 9303 Part 11 specifies protocols that
          prevent skimming of the chip, prevent eavesdropping between the chip and a reader, and let
          a reader check that the stored data is authentic.
        </li>
      </ul>

      <h2>The main types</h2>
      <figure className="diagram">
        <figcaption>Symmetric encryption, public-key encryption, and hashing compared</figcaption>
        <div className="type-grid" role="list">
          <div className="diagram-card" role="listitem">
            <p className="diagram-card-title">Symmetric</p>
            <p className="diagram-card-body">
              The same secret key locks and unlocks. Used for most bulk encryption, including AES.
            </p>
          </div>
          <div className="diagram-card" role="listitem">
            <p className="diagram-card-title">Asymmetric</p>
            <p className="diagram-card-body">
              A public key and a private key work as a pair. One encrypts or signs; the other
              decrypts or verifies.
            </p>
          </div>
          <div className="diagram-card" role="listitem">
            <p className="diagram-card-title">Hashing</p>
            <p className="diagram-card-body">
              A fingerprint of the data. It is not a lock, and you cannot decrypt a hash to get the
              message back.
            </p>
          </div>
        </div>
      </figure>

      <h3>Symmetric encryption</h3>
      <p>
        In symmetric encryption, the same secret key is used to encrypt and to decrypt. NIST calls
        these symmetric-key, or secret-key, algorithms: the key is “symmetric” because it is used
        for an operation and its inverse (SP 800-57 Part 1, section 4.2). AES, specified in FIPS
        197, is the usual example. Symmetric encryption is efficient, so it is what usually protects
        the bulk of a message or a file. The hard part is getting that same key to everyone who
        needs it, and to no one else.
      </p>

      <h3>Asymmetric, or public-key, encryption</h3>
      <p>
        Asymmetric algorithms use a related key pair: a public key, which can be shared, and a
        private key, which stays secret (SP 800-57 Part 1, section 4.3). Data encrypted with the
        public key can be decrypted only with the private key. The private key can also sign data,
        and anyone with the public key can check the signature. The next topic looks at both
        directions in more detail. Real systems often use public-key cryptography to set up a
        symmetric key, then use symmetric encryption for the actual message.
      </p>

      <h3>Hashing is not encryption</h3>
      <p>
        A cryptographic hash function takes data of any length and produces a short, fixed-length
        fingerprint, often called a digest. NIST’s approved hash functions do not need a key for
        that basic operation (SP 800-57 Part 1, section 4.1). The Secure Hash Standard specifies
        SHA-256 and related algorithms, and describes digests as a way to detect whether a message
        has been changed (FIPS 180-4).
      </p>
      <p>
        That is a different job from encryption. Encryption hides a message so that only someone
        with the key can read it, and decryption returns the original message. A hash is not
        designed to be reversed. If you see only the digest, you should not be able to recover the
        message. The same message always produces the same digest (for a given unkeyed hash
        algorithm), so a hash does not hide the message the way a lock does: anyone who already has
        a guess can hash it and compare.
      </p>
      <p>
        For a concrete example, the SHA-256 digest of the ASCII text &quot;Meet me at noon&quot; is{' '}
        <code className="hash-example">{SHA256_EXAMPLE}</code>. Changing even one character produces
        a different digest. You cannot turn that string of hex digits back into the sentence. Hash
        functions are building blocks for signatures, for checking integrity, and for other tools.
        They are not a substitute for encryption.
      </p>

      <h2>Authenticated encryption</h2>
      <p>
        Hiding a message is not the same as being able to tell whether it was changed. AES-GCM is a
        way of using AES that does both: it encrypts the message and produces a tag that detects
        modification. NIST specifies GCM as a mode for authenticated encryption with associated data
        (SP 800-38D). The demo below uses AES-GCM, so a wrong password, or a change to the packed
        value, fails clearly instead of showing garbage text.
      </p>

      <AesGcmPasswordDemo />

      <GoDeeper>
        <h3>AEAD, in a little more detail</h3>
        <p>
          Authenticated Encryption with Associated Data, or AEAD, is a standard interface for
          algorithms that protect both confidentiality and authenticity (RFC 5116). Encryption takes
          a key, a nonce, the plaintext, and optional associated data. The associated data is
          authenticated but not encrypted: a header can be checked for tampering without being
          hidden. Decryption returns the plaintext only if the authenticity check succeeds;
          otherwise it fails.
        </p>
        <p>
          GCM is one such algorithm, built on a block cipher such as AES. The nonce, also called the
          IV, must not be reused with the same key (SP 800-38D). This demo draws a fresh 12-byte
          nonce, the length recommended in that publication, for every encryption. NIST announced a
          revision of SP 800-38D in 2024; as of December 2026 the current final is still the 2007
          recommendation.
        </p>

        <h3>How the password becomes a key</h3>
        <p>
          A password is not an AES key. PBKDF2, specified in PKCS #5 (RFC 8018) and in NIST SP
          800-132, derives a key from a password, a salt, and an iteration count. The salt is a
          random value; SP 800-132 requires at least 128 bits of random salt, and this demo uses 16
          bytes. The salt means that two people who choose the same password still get different
          keys, and it makes precomputed tables much harder to use. The iteration count slows down
          each guess. SP 800-132 says the count should be selected as large as possible, and in 2010
          it recommended a minimum of 1,000. That 2010 minimum is dated. NIST announced a revision
          of SP 800-132 in May 2023; as of December 2026 the 2010 publication is still the current
          final. Current OWASP password-storage guidance, checked in December 2026, recommends
          Argon2id, with a minimum of 19 MiB of memory, an iteration count of 2, and 1 degree of
          parallelism. When PBKDF2 with HMAC-SHA-256 is used, that guidance recommends 600,000
          iterations. This demo's count of {DEMO_PBKDF2_ITERATIONS.toLocaleString('en-US')} is only
          a teaching default, not a recommendation for real systems.
        </p>
        <p>
          The packed value stores the version, the iteration count, the salt, the nonce, and the
          ciphertext (including the GCM tag), as five fields separated by periods, with the binary
          fields in Base64 (RFC 4648). Decryption reads the salt and the iteration count back out of
          that value. If either one is wrong, PBKDF2 produces the wrong key, GCM’s authenticity
          check fails, and the demo reports that the password is wrong or the packed value was
          changed. It does not show a garbled message.
        </p>
      </GoDeeper>

      <CitationList sources={TYPES_AND_USES_SOURCES} />
    </>
  );
}
