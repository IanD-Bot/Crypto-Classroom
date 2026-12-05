import { CitationList } from '../components/Citation';
import { PublicPrivateDirectionsIllustration } from '../components/FlowDiagram';
import { EcdsaDemo } from '../components/EcdsaDemo';
import { GoDeeper } from '../components/GoDeeper';
import { RsaOaepDemo } from '../components/RsaOaepDemo';
import { RSA_OAEP_MAX_MESSAGE_BYTES, RSA_MODULUS_BITS } from '../lib/rsaOaep';
import { PUBLIC_AND_PRIVATE_KEYS_SOURCES } from '../sources';

const TITLE = 'Public and private keys';

export function PublicAndPrivateKeys() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        A public-key pair is two related keys that do different jobs. One key can be shared. The
        other must stay secret. Used one way, the pair hides a message so that only the owner of the
        private key can open it. Used the other way, the pair lets the owner of the private key sign
        a message so that anyone with the public key can check that it has not been changed and that
        it came from the holder of that private key.
      </p>

      <PublicPrivateDirectionsIllustration />

      <h2>What a key pair is</h2>
      <p>
        In ordinary (symmetric) encryption, the same secret key locks and unlocks. A public-key, or
        asymmetric, algorithm uses a related pair instead: a public key, which can be shared, and a
        private key, which stays secret (NIST SP 800-57 Part 1, section 4.3). The two keys are
        generated together. You cannot usefully invent one of them later and expect it to match the
        other.
      </p>
      <p>
        The public key does not have to be hidden, but it does have to be the right key for the
        person you mean to reach. A later page covers certificates, which are one way of checking
        that. This page focuses on what the two keys do.
      </p>

      <h2>Encrypt with the public key, decrypt with the private key</h2>
      <p>
        To hide a short message for one recipient, you encrypt it with that recipient&apos;s public
        key. Only the matching private key can decrypt it. Someone who has the public key can create
        ciphertext, but cannot turn it back into the message. That is the opposite of symmetric
        encryption, where the same key does both jobs.
      </p>
      <p>
        RSA-OAEP is one standard way to do this. PKCS #1 defines RSAES-OAEP, an encryption scheme
        that uses Optimal Asymmetric Encryption Padding, and says it is the RSA encryption scheme
        that new applications should support (RFC 8017). NIST SP 800-56B specifies RSA-OAEP for
        transporting secret keying material; that publication was reaffirmed as current in January
        2026. The first demo below generates an RSA-OAEP key pair and walks through encrypting and
        decrypting, including an attempt to decrypt with the public key.
      </p>

      <RsaOaepDemo />

      <h2>Sign with the private key, verify with the public key</h2>
      <p>
        Signing goes in the other direction. The holder of the private key produces a signature over
        a message. Anyone who has the matching public key can check that signature. If the check
        succeeds, the message has not been changed since it was signed, and it was signed by someone
        who holds that private key. If even one character of the message is changed, the check
        should fail.
      </p>
      <p>
        This is not encryption. Verification does not &quot;decrypt the signature&quot; to reveal a
        hidden message. The message is usually sent in the clear, alongside the signature. The
        public key is used to verify, not to open a ciphertext.
      </p>
      <p>
        The second demo uses ECDSA with the P-256 curve, as specified in the Digital Signature
        Standard (FIPS 186-5). Recommended elliptic curves for that algorithm, including P-256, are
        in NIST SP 800-186. The demo signs and verifies in your browser, then lets you change one
        character of the message to see the check fail. The signature the demo shows is the raw
        concatenation of the r and s values (r||s), not a DER-encoded signature. RSA-PSS, the usual
        RSA signature scheme, is described in &quot;Go deeper.&quot;
      </p>

      <EcdsaDemo />

      <GoDeeper>
        <h3>Padding: OAEP and PSS</h3>
        <p>
          Raw RSA, meaning the mathematical operation alone, is not safe to use on ordinary
          messages. PKCS #1 defines padding schemes that prepare the data first (RFC 8017).
          RSAES-OAEP is the encryption padding used in the first demo. RSASSA-PSS is a signature
          scheme with appendix (the signature is sent alongside the message). FIPS 186-5 approves
          RSA signatures as specified in RFC 8017, including RSASSA-PSS, and also approves
          RSASSA-PKCS1-v1.5 with extra constraints. For new RSA signatures, PSS is the scheme
          usually recommended in that RFC.
        </p>

        <h3>Why you do not encrypt a large file directly with RSA</h3>
        <p>
          RSA-OAEP can only encrypt a short payload. RFC 8017 limits the message to <em>k</em> − 2
          <em>hLen</em> − 2 bytes, where <em>k</em> is the length of the RSA modulus in bytes and{' '}
          <em>hLen</em> is the length of the hash output. For the {RSA_MODULUS_BITS}-bit key and
          SHA-256 used in the demo, that limit is {RSA_OAEP_MAX_MESSAGE_BYTES} bytes. A large file
          will not fit. RSA is also much slower than a symmetric cipher such as AES for bulk data.
        </p>
        <p>
          The usual design is hybrid: pick a fresh symmetric key, encrypt the file with that key
          (for example with AES-GCM), and encrypt only the short symmetric key with RSA-OAEP. PKCS
          #1 describes a typical application of RSA encryption as delivering a content-encryption
          key (RFC 8017). NIST SP 800-56B specifies RSA-OAEP as a key-transport method for secret
          keying material, not as a general-purpose way to encrypt large messages. This demo
          encrypts a short sentence only so you can see the public and private keys work; it is not
          how you would protect a document or a disk.
        </p>

        <h3>Why the signature demo uses ECDSA</h3>
        <p>
          FIPS 186-5 approves three signature techniques: RSA, ECDSA, and EdDSA. The Digital
          Signature Algorithm (DSA) from earlier editions may be used only to verify old signatures.
          ECDSA on P-256 is widely available in browsers through the Web Crypto API, and P-256 is
          one of the curves recommended in SP 800-186. The keys are much smaller than a 2048-bit RSA
          key. The Web Crypto specification defines an ECDSA signature as the r value followed by
          the s value, each written as a fixed-length byte string: 32 bytes each for P-256, for a
          64-byte signature (r||s). That layout is commonly called the IEEE P1363 format. It is not
          the ASN.1 DER encoding, a sequence of two integers, that RFC 3279 defines for ECDSA
          signatures in certificates and that many tools, such as OpenSSL, commonly use, so a
          signature copied from this demo will not verify in those tools unless it is converted.
          RSA-PSS, specified in RFC 8017 and approved in FIPS 186-5, is the usual RSA alternative if
          you want an RSA signature instead of an elliptic-curve one.
        </p>
        <p>
          NIST also recommends that a key pair be used for one purpose: a pair used to decrypt
          transported keys should not also be the pair used to sign, because the two jobs have
          different lifetimes and risks (SP 800-57 Part 1, section 5.2). The two demos on this page
          therefore generate separate key pairs.
        </p>
      </GoDeeper>

      <CitationList sources={PUBLIC_AND_PRIVATE_KEYS_SOURCES} />
    </>
  );
}
