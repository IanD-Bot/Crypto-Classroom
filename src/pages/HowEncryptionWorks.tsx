import { CitationList } from '../components/Citation';
import { EncryptionFlowIllustration } from '../components/FlowDiagram';
import { GoDeeper } from '../components/GoDeeper';
import { HOW_ENCRYPTION_WORKS_SOURCES } from '../sources';

const TITLE = 'How encryption works';
// Verified: Base64 of the ASCII string "Meet me at noon", per RFC 4648.
const BASE64_EXAMPLE = 'TWVldCBtZSBhdCBub29u';

export function HowEncryptionWorks() {
  return (
    <>
      <title>{`${TITLE} | Crypto Classroom`}</title>
      <h1>{TITLE}</h1>
      <p className="lede">
        When you encrypt a message, you start with something readable, use a secret key to lock it,
        and get something that looks like nonsense. The person who has the key can unlock it and
        read the original message.
      </p>

      <EncryptionFlowIllustration />

      <h2>The four pieces</h2>
      <p>
        <strong>Plaintext</strong> is the readable message you start with, such as &quot;Meet me at
        noon.&quot; The name just means the text in its plain, understandable form.
      </p>
      <p>
        A <strong>key</strong> is a secret value that controls the locking and unlocking. With the
        key, you can turn plaintext into ciphertext and back again. Without the key, you should not
        be able to do either.
      </p>
      <p>
        <strong>Ciphertext</strong> is the locked form of the message. It should not be readable,
        and it should not be easy to turn back into plaintext unless you have the key.
      </p>
      <p>
        <strong>Decryption</strong> is the unlocking step: you use the key to turn the ciphertext
        back into plaintext. If everything worked, you get the same message you started with.
      </p>
      <p>
        Those four words are the usual names. A widely used Internet glossary defines encryption as
        a cryptographic transformation of plaintext into ciphertext that conceals the original
        meaning, and decryption as the reverse (RFC 4949). NIST, which publishes the cryptographic
        standards used by the U.S. government, defines plaintext as intelligible data that can be
        understood without decryption, ciphertext as data in its encrypted form, and a cryptographic
        key as a parameter used with an algorithm so that someone who knows the key can carry out or
        reverse the operation, and someone who does not know the key cannot (SP 800-57 Part 1).
      </p>

      <h2>What a key is</h2>
      <p>
        Think of a key as the combination to a safe. NIST uses that comparison in its key-management
        guidance: if an adversary knows the combination, even a strong safe does not protect what is
        inside. The same is true of encryption. A strong algorithm does not help if the key is
        guessed, stolen, or left lying around (SP 800-57 Part 1).
      </p>
      <p>
        A key is not the algorithm itself. The algorithm is the method. The key is the secret input
        that makes that method produce a particular result. RFC 4949 describes a cryptographic key
        as a parameter that varies the transformation a cryptographic algorithm performs.
      </p>

      <h2>Why the algorithm can be public</h2>
      <p>
        The method can be public, and for well-studied encryption it should be. AES, the Advanced
        Encryption Standard, is a published U.S. government standard (FIPS 197). Anyone can read how
        it works. What you must keep secret is the key.
      </p>
      <p>
        AES can use keys that are 128, 192, or 256 bits long. That number is the length of the key.
        A longer key means many more possible keys. The &quot;Go deeper&quot; section below explains
        bits and key space in more detail.
      </p>

      <h2>Encoding or scrambling is not encryption</h2>
      <p>
        It is easy to confuse encryption with two other things that also make text look different.
      </p>
      <p>
        <strong>Encoding</strong> changes how data is written, not whether it is secret. Base64, for
        example, turns the message &quot;Meet me at noon&quot; into <code>{BASE64_EXAMPLE}</code>.
        That looks unfamiliar, but anyone can turn it back without a key. The Internet standard that
        defines Base64 describes it as a data encoding (RFC 4648). The Internet Security Glossary
        says not to use &quot;encode&quot; as a synonym for &quot;encrypt,&quot; because encoding is
        not always meant to conceal meaning (RFC 4949).
      </p>
      <p>
        <strong>Scrambling</strong> or obfuscation, such as writing a sentence backward or shifting
        each letter by a fixed amount, also hides a message only if the reader does not know the
        trick. Once the trick is known, there is no key left to guess. Encryption is different: even
        when everyone knows the algorithm, they should still need the key.
      </p>

      <GoDeeper>
        <h3>Bits and key space</h3>
        <p>
          A bit is a 0 or a 1. Key length, also called key size, is the length of a key in bits (SP
          800-57 Part 1). A 128-bit key is a string of 128 zeros and ones. There are 2<sup>128</sup>{' '}
          possible 128-bit keys. That set of possible keys is the key space.
        </p>
        <p>
          The point of a large key space is that trying every key should be impractical, as long as
          the keys are chosen so that they are hard to guess. In practice that means they must be
          random enough; a short or predictable password is not a 128-bit key. FIPS 197 specifies
          three AES key lengths: 128, 192, and 256 bits.
        </p>
        <p>
          A longer key is not, by itself, a promise that a particular system is safe. Safety also
          depends on how the algorithm is used, how the key is chosen and stored, and whether the
          algorithm itself has weaknesses. Later pages cover key sizes and good practices. This page
          does not give &quot;years to crack&quot; figures; those depend on assumptions and belong
          with cited estimates, not as invented numbers.
        </p>

        <h3>Hiding a message is not the same as authenticating one</h3>
        <p>
          Encryption, used for confidentiality, hides a message so that unauthorized parties cannot
          read it. NIST defines confidentiality as the property that information is not disclosed to
          unauthorized parties, and notes that encryption can provide it when only an authorized
          party has the key (SP 800-57 Part 1, section 3.1).
        </p>
        <p>
          Confidentiality does not, by itself, tell you whether the ciphertext was changed in
          transit, or who sent it. An attacker who cannot read a message might still be able to
          alter it, or to substitute a different ciphertext. Checking that data has not been
          modified is data integrity. Checking who created or sent it is source authentication. NIST
          describes these as separate services from confidentiality (SP 800-57 Part 1, sections 3.2
          and 3.3). They are commonly provided by a message authentication code or a digital
          signature, or by a mode of operation that does both jobs at once.
        </p>
        <p>
          <strong>Authenticated encryption</strong> combines hiding and authenticity in one
          operation. GCM (Galois/Counter Mode), specified in NIST SP 800-38D, is one widely used
          example: it is an algorithm for authenticated encryption with associated data. (NIST
          announced a revision of SP 800-38D in 2024; as of December 2026 the current final
          publication is still the 2007 recommendation.) Later pages return to this when they
          discuss AES-GCM.
        </p>
      </GoDeeper>

      <CitationList sources={HOW_ENCRYPTION_WORKS_SOURCES} />
    </>
  );
}
